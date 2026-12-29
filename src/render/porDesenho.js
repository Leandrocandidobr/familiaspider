// Two numbers that go with one draw, for the meshes that share a material: a
// uniform would make the renderer send all the material's again for each of
// them, and a field would be written at every vertex. A vertex field no mesh
// brings reads the same number at every corner, the one last said for its
// place, so it is said just before the draw and taken back after it.
//   NASCE    how far a mesh that has just arrived has come in, 0 to 1
//   ALCANCE  how far from the player a kind of prop is drawn, in metres; 0
//            where it has no end
export const NASCE = 14, ALCANCE = 15

// As they are for whoever says nothing.
export function comum(gl) {
  gl.vertexAttrib1f(NASCE,1)
  gl.vertexAttrib1f(ALCANCE,0)
}

// How long a mesh takes to come in, in milliseconds.
export const CHEGADA = 650

// The meshes on their way in. chega(mesh) starts one, whose material must
// read NASCE (island/perf/fade.js); passo(now) is called once a frame and
// ends those that are in.
export function chegadas(gl) {
  const vindo = new Map()
  return {
    chega(mesh,fim = null,now = performance.now()) {
      if (vindo.has(mesh)) return
      const antes = mesh.onBeforeRender, depois = mesh.onAfterRender
      const o = {de:now,k:0,antes,depois,fim}
      vindo.set(mesh,o)
      mesh.onBeforeRender = function (a,b,c,d,e,f) { antes.call(this,a,b,c,d,e,f); gl.vertexAttrib1f(NASCE,o.k) }
      mesh.onAfterRender = function (a,b,c,d,e,f) { gl.vertexAttrib1f(NASCE,1); depois.call(this,a,b,c,d,e,f) }
    },
    passo(now = performance.now()) {
      for (const [mesh,o] of vindo) {
        const k = Math.min(1,(now-o.de)/CHEGADA)
        o.k = k*k*(3-2*k)
        if (k < 1) continue
        mesh.onBeforeRender = o.antes
        mesh.onAfterRender = o.depois
        vindo.delete(mesh)
        o.fim?.(mesh)
      }
    },
    get size() { return vindo.size }
  }
}
