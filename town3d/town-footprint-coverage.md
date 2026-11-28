# Inverloch building-footprint coverage

The footprint pass uses mapped roof outlines for the existing Explore model, whose WGS84 bounds are `[145.684, -38.668, 145.776, -38.606]`. The A’Beckett Street and Norman Road corridors and their authored scenes are excluded. The pass preserves 181 protected packed buildings, all 311 original mapped buildings and the order and style fields of the original packed entries.

| Placement | Count |
| --- | ---: |
| Existing procedural envelopes fitted to an outline | 481 |
| New envelopes where a distinct building was missing | 548 |
| Total packed envelopes after the pass | 6,260 |

All added or revised shells use the existing packed geometry and renderer. The importer fits rectangular envelopes, preserves local building orientation where possible and rejects conflicts with roads, mapped buildings, trees, protected areas and neighbouring shells. An existing house moves only if the source overlap or surveyed parcel supports the match and the new shape still covers most of its old ground pad. Heights from the source are estimates. Roof style, materials and facades still use the existing procedural approximation.

## Sources

| Input | Snapshot and licence |
| --- | --- |
| [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) | 5,067 machine-derived outlines from the [12 November 2026 Australia release, quadkey 311223133](https://bfppub.z5.web.core.windows.net/2026-11-12/global-buildings.geojsonl/RegionName=Australia/quadkey=311223133/part-00193-4b4e6876-7466-49a9-940f-834dab87ccde.c000.csv.gz). The licensing terms are in the [CDLA-Permissive-2.0 agreement](https://cdla.dev/permissive-2-0/). Local aerial capture dates are unknown. |
| [OpenStreetMap](https://www.openstreetmap.org/copyright) | 313 polygon and multipolygon outlines from the 28 November 2026 04:03 UTC Overpass snapshot, © OpenStreetMap contributors, ODbL. Prefer the mapped outline where it passes the placement checks. |
| [Vicmap Property Parcel](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) | Qualifying active lot polygons from the 28 November 2026 retrieval. The layer revision was 16 November 2026. © State of Victoria, CC BY 4.0. Parcel boundaries support matches without providing a building outline or a frontage appearance. |

Source datasets, the placement report and the map inventory are offline authoring inputs or outputs. The Explore download only changes the existing `town.json` request. At the measured gzip setting this file grows from 366,678 to 374,250 bytes (+7,572).

## Bayview Avenue school frontage

Two one-storey volumes at Inverloch Primary School, 17 Bayview Avenue, fill the missing street-facing frontage. The two [Microsoft outlines](https://github.com/microsoft/GlobalMLBuildingFootprints) are `microsoft-311223133-27ebed64238c5e58` and `microsoft-311223133-2f5bf9bdd90a9947` from the November 2026 data release. Their edges are supported by the [Vicmap Features of Interest building polygon](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-features-building-polygon) PFI `964962`, © State of Victoria, CC BY 4.0. The feature version in that layer was recorded in November 2025. The [school's 2024 event map](https://inverlochps.vic.edu.au/wp-content/uploads/2024/03/2024-03-12-Fete-Site-Map-PUBLIC-VERSION.pdf) and [VicRoads photograph from January 2014](https://www.mapillary.com/app/?pKey=183516683641439) identify the low frontage. The roof heights and materials use the existing renderer's one-storey approximation.

Eleven seeded tree trunks inside the two new footprints are hidden by the existing Explore clearance controls. Tree slots, the gap between the roofs, nearby roads, and the two excluded streets are preserved. No reference image ships with the model.

## Ullathornes Road access dwelling

One existing detached home on lot 2 PS520456 is now represented off Ullathornes Road. The [existing-conditions survey](https://hdp-au-prod-app-bass-engage-files.s3.ap-southeast-2.amazonaws.com/8417/5938/5866/Appendix_A1_-_Existing_Conditions_-_With_Buildings.pdf) and the [2026 public planning report](https://hdp-au-prod-app-bass-engage-files.s3.ap-southeast-2.amazonaws.com/8617/5938/5807/Planning_Report.pdf) corroborate the dwelling on the lot. The outline comes from [Microsoft's November 2026 release](https://github.com/microsoft/GlobalMLBuildingFootprints), `microsoft-311223133-7812012c7a4750ae`. [Vicmap Features of Interest](https://services-ap1.arcgis.com/P744lA0wf4LlBZ84/arcgis/rest/services/Vicmap_Features_of_Interest/FeatureServer/6) building point PFI `1260790` lies inside the outline and Vicmap Parcel PFI `123366884` contains it. © State of Victoria, CC BY 4.0. The existing one-storey residential renderer supplies approximate materials and roof form.

Two procedural trunks inside the house are hidden using the existing clearance control. This leaves the packed tree indices, the service access and the future subdivision layout outside the change.

## Inventory and reproduction

The inventory assigns each footprint centre to its nearest suitable model road or path. The 881 original road/path records contain 1,762 sides, of which six are excluded. The eligible sides include 378 with a new or refitted outline, 90 with original mapped footprints, 289 with a source outline to review, 129 with generated buildings and no nearby source outline, and 870 with no assigned building or outline. Some latter records are paths or open land. These counts describe proximity to a model centreline. Street-level confirmation of building appearance, land use and every access remains separate.

Use Python with Shapely 2.x for placement. Retain the original `town.json` at `a4efe3872765158fa6d89b4602f469de5c065a50` and supply the source layers as WGS84 GeoJSON. The Microsoft input may include a `heightEstimateM` property. The parcel input needs active lot status and a flag indicating road polygons. The inventory script itself only uses the Python standard library.

```sh
python tools/streetscapes/place_inverloch_buildings.py baseline.json candidate.json --osm osm.geojson --microsoft microsoft.geojson --parcels parcels.geojson --report placements.json
python tools/streetscapes/coverage_inventory.py baseline.json candidate.json coverage.geojson --placements placements.json
```

The placement report records source identifiers, accepted slots and reasons for rejected proposals. The coverage GeoJSON preserves both sides of every original road and checks that the map projection, original road data, original mapped buildings and original packed style fields stayed intact.

## Optional tree relocation pass

Reproduce the second pass from the same original baseline and the three source snapshots above by adding `--relocate-blocking-trees` to the placement command. The importer completes the first pass before reconsidering tree-blocked outlines. It moves only a single packed, procedurally seeded trunk per accepted outline, with a margin inside both the source outline and the fitted shell. The new trunk needs a clear position within six metres on the same unambiguous active Vicmap parcel. Building and road offsets, neighbouring trunks and the two protected corridors constrain the destination. The report records each original and revised position and the reason when a move is declined.

This pass retains the 1,029 accepted first-pass placements and moves 67 of the 46,704 packed trunks while retaining their indices, species and heights. It adds 21 refits and 46 new envelopes. The resulting packed map has 6,306 envelopes and measures 374,829 bytes at gzip level 6, 579 bytes above the first-pass map. The tree slots come from the procedural vegetation generator in the canonical Inverloch source. The relocated positions are model adjustments guided by the sourced building outlines and parcel boundaries.

## Four refits with local ground detail

Ripple Drive (slot 2262), High Street (1461), Toorak Road (258) and Abbott Street (3600) use revised outlines from the same Microsoft snapshot. The High Street refit meets the original driveway, and the other three have no original driveway endpoint linked to their slabs. The original driveway positions and full-precision pads can be reproduced from the [first Inverloch painter](https://github.com/Ashley-Pettit/ai-forge/tree/edf393c01c49317a284c5d0df04bbb5d8a6607c0/scripts/inverloch), the OSM snapshot from 11 November 2026 at 06:30 UTC and the two elevation layer requests in its download script.

To reproduce the crops, keep every original driveway and substitute the four current packed outlines in the painter's slab pass. Apply the resulting RGB differences over the decoded base textures. The eight lossless WebP files include full and low-resolution variants, with 15,428 bytes of full crops and 4,548 bytes of low crops. They use the existing two-slot detail stream and its 25 m edge blend, with a single extra crop at each sampled site. At distant aerial heights the base atlas supplies the ground. The local High Street check confirmed the prior occupied point cleared, the refitted point gained collision, and the original A’Beckett and Norman detail remained available.

## Mountain Ash Close vacant lots

Ray White Inverloch listed [1](https://raywhiteinverloch.com.au/properties/residential-for-sale/vic/inverloch-3996/land/3044762), [12](https://raywhiteinverloch.com.au/properties/residential-for-sale/vic/inverloch-3996/land/3317560), [16](https://raywhiteinverloch.com.au/properties/residential-for-sale/vic/inverloch-3996/land/2939788) and [17 Mountain Ash Close](https://raywhiteinverloch.com.au/properties/residential-for-sale/vic/inverloch-3996/land/3317562) as build-ready land when checked on 28 November 2026. Their linked property price statements were prepared on 1 October 2026. The [Vicmap Address](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-address-address-point) points match four active [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcels, with PFIs 451967110, 451967101, 451967099 and 451967094 respectively. © State of Victoria, CC BY 4.0. Each parcel fully contains one selected unchanged procedural shell and has no intersecting source footprint of 4 m² or more in the town's outline sources.

Both Explore hosts use small centre masks to hide slots 4941, 5623, 5626 and 5628 and their collision blockers while retaining the packed indices. The original painter reproduced the colour change for the existing slabs and contact shadows, including the seeded driveways owned by the two removed shells at 12 and 16. The 13,116-byte full and 4,352-byte low-resolution crops group the four edits into one streamed detail area. The broad atlas supplies the ground beyond the detail stream's range.

## Chelsea Square house and shed

The Vicmap address point for 12 Chelsea Square links directly to parcel PFI 52557406, Lot 63 PS331050. Vicmap Address and Vicmap Property are © State of Victoria, CC BY 4.0. The [selling agent's October 2024 listing](https://www.realestate.com.au/sold/property-house-vic-inverloch-146258816) describes a dwelling and substantial shedding served by side access. The two [Microsoft roof outlines](https://github.com/microsoft/GlobalMLBuildingFootprints) from the November 2026 snapshot define their placement. The main house uses `microsoft-311223133-166eb29fd182cec2` and the detached shed uses `microsoft-311223133-066e716fa6ec442b`. The [property record](https://www.realestate.com.au/property/12-chelsea-sq-inverloch-vic-3996/) supplies the one-storey count. The native roof profile and walls approximate the roof-outline evidence. Exact door and driveway locations remain unverified.

The existing centre masks suppress generated house slot 1937 and the single procedural trunk within the sourced main roof. Shed slot 1938 retains its appearance settings. A local 121.25 m terrain detail replaces the old pads and ground shadow using the recovered painter, with pixel changes kept within the lot. The current detail stream loads one variant nearby, 4,486 bytes standard or 1,358 bytes low resolution.

This change shares the `town.json` and `detail.json` manifests with other Inverloch footprint edits. When combining independent patches, retain both sets of new records and regenerate each wrapper's tokens from the first eight hexadecimal digits of the SHA-256 of each final file. The exact standalone `town.json` SHA-256 is `c64811345498f5c0bd63ec65aeaab38c24e7cb073c7537a7dacdcceef1d73c1a` and `detail.json` SHA-256 is `efacfe60d78b7539b1de7f07bd3da6a5f3058e7d69529a2c7772ed5b244078a2`.

## Broadbeach Inverloch Health Club

The [operator](https://www.inverlochhealthclub.com.au/contact) identifies the club at 5 Lindsey Close. The [August 2023 Broadbeach Design Guidelines](https://static1.squarespace.com/static/67ad262158155458e2511938/t/67b7d2cf204bd662b2aeacdd/1740100389523/Broadbeach%2BDesigm%2BGuidelines%2BAugust%2B2023.pdf#page=11) show the existing gym and restaurant adjoining the pool, shared access and tennis court. The approved address entrance (Vicmap UFI 868731600) is at the west roof edge. The 1,363 m² outline uses Microsoft detection `microsoft-311223133-cda4d690c92bb510` from the November 2026 snapshot. Vicmap Features of Interest building PFI 1206751 covers 91% of that outline, and active Vicmap Property parcel PFI 459456009 contains it. Vicmap data © State of Victoria, CC BY 4.0. The native commercial shell approximates the building massing.

Centre masks suppress three generated shells and six seeded trees at the footprint. The recovered painter removes the three obsolete slabs and their contact shadows in one local terrain detail. The edit preserves the existing driveway paint and confines colour changes to the parcel outside the mapped access surfaces. One variant streams nearby, 6,000 bytes in full resolution or 1,864 bytes in low resolution.

## 10 Bennison Way vacant lot

The [Ray White listing](https://raywhiteinverloch.com.au/properties/residential-for-sale/vic/inverloch-3996/land/2824759) and its [property price statement prepared on 2 October 2026](https://rw-media.s3.amazonaws.com/propertyattachments/2824759-1790921432-105936-10-bennison-way-inverloch-vic-3996-pps-02102026.docx.pdf) identify this parcel as vacant land. The [Vicmap Address point](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-address-address-point) falls within active [Vicmap Property parcel](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) PFI 432025001, Lot 94 PS838435. The mapped parcel is 635.9 m², consistent with the statement's 636 m². Vicmap data is © State of Victoria, CC BY 4.0.

One 0.16 m centre mask suppresses the generated house and collision at packed slot 5608. The original painter supplies the ground correction for its slab, contact shadow and single seeded driveway. The correction covers the lot and that driveway's unpaved approach. Existing pavement and adjacent parcels retain their original ground samples. One crop loads nearby, 3,730 bytes standard or 1,202 bytes low resolution. Both wrappers use the first eight digits of the merged `detail.json` SHA-256 when combining independent detail changes.

## Inverloch Coast Care Community exterior

The one-storey building at 119 Cashin Street uses Microsoft outline `microsoft-311223133-809760cf5a0b4feb` from the November 2026 snapshot. Vicmap Features of Interest building PFI `967352` corroborates 5,222.72 m² of the outline. The operator shows a low brick exterior with green roof forms and an open-sided covered arrival area. The native shell uses a solid exterior ring and a flat parapet. The arrival corridor is open to the sky, and the native roof spans the internal courtyards. [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) · [Vicmap Features of Interest, CC BY 4.0](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-features-building-polygon) · [Opal HealthCare's public exterior imagery](https://www.opalhealthcare.com.au/residential-aged-care/inverloch-coast)

The 6,116.96 m² mapped row adds coverage on side `inverloch-road-52541e43900eefa82ede-left`. Clipping and decimetre packing leave at least 1.125 m between the shell and the existing driveway surface. The existing driveway surface and its two-way route stay clear. The approximate floor meets the arrival grade, with up to about 2 m of terrain variation across the rest of the footprint. Twenty-two 0.16 m masks hide only procedural trunks inside both source outlines and preserve their seeded indices. [Mapped driveway](https://www.openstreetmap.org/way/563756116)

## Second mapped dwelling off Ullathornes Road

Lot 1 PS520456E, shown as No. 1/70 on the [Bass Coast existing-conditions plan](https://hdp-au-prod-app-bass-engage-files.s3.ap-southeast-2.amazonaws.com/8417/5938/5866/Appendix_A1_-_Existing_Conditions_-_With_Buildings.pdf), contains the 420 m² Microsoft roof `microsoft-311223133-b545336276ee3086`. Registration against six parcel corners from Vicmap Property, PFI 123366876, confirms a shared outline area of about 346 m² and centre separation under two metres. The [council's current planning exhibition](https://engage.basscoast.vic.gov.au/nesci-court-inverloch) separately documents detached dwellings on these lots. The Microsoft outline is the geometry source. Vicmap Property is © State of Victoria, CC BY 4.0.

Use the one-storey native envelope and suppress one procedural trunk inside the roof. The same driveway side as the Lot 2 dwelling gains a second verified roof. The new envelope is more than 18 m from the nearest roadway edge. Its facade and roof profile use the native house treatment.

## 8 Mangrove Drive vacant lot

The [Stockdale & Leggo listing](https://www.stockdaleleggo.com.au/listing/8-mangrove-drive-inverloch-vic-3996-45564/) was active when checked on 28 November 2026. Its [28 September 2026 property price statement](https://au-crm.cdns.rexsoftware.com/app/livestore/accounts/3473/listings/4048249/documents/MANG8_PPS_28-09-2026_da7e-8ea2-70b1-d93e-59a1-d56e-8623-d075_20260930112124.pdf) records vacant land and 606 m². The [Vicmap Address point](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-address-address-point) falls within active [Vicmap Property parcel](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) PFI 429177192, Lot 908 PS821924, which measures approximately 605 m². Vicmap data is © State of Victoria, CC BY 4.0.

A centre mask suppresses the generated house and collision at slot 5583. The recovered painter supplies the correction for its slab, shadow and one seeded driveway within the lot and the driveway's unpaved approach. The existing detail stream loads one 3,418-byte standard or 1,064-byte low-resolution crop nearby. Adjoining parcels use their original ground samples.

## 3 Radiata Place aerial footprint

The [January 27, 2026 Esri World Imagery / Vantor Vivid scene](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.69736205,-38.64304665&level=20) shows an approximately 268 m² roof inside [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel PFI 131700408. [Vicmap Address](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-address-address-point) point PFI 131700412 identifies the lot as 3 Radiata Place. Vicmap data is © State of Victoria, CC BY 4.0. The scene (object 6072300) has 0.34 m source samples and 5 m reported geolocation accuracy. The [attributed eaves trace](../tools/streetscapes/3-radiata-place-2026-01-27-manual-roof.geojson) is an offline authoring file, manually digitized in ArcGIS Online Map Viewer under the [World Imagery digitizing terms](https://www.arcgis.com/sharing/rest/content/items/8e90a00a0a6845a49262e0b756f57a10/data).

The renderer uses a 222 m² wall approximation inset by 0.7 m from the traced eaves, with 0.41 m and 0.59 m model clearance to the two retained neighbouring envelopes after packing. The one-storey height and facade are model approximations. Two 0.16 m centre masks suppress the seeded house at slot 5294 and the tree at slot 41747. The original packed slots are retained.

The recovered historical painter removes the old slab and the masked tree shadow and paints the replacement pad. The prior procedural driveway remains in place, ending about 2.1 m from the modeled wall. The entrance location remains unverified. The parcel-clipped correction leaves the sample colours of the original driveway and both adjacent pads unchanged. One crop loads nearby, 3,844 bytes standard or 1,176 bytes low resolution.

## 13 Radiata Place aerial footprint

Six manually traced eaves vertices from the [January 27, 2026 Esri World Imagery / Vantor Vivid scene](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.69639276,-38.64337113&level=20) describe a roof of approximately 228 m². [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel PFI 131700365 contains the trace. [Vicmap Address](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-address-address-point) property PFI 131700368 identifies the lot as 13 Radiata Place. Vicmap data is © State of Victoria, CC BY 4.0. The [offline trace](../tools/streetscapes/13-radiata-place-2026-01-27-manual-roof.geojson) was digitized in ArcGIS Online Map Viewer under the [World Imagery digitizing terms](https://www.arcgis.com/sharing/rest/content/items/8e90a00a0a6845a49262e0b756f57a10/data). Scene 6072300 has 0.34 m source samples and 5 m reported geolocation accuracy.

The renderer uses a 182 m² wall approximation inset by 0.7 m from the traced eaves. The one-storey height, roof form and facade are model approximations. One 0.16 m centre mask suppresses the seeded house and collision at packed slot 5704. All trees are retained. The site remains assigned to the left side of the Inverloch–Wonthaggi Trail by the nearest-centreline inventory. The real driveway alignment is unverified, and the historical painter’s procedural Toorak Road spur remains in place.

The parcel-clipped ground correction removes the obsolete pad and paints the revised one. Trail and driveway samples retain their original colour. The edge overlap with the 3 Radiata Place crop contains identical base-colour samples at both resolutions. The existing detail stream uses one new 3,828-byte standard or 1,268-byte low-resolution crop nearby.

## 27 Estuary View house and workshop

The [23 February 2025 Esri World Imagery / Vantor scene](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.760396,-38.62969&level=21) shows the principal house and detached workshop in [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel PFI 425873850. The [attributed offline eaves vectors](../tools/streetscapes/27-estuary-view-2025-02-23-manual-eaves.geojson) were captured manually in ArcGIS Online Map Viewer under the [World Imagery digitizing terms](https://www.arcgis.com/sharing/rest/content/items/8e90a00a0a6845a49262e0b756f57a10/data). Scene 6072276 has 0.31 m source samples and 5 m reported geolocation accuracy. Vicmap data is © State of Victoria, CC BY 4.0. The [agent's listing and plan](https://www.realestate.com.au/property-house-vic-inverloch-150968432) corroborate the building uses and eastern driveway.

Native building rows approximate the house and workshop walls at 238 m² and 50 m². The renderer estimates roof form, height and facades. The open-sided carport and small utility shed remain unmodeled because their roof boundaries could not be resolved. Three 0.16 m centre masks suppress the seeded shells and collision at packed slots 4758, 4759 and 4760 on lawn or vegetated ground.

The recovered painter corrects the prior pads and the two obsolete driveway spurs inside the verified parcel. All public-road-reserve, existing eastern driveway, western water tank and hedge samples retain their original colours. The existing detail stream loads one 6,914-byte standard or 2,156-byte low-resolution crop nearby.

## 16 Albatross Drive aerial footprint

Eight manually traced eaves vertices describe a 234 m² stepped roof in the [13 May 2025 Esri World Imagery / Vantor Vivid view](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.7069816933113,-38.63109054261611&level=20). The image reports 0.34 m source resolution and 5 m positional accuracy. [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) places the complete trace inside active parcel PFI 424781294. Active [Vicmap Address](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-address-address-point) feature PFI 424781269 identifies 16 Albatross Drive. Vicmap data is © State of Victoria, CC BY 4.0. The [source trace](../tools/streetscapes/16-albatross-drive-2025-05-13-manual-eaves.geojson) was drawn in ArcGIS Online Map Viewer under the [World Imagery digitizing terms](https://www.arcgis.com/sharing/rest/content/items/8e90a00a0a6845a49262e0b756f57a10/data).

The 177 m² native wall outline is inset by about 0.95 m and clears the parcel boundary by at least 1.38 m. The one-storey height, roof profile and facade use the native house approximations. A 0.16 m centre mask retires the procedural shell and collision at slot 1857. Both the traced roof and the original shell belong to the same recorded side of Albatross Drive. The real driveway outline and the small feature west of the roof remain unverified.

An isolated run of the original ground painter removes the displaced slab and contact shadow, then places contact paint under the reconstructed shell. The composited correction and its bilinear support stay inside the active parcel and clear the existing roadway. The shared atlases and existing detail patches retain their bytes. Each preset requests one nearby lossless ground crop, at 3,692 bytes standard or 2,744 bytes mobile.

## Indoor facilities at BIG4 Inverloch Holiday Park

Three missing building envelopes on the west side of the modeled Action Court service lane at 2 Cuttriss Street use the [operator's November 2026 park map](https://cdn.sanity.io/files/06scyj92/production/5c4e72ee117cdbda3ed2bef6424a52634ede85ca.pdf) for identification and the 23 February 2025 aerial for independent location checks. The pool and amenities/camp kitchen use the [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outlines `microsoft-311223133-bc89fc9e4e43337a` and `microsoft-311223133-707125922151e271`. The splash building uses [four manually captured eaves points](../tools/streetscapes/ingenia-inverloch-splash-park-2025-02-23.geojson) from Esri/Vantor scene 6072276, 0.31 m image samples and 5 m reported positional accuracy. The attributed source vector records the [Esri digitizing terms](https://www.arcgis.com/sharing/rest/content/items/8e90a00a0a6845a49262e0b756f57a10/data) and stays outside the runtime build.

The native one-storey walls are inset from the eaves by approximately 0.55 m for the splash park and amenities, and 1.05 m for the pool to retain clearance to the neighbouring cabin. All three sit inside active Vicmap Property parcel PFI 135716645 (© State of Victoria, CC BY 4.0). The modeled service lane, cabins, trees and ground are retained. Roof styles, façades and entrances remain approximate.

## Lodging on the existing RACV Inverloch Resort loop

Six missing lodging envelopes on the existing internal roads at 70 Cape Paterson–Inverloch Road are corroborated by the [RACV resort operator map](https://web.archive.org/web/20230923082045id_/https://www.racv.com.au/content/dam/racv/documents/resorts/inverloch/maps/Directions-to-RACV-Inverloch.pdf) and the [27 January 2026 Vantor LG03 aerial](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.68518,-38.64820&level=19), scene 6072300. Five are the existing Melaleuca Villas group (306–310) and one is in the Mia Mia Cabin group (210–215). They sit within active Vicmap parcel PFI 5285281. This pass covers the existing lodging loop, away from the hotel expansion site identified in the [operator's November 2026 update](https://www.racv.com.au/content/dam/racv-assets/documents/travel-experiences/club/highlights/november-highlights-2026.pdf).

Geometry uses the [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outlines from quadkey 311223133, with suffixes `385bab59f6795a67`, `3e70dc649e932b70`, `6bc792bbc9c650ac`, `d21b573954e0d8ea`, `fec7938050cc74d5` and `5d6565ae635586e5`. Inset one-storey envelopes have at least 1.65 m modeled clearance to the closest road. One precise centre mask hides a seeded trunk that would penetrate the corroborated roof. Existing routes, other trunks, cabins and ground textures are retained. The native roof, cladding, eaves projections and decks remain approximate.

## 9 Nesci Court house

The one-storey main house uses the [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outline `microsoft-311223133-514975a2e7e0528e` from the November 2026 release under [CDLA-Permissive-2.0](https://cdla.dev/permissive-2-0/). The [30 July 2020 existing-conditions survey](https://hdp-au-prod-app-bass-engage-files.s3.ap-southeast-2.amazonaws.com/8417/5938/5866/Appendix_A1_-_Existing_Conditions_-_With_Buildings.pdf) places the house on Lot 2 PS525133D. Its house outline overlaps about 238 m² of the 272 m² Microsoft roof after registration against the four active [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel corners at PFI `103205761`. The [13 May 2025 Esri World Imagery view](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.71083777,-38.62787557&level=19) corroborates the main roof. The [2025 selling agent’s description](https://www.realestate.com.au/sold/property-house-vic-inverloch-147009616) confirms the main house and covered alfresco as well as a separate workshop and high-clearance carport. Vicmap Property is © State of Victoria, CC BY 4.0.

A 0.85 m inset of the roof yields a 215 m² main wall outline. The roof profile, walls and single-storey height use the existing native house treatment. The western roof group remains pending an exterior view or plan that distinguishes its enclosed workshop from its open carport. Two 0.16 m centre masks retire procedural slots `3659` and `3663` and their collision.

The original painter replaces those two slabs and their contact shadows with contact paint under the reconstructed house. The parcel-clipped detail preserves the western roof area, the existing roads and five nearby painted approach corridors. The shared ground atlases stay in use, with one nearby lossless crop at 9,108 bytes standard or 7,296 bytes low.

## 16–18 Jazmine Court house

The main house uses [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outline microsoft-311223133-3cd95539cb7fe61a from the November 2026 Australia release. The [13 May 2025 Vantor aerial](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.70487496,-38.63525576&level=20), scene 6072283, and the [March 2025 selling-agent gallery](https://soho.com.au/properties/sold/16-18-jazmine-court-inverloch-vic-3996-australia) corroborate the house and garage approach. The outline lies within [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel PFI 124897994. Vicmap data is © State of Victoria, CC BY 4.0.

A 0.65 m eaves inset yields a 300 m² one-storey wall approximation. A 0.16 m centre mask retires the seeded house at slot 3725. The neighbouring slot 3723 and both existing driveway alignments remain. The roof and façade use the native approximation. The covered deck and secondary shed await a clear outline.

The exact old slab fits beneath the new walls, and its baked shadow extends outside. The local lossless patch trims that exposed shadow while preserving the western garage forecourt, both drives, roadway and path colours, and the ground outside the active lot. One nearby detail crop transfers 2,572 bytes standard or 850 bytes low resolution.

## Main house at 10 Jazmine Court

The [13 May 2025 Esri World Imagery aerial](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.70481038,-38.63570137&level=19) corroborates the [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outline `microsoft-311223133-cb535774fcbd8f06` on active Vicmap Property parcel `124898018` (© State of Victoria, CC BY 4.0). The [selling agent’s December 2021 archive](https://www.ratemyagent.com.au/property/10-jazmine-court-inverloch-vic-3996-162mo) describes a main home with an attached garage and workshop. The small detached garden shed has no confirmed perimeter here.

The model uses a 348 m² one-storey envelope inset by 1 m from the 438 m² eaves polygon. The source aerial shows a dark hipped roof. Its profile, colour and façade use the renderer’s existing estimates. The western service approach, nearby footpaths, neighbouring shells, seeded vegetation and ground are preserved.

## 4 Spinosa Drive vacancy

The [seller’s listing and frontage photos](https://www.domain.com.au/4-spinosa-drive-inverloch-vic-3996-2020925957) and the [23 February 2025 Esri World Imagery view](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.745535,-38.627364&level=20) show vacant Lot 298 PS820135. The active [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel PFI is 427646064. Vicmap Property is © State of Victoria, CC BY 4.0. One 0.16 m centre mask clears the seeded house and collision for slot 5303.

The nearby Mountain Ash ground detail now includes the recovered pad correction inside the parcel. The expanded crop preserves the Mountain Ash correction pixels at the original sample positions. The eligible part of the synthetic approach inside the lot is also cleared.
The remaining painted spur in the road reserve is offset from the real concrete crossing shown in the seller’s photos. The footpath, crossing, asphalt lane and neighbouring lots retain their existing ground.

## 12–14 Jazmine Court house

The main house uses [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outline `microsoft-311223133-d102244f9638e99a` from the November 2026 Australia release. It falls within active [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) parcel PFI `124898002`. Vicmap data is © State of Victoria, CC BY 4.0. The [13 May 2025 Vantor aerial](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.70482543,-38.63544156&level=20), scene `6072283`, shows the tan hip roof and the turn from the west service lane. The [adjacent listing's aerial](https://cribflyer-pdf.s3.us-west-1.amazonaws.com/57653/documents/65051.pdf#page=2) corroborates the continuous roof above the generated trunk and the pale paved entrance. That photo is undated and serves as visual corroboration.

A 0.65 m eaves inset gives a 350 m² one-storey wall approximation. A 0.16 m centre mask suppresses packed trunk 38870 under the roof while retaining that index and the neighbouring trees. The native building style approximates roof and wall colours. The west service lane stays open in the model. The pale private entrance, small structures and pool remain outside this footprint pass.

The recovered original painter shows the seed's strongest residual shade within or immediately beside the new roof. It reads as wall shade in the matched overhead view. Both original ground textures remain byte-identical and this site adds no detail download.

## Western building at 139 Albert Ruttle Drive

Three adjacent western roof planes visible in the [27 January 2026 Vantor aerial](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.69051795,-38.63360235&level=19) corroborate [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outline `microsoft-311223133-bd2d142c6000dc7a`. It lies inside active Vicmap Property parcel PFI `52935637` (© State of Victoria, CC BY 4.0). The native wall is inset approximately 0.7 m and stays about 5.9 m clear of the closest modeled drive edge.

The western volume uses the existing one-storey height, roof and façade estimates. The eastern detached roof already has a model footprint. The eastern dark roof and the round tank remain outside this pass. The pale circular access lane and seeded vegetation are preserved.

## 40 Pearsalls Road house

The main red-roof volume uses [Microsoft Global ML Building Footprints](https://github.com/microsoft/GlobalMLBuildingFootprints) outline microsoft-311223133-951a88e9f906dfb0 under [CDLA-Permissive-2.0](https://cdla.dev/permissive-2-0/). The [13 May 2025 Esri World Imagery view](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.6988859,-38.61825536&level=20) shows the main roof and gravel approach on Lot 2 LP117874, active [Vicmap Property](https://discover.data.vic.gov.au/en_AU/dataset/vicmap-property-parcel-polygon-with-parcel-detail) PFI 5287899. Vicmap Property is © State of Victoria, CC BY 4.0. The manually observed eaves corroborate 94% of the Microsoft area.

The intersection of the two roof outlines is inset by 1.2 m for a conservative 250 m² main envelope. It clears both the modelled 2.8 m lane and the visible gravel approach by about 3 m. Height, roof profile and wall finishes use the existing one-storey house treatment. The nearby sheds, road, vegetation and terrain use the existing model. The source imagery is a reference and contributes no raster assets.
