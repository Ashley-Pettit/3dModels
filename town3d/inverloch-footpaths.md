# Williams Street and A’Beckett Street footpaths

Checked on 21 December 2026 against [the original Explore build](https://github.com/Ashley-Pettit/3dModels/commit/e8838c03e8895598c84580fbecd598a1e76e7baa). The host builds these paths in `invCentreFootpaths` in [app.html](../app.html). Coordinates are metres in the Inverloch scene, x east, z south and y relative to the local terrain.

## Geometry and evidence

Use the existing town walls, the registered street grid and the actual edges returned by the road renderer. The primary street references are [town.json](town.json) and [the local OpenStreetMap extract](https://api.openstreetmap.org/api/0.6/map?bbox=145.717,-38.6375,145.735,-38.624) checked on 21 December. Map data © [OpenStreetMap contributors](https://www.openstreetmap.org/copyright), ODbL 1.0.

- A’Beckett follows [the mapped street](https://www.openstreetmap.org/way/770847056) and the existing civic block. Look for the footway links [8238](https://www.openstreetmap.org/way/1084208238), [8239](https://www.openstreetmap.org/way/1084208239), [8240](https://www.openstreetmap.org/way/1084208240), [8241](https://www.openstreetmap.org/way/1084208241), [8242](https://www.openstreetmap.org/way/1084208242) and [8243](https://www.openstreetmap.org/way/1084208243). Keep the existing paving through the Hub. The clinic and dentist need connections to that paving, with grass between the footpath and kerb west of Alma.
- Williams follows [the concrete footway](https://www.openstreetmap.org/way/842578144) near High Street and the street alignments [774647352](https://www.openstreetmap.org/way/774647352), [383543579](https://www.openstreetmap.org/way/383543579) and [315552765](https://www.openstreetmap.org/way/315552765). The posted verandahs, deck entrances at No. 8 and existing kerbs determine the widths in the shop block. The two walks turn round the outside of Bayview Avenue. North of Murray the west path ends at the service road and the eastern one continues past Bruce to Kenneth.
- The existing renderer supplies the broad slab outside the medical centre and the road crown. The new verge strips cover just the kerb side of that slab. Residential paths are about 1.6 m wide. Driveway edges are found independently at both sides by sampling the live road surface. Only the two new on-street parking areas and the bits cut off by the rounded corners register as drivable asphalt. The pedestrian surface uses the same sections as the visible geometry.

## Tidied up, 22 December 2026

Ash: "Look around for broken footpaths 2 in the areas we've been adding businesses and fix. Some is already doubled up. Clear and fix if looks broken." About 420 m² was laid twice: the model's own mapped footpaths were still there under the new ones, and showed through in patches or as a second kerb. The Local's corner, 12 and 14 to 16 Williams Street and Sunni Rae had two or three pieces each, with bare ground between.

- **The older paths are cut out** by `INV_PAVE_CLEAR`, convex rings given to the model as `clearPolygons` with `roads: true`. The model takes out everything standing in a ring, not just the path, so the rings keep off the power poles and street lights. They also stop 1 cm short of the asphalt: a ring that cuts a street leaves hairlines right across it. The town centre's own paving stops at the street tree on A'Beckett Street (`INV_PAVE_CIVIC`).
- **One piece from the wall to the kerb** at each of these: A'Beckett Street from the tree to the bakery and round into Williams Street, Williams Street's east side from Hopetoun to High, The Local's corner and its row, 14 to 16 Williams Street, the Esplanade Hotel's corner and Ramsey Boulevard to Beach Box Cafe (which was laid in 1 m blocks, so its kerb went down the street in steps, and stopped short past MK Thai), FoodWorks' driveway on Reilly Street, and the Environment Centre's side of Ramsey Boulevard.
- **`front`** lays paving out to a street's own edge. The kerb slopes up off the road, as the model's do, and its foot is set on the street as it really lies: up to 4 cm off the height written down, which was enough for the street to show over it. **`round`** takes a kerb round a corner and fills the bit it cuts off with asphalt. No path has side walls now. They were in shadow and drew a black line along every edge.
- **Same pull towards the camera as the streets** (`polygonOffset` -2, -4). Without it the streets and what's left of their kerbs showed over the new paving from a few metres away, even 2 cm lower.

Checked at noon on Medium from about 45 spots against the same build without the change, and by walking the 14 legs of the new paths with the keys. Every tree, power pole and street light is where it was, and one parked car moved 10 cm with its bay.

## Visual checks

These are links for checking the streetscape. The geometry is procedural. No photographs, panorama frames, aerial tiles or textures from these viewers are included in the project. The imagery is subject to the providers’ terms. Release dates are unknown and capture dates are given only where displayed.

| Place | What to check | Capture and provider |
| --- | --- | --- |
| A’Beckett opposite the hotel | Angled parking outside the shops and a paved route under the verandahs. A continuous grass strip was wrong here. | [Google Street View, October 2025](https://www.google.com/maps/@?api=1&map_action=pano&pano=DB2GRM6PhyZ6Kyi2svDRjA&heading=88) |
| Bakery corner | The return and small planting pocket. Use the newer view for the adjoining shop row. | [Google Street View, 2018](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.634018,145.729387&heading=278) |
| A’Beckett at Alma | Paving at the medical centre and narrower walks beside grass to the west. | [East](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.633717,145.72695&heading=100) and [west](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.633750,145.72687&heading=253), Google Street View, October 2025 |
| Williams at the church and shops | Perpendicular parking, kerb access and the pedestrian route behind the parked cars. | [South](https://www.google.com/maps/@?api=1&map_action=pano&pano=sF2t2pTcSPR3QCXCpMhIHg&heading=150) and [west](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.63317,145.729603&heading=275), Google Street View, October 2025 |
| Bayview and north Williams | Separated footpaths and driveway crossings. The service lane further north lacks a continuous concrete path. | [Bayview](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.631805,145.729810&heading=353), [residential block](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.630206,145.73020&heading=174) and [service road](https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=-38.62762,145.7311&heading=348), Google Street View, October 2025 |
| Shopping strip and residential streets | Cross-check the distribution of hard surfaces and open ground, shop setbacks and kerb character. | [Esri World Imagery](https://www.arcgis.com/apps/mapviewer/index.html?layers=10df2279f9684e4a9f6a7f08febac2a9&center=145.729,-38.6336&level=18) and [Travel Victoria](https://www.travelvictoria.com.au/inverloch/photos/), dates unknown |

[Google Maps terms](https://www.google.com/help/terms_maps/) and [Esri attribution and use](https://www.arcgis.com/home/item.html?id=8e90a00a0a6845a49262e0b756f57a10) apply to the reference viewers. Street View links with coordinates can move to a newer panorama. Travel Victoria retains rights to its photographs.

Widths, individual driveway locations, parking counts and angles, kerb and ramp heights, joint spacing, tactile strips, brick colour and planting are estimates fitted to the model. A dated local survey of the crossing lips and individual driveways would improve those estimates. This work leaves private yards and the unpaved stretches of the northern service lanes alone.

## Reviewing in Explore

Use Settings → New to check for the surf shop, A’Beckett verandahs, bakery corner and medical centre. In Free view look straight down over the Williams parking at (−44, −411), the planted corner at (−60, −352), High at (−29, −449), Bayview at (−11, −612) and Alma at (−277, −357). For matched comparisons use Low, noon and the same camera height on both builds.

Run `node --test tools/test-inverloch-shopping-footpaths.cjs` for the walking surface, road openings, verges, parking and geometry budget. These checks use the relevant road widths and a sloping test terrain. Inspect the junctions in the renderer too, as the generated roads taper at their ends.
