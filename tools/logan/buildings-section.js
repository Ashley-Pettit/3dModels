const Yi=2e3,Ta=[
// Wall colours. 0 to 7: established suburbs (face brick in red-brown, orange, cream and dark brown; white weatherboard;
// pale yellow fibro; pale green and blue-grey paint); 8 to 15: newer estates (white, light, warm and mid grey and charcoal
// render, sand, light brick, white). 16: sheds and shops.
0xA45F45,0xBE7B52,0xD8C5A0,0x86553F,0xE9E7DF,0xE6DAB0,0xC4CFB5,0xC3CDD0,
0xEFEEE8,0xD3D3CE,0xC3BCB0,0xA3A4A0,0x5D5F62,0xDCCFB6,0xC8A585,0xF3F2EE,
0xBDBAB2],
// Roof colours. 0 to 15: established suburbs; 16 to 31: newer estates; in each, the first eight are sheet metal and the
// second eight tiles. 32 to 37: sheds and shops.
Ra=[
// established: bare and weathered iron, cream, off-white, pale and dark green, red, light grey
0xBFC3C5,0xA9ADAC,0xD8CDB0,0xD6D4CA,0x8C987F,0x5B6B5E,0x77483E,0xB5B8B3,
// ... terracotta (two), brown, red-brown, charcoal, grey, sand and dark brown tiles
0x9D6853,0x8D5A49,0x7B5C4A,0x7E5245,0x5E6062,0x8C8A84,0xBBAA8B,0x705748,
// newer: off-white, light grey, mid and dark greys, stone
0xD6D4CA,0xB5B8B3,0x76787C,0x585B60,0x62655F,0xAFAA9E,0x8D9190,0x585B60,
// ... charcoal and grey tiles, a few brown, terracotta and sand
0x5E6062,0x56585C,0x8C8A84,0x6B564B,0x9D6853,0x70747A,0xBBAA8B,0x5E6062,
// sheds and shops: bare metal, off-white, light grey, pale blue-grey, pale green, cream
0xC6CACC,0xDAD8CE,0xBBBDB8,0xACB6BD,0xA7B3A2,0xD8CDB0],
Ng=new Float32Array([-.5,0,-.5,.5,0,-.5,.5,0,.5,-.5,0,.5,-.5,1,-.5,.5,1,-.5,.5,1,.5,-.5,1,.5,-.5,1,-.5,.5,1,-.5,.5,1,.5,-.5,1,.5,-.5,2,0,.5,2,0,-.5,2,0,.5,2,0,-.5,1,-.5,-.5,1,.5,-.5,2,0,.5,1,-.5,.5,1,.5,.5,2,0]),Ug=new Float32Array([0,0,0,0,0,0,0,0,1,1,1,1,1,1,3,3,2,2,2,2,2,2]),Fg=new Uint16Array([0,1,5,0,5,4,1,2,6,1,6,5,2,3,7,2,7,6,3,0,4,3,4,7,8,9,13,8,13,12,10,11,12,10,12,13,11,8,14,9,10,15,16,17,18,20,19,21]),$c=`
attribute vec3 aPos;
attribute vec4 aDims; // width, eave height, depth, roof height
attribute vec4 aRot; // cos, sin, how far the base goes down below the floor (to below the lowest ground under the house), random seed
attribute float aPart; // 0 walls, 1 roof, 2 gable ends, 3 hip ends; 4 to 7 the same again for the wing of an L-shaped house
attribute vec4 aLay; // x: which wall faces the street: 0 and 1 the long walls (+z, -z), 2 and 3 the ends (+x, -x); y: how many window bays the wing of an L-shaped house takes (0: a plain rectangle); z: how new the suburb is, 0 to 255; w: 0 (while floors were raised, how far the ground at the garage was below the floor, in tenths of a metre: the garage let into the slope and steps to the front door)
attribute vec4 aRoofC; // the roof as the aerial photo shows it: its colour, 0 to 255 (all 0: not read), and how much of it is solar panels, 0 to 254 of the roof (255: not known, as on a dark roof)
uniform float uRange;
uniform vec3 uEye; // the viewer's position; cameraPosition is the light's during the shadow pass
`,Jc=`
vec3 transformed;
vec3 lgLocal; // where the vertex is in the building's own frame: along its length, metres up, across its depth
float lgLarge = step(650.0, aDims.x * aDims.z); // sheds and shops
float lgEll = step(0.5, aLay.y); // an L-shaped house: a main body along one side and a wing across one end, each under its own hipped roof
float lgSpan = aDims.z; // how far the roof spans: the building's depth, or on an L its main body's depth (its wing is as wide)
float lgEx = -1.0, lgEz = 1.0; // an L's wing is at this end, and its main body is set back from this side
{
  if (lgEll > 0.5) {
    float lgSide = floor(aLay.x + 0.5);
    lgSpan = aLay.y * aDims.x / max(1.0, floor(aDims.x / 2.8 + 0.01)); // so the wing ends between two windows
    if (lgSide > 1.5) { lgEx = lgSide < 2.5 ? 1.0 : -1.0; lgEz = fract(aRot.w * 6.3) < 0.5 ? -1.0 : 1.0; }
    else lgEz = lgSide < 0.5 ? 1.0 : -1.0;
  }
  float lgWing = step(3.5, aPart), lgP = aPart - 4.0 * lgWing;
  // this part's own box: how long it is along its ridge, how far across, and where its centre is
  float lgPw = mix(aDims.x, aDims.z, lgWing), lgPd = lgSpan;
  vec2 lgC = mix(vec2(0.0, -lgEz * (aDims.z - lgSpan) * 0.5), vec2(lgEx * (aDims.x - lgSpan) * 0.5, 0.0), lgWing);
  // a gable on about a third of the plain houses and on most sheds; an L is hipped
  float lgGable = mix(step(0.64, fract(aRot.w * 9.13)) * (1.0 - lgEll), step(0.3, fract(aRot.w * 9.13)), lgLarge);
  float lgOver = mix(min(0.45, 0.07 * min(aDims.x, aDims.z)), 0.2, lgLarge) * step(0.05, aDims.w); // how far the eaves overhang
  float lgDrop = lgOver * aDims.w / max(lgPd * 0.5, 0.5); // the roof keeps its slope out to the eaves
  float lgTop = step(1.5, position.y);
  float lgRidge = sign(position.x) * mix(max(lgPw - lgPd, 0.0) * 0.5, lgPw * 0.5 + lgOver, lgGable);
  float lgAlong, lgOff, lh;
  if (lgP < 0.5) {
    lgAlong = position.x * lgPw; lgOff = position.z * lgPd; lh = position.y * aDims.y;
  } else if (lgP < 1.5) {
    if (lgTop > 0.5) { lgAlong = lgRidge; lgOff = 0.0; lh = aDims.y + aDims.w; }
    else { lgAlong = position.x * (lgPw + 2.0 * lgOver); lgOff = position.z * (lgPd + 2.0 * lgOver); lh = aDims.y - lgDrop; }
  } else if (lgP < 2.5) {
    lgAlong = position.x * lgPw; lgOff = position.z * lgPd * (1.0 - lgTop); lh = aDims.y + lgTop * aDims.w * lgGable;
  } else {
    lgAlong = lgRidge; lgOff = 0.0; lh = mix(aDims.y + aDims.w, aDims.y - lgDrop, lgGable);
  }
  float lx = lgC.x + mix(lgAlong, lgOff, lgWing), lz = lgC.y + mix(lgOff, lgAlong, lgWing); // the wing's ridge runs across the building
  // The floor is at the ground under the middle of the house, and the foot of each wall goes on down to below the lowest
  // ground under it, below 0 in its own frame. (On 9 December 2026 the floor went up to the highest ground, with a base
  // down the slope; Ash, 10 December 2026: "I still don't like this, perhaps best is just revert and leave houses in the
  // dirt for now". So on a slope a house's uphill side is in the ground again.)
  float lgBase = (1.0 - step(0.01, position.y)) * aRot.z;
  lgLocal = vec3(lx, lh - lgBase, lz);
  float lgGrow = 1.0 - smoothstep(uRange * 0.94, uRange, distance(uEye, aPos));
  float ly = lh * lgGrow - lgBase;
  transformed = vec3(aPos.x + lx * aRot.x - lz * aRot.y, aPos.y + ly, aPos.z + lx * aRot.y + lz * aRot.x);
}
`;function Qc(i){return new Gt(i)}function Og(i,t){const e=new on({flatShading:!0,roughness:.86,metalness:0,side:Te}),n=Ta.map(Qc),s=Ra.map(Qc);e.onBeforeCompile=o=>{o.uniforms.uRange=i,o.uniforms.uEye=t,o.uniforms.uNight=ri,o.uniforms.uWalls={value:n},o.uniforms.uRoofs={value:s},o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
${$c}
uniform vec3 uWalls[${Ta.length}];
uniform vec3 uRoofs[${Ra.length}];
varying vec3 vLgColor;
varying float vLgGlow;
varying vec3 vLgLocal;
varying vec3 vLgBox;
varying vec3 vLgWin;
varying vec3 vLgRoof;
varying vec4 vLgLay;
varying vec4 vLgSun;
varying float vLgBrick; // 1 brick, 2 weatherboard or fibro, 0 plain
float lgEraHash(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float lgEraNoise(vec2 p) { vec2 c = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lgEraHash(c), lgEraHash(c + vec2(1.0, 0.0)), f.x), mix(lgEraHash(c + vec2(0.0, 1.0)), lgEraHash(c + vec2(1.0, 1.0)), f.x), f.y); }`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);").replace("#include <shadowmap_vertex>",lgShadowUp).replace("#include <begin_vertex>",`${Jc}
        {
          float seed = aRot.w;
          float large = lgLarge; // sheds and shops: pale metal roofs, plain walls
          float lgKind = mod(aPart, 4.0), lgArea = aDims.x * aDims.z;
          float lgSmall = 1.0 - step(60.0, lgArea); // garden sheds, garages and carports
          float isWall = 1.0 - step(0.5, lgKind), isRoof = step(0.5, lgKind) * (1.0 - step(1.5, lgKind) * step(lgKind, 2.5));
          vec3 wall = uWalls[16];
          // Roof colours go by how new the houses are: older suburbs have more terracotta and brown tiles and more bare,
          // cream and green iron; newer estates are mostly grey, charcoal and off-white. The suburb sets the mix (aLay.z),
          // with pockets of older and newer streets, and bigger houses lean newer. Generated: no roof's colour is surveyed.
          float lgEra = clamp(aLay.z / 255.0 + (lgEraNoise(aPos.xz / 330.0) - 0.5) * 0.45 + (lgArea - 240.0) / 1500.0, 0.0, 1.0);
          float lgPick = floor(fract(seed * 7.31) * 16.0) + 16.0 * step(fract(seed * 3.31), lgEra);
          // Walls go by the same: brick, weatherboard and fibro in the older suburbs, render in the newer (Ash, 9 December 2026:
          // "realistic houses for the area"). Close up, brick shows its courses and weatherboard its boards.
          float lgWallPick = floor(fract(seed * 5.77) * 8.0) + 8.0 * step(fract(seed * 2.13), lgEra);
          wall = mix(uWalls[int(lgWallPick)], uWalls[16], large * 0.7);
          vLgBrick = (1.0 - large) * (step(lgWallPick, 3.5) + 2.0 * step(3.5, lgWallPick) * step(lgWallPick, 5.5) + step(13.5, lgWallPick) * step(lgWallPick, 14.5));
          float lgShed = max(large, lgSmall * step(0.3, fract(seed * 2.9)));
          vec3 roof = mix(uRoofs[int(lgPick)], uRoofs[32 + int(fract(seed * 3.7) * 6.0)], lgShed);
          float lgTiled = step(7.5, mod(lgPick, 16.0)) * (1.0 - lgShed);
          // The roof's own colour, read from Queensland's latest aerial photo (Ash, 9 December 2026: "realistic houses for the
          // area. Low res sat based"): the middle of its tone, clear of trees, shadow and panels. Red and brown roofs are tiles.
          float lgPhoto = step(0.5, aRoofC.r + aRoofC.g + aRoofC.b);
          vec3 lgSeen = aRoofC.rgb / 255.0;
          float lgRed = step(0.1, lgSeen.r - lgSeen.b) * step(lgSeen.g, lgSeen.r - 0.03);
          roof = mix(roof, pow(lgSeen, vec3(2.2)), lgPhoto);
          lgTiled = mix(lgTiled, max(lgRed, lgTiled) * (1.0 - lgShed), lgPhoto);
          vLgColor = mix(wall, roof, isRoof) * (0.93 + 0.14 * fract(seed * 13.7));
          vLgGlow = isWall * step(0.42, fract(seed * 5.3)) * 0.5;
          // windows: on the walls of houses and other small buildings tall enough to have them
          vLgLocal = lgLocal;
          vLgBox = vec3(aDims.x * 0.5, aDims.y, aDims.z * 0.5);
          vLgWin = vec3(isWall * (1.0 - large) * step(2.3, aDims.y) * step(30.0, lgArea), seed, aLay.w * 0.1); // z: how far below the floor the ground is at the garage
          vLgRoof = vec3(isRoof, large * (1.0 + step(0.5, fract(seed * 12.7)) * step(0.3, fract(seed * 9.13))), floor(aLay.x + 0.5)); // y: 1 a shed or shop, 2 one with clear sheets in its roof
          // where an L's main ridge runs, half its roof's span, the roof's rise, and the bay its front door is in (-1: the middle one)
          vLgLay = vec4(-lgEz * (aDims.z - lgSpan) * 0.5 * lgEll, lgSpan * 0.5, aDims.w, mix(-1.0, aLay.y, lgEll * step(aLay.x, 1.5)));
          // Solar panels, on about four houses in ten: on the side of the main roof that faces north where one does, along
          // the stretch clear of the hips and of the wing. Generated: no particular house is known to have panels.
          float lgHip = mix(0.35 * lgSpan + 0.3, 0.5, step(0.64, fract(seed * 9.13)) * (1.0 - lgEll));
          float lgX0 = lgHip - aDims.x * 0.5, lgX1 = aDims.x * 0.5 - lgHip;
          if (lgEll > 0.5) { if (lgEx < 0.0) lgX0 = lgSpan + 0.4 - aDims.x * 0.5; else lgX1 = aDims.x * 0.5 - lgSpan - 0.4; }
          float lgHalf = min(0.5 * (lgX1 - lgX0), 1.1 + 2.6 * fract(seed * 8.9));
          float lgSunny = step(0.6, fract(seed * 4.71)) * (1.0 - large) * step(110.0, lgArea) * step(0.8, aDims.w) * step(1.0, lgHalf);
          if (lgPhoto > 0.5 && aRoofC.a < 254.5) { // the photo says: none, or about this much of the roof (drawn on the north side)
            float lgShare = aRoofC.a / 254.0;
            lgHalf = min(0.5 * (lgX1 - lgX0), max(1.1, lgShare * lgArea / (1.08 * max(lgSpan * 0.5, 1.0))));
            lgSunny = step(0.07, lgShare) * step(0.8, aDims.w) * step(1.0, lgHalf);
          }
          float lgNorth = abs(aRot.x) > 0.3 ? -sign(aRot.x) : (fract(seed * 6.9) < 0.5 ? -1.0 : 1.0);
          vLgSun = vec4(mix(lgX0 + lgHalf, lgX1 - lgHalf, fract(seed * 5.1)), lgHalf * lgSunny, lgNorth, lgTiled);
        }`),o.fragmentShader=o.fragmentShader.replace("#include <common>",`#include <common>
varying vec3 vLgColor;
varying float vLgGlow;
varying vec3 vLgLocal;
varying vec3 vLgBox;
varying vec3 vLgWin;
varying vec3 vLgRoof;
varying vec4 vLgLay;
varying vec4 vLgSun;
varying float vLgBrick;
uniform float uNight;`).replace("#include <color_fragment>",`#include <color_fragment>
        diffuseColor.rgb = vLgColor;
        // Which way a face runs, from how its place in the building's own frame changes across the screen (the corners
        // of a box can't say, now that an L-shaped house has walls and roof faces inside its box). A wall is an end wall
        // where its place along the building doesn't change. A roof face's fall is its rise for each metre along and across.
        vec2 lgDx = vec2(dFdx(vLgLocal.x), dFdy(vLgLocal.x)), lgDy = vec2(dFdx(vLgLocal.y), dFdy(vLgLocal.y)), lgDz = vec2(dFdx(vLgLocal.z), dFdy(vLgLocal.z));
        float lgEnd = step(abs(lgDx.x) + abs(lgDx.y), abs(lgDz.x) + abs(lgDz.y)); // 1 on the walls that face along the building
        float lgDet = lgDx.x * lgDz.y - lgDx.y * lgDz.x;
        vec2 lgFall = vec2(lgDy.x * lgDz.y - lgDy.y * lgDz.x, lgDx.x * lgDy.y - lgDx.y * lgDy.x) / (abs(lgDet) < 1e-9 ? 1e-9 : lgDet);
        float lgIsEll = step(0.5, abs(vLgLay.x)), lgWingEnd = abs(vLgRoof.z - 2.0) < 0.5 ? 1.0 : -1.0;
        // Close up, the walls have windows: a row to each storey, one to every bay of about 2.8 m. Which
        // wall a point is on, and where along it, comes from its place in the building's own frame.
        float lgNear = (1.0 - smoothstep(230.0, 330.0, length(vViewPosition))) * vLgWin.x;
        float lgLit = 0.0;
        if (lgNear > 0.001) {
          // On an L: the end wall away from the wing is only as long as the main body is deep, and the wall of the wing
          // that faces into the corner is plain (lgInner).
          float lgFar = lgEnd * lgIsEll * step(0.0, -lgWingEnd * vLgLocal.x);
          float lgInner = lgEnd * (1.0 - step(vLgBox.x - 0.06, abs(vLgLocal.x)));
          float lgU = mix(vLgLocal.x, vLgLocal.z - vLgLay.x * lgFar, lgEnd), lgLen = 2.0 * mix(vLgBox.x, mix(vLgBox.z, vLgLay.y, lgFar), lgEnd);
          float lgBays = max(1.0, floor(lgLen / 2.8 + 0.01)), lgCell = (lgU / lgLen + 0.5) * lgBays;
          float lgHasWin = step(1.8, lgLen) * (1.0 - lgInner) * step(0.0, vLgLocal.y); // (none in the base)
          float lgStoreys = max(1.0, floor(vLgBox.y / 2.9)), lgH = vLgBox.y / lgStoreys, lgRow = vLgLocal.y / lgH;
          float lgFx = fract(lgCell), lgFy = fract(lgRow);
          float lgGlass = step(0.24, lgFx) * step(lgFx, 0.76) * step(0.95 / lgH, lgFy) * step(lgFy, min(2.15 / lgH, 0.9)) * lgHasWin;
          float lgSeed = vLgWin.y;
          // the wall that faces the nearest street has a garage door in its first bay, where there are three or
          // more, and the front door in its middle one (on an L whose long side faces the street: the garage is in
          // the wing, and the front door is in the corner beside it)
          float lgSide = floor(vLgRoof.z + 0.5), lgOnEnd = step(1.5, lgSide), lgWay = 1.0 - 2.0 * mod(lgSide, 2.0);
          // On a block that falls towards the street the floor is above the ground out the front (lgDrop: how far, at the
          // garage): the garage is let into the base at the ground, and steps go up to the front door.
          float lgDrop = vLgWin.z;
          float lgFrontWall = (1.0 - abs(lgEnd - lgOnEnd)) * step(0.0, mix(vLgLocal.z, vLgLocal.x, lgEnd) * lgWay) * (1.0 - lgInner);
          float lgStorey1 = step(0.0, vLgLocal.y) * (1.0 - step(lgH, vLgLocal.y));
          float lgFront = lgFrontWall * lgStorey1;
          float lgBay = floor(lgCell);
          float lgGarageBay = lgFrontWall * step(2.5, lgBays) * step(lgBay, 0.5);
          float lgGarage = lgGarageBay * step(0.06, lgFx) * step(lgFx, 0.94) * step(-lgDrop, vLgLocal.y) * step(vLgLocal.y, 2.15 - lgDrop);
          float lgDoorBayAll = lgFrontWall * step(1.5, lgBays) * step(abs(lgBay - (vLgLay.w < -0.5 ? floor(lgBays * 0.5) : vLgLay.w)), 0.5);
          float lgDoorBay = lgDoorBayAll * lgStorey1;
          float lgDoor = lgDoorBay * step(0.33, lgFx) * step(lgFx, 0.67) * step(vLgLocal.y, 2.08);
          float lgSteps = lgDoorBayAll * step(0.3, lgFx) * step(lgFx, 0.7) * step(-lgDrop, vLgLocal.y) * step(vLgLocal.y, 0.0) * step(0.25, lgDrop);
          // (a garage let right down into the base leaves room for a window over it)
          float lgOpening = max(step(0.5, lgGarageBay * lgStorey1 * step(lgDrop, 1.2)), lgDoorBay);
          float lgFrame = step(0.19, lgFx) * step(lgFx, 0.81) * step(0.85 / lgH, lgFy) * step(lgFy, min(2.26 / lgH, 0.93)) * lgHasWin * (1.0 - lgOpening);
          lgGlass *= 1.0 - lgOpening;
          vec3 lgTrim = mix(vec3(0.88, 0.87, 0.83), vec3(0.17, 0.18, 0.19), step(0.72, fract(lgSeed * 3.3)));
          vec3 lgCol = diffuseColor.rgb;
          // Below the floor, down the slope to the ground, the wall just carries on: same brick, boards or render, a shade
          // darker (Ash, 9 December 2026: "I don't like that the houses have this random grey thing at the base to raise them")
          float lgBase = 1.0 - step(0.0, vLgLocal.y);
          {
            float lgClose = 1.0 - smoothstep(25.0, 70.0, length(vViewPosition));
            float lgCourse = floor(vLgLocal.y / 0.086), lgAlong = lgU + 0.115 * mod(lgCourse, 2.0);
            float lgMortar = max(step(0.83, fract(vLgLocal.y / 0.086)), step(0.955, fract(lgAlong / 0.23)));
            float lgOne = fract(sin(dot(vec2(floor(lgAlong / 0.23), lgCourse), vec2(12.9898, 78.233))) * 43758.5453);
            vec3 lgBrickCol = lgCol * (0.9 + 0.2 * lgOne);
            lgBrickCol = mix(lgBrickCol, vec3(0.74, 0.72, 0.68), lgMortar * 0.75);
            float lgBoards = 1.0 - 0.16 * smoothstep(0.78, 1.0, fract(vLgLocal.y / 0.15));
            float lgIsBrick = step(0.5, vLgBrick) * step(vLgBrick, 1.5), lgIsBoard = step(1.5, vLgBrick);
            lgCol = mix(lgCol, lgBrickCol, lgIsBrick * lgClose);
            lgCol *= mix(1.0, lgBoards, lgIsBoard * lgClose);
            // further off, brick is a little darker and warmer than its mortar suggests
            lgCol *= 1.0 - 0.04 * lgIsBrick * (1.0 - lgClose);
          }
          lgCol = mix(lgCol, lgTrim, step(vLgBox.y - 0.2, vLgLocal.y)); // the fascia and gutter under the eaves
          lgCol = mix(lgCol, lgTrim, lgFrame);
          // each window: the sky in the top of the glass, a glazing bar down the middle (and across, on some), and
          // on some a blind drawn part of the way down
          float lgWinId = floor(lgCell) + floor(lgRow) * 17.0 + lgEnd * 31.0 + step(0.0, mix(vLgLocal.z, vLgLocal.x, lgEnd)) * 57.0;
          float lgWinRand = fract(sin((lgWinId + floor(lgSeed * 997.0) * 0.731) * 78.233) * 2463.63); // the seed rounded off: it must be exactly the same right across a window
          float lgY0 = 0.95 / lgH, lgY1 = min(2.15 / lgH, 0.9);
          float lgWx = (lgFx - 0.24) / 0.52, lgWy = clamp((lgFy - lgY0) / max(lgY1 - lgY0, 0.01), 0.0, 1.0);
          float lgFineWin = 1.0 - smoothstep(90.0, 260.0, length(vViewPosition));
          lgCol *= 1.0 - 0.06 * lgBase;
          vec3 lgPane = mix(vec3(0.03, 0.05, 0.075), vec3(0.17, 0.26, 0.36), lgWy * lgWy * 0.85 * lgFineWin);
          lgPane = mix(lgPane, vec3(0.6, 0.58, 0.53), step(0.62, lgWinRand) * step(0.35 + 0.4 * fract(lgWinRand * 7.0), lgWy) * 0.85 * lgFineWin);
          float lgBars = max(step(abs(lgWx - 0.5), 0.04), step(abs(lgWy - 0.6), 0.035) * step(0.5, fract(lgWinRand * 3.0))) * lgFineWin;
          lgCol = mix(lgCol, lgPane, lgGlass * 0.9);
          lgCol = mix(lgCol, lgTrim, lgGlass * lgBars);
          // a sill under each window
          lgCol = mix(lgCol, lgTrim * 0.9, step(0.17, lgFx) * step(lgFx, 0.83) * step(0.78 / lgH, lgFy) * step(lgFy, 0.86 / lgH) * lgHasWin * (1.0 - lgOpening) * lgFineWin);
          lgCol = mix(lgCol, vec3(0.8, 0.79, 0.74) * (1.0 - 0.18 * step(0.93, fract((vLgLocal.y + lgDrop) / 0.54))), lgGarage);
          lgCol = mix(lgCol, vec3(0.64, 0.62, 0.58) * (1.0 - 0.3 * step(0.82, fract(vLgLocal.y / 0.18))), lgSteps); // concrete steps, a shadow under each
          vec3 lgDoorCol = mix(mix(vec3(0.2, 0.13, 0.1), vec3(0.45, 0.12, 0.1), step(0.4, fract(lgSeed * 11.3))), vec3(0.14, 0.24, 0.3), step(0.75, fract(lgSeed * 11.3)));
          lgCol = mix(lgCol, lgDoorCol, lgDoor);
          lgLit = lgGlass * step(0.6, fract(sin((lgWinId + lgSeed * 91.7) * 12.9898) * 43758.5453));
          diffuseColor.rgb = mix(diffuseColor.rgb, lgCol, lgNear);
        }
        // Roofs. From any height: solar panels on some houses, and on some sheds and shops the clear sheets let into the
        // roof to light the floor. Close up: tiles in courses or sheet metal in ribs (by the roof's colour) and a ridge
        // cap. None of this is surveyed: no particular house is known to have panels.
        float lgDist = length(vViewPosition);
        if (vLgRoof.x > 0.5) {
          float lgSeed = vLgWin.y, lgFine = 1.0 - smoothstep(110.0, 300.0, lgDist), lgBig = step(0.5, vLgRoof.y);
          float lgAcross = step(abs(lgFall.x), abs(lgFall.y)); // 1 on a face that slopes across the building, 0 on a hip end or a wing's
          float lgSlope = max(length(lgFall), 0.06);
          if (lgFine > 0.001) {
            // the courses follow the roof's height and the ribs run up it, so they line up where two roofs of an L meet
            float lgRows = 1.0 - 0.2 * step(0.84, fract((vLgLocal.y - vLgBox.y) / lgSlope / 0.36));
            float lgRibs = 1.0 - 0.13 * step(0.86, fract(mix(vLgLocal.z, vLgLocal.x, lgAcross) / 0.76));
            float lgPat = mix(lgRibs, lgRows, vLgSun.w);
            lgPat = mix(lgPat, 1.14, step(vLgBox.y + vLgLay.z - 0.17 * lgSlope, vLgLocal.y) * step(0.3, vLgLay.z) * (1.0 - lgBig));
            diffuseColor.rgb *= mix(1.0, lgPat, lgFine);
          }
          float lgV = abs(vLgLocal.z) / max(vLgBox.z, 0.5);
          float lgSheet = step(1.5, vLgRoof.y) * step(0.88, fract(vLgLocal.x / 7.6 + lgSeed)) * step(0.18, lgV) * step(lgV, 0.86);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.65, 0.6), lgSheet * 0.6 * (1.0 - smoothstep(450.0, 800.0, lgDist)));
          float lgU = vLgLocal.x - vLgSun.x, lgW = (vLgLocal.z - vLgLay.x) * vLgSun.z / max(vLgLay.y, 0.5); // lgW: 0 at the ridge, 1 at the eaves
          float lgPanel = step(0.5, vLgSun.y) * step(abs(lgU), vLgSun.y) * step(0.26, lgW) * step(lgW, 0.8) * (1.0 - smoothstep(1700.0, 2600.0, lgDist));
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.04, 0.055, 0.11) * (1.0 + 1.4 * lgFine * step(0.93, fract(lgU / 1.04))), lgPanel);
        }`).replace("#include <emissivemap_fragment>",`#include <emissivemap_fragment>
