# House style: what changed and why

The public pages now use the house kit from `signal-desk-ui`.
The words, numbers and research content are unchanged.

## What people see

| Page | Before | After |
|---|---|---|
| `/` Signal Desk app | Paper look on its own copy of the colours; ignored the reader's dark setting; many labels at 11–13 px; toggles 27 px tall | Colours from signal-desk-ui tokens; follows the reader's light or dark setting; text 14 px or more; targets 44 px or more; FIG. 1 drawing in the Story room |
| `/deck/` investor deck | Fonts from an outside server; slides pushed off the right edge (sideways scroll at 1440 and 390); 24 px controls | Self-hosted fonts; slides scale inside the column; dark app bar with 44 px controls; slide 5 draws the real stability chart |
| `/architecture-deck/` | Same shell problems as the investor deck | Same shell as the investor deck |
| `/booklet/` whitepaper | Fonts from an outside server; floating buttons over the text; tables scrolled sideways on a phone; no dark mode | Kit tokens and fonts; dark app bar; tables stack on a phone; follows dark mode; FIG. 1 and FIG. 2 |

Before and after screenshots, 1440 and 390, light and dark: `before-after-*.jpg` in this folder.

## Three directions per key page, and the pick

**Signal Desk app, Story room**
1. Rebuild the first screen as a kit board (app bar, "you are here" strip, side panel).
2. Keep the layout; move every colour onto kit tokens; add one isometric drawing of the system under the answer sheet.
3. Replace the answer sheet with a count row of display figures.

Picked 2. The answer sheet already does the board's job and its numbers are wired to the registry.
Directions 1 and 3 would move copy and numbers around; this brief does not allow that.

**Investor deck**
1. Turn each slide into a reflowing web page.
2. Keep the 1600 x 900 sheets (they are also the PDF) and fix only the frame around them.
3. Keep the sheets and add a phone reading view beside them.

Picked 2, plus one redrawn figure. The sheets are the print source; reflowing them is a rewrite, not a restyle.
Slide 5's decorative grid of sensor codes is now a to-scale chart of the three stability numbers the slide already quotes.

**Whitepaper booklet**
1. A two-column board with a side panel of key numbers.
2. One reading column on a card, kit type, a dark app bar, and two figures.
3. A chapter-per-screen layout with a step rail.

Picked 2. A whitepaper is read top to bottom; one column keeps the reading order and prints well.
The figures sit where the text talks about them: the stability chart after the ledger, the system drawing in section 3.

## Figures

Built by `scripts/build_house_figures.py` (vendored drawkit, no outside requests).

- **FIG. 1, five layers** (app, booklet): an isometric drawing in the architecture deck's own words. The AI layer is the
  one rust mark. The hospital trial is a dashed, hatched gap marked "Not run". Label: Illustrative.
- **FIG. 2, repeat-visit stability** (booklet, deck slide 5): bars to scale from 0 to 1. Values come from
  `dashboard/ds006545_reliability.json` (raw 0.307, untuned 0.656) and `dashboard/ds006545_finetuned.json` (tuned 0.981).
  The caption says 2 people, 2 visits each, and that the tuned score was tuned on the same 2 people. Label: Measured.

Evidence labels for figures are exactly: Measured, Simulated, Planning estimate, Assumed, Not known.
"Illustrative" is used only for drawings, including the three booklet plates.

## Evidence labels in the registry

`scripts/build_provenance_registry.py` gives every entry an `evidence_label` beside its `evidence_basis`.
The basis words stay as written; pages show the label and keep the basis as a note.
Where a basis sits between two labels it takes the lower one.

| Basis | Label |
|---|---|
| Measured on real humans | Measured |
| Tuned on the same 2 people | Measured (real recordings; the basis words keep the caveat) |
| Simulated benchmark, Simulated ablation | Simulated |
| Analytical physics | Simulated (a model calculation, not a reading from a person) |
| Planning estimate | Planning estimate |
| Anything else (for example "Unverified") | Not known |

## How to rebuild

```
python scripts/build_provenance_registry.py
python scripts/build_house_figures.py      # writes apps/neuroflow-desk/src/house/figures.{ts,css}
python scripts/build_neuroflow_deck.py
python scripts/build_architecture_deck.py
python scripts/build_neuroflow_booklet.py
cd apps/neuroflow-desk && npm run build && cd ../..
python scripts/build_public_site.py        # also copies vendor/house-kit to site/house-kit
```

The PDFs are printed by Chromium from the served site (`site/`), with the self-hosted fonts loaded and print media on;
deck pages use the slides' own 1600 x 900 page size, and the booklet prints on Letter.

## Known gaps

- Text inside the scaled slides and inside drawings is drawn at slide size, so on a phone it is small. The PDF keeps it full size.
- A few existing sentences run past 25 words (kit words guard). They are existing copy and were not rewritten.
- The repo has no banned-terms list yet, so the kit's terms guard was not run.
