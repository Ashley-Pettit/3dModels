# Parked, half done: the town's cars rebuilt (30 December 2026)

Ash: "stop the car work for now, leave it half done, might come back." Don't merge this branch as it stands.

What it is: a sedan, an SUV and a dual-cab ute worked out from measurements (townCarModel in app.html), in five steps of detail, in place of the old shapes in all three towns.

Works (seen in a test copy of Inverloch, High):
- the three shapes, driven and parked, with the paint's shine and see-through windows
- the driver on the right, moving with the car while driving
- brake lights, indicators and turning wheels that follow the panels
- offline, 87 mixes of shape, clothes and hair clear the roof (rig/heads.mjs)

Written but never looked at:
- Moorooka and Logan, the police car's and surf club ute's markings on the new shapes, the buggies' driver moved to the right
- the lamps after dark, the lighter glass, the standing cars in five steps

Left to do:
- lag and memory in all three towns (about 6,500 triangles for the one you drive, 2,700 close, 980, 560 and 52 further off)
- tests: police-car, roundabout-traffic, moorooka-blocks, at-the-wheel, traffic-contact and surf-vehicles fail, as they cut out the old shapes by name
- README, CLAUDE.md, a What's new entry

How it was made: tools/cars/model_cars.py patches the three built models. app.html was changed by rig/app_patch.py from rig/car.js (their paths are the machine's they were written on); the result is already in app.html here.
