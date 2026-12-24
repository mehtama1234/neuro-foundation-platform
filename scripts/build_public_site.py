"""Assemble unified static public site (`site/`) for GitHub Pages / Vercel deployment.

Combines:
- `/`        -> Full React + Three.js NeuroFlow Signal Desk (`apps/neuroflow-desk/dist`)
- `/deck/`   -> Edition 52 10-Slide Executive Deck (`decks/neuroflow_deck.html`)
- `/booklet/` -> Print-Calibrated Whitepaper Booklet + SVG Figures (`docs/neuroflow_booklet.html`)
"""

from __future__ import annotations

from pathlib import Path
import shutil


def main() -> None:
    root = Path(__file__).resolve().parents[1]
    dist_dir = root / "apps" / "neuroflow-desk" / "dist"
    site_dir = root / "site"

    if not dist_dir.exists():
        raise FileNotFoundError(f"Run `npm run build` in apps/neuroflow-desk first ({dist_dir} missing).")

    if site_dir.exists():
        shutil.rmtree(site_dir)

    shutil.copytree(dist_dir, site_dir)

    # /deck/index.html + /deck/neuroflow_deck.pdf + /deck/plates/*
    deck_dir = site_dir / "deck"
    deck_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(root / "decks" / "neuroflow_deck.html", deck_dir / "index.html")
    if (root / "decks" / "neuroflow_deck.pdf").exists():
        shutil.copy2(root / "decks" / "neuroflow_deck.pdf", deck_dir / "neuroflow_deck.pdf")
    if (root / "decks" / "plates").exists():
        shutil.copytree(root / "decks" / "plates", deck_dir / "plates")

    # /architecture-deck/index.html + /architecture-deck/neuroflow_architecture_deck.pdf
    arch_dir = site_dir / "architecture-deck"
    arch_dir.mkdir(parents=True, exist_ok=True)
    if (root / "decks" / "neuroflow_architecture_deck.html").exists():
        shutil.copy2(root / "decks" / "neuroflow_architecture_deck.html", arch_dir / "index.html")
    if (root / "decks" / "neuroflow_architecture_deck.pdf").exists():
        shutil.copy2(root / "decks" / "neuroflow_architecture_deck.pdf", arch_dir / "neuroflow_architecture_deck.pdf")

    # /booklet/index.html + /booklet/neuroflow_booklet.pdf + /booklet/figures/* + /booklet/plates/*
    booklet_dir = site_dir / "booklet"
    booklet_dir.mkdir(parents=True, exist_ok=True)
    shutil.copy2(root / "docs" / "neuroflow_booklet.html", booklet_dir / "index.html")
    if (root / "docs" / "neuroflow_booklet.pdf").exists():
        shutil.copy2(root / "docs" / "neuroflow_booklet.pdf", booklet_dir / "neuroflow_booklet.pdf")
    shutil.copytree(root / "docs" / "figures", booklet_dir / "figures")
    if (root / "docs" / "plates").exists():
        shutil.copytree(root / "docs" / "plates", booklet_dir / "plates")

    # /house-kit/* -> the vendored house kit (tokens, self-hosted fonts, drawing styles) linked by the decks and booklet
    shutil.copytree(root / "vendor" / "house-kit", site_dir / "house-kit",
                    ignore=shutil.ignore_patterns("*.py", "__pycache__", "README.md"))

    # Add .nojekyll so GitHub Pages serves everything cleanly
    (site_dir / ".nojekyll").write_text("", encoding="utf-8")
    print(f"Assembled unified public site -> {site_dir}")


if __name__ == "__main__":
    main()
