# Hillside foreshore shared-path approach

This pass adds the missing public edge to the concrete shared path opposite Hillside Avenue: fourteen weathered timber bollards, a broken planted verge, low coastal understory and the independently mapped bench near the Venus Street return. It covers approximately 145 m of connected approach. The native concrete path and road, terrain, trees, shoreline and beach-access geometry remain in place. No buildings or private frontages are replaced.

The source route starts at native road 576, `[-259.8,-12.2]`, follows all five of its stations, then continues onto the first three stations of native road 475 to `[-321.9,117.4]`. These are Explore metres, X east and Z south. Both ends of road 576 agree with OSM way 842582870 within 0.06 m after the town's geographic conversion; this establishes registration independently at the Hillside entry and southern shared-path junction. It does not establish survey precision. The mapped bench is at `[-315.6534,117.3027]`, off the through route.

## Provenance and uncertainty

| Evidence | Supported use and date |
| --- | --- |
| [OSM concrete shared path 842582870](https://www.openstreetmap.org/way/842582870) | Native route registration and surface identity. Latest object edit in the checked extract: 23 October 2026. The survey trace it cites is from September 2020; the edit date is not a new observation date. |
| [OSM shared path 769281598](https://www.openstreetmap.org/way/769281598) | Connected approach south to the Venus Street return; latest object edit 24 October 2026. Only its initial native stations are used. |
| [OSM bench 7860392359](https://www.openstreetmap.org/node/7860392359) | Surveyed location and presence of a backrest, object dated 1 September 2020. Bench dimensions, exact orientation, materials and current condition are estimates. |
| [Council June 2024 pathways register](https://www.basscoast.vic.gov.au/assets/general-downloads/Communications/Publications/Pathways-Register-June-2024.pdf) | Identifies Hillside Av Beach Access Track, asset 0400437, from Ramsey Bvd to Beach. The register identifies an asset; it supplies no current stair profile. The older [2018 register](https://www.basscoast.vic.gov.au/assets/general-downloads/Infrastructure-Assets/2018-03-06-Current-Pathways-Register.PDF) also identifies the foreshore path from Hillside Av to the BBQ shelter. |
| Travel Victoria supplied [photo 083](https://www.travelvictoria.com.au/images/inverloch/photos/inverloch-083.jpg) | Caption identifies Ramsey Boulevard at Hillside Avenue. Shows concrete path, timber verge bollards, tussocks and coastal vegetation. Capture date unknown. It supports appearance vocabulary, not a current planting survey. [Photo reuse and attribution terms](https://www.travelvictoria.com.au/about/photos/) state CC BY 4.0 for its own photographs. Source originals are outside the game payload. |

Â© OpenStreetMap contributors, [ODbL](https://www.openstreetmap.org/copyright). [Clipped registered source features](../tools/streetscapes/hillside-public.geojson). The bounded source extract was retrieved 4 December 2026 UTC. The renderer and all finishes are newly authored procedural geometry, without photo textures. Bollard counts, spacing, height, grain and caps, planting counts, species and placement are visual estimates informed by the photograph. Existing tall trees are retained; current vegetation density is not independently surveyed.

Each post starts below sampled ground. Bench legs meet their individual terrain samples while its seat stays level. The factory fits each raw model independently, including graphics-preset replacement. One batched part supplies the detail. Posts and bench have static walk/vehicle collision outside the through route; planting is non-solid scenery. The new **Hillside foreshore path** Jump to entry starts on the existing concrete path.

## Preserved coastal evidence gaps

[Council's coastal update](https://engage.basscoast.vic.gov.au/coastal-management/inverloch-coastal-management) and [the state coastal project](https://www.marineandcoasts.vic.gov.au/coastal-programs/cape-to-cape-resilience-project) describe recent protection and nourishment works at the Surf Lifesaving Club/Surf Beach. Neither checked source establishes an as-built Hillside beach descent. An old photograph and recent map edit do not establish its current shoreline join. The descent is outside this pass.

The neighboring Western Street picnic photos 101â€“102 are usable appearance references with unknown capture dates. The checked map supplies the landward concrete link, but no complete current railed stair/landing geometry corresponding to the photo. That remains a separate gap. Venus Street's mapped sand access 40 does not establish steps or a built landing, so none are added. These candidates should remain unchanged until independently registered, current evidence resolves their coastal joins.

## Optional loading and placement

The Hillside furniture/planting module is optional: importing it no longer holds the native world or controls. It retains the existing concrete path, terrain, shoreline, buildings and trees. When delivery completes, placement waits for a stable active quality and for local/remote people and vehicle bodies to clear the new furniture. Mesh, idempotent collision and the normal jump entry install together. A failed response leaves the native site available. The existing world replay refits the same layout; town exit cancels its local retry.

This changes loading behavior only. Procedural mesh buffers, furniture collision footprints, route and jump coordinates remain identical on flat and sloped terrain. Source dates, estimated planting/bollards and the coastal descent holds above remain unchanged. [Five public-place import contracts](public-place-loading.md) distinguish this optional detail from native clearings and walking support supplied by the other drafts. Exact runtime evidence and review state belong to [the existing draft #914](https://github.com/Ashley-Pettit/3dModels/pull/914).
