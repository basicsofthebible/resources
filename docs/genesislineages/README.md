# Genesis Lineages

[Open the interactive visualization](https://basicsofthebible.org/genesislineages/) · [Project page](https://basicsofthebible.org/projects/genesislineages/)

Genesis Lineages compares the recorded lifespans and named-son relationships of 20 Genesis patriarchs from Adam through Abraham. The original genealogy visualization was developed for the [Interactive Timeline of Bible History](https://basicsofthebible.org/projects/interactivetimeline/) in 2007. The genealogy appendix survives in the [published timeline PDF](https://basicsofthebible.org/assets/pdfs/InteractiveTimelineOfBibleHistory.pdf#page=10). A [2017 Tableau Public visualization](https://public.tableau.com/views/GenealogyofthePatriarchsinGenesisfromAdamtoAbraham/PatriarchLineagesinGenesis) adapted the genealogy for interactive use.

[![Combined light-mode figure with the lifespan timeline, lollipop chart and scatterplot](graphics/genesis-lineages-combined-light.svg)](graphics/genesis-lineages-combined-light.svg)

## Data sources and normalization

The authoritative source for this edition is the March 2025 workbook **Adam-Abraham Updated 3-2025.xlsx**, part of the [Timeline of Biblical Events](https://basicsofthebible.org/tbe/) update. Its genealogy draws on chronologies described in *Halley’s Bible Handbook* and *The Ryrie Study Bible*. Earlier workbook editions, the published timeline and the legacy Tableau visualization were used for historical comparison. The exact workbook connection for Tableau remains unconfirmed.

The normalization records stable person identifiers, generation order, named-lineage relationships, workbook chronology and Scripture. It distinguishes saved elapsed births and spans from calculated markers and retains source discrepancies. The working genealogy covers Adam through Joseph. The validated browser projection covers Adam through Abraham and retains Abraham’s reference to Isaac as the named son. Read the [JSON served by the authoritative application](https://basicsofthebible.org/genesislineages/data/genesis_lineages.json) to inspect the exact records. Its release SHA-256 is `cbe392091b6d6de9060b1872b23d145a790d82e720abb38bff7f9a641d396f82`. The workbook and working data remain source material.

| Field or decision | How it is used |
| --- | --- |
| Elapsed births and endpoints | The lifespan bars display the saved workbook elapsed series in years after Adam. The alternative workbook BC chronologies remain in the JSON as source evidence. The charts use the elapsed series. |
| Modeled birth marker | The workbook adds the named-son age to the parent’s elapsed birth. Peleg’s marker is **1787** after Adam and Reu’s separately recorded birth is **1789**. The chart preserves both workbook inputs. |
| Modeled named-son ages | Noah’s age at Shem’s modeled birth is **502**, and Terah’s age at Abraham’s modeled birth is **130**. The selected passages contain ages **500** and **70** in verses that name three sons. The visualized ages follow the modeled relationships. |
| Enoch’s endpoint | An open marker and the label “Taken” reflect the recorded distinction. Other lifespan endpoints use the ordinary bar ending. |
| Calendar-date comparisons | Earlier printed endpoints for Noah span 948 years when combined across panels, versus the internally consistent 950-year workbook spans. The printed Flood range and the chronology implied from selected ages are also recorded separately. This edition uses the workbook elapsed chronology for plotting. |

## Charts and interaction

The standalone site uses HTML, CSS and JavaScript. It reads a relative JSON asset and draws native SVG marks and labels. The timeline shares a years-after-Adam axis. The lollipop chart shows lifespan by generation. The bubble chart plots lifespan against years lived after the named son’s birth. Circle area represents the patriarch’s modeled age at that birth.

The mobile-first layout stacks the summary charts at smaller widths and redraws chart geometry when the container changes width. Pointer, keyboard and touch interactions link selection across all three charts and the exact-values table. The selected patriarch’s Scripture passage appears in a persistent details panel. Hover tooltips and the About dialog are temporary and preserve that selection. Light is the initial theme and the browser remembers an explicit choice.

| Lineage | Light | Dark |
| --- | --- | --- |
| Adam–Noah | `#336699` | `#6795C2` |
| Shem–Abraham | `#990000` | `#FFCC00` |

- [Lifespan by generation, dark SVG](graphics/genesis-lineages-lifespan-by-generation-dark.svg)
- [Years lived after the named son’s birth, light SVG](graphics/genesis-lineages-years-lived-after-named-sons-birth-light.svg)

## Scripture and attribution

The details panel preserves the workbook’s chapter labels and quotations verbatim. The historic Tableau export credits the [World English Bible (WEB)](https://worldenglish.bible/), which is public domain. The workbook cells do not identify a translation edition. Comparison with current WEB Classic found 17 matching selections after whitespace and verse-label normalization, with minor wording or punctuation variants in three selections. The transcriptions preserve those variants.

Original design and content by Shawn Handran, [Basics of the Bible](https://basicsofthebible.org/). Original content is licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). World English Bible quotations are public domain.

## Reproducing and validating the publication graphics

The export workflow starts with the validated browser JSON and the same chart renderers as the hosted visualization. It uses a fixed desktop viewport of 1440 × 1000 in local Microsoft Edge, with Arial measured before label placement. The export captures the unselected SVGs, converts computed chart styles into presentation attributes, carries the live labels and appropriate legend keys into standalone artboards, and drops the interaction layers. It produces light and dark individual and combined figures. The 16:9 Jekyll feature reuses the light timeline’s mark coordinates and adjusts only composition and typography. The [graphics manifest](graphics/manifest.json) records dimensions and checksums for the three figures provided here.

The G2 checks verified the source projection. Browser regressions covered chart geometry, both palettes, exact values and all 20 displayed Scripture passages, keyboard interaction, and touch-emulated layouts. The standalone SVGs were opened independently in Edge, imported into PowerPoint as pictures, and checked for editable text in Illustrator. A matching browser and font help reproduce the same label placement. Emulator and import results describe the tested environments. They are not an accessibility conformance statement or a guarantee for every Office version.
