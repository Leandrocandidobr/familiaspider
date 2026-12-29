// How near the eye each kind of the scenery is drawn in "Baixa"
// (leve.js), in metres; the city itself ends some hundreds of metres off, but
// what is laid on it (cornices, kerbs, lawns, the crowns of a park) is most
// of its triangles and is lost to a small picture long before that.
const FIM = [
  [/ · trim$/,130],
  [/ · (quarter fresco|posters|resting shade)$/,90],
  [/ · (commerce|market)/,170],
  [/^Island parks · crowns/,300],
  [/^Island parks/,190],
  [/^Island · cables/,520],
  [/^Island landmark · /,220],
  [/^QG (fino|trim)/,14],
  [/^QG/,200],
  [/ · near$/,560],
  [/ · fine/,90],
  // Goiânia and Shibuya (places/).
  [/^Frisos/,130],
  [/^(Letreiros|Placas|Letras)/,150],
  [/^Pintura do chão/,170],
  [/^(Signals|Ferragens|Postes|Folhas do lago)/,130],
  [/^Casas/,240],
  [/^(Trilhos|Passarelas|Viaduto|Via expressa)/,320],
  [/^Praça/,220]
]
// Each name is looked up once: there are some thousand meshes and few names.
const uma = lista => { const feitas = new Map(); return name => {
  let far = feitas.get(name)
  if (far === undefined) feitas.set(name,far = lista.find(([which]) => which.test(name))?.[1] ?? Infinity)
  return far
} }
export const ate = uma(FIM)

// A tile's richer layers, by the reach they were made for (facade/kit.js, LOW).
export const camada = reach => !(reach < Infinity) ? Infinity : reach >= 300 ? 130 : reach >= 200 ? 90 : reach >= 150 ? 60 : 40

// What is drawn whole, whatever part of it is near: hidden past a distance
// from its own bounds. It is kept off the camera's layer, for whether it is
// visible is said by whoever it belongs to. Looked at again a few times a
// second; what the scene holds, every few seconds.
const INTEIRO = [[/^Portal$/,330],[/ · (quarter fresco|posters|resting shade)$/,90],[/ · (commerce|market)/,170],[/^Copas ao longe/,250],[/^Flores/,70],[/^(Letreiros|Placas|Letras)/,150],[/^(Frisos|Signals|Ferragens|Postes|Folhas do lago)/,130],[/^Bandeiras/,120],[/^QG (fino|trim)/,14],[/^QG/,200],[/^Island landmark · /,240],[/^Island parks · crowns/,320],[/^Island parks/,220],[/ · near$/,560],[/^Inland El/,240],[/^Island · cables/,520]]
// One cut into squares (runs.js) is left out as well once the nearest of it is
// past what its squares are drawn to: they are not even looked at then.
const inteiro = uma(INTEIRO)
const seu = o => !o.isMesh || o.isSkinnedMesh || !(o.boundingSphere || !o.isInstancedMesh && o.geometry?.boundingSphere) ? Infinity :
  o.userData.runs ? ate(o.name) : inteiro(o.name)
export function vigia(ctx) {
  const {scene} = ctx, list = [], limits = []
  let last = -1, seen = -Infinity
  ctx.tick((t,dt,camera) => {
    if (!camera || t-last < .22 && t >= last) return
    last = t
    if (t-seen > 4 || t < seen) {
      seen = t
      list.length = limits.length = 0
      scene.traverse(o => { const far = seu(o); if (far < Infinity) { list.push(o); limits.push(far) } })
    }
    const e = camera.position
    for (let i = 0; i < list.length; i++) {
      const o = list[i], s = o.boundingSphere ?? o.geometry.boundingSphere, m = o.matrixWorld.elements
      if (!s) continue
      const x = s.center.x+m[12], y = s.center.y+m[13], z = s.center.z+m[14]
      o.layers.mask = Math.hypot(x-e.x,y-e.y,z-e.z)-s.radius > limits[i] ? 0 : 1
    }
  })
}
