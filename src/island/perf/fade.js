// A layer of detail is drawn only within its reach of the player. Switched
// on and off a tile (or a ground square) at a time it pops: a whole tile's
// sills and mullions appear in one frame. Here the layer's material itself
// ends pixel by pixel: whole to its reach, then thinning out through a
// dither over FADE metres more, so detail comes in as the player nears it
// and the switch of the mesh, made past the end of that, is never seen.
import {Vector3} from 'three'
import {NASCE} from '../../render/porDesenho.js'

// Metres over which a layer thins out past its reach.
export const FADE = 30

const ANCHOR = 'void main(){'
// vPoint is the fragment's place in the world; islandReach the player's x
// and z and the layer's reach. To the reach everything; past it, through
// the metres of the fade, as many pixels as the distance leaves (a fixed
// screen pattern, so it does not crawl); then nothing. A layer that was
// built late, its place already within reach, comes in through the same
// pattern over a moment (vNasce, render/porDesenho.js).
const cut = `{float islandAway=length(vPoint.xz-islandReach.xy);
float islandKeep=vNasce;
if(islandAway>islandReach.z)islandKeep=min(islandKeep,1.-(islandAway-islandReach.z)/${FADE}.);
if(islandKeep<1.&&islandKeep<=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))))discard;}`

// Make a surface material (ctx.material) end past `reach` metres from the
// player. Before its first use. Returns the vector to keep the player's
// place in (x, z; the third is the reach), or null if the shader is not
// the surface shader this was written for (then the material is left as
// it is, and the layer shows as it did).
export function fading(material,reach) {
  if (!Number.isFinite(reach) || !material?.fragmentShader?.includes(ANCHOR) || !material.fragmentShader.includes('vPoint') || !material.vertexShader?.includes(ANCHOR)) return null
  const value = new Vector3(0,0,reach)
  material.uniforms.islandReach = {value}
  material.vertexShader = `layout(location = ${NASCE}) in float nasce;\nvarying float vNasce;\n`+material.vertexShader.replace(ANCHOR,ANCHOR+'vNasce=nasce;')
  material.fragmentShader = 'uniform vec3 islandReach;\nvarying float vNasce;\n'+material.fragmentShader.replace(ANCHOR,ANCHOR+cut)
  material.needsUpdate = true
  return value
}