totalEmissiveRadiance += vec3(1.0, 0.76, 0.48) * mix(vLgGlow, lgLit * 1.25, lgNear) * uNight * 1.6;`)},e.customProgramCacheKey=()=>"logan-building";const r=new ca({depthPacking:hl});return r.onBeforeCompile=o=>{o.uniforms.uRange=i,o.uniforms.uEye=t,o.vertexShader=o.vertexShader.replace("#include <common>",`#include <common>
${$c}`).replace("#include <begin_vertex>",Jc)},r.customProgramCacheKey=()=>"logan-building-depth",{mat:e,depth:r}}function zg(){const i=new di({color:11118238,transparent:!0,depthWrite:!1,side:Te,polygonOffset:!0,polygonOffsetFactor:-2,polygonOffsetUnits:-2});return i.onBeforeCompile=t=>{Object.assign(t.uniforms,{uStreet:_n.uStreet,uTint:_n.uTint,uNight:_n.uNight}),t.vertexShader=t.vertexShader.replace("#include <common>",`#include <common>
attribute vec3 aFrom;
attribute vec3 aTo;
uniform float uStreet;`).replace("#include <begin_vertex>",`vec2 lgAlong = normalize(aTo.xz - aFrom.xz);
        vec3 transformed = mix(aFrom, aTo, position.x) + vec3(-lgAlong.y, 0.0, lgAlong.x) * position.z * 3.0 + vec3(0.0, 0.34, 0.0);`).replace("#include <project_vertex>",`#include <project_vertex>
