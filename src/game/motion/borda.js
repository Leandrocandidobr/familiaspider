import { Vector3, MathUtils } from 'three'

// Over a ledge that stands out from the wall: a cornice, a balcony, a shop's
// marquee, the overhang of a floor. The hands cannot go past it, so the body
// is thrown out, up and over it in a somersault, on to the ledge or back on
// to the wall above. The way is looked for once, before leaving the wall,
// and is then followed to the end.
const { smoothstep, clamp } = MathUtils
const REACH = 4.2, HIGH = 9

export function borda(geo, body, p, v) {
  const from = new Vector3(), n = new Vector3(), next = new Vector3()
  let on = false, t = 0, time = 0, out = 0, high = 0, back = 0, land = 0, rest = 0, onWall = false

  function plan(normal) {
    if (on || rest > 0) return false
    rest = .25
    n.set(normal.x,0,normal.z).normalize()
    from.copy(p)
    const free = (d,y) => body.clear(p.x+n.x*d,y,p.z+n.z*d)
    for (out = .3; out <= REACH; out += .2) {
      // Room to step out to there, a little below if need be.
      if (!free(out,p.y)) { if (!free(out,p.y-.6)) return false; continue }
      let top = p.y
      while (top < p.y+HIGH && free(out,top+.35)) top += .35
      if (top < p.y+1) continue
      // The first floor to stand on, looking back in from there.
      for (let h = p.y+.6; h <= top; h += .25) {
        for (const d of [.6,.95,1.4]) {
          if (d > out+1.3) continue
          const x = p.x+n.x*(out-d), z = p.z+n.z*(out-d)
          const floor = body.below(x,h+.01,z,.3,.08)
          if (!floor || floor.s?.dynamic || floor.y < p.y+.45 || !body.clear(x,floor.y+.02,z)) continue
          if (!free(out,floor.y+.35) || !free(out-d*.5,floor.y+.35)) continue
          land = floor.y; back = d; onWall = false
          return begin(top)
        }
      }
      // Too thin to stand on: the wall goes on above it.
      for (let h = p.y+1.3; h <= top-.1; h += .3) if (free(0,h) && !free(0,h-.45) && free(out*.5,h)) {
        land = h; back = out; onWall = true
        return begin(top)
      }
    }
    return false
  }
  function begin(top) {
    high = Math.min(top,land+(onWall ? .1 : .75))
    time = clamp(.40+.07*out+(high-p.y)/15,.52,.95)
    t = 0
    on = true
    return true
  }
  // One tick along it. Says when it is over: 'chao', 'parede' or null.
  function step(dt) {
    t += dt
    const u = Math.min(1,t/time)
    const away = out*smoothstep(u,0,.42)-back*smoothstep(u,.60,1)
    const y = u < .74 ? from.y+(high-from.y)*smoothstep(u,.14,.74) : high+(land-high)*((u-.74)/.26)**2
    next.copy(from).addScaledVector(n,away).setY(y)
    v.subVectors(next,p).multiplyScalar(1/dt)
    p.copy(next)
    if (u < 1) return null
    on = false
    rest = .2
    if (onWall) v.copy(n).multiplyScalar(-3).setY(6)
    else v.copy(n).multiplyScalar(-2.4)
    return onWall ? 'parede' : 'chao'
  }
  return {plan, step, tick(dt) { rest -= dt }, reset() { on = false; rest = 0 }, normal:n,
    get on() { return on }, get time() { return time }}
}
