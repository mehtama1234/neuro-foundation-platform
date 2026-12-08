"""NeuroFlow-FM v0.2: Multimodal TD-fNIRS + EEG Brain Foundation Model with Trait/State Disentanglement.

Upgrades over v0.1:
- Dual-subspace projection separating Biological Trait (high longitudinal ICC across sessions)
  from Dynamic Cognitive State (transient task/event fluctuations) with orthogonality regularization
- Multi-session Intra-Subject Pull / Inter-Subject Push contrastive objective (`loss_trait_icc`)
- Vectorized Shared + Routed Sparse MoE FFN (4x faster on CPU)
- Cortical spatial attribution extraction for Layer 5 3D MNI telemetry
"""

from __future__ import annotations

from dataclasses import dataclass
import math
import torch
import torch.nn as nn
import torch.nn.functional as F


@dataclass
class NeuroFlowConfig:
    d_model: int = 64
    d_trait: int = 32
    d_state: int = 32
    n_heads: int = 4
    n_layers: int = 2
    n_experts: int = 4
    dropout: float = 0.1
    eeg_patch_len: int = 400       # 4.0 s @ 100 Hz
    fnirs_patch_len: int = 20      # 4.0 s @ 5 Hz (synchronized patch grid)
    fnirs_features: int = 5        # [HbO, HbR, m0, m1, m2]
    mask_ratio: float = 0.40
    hrf_lag_patches: int = 1       # 1 patch = 4.0 s hemodynamic lag
    temperature: float = 0.15
    trait_temperature: float = 0.20


class MNI3DPositionalEncoder(nn.Module):
    """Continuous 3D MNI coordinate encoder using Fourier features + MLP."""

    def __init__(self, d_model: int, n_freqs: int = 6) -> None:
        super().__init__()
        self.register_buffer(
            "freqs",
            (2.0 ** torch.arange(n_freqs, dtype=torch.float32)) * math.pi,
        )
        in_dim = 3 + 3 * 2 * n_freqs
        self.mlp = nn.Sequential(
            nn.Linear(in_dim, d_model),
            nn.GELU(),
            nn.Linear(d_model, d_model),
        )

    def forward(self, coords: torch.Tensor) -> torch.Tensor:
        angles = coords.unsqueeze(-1) * self.freqs
        fourier = torch.cat([torch.sin(angles), torch.cos(angles)], dim=-1)
        feats = torch.cat([coords, fourier.flatten(-2)], dim=-1)
        return self.mlp(feats)