if (uStreet < 0.01) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // out of sight from far off`),t.fragmentShader=t.fragmentShader.replace("#include <common>",`#include <common>
uniform float uStreet;
uniform vec3 uTint;
uniform float uNight;`).replace("#include <color_fragment>",`#include <color_fragment>
diffuseColor.rgb *= mix(uTint, vec3(0.2), uNight);
diffuseColor.a *= uStreet;`)},i.customProgramCacheKey=()=>"logan-driveway",i}const Bg=[7,5.75,5,4,3.25,2];function kg(i){const e=new Map,n=(s,r)=>Math.floor(s/64)*100003+Math.floor(r/64);return i.forEach((s,r)=>{if(s.cls<1||s.cls>5||s.flags&(ys|bs))return;const o=s.pts;for(let a=0;a+3<o.length;a+=2){const l=Math.max(1,Math.ceil(Math.hypot(o[a+2]-o[a],o[a+3]-o[a+1])/32));for(let c=0;c<=l;c++){const d=n(o[a]+(o[a+2]-o[a])*c/l,o[a+1]+(o[a+3]-o[a+1])*c/l),f=e.get(d);f?(f[f.length-2]!==r||f[f.length-1]!==a)&&f.push(r,a):e.set(d,[r,a])}}}),(s,r)=>{let o=null;for(let a=-1;a<=1;a++)for(let l=-1;l<=1;l++){const c=e.get(n(s+a*64,r+l*64));if(c)for(let d=0;d<c.length;d+=2){const f=i[c[d]],h=f.pts,u=c[d+1],m=h[u+2]-h[u],_=h[u+3]-h[u+1],p=m*m+_*_||1,g=Math.max(0,Math.min(1,((s-h[u])*m+(r-h[u+1])*_)/p)),v=h[u]+m*g,M=h[u+1]+_*g,S=Math.hypot(s-v,r-M);(!o||S<o.d)&&(o={d:S,px:v,pz:M,tx:m/Math.sqrt(p),tz:_/Math.sqrt(p),half:Bg[f.cls]??3})}}return o}}
// A mesh with no normals of its own gets no offset when it looks its shadow up, and speckles itself with shadow from far
// off. These roofs all say their normal is straight up, so tell three.js there is one: the lookup is then lifted clear.
const lgShadowUp=`#define HAS_NORMAL
#include <shadowmap_vertex>`;
// How new each suburb's houses mostly are, 0 (1970s) to 100 (built in the last ten years or so). A rough guess from when
// each suburb was mostly built, not surveyed and from no data set: it only leans the mix of roof colours. A suburb not
// named here counts as 50.
const lgEras={Woodridge:5,Kingston:10,"Logan Central":10,"Slacks Creek":10,Beenleigh:12,Springwood:15,"Rochedale South":15,"Daisy Hill":20,Eagleby:20,"Shailer Park":25,Loganholme:25,Loganlea:30,"Tanah Merah":30,"Waterford West":30,"Mount Warren Park":30,"Boronia Heights":30,"Browns Plains":30,Bethania:35,Marsden:35,Crestmead:35,Hillcrest:35,Forestdale:40,Windaroo:40,Priestdale:40,Kagaru:40,Veresdale:40,"Veresdale Scrub":40,Cornubia:45,"Edens Landing":45,Meadowbrook:45,"Regents Park":45,Underwood:45,Bannockburn:45,Buccan:45,Carbrook:45,"Chambers Flat":45,Munruben:45,Stockleigh:45,Tamborine:45,Wolffdene:45,"Heritage Park":50,"Cedar Creek":50,"Cedar Vale":50,Lyons:50,"North Maclean":50,"Park Ridge South":50,Woodhill:50,Belivah:55,"Cedar Grove":55,Glenlogan:55,Jimboomba:55,Mundoolun:55,Waterford:55,Greenbank:60,"Logan Village":60,"New Beith":60,Berrinba:70,Undullah:80,Holmview:85,"Park Ridge":85,"South Maclean":85,"Bahrs Scrub":90,"Flinders Lakes":90,"Logan Reserve":90,"Monarch Glen":90,Riverbend:90,"Silverbark Ridge":90,Flagstone:95,Yarrabilba:100};
// (x, z) -> how new the houses there are, 0 to 1: the suburb the middle of its 250 m square falls in, looked up once a square.
function lgSuburbEra(lgSubs){const lgShapes=lgSubs.map(lgS=>{const lgBox=[1/0,1/0,-1/0,-1/0];for(const lgR of lgS.r)for(let lgK=0;lgK<lgR.length;lgK+=2)lgBox[0]=Math.min(lgBox[0],lgR[lgK]),lgBox[1]=Math.min(lgBox[1],lgR[lgK+1]),lgBox[2]=Math.max(lgBox[2],lgR[lgK]),lgBox[3]=Math.max(lgBox[3],lgR[lgK+1]);return{r:lgS.r,box:lgBox,era:(lgEras[lgS.n]??50)/100}}),lgSeen=new Map;return(lgX,lgZ)=>{const lgCx=Math.floor(lgX/250),lgCz=Math.floor(lgZ/250),lgKey=lgCx*100003+lgCz;let lgEra=lgSeen.get(lgKey);if(lgEra===void 0){lgEra=.5;const lgPx=(lgCx+.5)*2500,lgPz=(lgCz+.5)*2500;for(const lgS of lgShapes){if(lgPx<lgS.box[0]||lgPx>lgS.box[2]||lgPz<lgS.box[1]||lgPz>lgS.box[3])continue;let lgIn=!1;for(const lgR of lgS.r)for(let lgA=0,lgB=lgR.length-2;lgA<lgR.length;lgB=lgA,lgA+=2)lgR[lgA+1]>lgPz!=lgR[lgB+1]>lgPz&&lgPx<(lgR[lgB]-lgR[lgA])*(lgPz-lgR[lgA+1])/(lgR[lgB+1]-lgR[lgA+1])+lgR[lgA]&&(lgIn=!lgIn);if(lgIn){lgEra=lgS.era;break}}lgSeen.set(lgKey,lgEra)}return lgEra}}
// How many window bays the wing of an L-shaped house takes along its long side, or 0 for a plain rectangle. A building's box
// is the smallest rectangle round its surveyed outline, which most houses do not fill: so most houses from 110 m² up, more of
// the bigger ones, are drawn as a main body along the back and a wing across one end, the two as wide as each other. The
// wing ends on a line between two windows, and the corner it leaves is 15% to 50% of the depth and at least 1.8 m.
function lgWingBays(lgW,lgD,lgRise,lgSeed){const lgArea=lgW*lgD;if(lgArea<110||lgArea>=650||lgD<8||lgRise<.3||lgSeed*5.77%1>Math.min(.9,.35+(lgArea-110)/360))return 0;const lgBays=Math.max(1,Math.floor(lgW/2.8+.01)),lgBay=lgW/lgBays;if(lgBays<3)return 0;const lgCut=lgD*(.24+.14*(lgSeed*23.17%1)+.12*Math.min(1,Math.max(0,(lgArea-200)/250))),lgN=Math.max(2,Math.min(lgBays-1,Math.round((lgD-lgCut)/lgBay))),lgLeft=lgD-lgN*lgBay;return lgLeft>=Math.max(1.8,.15*lgD)&&lgLeft<=.5*lgD&&lgN*lgBay>=4.8?lgN:0}
function Gg(i,t,e,n,s,r,o=[]){const lgFoot=[[-.5,-.5],[.5,-.5],[.5,.5],[-.5,.5],[0,-.5],[.5,0],[0,.5],[-.5,0]],a=kg(o),l=zg(),c=new qt(new Float32Array([0,0,-.5,1,0,-.5,1,0,.5,0,0,.5]),3),d=new qt(new Uint16Array([0,1,2,0,2,3]),1),f=new Pe;f.name="buildings";const h={value:n},u={value:new q},{mat:m,depth:_}=Og(h,u),p=new qt(Ng,3),g=new qt(Ug,1),lgWingPart=new qt(Ug.map(lgK=>lgK+4),1),v=new qt(Fg,1),[M,S]=t.meta.size,E=Math.ceil(M/Yi),y=new Map,lgEraAt=lgSuburbEra(t.suburbs||[]);let x=0;for(let L=0;L<i.count;L++){if(i.w[L]*i.d[L]<s)continue;const I=Math.floor((i.z[L]+S/2)/Yi)*E+Math.floor((i.x[L]+M/2)/Yi);let C=y.get(I);C||y.set(I,C=[]),C.push(L),x++}const b=Gn(4114),P=[];for(const[L,I]of y){const C=I.length,lgSeeds=new Float32Array(C),lgBays=new Uint8Array(C),lgOrder=new Uint32Array(C);let lgWings=0;for(let lgK=0;lgK<C;lgK++){const lgB=I[lgK];lgSeeds[lgK]=b(),(lgBays[lgK]=lgWingBays(i.w[lgB],i.d[lgB],i.roof[lgB]-i.eave[lgB],lgSeeds[lgK]))&&lgWings++}for(let lgK=0,lgA=0,lgB=lgWings;lgK<C;lgK++)lgOrder[lgBays[lgK]?lgA++:lgB++]=lgK;const A=new Float32Array(C*3),F=new Float32Array(C*4),z=new Float32Array(C*4),O=new Uint8Array(C*4),lgRC=new Uint8Array(C*4),Y=[],X=[];let k=1/0,U=-1/0;for(let tt=0;tt<C;tt++){const lgK=lgOrder[tt],at=I[lgK],it=i.x[at],ct=i.z[at],Rt=i.w[at],ft=i.d[at],Tt=Math.cos(i.angle[at]),xt=Math.sin(i.angle[at]),It=e.yAt(it,ct);let Kt=It,lgFl=It,lgDrop=0;for(const[Ft,Bt]of lgFoot){const lgY=e.yAt(it+Ft*Rt*Tt-Bt*ft*xt,ct+Ft*Rt*xt+Bt*ft*Tt);Kt=Math.min(Kt,lgY)}A.set([it,lgFl,ct],tt*3),F.set([Rt,i.eave[at],ft,Math.max(i.roof[at]-i.eave[at],0)],tt*4);const te=lgSeeds[lgK];z.set([Tt,xt,lgFl-Kt+.4,te],tt*4);const Wt=a(it,ct);let ut=te<.5?0:1;if(Wt&&Wt.d<60){const Ft=(Wt.px-it)*Tt+(Wt.pz-ct)*xt,Bt=-(Wt.px-it)*xt+(Wt.pz-ct)*Tt;ut=Math.abs(Bt)*Rt>=Math.abs(Ft)*ft?Bt>0?0:1:Ft>0?2:3;const le=ut<2?Rt:ft,Me=Math.max(1,Math.floor(le/2.8+.01)),ye=Rt*ft;if(Me>=3&&ye>70&&ye<650&&i.eave[at]>=2.3){const H=-le/2+le/Me/2,pe=ut%2?-1:1,de=ut<2?H:pe*Rt/2,he=ut<2?pe*ft/2:H,gt=ut<2?0:pe,xe=ut<2?pe:0,Ut=it+de*Tt-he*xt,Ht=ct+de*xt+he*Tt,D=gt*Tt-xe*xt,w=gt*xt+xe*Tt,K=D*Wt.tz-w*Wt.tx,lgG=e.yAt(Ut,Ht);if(Math.abs(K)>.35){const ht=((Wt.px-Ut)*Wt.tz-(Wt.pz-Ht)*Wt.tx)/K-Wt.half/Math.abs(K)+.4;if(ht>1.5&&ht<32){const ot=Ut+D*ht,mt=Ht+w*ht;Y.push(Ut,lgG,Ht),X.push(ot,e.yAt(ot,mt),mt)}}}}O.set([ut,lgBays[lgK],Math.round(lgEraAt(it,ct)*255),lgDrop],tt*4),i.roofC?lgRC.set(i.roofC.subarray(at*4,at*4+4),tt*4):lgRC[tt*4+3]=255,k=Math.min(k,Kt),U=Math.max(U,lgFl+i.roof[at])}const W=new fa;W.setAttribute("position",p),W.setAttribute("aPart",g),W.setIndex(v),W.setAttribute("aPos",new ni(A,3)),W.setAttribute("aDims",new ni(F,4)),W.setAttribute("aRot",new ni(z,4)),W.setAttribute("aLay",new ni(O,4)),W.setAttribute("aRoofC",new ni(lgRC,4)),W.instanceCount=C;const Q=new q((L%E+.5)*Yi-M/2,(k+U)/2,(Math.floor(L/E)+.5)*Yi-S/2),V=Math.hypot(Yi*.75,(U-k)/2)+60;W.boundingSphere=new hs(Q,V);const J=new Qt(W,m);if(J.customDepthMaterial=_,J.castShadow=r,J.receiveShadow=r,J.visible=!1,f.add(J),Y.length){const tt=new fa;tt.setAttribute("position",c),tt.setIndex(d),tt.setAttribute("aFrom",new ni(new Float32Array(Y),3)),tt.setAttribute("aTo",new ni(new Float32Array(X),3)),tt.instanceCount=Y.length/3,tt.boundingSphere=W.boundingSphere;const at=new Qt(tt,l);at.renderOrder=9,at.name="driveways",J.add(at)}if(lgWings){const lgG=new fa;lgG.setAttribute("position",p),lgG.setAttribute("aPart",lgWingPart),lgG.setIndex(v);for(const lgN of["aPos","aDims","aRot","aLay","aRoofC"])lgG.setAttribute(lgN,W.getAttribute(lgN));lgG.instanceCount=lgWings,lgG.boundingSphere=W.boundingSphere;const lgM=new Qt(lgG,m);lgM.customDepthMaterial=_,lgM.castShadow=r,lgM.receiveShadow=r,lgM.name="wings",J.add(lgM)}P.push({mesh:J,centre:Q,radius:V})}const R=Hg(t,e,r,lgEraAt);return R.visible=!1,f.add(R),{group:f,count:x+t.blocks.length,update(L){u.value.copy(L);let I=!1;for(const A of P){const F=L.distanceTo(A.centre)<n+A.radius;F!==A.mesh.visible&&(A.mesh.visible=F,I=!0)}const C=L.y<n*3;return C!==R.visible&&(R.visible=C,I=!0),I}}}// The roofs of the big buildings (the ones kept as outlines, not boxes): a mesh of their own, drawn by what kind each is.
function lgBlockRoofs(){const lgM=new on({vertexColors:!0,flatShading:!0,roughness:.82,metalness:0,side:Te});return lgM.onBeforeCompile=lgS=>{lgS.vertexShader=lgS.vertexShader.replace("#include <common>",`#include <common>
attribute vec4 aBlk; // where the vertex is in the building's own frame (metres along its longest wall, metres across), how wide each span of its roof is, and its kind (0 a shed, 1 a flat roof, 2 and 3 pitched in sheet metal and in tiles) with a random number after the point
attribute vec2 aBlkAxis; // which way its longest wall runs
varying vec4 vBlk;
varying vec3 vBlkAcross;`).replace("#include <beginnormal_vertex>","vec3 objectNormal = vec3(0.0, 1.0, 0.0);").replace("#include <begin_vertex>",`#include <begin_vertex>
vBlk = aBlk;
vBlkAcross = normalize((viewMatrix * vec4(-aBlkAxis.y, 0.0, aBlkAxis.x, 0.0)).xyz); // one metre across the building, as the view sees it`).replace("#include <shadowmap_vertex>",lgShadowUp),lgS.fragmentShader=lgS.fragmentShader.replace("#include <common>",`#include <common>
varying vec4 vBlk;
varying vec3 vBlkAcross;`).replace("#include <color_fragment>",`#include <color_fragment>
        // A building too big, or too uneven in outline, to be one of the boxes. Its roof is flat in the model and is
        // drawn here as what it would be. Sheds: sheet metal in spans, each falling both ways from its ridge, with clear
        // sheets let in on some. Shops and offices: a flat roof behind a parapet, with plant on it. Houses and units: a
        // pitched roof in spans. Generated: only the outline and the height are surveyed.
        // (the random number is one of 64 steps, read back to its step: carried across a roof it wavers a little, which would show)
        float lgKind = floor(vBlk.w + 0.001), lgSeed = (floor(fract(vBlk.w) * 64.0) + 0.5) / 64.0, lgDist = length(vViewPosition);
        float lgFine = 1.0 - smoothstep(110.0, 300.0, lgDist), lgMid = 1.0 - smoothstep(500.0, 900.0, lgDist);
        float lgTilt = 0.0; // the fall of the roof across the building, which turns the face to or from the sun
        if (abs(lgKind - 1.0) > 0.5) {
          float lgHouse = step(1.5, lgKind), lgSpan = vBlk.z;
          float lgT = fract(vBlk.y / lgSpan), lgOff = abs(lgT - 0.5) * lgSpan; // lgOff: metres from this span's ridge
          lgTilt = (lgT < 0.5 ? 1.0 : -1.0) * mix(0.16, 0.42, lgHouse);
          float lgRows = 1.0 - 0.2 * step(0.84, fract(lgOff / 0.36)), lgRibs = 1.0 - 0.13 * step(0.86, fract(vBlk.x / 0.76));
          diffuseColor.rgb *= mix(1.0, mix(lgRibs, lgRows, step(2.5, lgKind)), lgFine);
          diffuseColor.rgb *= mix(1.0, 1.12, step(lgOff, mix(0.45, 0.17, lgHouse)) * mix(lgMid, lgFine, lgHouse)); // the ridge
          diffuseColor.rgb *= mix(1.0, 0.8, step(lgSpan * 0.5 - 0.3, lgOff) * lgMid); // the gutters, along the eaves and between two spans
          float lgSheet = (1.0 - lgHouse) * step(0.45, fract(lgSeed * 12.7)) * step(0.88, fract(vBlk.x / 7.6 + lgSeed)) * step(lgSpan * 0.09, lgOff) * step(lgOff, lgSpan * 0.43);
          diffuseColor.rgb = mix(diffuseColor.rgb, vec3(0.6, 0.65, 0.6), lgSheet * 0.6 * lgMid);
        } else {
          // sheets of roofing a little apart in tone, and air conditioning plant here and there
          vec2 lgSheets = floor(vBlk.xy / vec2(26.0, 17.0));
          diffuseColor.rgb *= 0.95 + 0.1 * fract(sin(dot(lgSheets, vec2(12.9898, 78.233)) + lgSeed * 40.0) * 43758.5453);
          vec2 lgP = vBlk.xy / 13.0;
          float lgR = fract(sin(dot(floor(lgP), vec2(127.1, 311.7)) + lgSeed * 71.0) * 43758.5453);
          vec2 lgAt = (fract(lgP) - 0.3 - 0.4 * vec2(fract(lgR * 7.3), fract(lgR * 13.7))) * 13.0; // metres from this patch's unit
          float lgSize = 1.0 + 1.3 * fract(lgR * 5.1), lgBox = max(abs(lgAt.x), abs(lgAt.y) * 1.3);
          float lgUnit = step(0.6, lgR) * step(lgBox, lgSize) * (1.0 - smoothstep(900.0, 1500.0, lgDist));
          diffuseColor.rgb = mix(diffuseColor.rgb, mix(vec3(0.5, 0.51, 0.52), mix(vec3(0.3, 0.31, 0.32), vec3(0.64, 0.65, 0.65), step(lgBox, lgSize - 0.35)), lgFine), lgUnit);
        }`).replace("#include <normal_fragment_begin>",`#include <normal_fragment_begin>
        normal = normalize(normal - lgTilt * vBlkAcross);`)},lgM.customProgramCacheKey=()=>"logan-block-roofs",lgM}
