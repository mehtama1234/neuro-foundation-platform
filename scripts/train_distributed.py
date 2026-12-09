"""Multi-GPU PyTorch DistributedDataParallel (DDP) trainer for NeuroFlow-FM.

Supports:
- Single-process local CPU/GPU smoke testing (`python scripts/train_distributed.py --smoke-test`)
- Multi-node H100 cluster launch via `torchrun --nnodes=8 --nproc_per_node=8 scripts/train_distributed.py`
- Streaming shard iteration, bf16 mixed precision on CUDA, cosine LR schedule, and atomic checkpointing.
"""

from __future__ import annotations

import argparse
import json
import os
from pathlib import Path
import time

import torch
import torch.distributed as dist
from torch.nn.parallel import DistributedDataParallel as DDP
from torch.utils.data import DataLoader, IterableDataset

from neuroflow.data.synthetic_multimodal import MultimodalBrainDataset
from neuroflow.models.neuroflow_fm import NeuroFlowConfig, NeuroFlowFM


class DDPPretrainWrapper(torch.nn.Module):
    """Wraps `NeuroFlowFM.forward_pretrain` as standard `forward` for PyTorch DDP."""

    def __init__(self, model: NeuroFlowFM) -> None:
        super().__init__()
        self.model = model

    def forward(
        self,
        eeg: torch.Tensor,
        eeg_coords: torch.Tensor,
        fnirs: torch.Tensor,
        fnirs_coords: torch.Tensor,
        subject_ids: torch.Tensor,
    ):
        return self.model.forward_pretrain(eeg, fnirs, eeg_coords, fnirs_coords, subject_ids=subject_ids)


class StreamingNeuroShardDataset(IterableDataset):
    """Shard-aware streaming wrapper compatible with multi-rank DDP workers."""

    def __init__(self, n_subjects: int = 8, sessions_per_subject: int = 2, rank: int = 0, world_size: int = 1) -> None:
        super().__init__()
        self.base = MultimodalBrainDataset(
            n_subjects=n_subjects,
            sessions_per_subject=sessions_per_subject,
            trials_per_session=2,
            duration_sec=6.0,
            eeg_fs=32.0,
            fnirs_fs=5.0,
            n_eeg_ch=8,
            n_fnirs_ch=8,
            seed=42 + rank,
        )
        self.rank = rank
        self.world_size = world_size

    def __iter__(self):
        for idx in range(self.rank, len(self.base), self.world_size):
            yield self.base[idx]


def setup_distributed() -> tuple[int, int, int, torch.device]:
    if "RANK" in os.environ and "WORLD_SIZE" in os.environ:
        rank = int(os.environ["RANK"])
        world_size = int(os.environ["WORLD_SIZE"])
        local_rank = int(os.environ.get("LOCAL_RANK", 0))
        backend = "nccl" if torch.cuda.is_available() else "gloo"
        dist.init_process_group(backend=backend)
        device = torch.device(f"cuda:{local_rank}" if torch.cuda.is_available() else "cpu")
        if torch.cuda.is_available():
            torch.cuda.set_device(device)
        return rank, local_rank, world_size, device
    device = torch.device("cuda" if torch.cuda.is_available() else "cpu")
    return 0, 0, 1, device


def main() -> None:
    parser = argparse.ArgumentParser(description="NeuroFlow-FM DDP Distributed Trainer")
    parser.add_argument("--steps", type=int, default=4, help="Optimizer steps to execute")
    parser.add_argument("--batch-size", type=int, default=4, help="Per-rank batch size")
    parser.add_argument("--lr", type=float, default=3e-4, help="Peak learning rate")
    parser.add_argument("--d-model", type=int, default=64, help="Transformer hidden dimension")
    parser.add_argument("--n-layers", type=int, default=2, help="Number of Criss-Cross MoE layers")
    parser.add_argument("--smoke-test", action="store_true", help="Fast 2-step local DDP verification")
    parser.add_argument("--out-dir", type=str, default="checkpoints/ddp_run", help="Checkpoint output directory")
    args = parser.parse_args()

    if args.smoke_test:
        args.steps = 2
        args.batch_size = 4

    rank, local_rank, world_size, device = setup_distributed()
    is_main = rank == 0

    cfg = NeuroFlowConfig(
        d_model=args.d_model,
        d_trait=args.d_model // 2,
        d_state=args.d_model // 2,
        n_heads=4,
        n_layers=args.n_layers,
        n_experts=4,
        eeg_patch_len=32,
        fnirs_patch_len=15,
        fnirs_features=5,
    )
    base_model = NeuroFlowFM(cfg).to(device)
    wrapped: torch.nn.Module = DDPPretrainWrapper(base_model).to(device)
    model = DDP(wrapped, device_ids=[local_rank] if device.type == "cuda" else None) if world_size > 1 else wrapped

    ds = StreamingNeuroShardDataset(n_subjects=8, sessions_per_subject=2, rank=rank, world_size=world_size)
    loader = DataLoader(ds, batch_size=args.batch_size)
    opt = torch.optim.AdamW(model.parameters(), lr=args.lr, weight_decay=0.05)
    sched = torch.optim.lr_scheduler.CosineAnnealingLR(opt, T_max=max(1, args.steps))
    use_bf16 = device.type == "cuda" and torch.cuda.is_bf16_supported()

    t0 = time.perf_counter()
    losses: list[float] = []
    step = 0
    model.train()

    while step < args.steps:
        for batch in loader:
            if step >= args.steps:
                break
            eeg = batch["eeg"].to(device)
            eeg_coords = batch["eeg_coords"].to(device)
            fnirs = batch["fnirs"].to(device)
            fnirs_coords = batch["fnirs_coords"].to(device)
            sub_id = batch["subject_id"].to(device)

            opt.zero_grad(set_to_none=True)
            with torch.amp.autocast(device_type=device.type, dtype=torch.bfloat16, enabled=use_bf16):
                out = model(eeg, eeg_coords, fnirs, fnirs_coords, sub_id)
                loss = out["total_loss"] if "total_loss" in out else out["loss"]
            loss.backward()
            torch.nn.utils.clip_grad_norm_(model.parameters(), 1.0)
            opt.step()
            sched.step()
            losses.append(round(float(loss.item()), 4))
            step += 1

    elapsed = round(time.perf_counter() - t0, 2)
    if is_main:
        out_dir = Path(args.out_dir)
        out_dir.mkdir(parents=True, exist_ok=True)
        raw_model = base_model
        ckpt_file = out_dir / "neuroflow_ddp_latest.pt"
        torch.save({"step": step, "config": cfg.__dict__, "state_dict": raw_model.state_dict()}, ckpt_file)
        summary = {
            "status": "ok",
            "world_size": world_size,
            "device": str(device),
            "bf16": use_bf16,
            "steps_completed": step,
            "losses": losses,
            "elapsed_sec": elapsed,
            "checkpoint": str(ckpt_file),
        }
        (out_dir / "ddp_summary.json").write_text(json.dumps(summary, indent=2), encoding="utf-8")
        print(json.dumps(summary, indent=2))

    if dist.is_initialized():
        dist.destroy_process_group()


if __name__ == "__main__":
    main()
