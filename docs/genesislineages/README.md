# Genesis Lineages

[Open the interactive visualization](https://basicsofthebible.org/genesislineages/) · [Project page](https://basicsofthebible.org/projects/genesislineages/)

Genesis Lineages compares the recorded lifespans and named-son relationships of 20 Genesis patriarchs from Adam through Abraham. The original genealogy visualization was developed for the [Interactive Timeline of Bible History](https://basicsofthebible.org/projects/interactivetimeline/) in 2007. The genealogy appendix survives in the [published timeline PDF](https://basicsofthebible.org/assets/pdfs/InteractiveTimelineOfBibleHistory.pdf#page=10). A [2017 Tableau Public visualization](https://public.tableau.com/views/GenealogyofthePatriarchsinGenesisfromAdamtoAbraham/PatriarchLineagesinGenesis) adapted the genealogy for interactive use.

[![Combined light-mode figure with the lifespan timeline, lollipop chart and scatterplot](graphics/genesis-lineages-combined-light.svg)](graphics/genesis-lineages-combined-light.svg)

## Data sources

The genealogy data is based on the original [*Interactive Timeline of Bible History*](https://basicsofthebible.org/projects/interactivetimeline/) from 2007, incorporating revisions made for the 2017 Tableau visualization and the 2025 update of the [*Timeline of Biblical Events*](https://basicsofthebible.org/tbe/).

The dataset contains patriarch names, generation order, lineage relationships, lifespans, chronology, and Scripture. The working dataset covers Adam through Joseph. The interactive visualization covers Adam through Abraham and includes Isaac as Abraham’s named son.

## Chronology

The genealogies in Genesis 5 and Genesis 11:10–32 provide the basis for calculating patriarch lifespans and intervals between generations. The accounts of Abraham, Isaac, Jacob, and Joseph provide additional chronological information. The chronology uses the values Scripture directly records for a given event and distinguishes them from calculations, historical assumptions, and traditional estimates.

Absolute dates in the underlying data are back-calculated using the assumptions described in the original timeline appendix, with minor revisions in 2017 and 2025. The chronology uses the early date of 1446 BC for the Exodus, derived from 1 Kings 6:1 and a proposed date of 966 BC for the fourth year of Solomon’s reign. Under the assumptions of the original chronology, Exodus 12:40 places Jacob’s entry into Egypt 430 years earlier.

The resulting BC dates are approximate. The interactive visualization displays relative years after Adam. For background, see the [*Interactive Timeline of Bible History in Perspective of World History*](https://basicsofthebible.org/projects/interactivetimeline/) and its [chronology appendix](https://basicsofthebible.org/assets/pdfs/InteractiveTimelineOfBibleHistory.pdf#page=9).

## Data downloads

| Format | Description |
| --- | --- |
| [JSON](https://basicsofthebible.org/genesislineages/data/genesis_lineages.json) | Structured genealogy data, chronology, and Scripture |
| [CSV](genesis_lineages.csv) | Tabular genealogy data for spreadsheets and other visualization tools |

The CSV preserves the two alternative absolute chronologies as signed years, with negative numbers indicating BC. The endpoint column identifies Enoch’s endpoint as “taken.”

## Visualization and interaction

| Visualization | Description |
| --- | --- |
| Patriarch lifespans | Shows lifespans, overlapping generations, and the births of named sons. |
| Lifespan by generation | Compares the lifespans of successive patriarchs. |
| Bubble chart | Compares total lifespan with the years lived after the named son’s birth. Bubble size represents the patriarch’s age at that birth. |

Selecting a patriarch in any chart or in the data table highlights the corresponding entries and reveals the associated genealogy information and Scripture passage. The visualization supports desktop and mobile devices, with light and dark viewing modes.

[Explore Genesis Lineages](https://basicsofthebible.org/genesislineages/)

- [Lifespan by generation, dark SVG](graphics/genesis-lineages-lifespan-by-generation-dark.svg)
- [Years lived after the named son’s birth, light SVG](graphics/genesis-lineages-years-lived-after-named-sons-birth-light.svg)

## Sources and attribution

The genealogy draws on chronologies described in *Halley’s Bible Handbook* and *The Ryrie Study Bible*. The 2017 Tableau visualization credits the [World English Bible (WEB)](https://worldenglish.bible/), which is public domain.

Original design and content by Shawn Handran, [basicsofthebible.org](https://basicsofthebible.org/), licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/).
