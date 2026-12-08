"""First-principles Time-Domain fNIRS (TD-fNIRS) optical physics & neurovascular coupling.

Implements:
- Analytical semi-infinite Diffusion Approximation Green's function for photon DTOF R(rho, t)
- Instrument Response Function (IRF) convolution (<150 ps Kernel Flow pulse regime)
- Statistical DTOF moments: m0 (total intensity / shallow), m1 (mean ToF / mid-deep), m2 (variance / deep)
- Dual-wavelength (690 nm & 850 nm) chromophore inversion to delta-HbO and delta-HbR
- Canonical double-gamma Hemodynamic Response Function (HRF) for EEG -> fNIRS coupling
"""

from __future__ import annotations

from dataclasses import dataclass
import numpy as np
from scipy.signal import fftconvolve


# Speed of light in vacuum (mm / ps)
C_VACUUM_MM_PER_PS = 0.299792458

# Molar extinction coefficients [cm^-1 / M] from Prahl / Oregon Medical Laser Center
# At Kernel Flow's dual wavelengths: 690 nm (HbR-sensitive) and 850 nm (HbO-sensitive)
EXTINCTION_COEFFS_MM_INV_PER_MM = {
    # Converted to mm^-1 / mM (divide cm^-1/M by 10_000)
    690.0: {"hbo": 274.0 / 10_000.0, "hbr": 2051.96 / 10_000.0},
    850.0: {"hbo": 1058.0 / 10_000.0, "hbr": 691.32 / 10_000.0},
}


@dataclass(frozen=True)
class TissueOpticalProps:
    """Optical properties of human head tissue in the NIR window."""

    mu_a: float = 0.012        # Absorption coefficient [mm^-1]
    mu_s_prime: float = 1.0    # Reduced scattering coefficient [mm^-1]
    n_tissue: float = 1.4      # Refractive index of brain/scalp tissue

    @property
    def speed_mm_per_ps(self) -> float:
        return C_VACUUM_MM_PER_PS / self.n_tissue

    @property
    def diffusion_coeff_mm(self) -> float:
        return 1.0 / (3.0 * (self.mu_a + self.mu_s_prime))


def simulate_dtof(
    time_ps: np.ndarray,
    rho_mm: float = 30.0,
    props: TissueOpticalProps = TissueOpticalProps(),
    irf_fwhm_ps: float = 130.0,
) -> np.ndarray:
    """Simulate a photon Distribution of Time of Flight (DTOF) under the diffusion approximation.

    Uses the extrapolated boundary condition (EBC) semi-infinite reflectance solution,
    convolved with a Gaussian Instrument Response Function (IRF) matching Kernel Flow's
    <150 ps gain-switched laser pulse width.

    Args:
        time_ps: 1D array of photon arrival time bins in picoseconds (must be uniform, > 0).
        rho_mm: Source-detector separation in millimeters (e.g., 10 mm short, 30 mm long).
        props: TissueOpticalProps (mu_a, mu_s_prime, n_tissue).
        irf_fwhm_ps: FWHM of the laser + SPAD/TDC instrument response function in ps.

    Returns:
        Normalized DTOF probability density array of same shape as `time_ps`.
    """
    t = np.asarray(time_ps, dtype=np.float64)
    v = props.speed_mm_per_ps
    D = props.diffusion_coeff_mm
    z0 = 1.0 / props.mu_s_prime
    # Extrapolated boundary distance for n_tissue ~ 1.4 vs air (A ~ 2.95)
    zb = 2.0 * 2.95 * D

    # Safe positive time mask
    dt = float(t[1] - t[0]) if len(t) > 1 else 1.0
    t_safe = np.maximum(t, 1e-6)

    four_dvt = 4.0 * D * v * t_safe
    prefactor = (4.0 * np.pi * D * v) ** (-1.5) * (t_safe ** (-2.5))
    attenuation = np.exp(-props.mu_a * v * t_safe - (rho_mm ** 2) / four_dvt)
    boundary = (
        z0 * np.exp(-(z0 ** 2) / four_dvt)
        + (z0 + 2.0 * zb) * np.exp(-((z0 + 2.0 * zb) ** 2) / four_dvt)
    )
    green = np.where(t > 0.0, prefactor * attenuation * boundary, 0.0)

    if irf_fwhm_ps > 0.0:
        sigma_ps = irf_fwhm_ps / (2.0 * np.sqrt(2.0 * np.log(2.0)))
        half_w = int(np.ceil(4.0 * sigma_ps / dt))
        irf_t = np.arange(-half_w, half_w + 1) * dt
        irf = np.exp(-0.5 * (irf_t / sigma_ps) ** 2)
        irf /= np.sum(irf)
        dtof = fftconvolve(green, irf, mode="same")
    else:
        dtof = green

    dtof = np.maximum(dtof, 0.0)
    total = np.trapezoid(dtof, t)
    if total > 0.0:
        dtof = dtof / total
    return dtof


