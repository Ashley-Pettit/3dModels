# Pymble rock-bag seawall: visible upper row

This source patch adds an approximate 69.8 m curved row of mesh-covered stone bags seaward of the existing Pymble shared path. Both Explore hosts load the original procedural module. It preserves the current terrain, path, shelter/stock roof, vegetation, jetty and shore access; it is independent of the landward Pymble shelter draft #907. No renderer bundle or release selector changes.

## Sources, dates and rights

- [BobTanGo, Inverloch from above, December 2025](https://commons.wikimedia.org/wiki/File:Inverloch,_from_above._December_2025.jpg), captured 7 December 2025 11:46:14 +11:00, CC BY 4.0. Original SHA-256 `96c9ceb2a5b0904e4533787fefea706326490b5bf4b1e6f3450ef0d6ed98fd28`. Changes: original simplified upper-row geometry, estimated bag form/netting, colour and terrain fit. This module is CC BY 4.0; no source photograph or texture is embedded.
- [Bass Coast completion record](https://engage.basscoast.vic.gov.au/inverlocheastseawall): 70 m rock-bag wall completed 14 July 2022, protecting the BBQ/shelter/lawn. Factual identity/length check only; no Council photo or drawing is traced.
- [Cape to Cape adaptation actions compendium](https://www.marineandcoasts.vic.gov.au/__data/assets/pdf_file/0025/662506/Adaptation-actions-compendium.pdf), BMT, 13 January 2023, physical page 98: approximately 75 four-tonne bags in three layers. Factual corroboration; not an individual bag survey or instruction to invent hidden courses.
- Esri World Imagery/Vantor, capture 23 February 2025 (metadata object 6072276, 0.31 m resolution, **5 m stated absolute accuracy**). Level-18 tiles corroborate the visible curve, shelter and path. The level-19 responses were unavailable-data placeholders and were rejected. [Esri permitted vector creation/sharing uses](https://www.arcgis.com/sharing/rest/content/items/8e90a00a0a6845a49262e0b756f57a10/data) allow tracing/validation and public sharing of vector data; no raster tiles ship. The GeoJSON is the openly shared approximate vector alignment, with provider attribution retained.
- OpenStreetMap contributors, ODbL: existing shared path way 235753493; fresh bounded extract on 4 December 2026. No mapped seawall way was found in that bounded extract. The generalized Landsat coastline is not treated as an as-built wall.

## Alignment, estimates and gameplay limits

Native origin is longitude 145.73, latitude -38.637; east X uses 87072 m/degree, south Z 111008.5. The companion GeoJSON has the eight picked upper-row points, source grid and uncertainty. Relative picking allowance about 1-2 m is an estimate; it does not supersede the provider's 5 m absolute accuracy. The initial oblique-only solution had about 4 m withheld nearshore RMS and about 10 m tide-plane endpoint sensitivity. The independent aerial narrows relative placement without making the original panorama a survey.

Twenty-five visible bags, 2.16 m width, seam pattern, stone colours and 0.62 m crown above the existing rendered terrain are **visual estimates**. Only the broad visible upper row is authored. Ground samples at each surface vertex bury the lower skirt and follow existing terrain; no new terrain, retaining face, lower courses, foundations or tide-dependent geometry is supplied. The native generalized shoreline does not reproduce the photographed bank profile; this is an upper-row detail pass, not shoreline reconstruction.

The row is **visual-only**. It introduces no solid collider or walk-height surface because lower geometry is unknown. It is not claimed as a physically traversable or complete engineered seawall. The Jump to entry and tested walking corridor remain on the existing landward path. Do not infer a new beach access from the model. Human appearance/placement acceptance and physical phone acceptance remain open; draft/source acceptance is separate from merge and deployment.

Reproduction scripts, original private references, matched views, contact/clearance and actual control checks are recorded in the existing public-space inventory and the scoped Pymble wall receipt, outside the shipped payload. Preserve the baseline and candidate hashes with results.