function Hg(i,t,e,lgEraAt){const n=new Xe,lgTop=new Xe,s=Gn(4131),r=Ra.slice(32).map(N),lgFlat=[N(0xCFCEC8),N(0xC2C3BE),N(0xB4B6B2),N(0xD9D7CF)],o=[N(13618112),N(12434098),N(14275266)],lgInfo=[],lgAxis=[];for(const l of i.blocks){const c=l.p.length/2,d=new Array(c*2);let f=0,h=0,u=1/0;for(let _=0;_<c;_++){const p=l.p[_*2]/10,g=l.p[_*2+1]/10;d[_*2]=p,d[_*2+1]=g,f+=p/c,h+=g/c,u=Math.min(u,t.yAt(p,g))}const m=t.yAt(f,h)+l.e+(l.a-l.e)*.6;
let lgLong=0,lgC=1,lgS=0;for(let _=0;_<c;_++){const p=(_+1)%c,g=d[p*2]-d[_*2],v=d[p*2+1]-d[_*2+1],M=Math.hypot(g,v);M>lgLong&&(lgLong=M,lgC=g/M,lgS=v/M)}
let lgU0=1/0,lgV0=1/0,lgV1=-1/0;for(let _=0;_<c;_++){const p=d[_*2]*lgC+d[_*2+1]*lgS,g=d[_*2+1]*lgC-d[_*2]*lgS;lgU0=Math.min(lgU0,p),lgV0=Math.min(lgV0,g),lgV1=Math.max(lgV1,g)}
const lgArea=Math.abs(vr(d)),lgSeed=s(),lgPick=s(),lgWide=lgV1-lgV0,lgHouse=lgArea<900&&l.a-l.e>=1.2&&l.e<7,lgFlatRoof=!lgHouse&&(lgArea>=9e3||lgArea>=1100&&lgSeed<.3),lgTone=lgHouse?Math.floor(lgPick*16):0,lgKind=lgFlatRoof?1:lgHouse?lgTone<8?2:3:0,lgCol=l.c!=null?N(l.c):lgFlatRoof?lgFlat[Math.floor(lgPick*lgFlat.length)]:lgHouse?N(Ra[lgTone+(s()<lgEraAt(f,h)?16:0)]):r[Math.floor(lgPick*r.length)],lgSpan=lgWide/Math.max(1,Math.round(lgWide/(lgHouse?9:22))),lgFrom=lgTop.vertexCount;
n.walls(d,u-.4,m+(lgFlatRoof?.7:0),o[Math.floor(s()*o.length)],.22),lgTop.cap(d,m,lgCol);
for(let _=lgFrom;_<lgTop.vertexCount;_++){const p=lgTop.pos[_*3],g=lgTop.pos[_*3+2];lgInfo.push(p*lgC+g*lgS-lgU0,g*lgC-p*lgS-lgV0,lgSpan,lgKind+(Math.floor(lgSeed*60)+.5)/64),lgAxis.push(lgC,lgS)}}
const a=new Qt(n.build(),Xi({roughness:.84}));a.castShadow=e,a.receiveShadow=e,a.name="blocks";const lgG=lgTop.build();lgG.deleteAttribute("normal"),lgG.deleteAttribute("glow"),lgG.setAttribute("aBlk",new qt(new Float32Array(lgInfo),4)),lgG.setAttribute("aBlkAxis",new qt(new Float32Array(lgAxis),2));const lgRoof=new Qt(lgG,lgBlockRoofs());return lgRoof.castShadow=e,lgRoof.receiveShadow=e,lgRoof.name="block roofs",a.add(lgRoof),window.anFreeCpu&&(window.anFreeCpu(a),window.anFreeCpu(lgRoof)),a}