def compute_dtof_moments(time_ps: np.ndarray, dtof: np.ndarray) -> tuple[float, float, float]:
    """Compute the zeroth, first (mean ToF), and second central (variance) moments of a DTOF.

    - m0: Total photon count / integrated intensity (highest superficial scalp sensitivity)
    - m1: Mean time of flight <t> in ps (deeper cortical sensitivity)
    - m2: Variance <(t - <t>)^2> in ps^2 (deepest cortical sensitivity)
    """
    t = np.asarray(time_ps, dtype=np.float64)
    n = np.maximum(np.asarray(dtof, dtype=np.float64), 0.0)

    m0 = float(np.trapezoid(n, t))
    if m0 <= 1e-15:
        return 0.0, 0.0, 0.0

    m1 = float(np.trapezoid(t * n, t) / m0)
    m2 = float(np.trapezoid(((t - m1) ** 2) * n, t) / m0)
    return m0, m1, m2


def invert_chromophores(
    delta_mu_a_690: np.ndarray,
    delta_mu_a_850: np.ndarray,
) -> tuple[np.ndarray, np.ndarray]:
    """Invert dual-wavelength absorption changes (690 nm, 850 nm) to delta-HbO and delta-HbR.

    Solves:
        [delta_mu_a(690)]   [eps_HbO(690)  eps_HbR(690)] [delta_HbO]
        [delta_mu_a(850)] = [eps_HbO(850)  eps_HbR(850)] [delta_HbR]

    Args:
        delta_mu_a_690: Absorption change at 690 nm [mm^-1], arbitrary shape.
        delta_mu_a_850: Absorption change at 850 nm [mm^-1], same shape.

    Returns:
        Tuple (delta_hbo_uM, delta_hbr_uM) in micromolar (uM).
    """
    e690 = EXTINCTION_COEFFS_MM_INV_PER_MM[690.0]
    e850 = EXTINCTION_COEFFS_MM_INV_PER_MM[850.0]

    # Factor ln(10) converts base-10 molar extinction to natural-log absorption mu_a
    E = np.log(10.0) * np.array(
        [
            [e690["hbo"], e690["hbr"]],
            [e850["hbo"], e850["hbr"]],
        ],
        dtype=np.float64,
    )
    E_inv = np.linalg.inv(E)

    stacked = np.stack([delta_mu_a_690, delta_mu_a_850], axis=0)
    orig_shape = stacked.shape[1:]
    conc_mM = (E_inv @ stacked.reshape(2, -1)).reshape(2, *orig_shape)
    # Convert mM -> uM (* 1000)
    return conc_mM[0] * 1000.0, conc_mM[1] * 1000.0


def canonical_hrf(
    dt_sec: float = 0.1,
    duration_sec: float = 30.0,
    peak_delay: float = 6.0,
    undershoot_delay: float = 16.0,
    ratio: float = 6.0,
) -> np.ndarray:
    """Canonical Glover/SPM double-gamma Hemodynamic Response Function (HRF).

    Links fast cortical neural firing (EEG) to lagged cortical hemodynamic changes (TD-fNIRS).
    """
    from scipy.stats import gamma as gamma_dist

    t = np.arange(0.0, duration_sec, dt_sec, dtype=np.float64)
    h = gamma_dist.pdf(t, a=peak_delay, scale=1.0) - (
        gamma_dist.pdf(t, a=undershoot_delay, scale=1.0) / ratio
    )
    norm = np.sum(np.abs(h)) * dt_sec
    if norm > 0.0:
        h = h / norm
    return h