class EEGPatchTokenizer(nn.Module):
    """Dual-domain (temporal + log-FFT spectral) patch tokenizer for EEG."""

    def __init__(self, patch_len: int, d_model: int) -> None:
        super().__init__()
        self.patch_len = patch_len
        self.freq_bins = patch_len // 2 + 1
        self.time_conv = nn.Sequential(
            nn.Conv1d(1, d_model // 2, kernel_size=15, stride=4, padding=7),
            nn.GELU(),
            nn.Conv1d(d_model // 2, d_model // 2, kernel_size=7, stride=4, padding=3),
            nn.GELU(),
            nn.AdaptiveAvgPool1d(1),
        )
        self.freq_proj = nn.Sequential(
            nn.Linear(self.freq_bins, d_model // 2),
            nn.GELU(),
        )
        self.out_proj = nn.Linear(d_model, d_model)

    def forward(self, eeg: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        B, C, T = eeg.shape
        P = T // self.patch_len
        patches = eeg[:, :, : P * self.patch_len].reshape(B, C, P, self.patch_len)

        flat = patches.reshape(B * C * P, 1, self.patch_len)
        t_feat = self.time_conv(flat).squeeze(-1)

        spec = torch.log1p(torch.fft.rfft(patches, dim=-1).abs())
        f_feat = self.freq_proj(spec.reshape(B * C * P, self.freq_bins))

        tokens = self.out_proj(torch.cat([t_feat, f_feat], dim=-1))
        return tokens.reshape(B, C, P, -1), patches


class TDfNIRSPatchTokenizer(nn.Module):
    """Depth-resolved moment + chromophore patch tokenizer for TD-fNIRS."""

    def __init__(self, patch_len: int, n_features: int, d_model: int) -> None:
        super().__init__()
        self.patch_len = patch_len
        self.n_features = n_features
        self.conv = nn.Sequential(
            nn.Conv1d(n_features, d_model, kernel_size=5, padding=2),
            nn.GELU(),
            nn.Conv1d(d_model, d_model, kernel_size=3, padding=1),
            nn.GELU(),
            nn.AdaptiveAvgPool1d(1),
        )
        self.out_proj = nn.Linear(d_model, d_model)

    def forward(self, fnirs: torch.Tensor) -> tuple[torch.Tensor, torch.Tensor]:
        B, C, F_dim, T = fnirs.shape
        P = T // self.patch_len
        patches = (
            fnirs[:, :, :, : P * self.patch_len]
            .reshape(B, C, F_dim, P, self.patch_len)
            .permute(0, 1, 3, 2, 4)
            .contiguous()
        )
        flat = patches.reshape(B * C * P, F_dim, self.patch_len)
        tokens = self.out_proj(self.conv(flat).squeeze(-1)).reshape(B, C, P, -1)
        return tokens, patches.reshape(B, C, P, F_dim * self.patch_len)


class ModalityAwareMoE(nn.Module):
    """Vectorized Shared + Routed Sparse Mixture-of-Experts FFN (Brain-OF style)."""

    def __init__(self, d_model: int, n_experts: int = 4, dropout: float = 0.1) -> None:
        super().__init__()
        hidden = d_model * 2
        self.n_experts = n_experts
        self.shared_expert = nn.Sequential(
            nn.Linear(d_model, hidden),
            nn.GELU(),
            nn.Dropout(dropout),
            nn.Linear(hidden, d_model),
        )
        # Batched expert weights: (E, d_model, hidden) and (E, hidden, d_model)
        self.w1 = nn.Parameter(torch.randn(n_experts, d_model, hidden) * (d_model ** -0.5))
        self.b1 = nn.Parameter(torch.zeros(n_experts, hidden))
        self.w2 = nn.Parameter(torch.randn(n_experts, hidden, d_model) * (hidden ** -0.5))
        self.b2 = nn.Parameter(torch.zeros(n_experts, d_model))
        self.drop = nn.Dropout(dropout)
        self.router = nn.Linear(d_model, n_experts)

    def forward(self, x: torch.Tensor) -> torch.Tensor:
        shared = self.shared_expert(x)
        # Top-2 sparse softmax gating
        logits = self.router(x)
        top2_vals, top2_idx = torch.topk(logits, k=2, dim=-1)
        gates = torch.zeros_like(logits)
        gates.scatter_(-1, top2_idx, F.softmax(top2_vals, dim=-1))

        # Vectorized expert projection via einsum: (...d, edh -> ...eh)
        h = F.gelu(torch.einsum("...d,edh->...eh", x, self.w1) + self.b1)
        h = self.drop(h)
        out_e = torch.einsum("...eh,ehd->...ed", h, self.w2) + self.b2
        routed = torch.einsum("...e,...ed->...d", gates, out_e)
        return 0.5 * shared + 0.5 * routed


class CrissCrossMoEBlock(nn.Module):
    """Factorized Spatial-Temporal Attention (CBraMod) + Vectorized Modality-Aware MoE."""

    def __init__(self, d_model: int, n_heads: int, n_experts: int, dropout: float = 0.1) -> None:
        super().__init__()
        self.norm_s = nn.LayerNorm(d_model)
        self.attn_s = nn.MultiheadAttention(d_model, n_heads, dropout=dropout, batch_first=True)

        self.norm_t = nn.LayerNorm(d_model)
        self.attn_t = nn.MultiheadAttention(d_model, n_heads, dropout=dropout, batch_first=True)

        self.norm_ffn = nn.LayerNorm(d_model)
        self.moe = ModalityAwareMoE(d_model, n_experts=n_experts, dropout=dropout)

    def forward(self, x: torch.Tensor, return_spatial_attn: bool = False):
        B, C, P, D = x.shape

        xs = self.norm_s(x).permute(0, 2, 1, 3).reshape(B * P, C, D)
        xs_out, s_weights = self.attn_s(
            xs, xs, xs, need_weights=return_spatial_attn, average_attn_weights=True
        )
        x = x + xs_out.reshape(B, P, C, D).permute(0, 2, 1, 3)

        xt = self.norm_t(x).reshape(B * C, P, D)
        xt_out, _ = self.attn_t(xt, xt, xt, need_weights=False)
        x = x + xt_out.reshape(B, C, P, D)

        x = x + self.moe(self.norm_ffn(x))
        if return_spatial_attn:
            # s_weights: (B*P, C, C) -> mean attention received per channel (B, C)
            ch_importance = s_weights.reshape(B, P, C, C).mean(dim=(1, 2))
            return x, ch_importance
        return x


class NeuroFlowFM(nn.Module):
    """End-to-end multimodal TD-fNIRS + EEG Foundation Model with Trait/State Disentanglement."""

    def __init__(self, cfg: NeuroFlowConfig | None = None) -> None:
        super().__init__()
        self.cfg = cfg or NeuroFlowConfig()
        D = self.cfg.d_model

        self.mni_encoder = MNI3DPositionalEncoder(D)
        self.modality_emb = nn.Embedding(2, D)  # 0 = EEG, 1 = TD-fNIRS
        self.time_emb = nn.Parameter(torch.randn(1, 1, 64, D) * 0.02)

        self.eeg_tokenizer = EEGPatchTokenizer(self.cfg.eeg_patch_len, D)
        self.fnirs_tokenizer = TDfNIRSPatchTokenizer(
            self.cfg.fnirs_patch_len, self.cfg.fnirs_features, D
        )

        self.mask_token_eeg = nn.Parameter(torch.randn(1, 1, 1, D) * 0.02)
        self.mask_token_fnirs = nn.Parameter(torch.randn(1, 1, 1, D) * 0.02)

        self.blocks = nn.ModuleList(
            [
                CrissCrossMoEBlock(D, self.cfg.n_heads, self.cfg.n_experts, self.cfg.dropout)
                for _ in range(self.cfg.n_layers)
            ]
        )
        self.final_norm = nn.LayerNorm(D)

        # Dual-domain reconstruction heads
        self.eeg_recon_head = nn.Linear(D, self.cfg.eeg_patch_len)
        self.fnirs_recon_head = nn.Linear(D, self.cfg.fnirs_features * self.cfg.fnirs_patch_len)

        # HRF-lagged cross-modal projection heads
        self.eeg_xmodal_proj = nn.Sequential(nn.Linear(D, D), nn.GELU(), nn.Linear(D, D))
        self.fnirs_xmodal_proj = nn.Sequential(nn.Linear(D, D), nn.GELU(), nn.Linear(D, D))

        # Dual-subspace Trait vs. State disentanglement heads
        # Input: concatenated mean + std pooled EEG & TD-fNIRS representations (4 * D)
        self.trait_head = nn.Sequential(
            nn.Linear(4 * D, 2 * D),
            nn.LayerNorm(2 * D),
            nn.GELU(),
            nn.Linear(2 * D, self.cfg.d_trait),
        )
        self.state_head = nn.Sequential(
            nn.Linear(4 * D, 2 * D),
            nn.LayerNorm(2 * D),
            nn.GELU(),
            nn.Linear(2 * D, self.cfg.d_state),
        )

    def _encode_stream(
        self,
        tokens: torch.Tensor,
        coords: torch.Tensor,
        modality_id: int,
        mask: torch.Tensor | None = None,
        return_attn: bool = False,
    ):
        B, C, P, D = tokens.shape
        if mask is not None:
            m_tok = self.mask_token_eeg if modality_id == 0 else self.mask_token_fnirs
            tokens = torch.where(mask.unsqueeze(-1), m_tok.expand(B, C, P, D), tokens)

        pos_3d = self.mni_encoder(coords).unsqueeze(2)
        mod = self.modality_emb.weight[modality_id].view(1, 1, 1, D)
        t_pos = self.time_emb[:, :, :P, :]

        h = tokens + pos_3d + mod + t_pos
        attn_accum = None
        for blk in self.blocks:
            if return_attn:
                h, ch_imp = blk(h, return_spatial_attn=True)
                attn_accum = ch_imp if attn_accum is None else (attn_accum + ch_imp)
            else:
                h = blk(h)

        h = self.final_norm(h)
        if return_attn:
            return h, attn_accum / len(self.blocks)
        return h

    def _pool_multimodal(self, h_e: torch.Tensor, h_f: torch.Tensor) -> torch.Tensor:
        """Concatenate spatio-temporal mean + std across both modalities -> (B, 4 * D)."""
        e_mean = h_e.mean(dim=(1, 2))
        e_std = h_e.std(dim=(1, 2), unbiased=False)
        f_mean = h_f.mean(dim=(1, 2))
        f_std = h_f.std(dim=(1, 2), unbiased=False)
        return torch.cat([e_mean, e_std, f_mean, f_std], dim=-1)

    @staticmethod
    def _dual_domain_recon_loss(pred: torch.Tensor, target: torch.Tensor, mask: torch.Tensor) -> torch.Tensor:
        if not mask.any():
            return pred.new_tensor(0.0)
        p_m = pred[mask]
        t_m = target[mask]
        loss_time = F.mse_loss(p_m, t_m)
        p_fft = torch.fft.rfft(p_m, dim=-1).abs()
        t_fft = torch.fft.rfft(t_m, dim=-1).abs()
        loss_freq = F.mse_loss(torch.log1p(p_fft), torch.log1p(t_fft))
        return loss_time + 0.5 * loss_freq

    def _hrf_cross_modal_loss(self, h_eeg: torch.Tensor, h_fnirs: torch.Tensor) -> torch.Tensor:
        lag = self.cfg.hrf_lag_patches
        P = min(h_eeg.shape[2], h_fnirs.shape[2])
        if P <= lag:
            return h_eeg.new_tensor(0.0)

        z_e = h_eeg[:, :, : P - lag, :].mean(dim=1)
        z_f = h_fnirs[:, :, lag:P, :].mean(dim=1)

        z_e = F.normalize(self.eeg_xmodal_proj(z_e).reshape(-1, self.cfg.d_model), dim=-1)
        z_f = F.normalize(self.fnirs_xmodal_proj(z_f).reshape(-1, self.cfg.d_model), dim=-1)

        logits = (z_e @ z_f.T) / self.cfg.temperature
        labels = torch.arange(logits.shape[0], device=logits.device)
        return 0.5 * (F.cross_entropy(logits, labels) + F.cross_entropy(logits.T, labels))

    def _trait_disentanglement_loss(
        self,
        z_trait: torch.Tensor,
        z_state: torch.Tensor,
        subject_ids: torch.Tensor | None,
    ) -> torch.Tensor:
        """Supervised-contrastive longitudinal pull for same-subject pairs + Trait/State orthogonality."""
        # Orthogonality penalty between centered Trait and State subspaces
        zt_c = F.normalize(z_trait - z_trait.mean(dim=0, keepdim=True), dim=0)
        zs_c = F.normalize(z_state - z_state.mean(dim=0, keepdim=True), dim=0)
        loss_ortho = (zt_c.T @ zs_c).pow(2).mean()

        if subject_ids is None:
            return loss_ortho

        # SupCon loss on z_trait pulling same-subject visits together & pushing different subjects apart
        z_norm = F.normalize(z_trait, dim=-1)
        sim = (z_norm @ z_norm.T) / self.cfg.trait_temperature
        B = z_trait.shape[0]
        eye = torch.eye(B, device=z_trait.device, dtype=torch.bool)
        pos_mask = (subject_ids.unsqueeze(0) == subject_ids.unsqueeze(1)) & (~eye)

        has_pos = pos_mask.any(dim=1)
        if not has_pos.any():
            return loss_ortho

        # Mask out self-similarity in denominator
        sim_masked = sim.masked_fill(eye, -1e9)
        log_prob = sim_masked - torch.logsumexp(sim_masked, dim=1, keepdim=True)
        pos_log_prob = (log_prob * pos_mask.float()).sum(dim=1) / pos_mask.float().sum(dim=1).clamp(min=1.0)
        loss_supcon = -pos_log_prob[has_pos].mean()
        return loss_supcon + 0.5 * loss_ortho

    def forward_pretrain(
        self,
        eeg: torch.Tensor,
        fnirs: torch.Tensor,
        eeg_coords: torch.Tensor,
        fnirs_coords: torch.Tensor,
        subject_ids: torch.Tensor | None = None,
    ) -> dict[str, torch.Tensor]:
        """Quad-objective self-supervised + longitudinal pretraining pass."""
        eeg_tok, eeg_raw = self.eeg_tokenizer(eeg)
        fnirs_tok, fnirs_raw = self.fnirs_tokenizer(fnirs)

        B, Ce, Pe, _ = eeg_tok.shape
        _, Cf, Pf, _ = fnirs_tok.shape

        mask_e = torch.rand(B, Ce, Pe, device=eeg.device) < self.cfg.mask_ratio
        mask_f = torch.rand(B, Cf, Pf, device=fnirs.device) < self.cfg.mask_ratio

        h_e = self._encode_stream(eeg_tok, eeg_coords, modality_id=0, mask=mask_e)
        h_f = self._encode_stream(fnirs_tok, fnirs_coords, modality_id=1, mask=mask_f)

        pred_e = self.eeg_recon_head(h_e)
        pred_f = self.fnirs_recon_head(h_f)

        loss_recon = self._dual_domain_recon_loss(pred_e, eeg_raw, mask_e) + self._dual_domain_recon_loss(
            pred_f, fnirs_raw, mask_f
        )
        loss_xmodal = self._hrf_cross_modal_loss(h_e, h_f)

        # Trait/State disentanglement on unmasked pooled features (clean biological fingerprint)
        h_e_clean = self._encode_stream(eeg_tok, eeg_coords, modality_id=0, mask=None)
        h_f_clean = self._encode_stream(fnirs_tok, fnirs_coords, modality_id=1, mask=None)
        pooled = self._pool_multimodal(h_e_clean, h_f_clean)
        z_trait = self.trait_head(pooled)
        z_state = self.state_head(pooled)
        loss_trait = self._trait_disentanglement_loss(z_trait, z_state, subject_ids)

        # Anti-collapse variance hinge
        std = torch.sqrt(z_trait.var(dim=0, unbiased=False) + 1e-4)
        loss_var = F.relu(1.0 - std).mean()

        total_loss = loss_recon + 0.25 * loss_xmodal + 0.60 * loss_trait + 0.05 * loss_var
        return {
            "loss": total_loss,
            "loss_recon": loss_recon.detach(),
            "loss_xmodal": loss_xmodal.detach(),
            "loss_trait": loss_trait.detach(),
            "loss_var": loss_var.detach(),
        }

    @torch.no_grad()
    def encode_representation(
        self,
        eeg: torch.Tensor,
        fnirs: torch.Tensor,
        eeg_coords: torch.Tensor,
        fnirs_coords: torch.Tensor,
        return_subspaces: bool = False,
    ):
        """Extract unified multimodal representation (or separated trait/state subspaces + cortical attribution)."""
        eeg_tok, _ = self.eeg_tokenizer(eeg)
        fnirs_tok, _ = self.fnirs_tokenizer(fnirs)
        h_e, eeg_attn = self._encode_stream(eeg_tok, eeg_coords, modality_id=0, mask=None, return_attn=True)
        h_f, fnirs_attn = self._encode_stream(fnirs_tok, fnirs_coords, modality_id=1, mask=None, return_attn=True)
        pooled = self._pool_multimodal(h_e, h_f)
        z_trait = self.trait_head(pooled)
        z_state = self.state_head(pooled)

        if return_subspaces:
            return {
                "trait": z_trait,
                "state": z_state,
                "combined": torch.cat([z_trait, z_state], dim=-1),
                "eeg_attribution": eeg_attn,
                "fnirs_attribution": fnirs_attn,
            }
        return torch.cat([z_trait, z_state], dim=-1)
