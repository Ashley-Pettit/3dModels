# 21–29 Hopetoun Street

| Address | Active Vicmap property PFI | Microsoft footprint suffix | Source mean-height estimate |
| --- | --- | --- | --- |
| 21 Hopetoun Street | 422048175 | `92f0751ea9fbf144` | 3.99 m |
| 23 Hopetoun Street | 5282543 | `e6fbba7ec4379169` | 3.95 m |
| 25 Hopetoun Street | 5282544 | `94f72af22c8bd4ed` | 3.30 m |
| 27 Hopetoun Street | 5282545 | `13ffd498c371ba71` | Not supplied |
| 29–31 Hopetoun Street | 5282546 | `7a0bdd7bc18abc2a` | 4.64 m |

[Vicmap Address and Property](https://www.land.vic.gov.au/maps-and-spatial/spatial-data/vicmap-catalogue/vicmap-property) are © State of Victoria, CC BY 4.0. [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) Australia tile `311223133`, release 12 November 2026, is CDLA-Permissive-2.0. The footprint prefix is `microsoft-311223133-`. Its imagery capture date is unknown. The cached 28 November 2026 OpenStreetMap building extract has no overlapping building outlines on these properties.

## Observations and fit

The open source provides roof envelopes and estimated mean heights, not measured walls or roof profiles. No. 21's outline overlaps the north parcel boundary: it is clipped just inside the parcel as an estimated positional adjustment. The other four outlines fall within their listed properties. The 29–31 parcel contains one complex Microsoft outline; this draft divides it into three approximate connected volumes with a single collision footprint. The [29–31 property record](https://view.com.au/property/vic/inverloch-3996/29-31-hopetoun-street/) does not establish the dwelling count, so the split is not a claim about it. The model uses original batched, vertex-coloured geometry, not image pixels.

The hipped roof profiles, ridge positions, inset walls, colours, illustrative glazing and rendered heights are provisional estimates. At No. 27, 3.95 m is the median of the neighbouring Nos. 23, 25 and 29–31 Microsoft estimates, not a measured height. The other heights use the source mean-height estimates to approximate eaves and ridges, not measured eaves. Storeys, entrances, windows, roof pitch, finishes, private approaches and concealed faces remain unverified; this pass does not introduce private drives or landscaping.

The polygon-to-centreline checks found these properties at least approximately 250 m from A’Beckett Street and 1.79 km from Norman Road. No part of either excluded road or its corner lots is changed. The existing No. 2 Hopetoun fit is unchanged.

Packed houses 903, 905, 907, 909, 910, 913, 916 and 918 overlap the fitted roofs and are retired by their exact centres. Overlaps for 910 and 913 are small, at approximately 5.0 and 0.93 square metres respectively; the remainder of each procedural shell has no independent replacement in this draft. Other packed houses, including 904, 908, 917 and 1510, are retained pending evidence about their ownership. An absent machine-detected roofprint alone does not establish that a rear structure is absent. No packed trees are retired. Roads, paths and existing ground are unchanged.

## Reference and gaps

[Esri World Imagery](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.7328,-38.6339&level=20) MapServer identify reports Vantor scene `6072276`, captured **23 February 2025**, at each of the five property locations. The imagery is a viewer reference only. October 2025 panorama identifiers have not been independently verified. Current roof outlines, facade details, exact heights and the dwelling split at 29–31 require reusable imagery or a permitted survey before release. Human visual acceptance is pending.
