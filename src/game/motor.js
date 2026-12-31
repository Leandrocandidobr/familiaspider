import { Vector3, MathUtils } from 'three'
import { geometry } from './motion/geometry.js'
import { body } from './motion/body.js'
import { limits } from './motion/limits.js'
import { wallRide } from './motion/bank.js'
import { awning } from './motion/awning.js'
import { strand } from './motion/strand.js'
import { parkour } from './motion/parkour.js'
import { water } from './motion/water.js'
import { winds } from './motion/wind.js'
import { zipline, ZIP } from './motion/zip.js'
import { tether } from './motion/tether.js'
import { stance } from './motion/stance.js'
import { wallRun } from './motion/wallrun.js'
import { borda } from './motion/borda.js'
import { voo } from './motion/voo.js'
import { estilingue } from './motion/estilingue.js'
import { barra } from './motion/barra.js'

// Bumped whenever a change to the movement would alter a timed run. Each
// leaderboard row records the version it was set on; boards carry over.
export const PHYSICS_VERSION = '2.8'

const GRAVIDADE = 23.5
export const G = GRAVIDADE
const { clamp } = MathUtils
const home = new Vector3(-1.5,0,13.5)
const flat = v => Math.hypot(v.x,v.z)
const onFoot = state => state === 'ground' || state === 'land'
const strides = {walk:2.55, go:7.6, run:17.4}
// Free flight: below AIR_HOP m/s a jump is steered directly. Above
// AIR_CARRY the path can only be bent, by AIR_LEAN m/s² of sideways pull
// and never faster than AIR_TURN rad/s.
// A swing chain cruises at SWING_PACE m/s and earns up to SWING_FLOW more
// from well-timed releases.
const SWING_PACE = 38, SWING_FLOW = 27
// Landing faster than SKID m/s skids, faster than ROLL rolls. The slide
// lasts about a fixed time, a little longer for the fastest landings, so
// its length grows with the speed.
const SKID = 12.5, ROLL = 24, SKID_TIME = .38, ROLL_TIME = .66
const AIR_HOP = 9, AIR_CARRY = 17, AIR_LEAN = 18, AIR_TURN = 1.15
// The swing button thrown sideways asks for the next corner on that side.
// The request stands for FLICK.wait seconds, or until a corner already in
// sight arrives, and the view is carried round with the turn.
const FLICK = {wait:.3, most:1.5, every:.05, settle:.6}
// A held swing line is cut once something has stood between the hand and
// the grip for HIDDEN seconds running: a brush past a cornice or a roof's
// bulkhead leaves it on, a wall that stays in the way does not.
const HIDDEN = .2
// The web button let go within TOQUE seconds is a tap: a pull, to a front no
// more than ALCANCE metres away. Within CURTO it is still no swing anyone
// steered, and with no front to be pulled to it is taken for a tap too. That
// one looks for a line for EMBALO seconds; with none to be had, it is a pull.
// A press less than CEDO seconds old when its line is cut short, by the street
// or by something overhead, has not had its swing: it casts again.
const TOQUE = .24, CURTO = .36, ALCANCE = 66, EMBALO = .42, CEDO = .9
const wrap = angle => Math.atan2(Math.sin(angle),Math.cos(angle))

export function createMotor(ctx) {
  // How hard things fall: as on Earth, but for another world (cosmos/).
  let G = GRAVIDADE*(ctx.gravidade ?? 1)
  const geo = geometry(ctx,home)
  // What the suit of the moment changes (powers/): null for the rope's.
  let power = null, leaping = false, asked = false
  // The strongman's leap (powers/): the button held gathers it, let go it is
  // sprung, along the arc shown meanwhile. `descanso`: seconds until the next.
  const salto = {on:false, k:0, t:0, dir:new Vector3(0,0,-1), v:new Vector3(), pts:Array.from({length:40},()=>new Vector3()), n:0, at:new Vector3(), normal:new Vector3(0,1,0), hit:false, voando:0}
  let descanso = 0
  const LEAP = {wait:.85, full:1.0}
  // A jump off the ground, measured by the hand (controls.js, `medido`): the
  // button held takes it all the way, a hero's jump; let go on the way up it
  // is a hop, no higher than a wall and no further than the walk would go.
  // `antes`: how fast they went before the jump threw them forward.
  let pulo = null, curto = false
  const HOP = 6.5
  // By hand (controls.js, `medido`) nobody is flung about: the walk is a walk
  // whatever the suit, the stick kept at its end is a run only a little
  // faster, and flat out is for the suit that sprints, when its button asks
  // (`turbo`). Whatever else moves a motor keeps the paces as they were.
  const PASSO = 7, CORRIDA = 1.5
  const pace = input => {
    const k = power?.pace ?? strides
    if (input.walk) return k.walk*motor.lento
    if (!input.medido) return (input.run ? k.run : k.go)*motor.lento
    const go = Math.min(k.go,PASSO)
    return (input.turbo ? k.run : input.run ? Math.min(k.run,go*CORRIDA) : go)*motor.lento
  }
  const waterAt = ctx.crossing ? ctx.waterAt || ((x,z) => z < -135 && z > -662) : null
  const {wind,leaving,boundary} = winds(ctx)
  const feet = body(geo,waterAt,leaving,ctx.pond)
  const p = new Vector3(), v = new Vector3(), ride = new Vector3()
  const grade = new Vector3(), toeGrade = new Vector3()
  const nearby = [], contact = {y:0,grade:null,stairs:false}
  const beam = new Vector3(), along = new Vector3()
  const action = {mode:'ground', age:0, velocity:v, hand:0, anchor:null,
    wall:null, support:null, grade:null, sample:null, impact:0, tension:0, dive:false, touchdown:Infinity, rise:0, crest:0,
    boundary:false, ascent:null, hoist:null, holdDist:0, releaseRise:0,
    move:null, moveAge:0, flow:0, slack:0, releaseQuality:0, releaseAge:Infinity, hang:0, speed:0, swivel:0,
    cornerLeft:null, cornerRight:null, runWall:null}
  // `geo` answers what stands where, for whatever asks without moving (courses/place.js).
  const motor = {position:p, velocity:v, yaw:Math.PI, runSpeed:0, action, reset, step, cast:geo.cast, geo, street:feet.street, below:feet.below, clear:feet.clear, fling,
    get power() { return power }, set power(next) { if (power !== next) { asas?.sai(); soltaTudo() } power = next; walls.hurry(next?.climb ?? 1); if (next) { rope.release(); endLine() } },
    limits:limits(geo), pesa(k) { G = GRAVIDADE*k }, salto, get descanso() { return descanso }, lento:1}
  const river = waterAt && water(waterAt,feet,p,v,action,ctx.pond,ctx.mundo ? geo.nivel : geo.nivel?.agua)
  const canopy = awning(geo,p,v)
  const rope = strand(geo,feet,p,v,action)
  const ascent = wallRide(geo,feet,p,v,action,rope)
  const walls = parkour(geo,feet,p,v,action,wind)
  const zip = zipline(geo,feet,p,v,action)
  const corner = tether(geo,feet,p,v,action)
  const runner = wallRun(geo,feet,p,v,action,G)
  const ledge = borda(geo,feet,p,v)
  const asas = motor.voo = voo(ctx,geo,feet,p,v,action,waterAt)
  const sling = estilingue(geo,feet,p), bar = motor.barra = barra(geo,feet,p,v,() => ctx.actor?.tall ?? 1)
  // How long ago the web button was pressed, and what a tap of it asks for:
  // `puxao`, a pull that way; `embalo`, a swing of its own, for how long yet
  // it may look for a line; `daRua`, how fast they were going on foot, where
  // the press sprang off the ground.
  let toque = 9, puxao = null, embalo = 0, daRua = null, deParede = null, deParedeT = 0
  const olho = new Vector3(), mira = new Vector3(), alvo = new Vector3()
  const intent = new Vector3(), heading = new Vector3(), forward = new Vector3(), backward = new Vector3()
  const course = new Vector3(), delta = new Vector3()
  const launch = new Vector3(), deck = new Vector3()
  const eyeing = new Vector3(), ahead = new Vector3()
  const overhead = new Vector3(), blockedCourse = new Vector3(), into = new Vector3()
  let pushOff, shoulder, lastYaw, lastPitch, aiming, stepDown
  let blocked, apex, braced, heldDive, dropping, faceTime, lastFace
  let support, grace, buffer, leapTime, wallWait, lastJump, lastGrip, pushing, recast, toe
  let line, tapped, eta, slide, landed, flicked, level, stalled
  let flick, flickAge, flickTry, view, viewHold, settle, settleYaw, lastView, drift, coast, cling, snag, crest, shove
  // One press of the swing button is one line. `caught`: this press has
  // had its line. `spent`: that line is gone and the button is still
  // down, so it counts as up until it is let go, by hand or for a dive.
  let caught, spent, holding
  // How long the line has been out of sight, and whether that began, or
  // a line was lost, in a dive.
  let hidden, hiddenInDive, lostInDive

  // A move is the finer state within a mode: zip, point, launch, corner,
  // skid or roll. The mode itself stays one the rig already knows.
  function move(name) {
    if (action.move === name) return
    action.move = name
    action.moveAge = 0
    const legacy = name && stance(name)
    if (legacy && legacy !== action.mode && !(onFoot(legacy) && onFoot(action.mode))) {
      action.mode = legacy
      action.age = 0
    }
  }

  // Drop a line that belongs to a move rather than to the swing.
  function endLine() {
    if (!line) return
    line = null
    action.anchor = null
    action.hand = 0
    action.tension = 0
  }

  function mode(name) {
    action.move = null
    lastFace = null
    stepDown = false
    if (name !== 'jump') pushOff = shoulder = null
    if (name !== 'wall') action.lip = null
    if (name !== 'wall' && name !== 'vault') action.wall = action.ironwork = null
    if (name !== 'land' && name !== 'swim') action.impact = 0
    if (name !== 'vault') action.rise = action.crest = 0
    action.mode = name
    action.age = 0
  }

  // Stopped under something that stands out from the wall: over it, in a
  // somersault, if there is a way.
  function overhang(normal) {
    if (!normal || !ledge.plan(normal)) return false
    ascent.clear()
    rope.release()
    endLine()
    runner.clear()
    coast = blocked = false
    support = null
    braced = pushing = grace = buffer = cling = crest = 0
    motor.yaw = Math.atan2(-ledge.normal.x,-ledge.normal.z)
    mode('air')
    move('mortal')
    action.stunt = ledge.time
    return true
  }

  function reset(position=home,yaw=Math.PI,start=0) {
    motor.trilho = null
    ledge.reset()
    asas?.reset()
    sling.cancela(); bar.reset(); action.barra = action.linhas = null; toque = 9; embalo = 0; puxao = daRua = null
    salto.on = false; salto.k = salto.n = salto.voando = descanso = 0; motor.lento = 1; action.bound = false
    if (Array.isArray(position)) p.fromArray(position)
    else p.copy(position)
    v.set(0,0,0)
    motor.yaw = yaw
    motor.runSpeed = grace = buffer = wallWait = pushing = recast = 0
    braced = 0
    heldDive = dropping = toe = false
    leapTime = 100
    lastYaw = lastPitch = null
    aiming = 0
    launch.set(0,0,0)
    lastJump = lastGrip = blocked = tapped = landed = flicked = coast = false
    caught = spent = holding = false
    hidden = 0
    hiddenInDive = lostInDive = false
    cling = snag = crest = shove = 0
    flick = flickAge = flickTry = settle = action.swivel = drift = 0
    viewHold = lastView = null
    line = null
    eta = Infinity
    slide = stalled = 0
    level = p.y
    zip.reset()
    corner.reset()
    action.move = null
    action.moveAge = 0
    action.impactSpeed = action.landSpeed = 0
    action.cornerLeft = action.cornerRight = null
    feet.reset()
    geo.update(start,p)
    river?.reset()
    feet.separate(p)
    // A requested start can be buried between several stacked roof caps.
    if (!feet.clear(p.x,p.y,p.z)) p.y = feet.below(p.x,1e4,p.z)?.y ?? p.y
    support = feet.below(p.x,p.y+.055,p.z,.11)
    if (support) {
      p.y = support.y
      v.set(support.vx,support.s?.vy || 0,support.vz)
    }
    rope.release()
    rope.reset()
    canopy.clear()
    ascent.clear()
    runner.clear()
    walls.reset()
    const swimming = river?.contact()
    if (swimming) {
      support = null
      v.set(0,0,0)
    }
    mode(swimming ? 'swim' : support ? 'ground' : 'air')
    apex = p.y
    action.ironCast = null
    action.drop = action.catchSpeed = 0
    action.flow = action.releaseQuality = action.hang = 0
    action.releaseAge = Infinity
    action.catchAge = Infinity
    action.clearance = support || swimming ? 0 : 150
    action.impact = 0
    action.wetTouch = false
    river?.observe()
    platform()
    action.dive = action.boundary = action.windup = false
    action.touchdown = Infinity
  }

  function face(x,z,dt) {
    if (Math.abs(x)+Math.abs(z) < .02) return
    const turn = Math.atan2(x,z)-motor.yaw
    const error = Math.atan2(Math.sin(turn),Math.cos(turn))
    motor.yaw += clamp(error*(1-Math.exp(-23*dt)),-14*dt,14*dt)
  }

  // Thrown free of the floor, a wall or a line, by a blow or to land one
  // (brawl/).
  function fling(x,y,z) {
    if (bar.on) bar.larga(.4)
    sling.cancela(); action.barra = action.linhas = null
    ascent.clear()
    rope.release()
    endLine()
    runner.clear()
    coast = false
    support = null
    grace = buffer = cling = shove = 0
    v.set(x,y,z)
    leapTime = 0
    launch.copy(v)
    wallWait = .3
    mode('air')
  }

  // Whatever the hands were busy with: the sling, a bar.
  function soltaTudo() {
    if (bar.on) { bar.larga(.4); if (action.mode === 'swing') mode('air') }
    sling.cancela(); action.barra = action.linhas = null
  }

  function takeOff(vertical) {
    v.y = vertical
    toe = false
    launch.copy(v)
    support = null
    grace = buffer = leapTime = 0
    mode('jump')
  }

  // A leap over the rooftops. How far it goes is how long it was gathered:
  // from a hop over a bus to three blocks away.
  function arco(k) {
    const {near,far,low,high} = power.leap, up = low+(high-low)*k, time = 2*up/G
    salto.v.copy(salto.dir).multiplyScalar((near+(far-near)*k**1.25)/time).setY(up)
    return salto.v
  }
  function bound() {
    const from = action.wall, k = salto.k
    arco(k)
    if (from) {
      // Off a wall: out and away, or, at the wall itself, up along it.
      const into = salto.dir.dot(from)
      ascent.clear(); walls.reset()
      if (into < -.1) { salto.v.x = from.x*3.2; salto.v.z = from.z*3.2; salto.v.y = Math.min(salto.v.y,30+8*k) }
      wallWait = into < -.1 ? .5 : .3
    }
    v.x = salto.v.x
    v.z = salto.v.z
    if (Math.hypot(v.x,v.z) > .5) motor.yaw = Math.atan2(v.x,v.z)
    takeOff(salto.v.y)
    action.bound = true
    action.boundTime = 2*salto.v.y/G
    salto.on = false; salto.voando = .01
    salto.n = 0
    platform()
  }
  // Where it would come down, drawn while it is gathered.
  const mira0 = new Vector3(), mira1 = new Vector3()
  function mirar() {
    arco(salto.k)
    const a = mira0.copy(p), step = .085
    a.y += .9
    let vy = salto.v.y, n = 0
    salto.hit = false
    if (action.wall) { salto.n = 0; return }
    for (let i=0; i<salto.pts.length; i++) {
      const b = mira1.set(a.x+salto.v.x*step,a.y+vy*step-.5*G*step*step,a.z+salto.v.z*step)
      vy -= G*step
      const l = a.distanceTo(b), free = geo.cast(a,b,.3,false), floor = vy < 0 ? feet.below(b.x,a.y,b.z,a.y-b.y+.9) : null
      if (floor && b.y-.9 <= floor.y) {
        salto.at.set(b.x,floor.y,b.z); salto.normal.set(0,1,0); salto.hit = true
        salto.pts[n++].copy(salto.at); break
      }
      if (free < l-1e-3) {
        salto.at.copy(a).lerp(b,Math.max(0,free)/l); salto.normal.set(-salto.dir.x,0,-salto.dir.z); salto.hit = true
        salto.pts[n++].copy(salto.at); break
      }
      salto.pts[n++].copy(b)
      a.copy(b)
      if (b.y < -30) break
    }
    salto.n = n
  }

  function jump(grip,run) {
    const x = support?.vx || 0, z = support?.vz || 0
    const speed = Math.hypot(v.x-x,v.z-z)
    const go = flat(intent) > .05
    const kick = grip ? (run ? 25 : 19) : go ? Math.max(speed,run ? 19 : 12.5) : speed
    if (grip || go) {
      const carry = Math.max(speed,kick)
      // During a quick touchdown, continue the arc through the next step.
      if (grip && speed > 10 && (v.x-x)*heading.x+(v.z-z)*heading.z > speed*.75) {
        v.x = x+(v.x-x)*carry/speed
        v.z = z+(v.z-z)*carry/speed
      } else {
        v.x = x+heading.x*carry
        v.z = z+heading.z*carry
      }
    }
    const lift = power?.jump ?? (grip ? (run ? 22 : 18) : go ? (run ? 24.5 : 21) : 18.5)
    takeOff(lift+(support?.s?.vy || 0))
    pulo = grip ? null : {antes:speed, t:0}
    curto = false
  }
  function hop(input,dt) {
    // (A hop is steered like a walk all the way down: the air does not make it a sprint.)
    if (curto && (support || action.wall || action.anchor || action.mode !== 'jump' && action.mode !== 'air')) curto = false
    if (!pulo) return
    pulo.t += dt
    if (support || action.wall || action.anchor || action.mode !== 'jump' && action.mode !== 'air' || v.y <= HOP) { pulo = null; return }
    // (The quickest touch still leaves the ground: a tenth of a second of rise.)
    if (!input.medido || input.jump || pulo.t < .1) return
    const f = Math.hypot(v.x,v.z), want = Math.max(pulo.antes,flat(intent) > .05 ? pace(input) : 0)
    if (f > want && f > .01) { v.x *= want/f; v.z *= want/f }
    v.y = HOP
    pulo = null
    curto = true
  }

  function catchWall(contact,walking=false,planted=false,press=intent,flow=false) {
    if (dropping || wallWait > 0 || !walls.catchWall(contact,press,buffer > 0,walking,planted,flow)) return false
    rope.release()
    support = null
    braced = pushing = grace = buffer = 0
    motor.yaw = Math.atan2(-action.wall.x,-action.wall.z)
    if (walls.short() || walls.canVault()) mode('vault')
    else mode('wall')
    return true
  }

  // The planted foot can be across a ridge before the pelvis. Sample the
  // heel or toe separately there. The result is reused on the next call.
  function sample(x,z) {
    const floor = feet.below(x,p.y+1,z,2,.055)
    if (!floor) return null
    contact.y = floor.y
    contact.grade = geo.grade(floor.s,x,toeGrade)
    contact.stairs = !!floor.s?.stairs
    return contact
  }

  function nearSlope() {
    for (const s of geo.query(p.x-.62,p.z-.62,p.x+.62,p.z+.62,nearby,p.y-1,p.y+1))
      if (s.player && (s.slope || s.stairs) && Math.abs(geo.top(s,p.x,p.z)-p.y) < 1 &&
          geo.overlap(s,p.x,p.z,.62)) return true
    return false
  }

  function platform() {
    const s = support?.s
    // A capsule can be supported slightly off the centre of a narrow
    // rail. Give the feet the actual tread line, even at a change of grade.
    if ((s?.tag === 'bridge' || s?.tag === 'handrail') && s.w < .68 && s.d > 2.1 && !s.r) {
      const cross = (s.x-p.x)*s.cos-(s.z-p.z)*s.sin
      // Signed distance to the splice collar at the nearer segment end.
      const d = (p.x-s.x)*s.sin+(p.z-s.z)*s.cos
      action.beam = beam.set(s.cos*cross,0,-s.sin*cross)
      action.beamAxis = along.set(s.sin,0,s.cos)
      action.beamRadius = s.w*.5
      action.beamJoint = (d<0?-1:1)*(s.d*.5-.004-Math.abs(d))
    } else {
      action.beam = action.beamAxis = null
      action.beamRadius = 0
      action.beamJoint = null
    }
    action.grade = geo.grade(s,p.x,grade)
    action.sample = support && (action.grade || nearSlope()) ? sample : null
    if (s?.dynamic) {
      action.support = ride.set(support.vx,s.vy,support.vz)
      deck.set(s.x,s.yaw,s.z)
    } else action.support = null
  }

  function follow(dt) {
    const s = support.s
    const dx = s.x-deck.x, dz = s.z-deck.z
    if (dx*dx+dz*dz > (dt*30)**2) return
    // Axis-aligned traffic boxes swap their width and depth at turns.
    // Recover the small relative turn between the two roof frames.
    const angle = s.yaw-deck.y
    const yaw = angle-Math.round(angle/(Math.PI/2))*(Math.PI/2)
    const c = Math.cos(yaw)-1, q = Math.sin(yaw)
    const x = p.x-deck.x, z = p.z-deck.z
    const vx = (dx+x*c+z*q)/dt, vz = (dz+z*c-x*q)/dt
    v.x += vx-support.vx
    v.z += vz-support.vz
    support.vx = vx
    support.vz = vz
  }

  function straight(input) {
    return input.y === 1 && !input.x && !input.walk && !input.jump && !input.dive &&
      !input.dx && !input.dy && aiming <= 0 && !action.boundary
  }

  // The elevated railway piers have a wider plinth. Only help on a
  // square approach. Keep the requested direction for aim and facing.
  function passPier(input,rising) {
    const hx = heading.x, hz = heading.z
    if (!straight(input) || support.s?.dynamic || p.y >= 0 || Math.max(Math.abs(hx),Math.abs(hz)) < .994) return
    const top = p.y+(rising ? 13 : 1.69)
    for (const s of geo.query(p.x-5,p.z-5,p.x+5,p.z+5,nearby,p.y-.01,top)) {
      if (s.tag !== 'rail' || s.roof || s.dynamic || !s.player || s.h < 4 || s.yaw || Math.max(s.w,s.d) > 1.2) continue
      const base = nearby.find(q => q.tag === 'prop' && q.x === s.x && q.z === s.z && q.player && !q.dynamic)
      if (!base) continue
      const dx = s.x-p.x, dz = s.z-p.z
      if (rising) {
        // On the plinth the shaft can pin an upward launch against the
        // underside of the tracks. Tuck around the nearer edge as we rise.
        if (support.s !== base || !nearby.some(q => q.tag === 'rail' && q.roof && q.player &&
          q.minY > p.y+3 && geo.overlap(q,s.x+hx*2,s.z+hz*2,.01))) continue
        const hit = geo.overlap(s,p.x,p.z,.36)
        if (!hit || hit.nx*hx+hit.nz*hz > -.994) continue
        const offset = hit.nz*dx-hit.nx*dz
        const width = (Math.abs(hit.nz)*s.w+Math.abs(hit.nx)*s.d)*.5
        const tuck = (Math.sign(offset) || 1)*(width+.37)-offset
        const x = p.x-tuck*hit.nz, z = p.z+tuck*hit.nx
        if (feet.clear(x,p.y,z)) shoulder = new Vector3(x,0,z)
        return
      }
      const ahead = dx*hx+dz*hz, offset = dx*hz-dz*hx
      if (ahead < 1.2 || ahead > 4.45 || v.dot(heading) < .87*flat(v)) continue
      const width = (Math.abs(hz)*base.w+Math.abs(hx)*base.d)*.5
      const depth = (Math.abs(hx)*base.w+Math.abs(hz)*base.d)*.5
      const need = width+.38-Math.abs(offset)
      const bend = need/Math.max(.03,ahead-depth-.35)
      // Leave glancing blows, late approaches and crowded passages alone.
      if (need < .03 || bend > .48 || need < .31 && Math.abs(v.x*hz-v.z*hx) < .02) continue
      if (nearby.some(q => q !== s && q !== base && !q.dynamic && q.player && q.maxY > p.y+.235 &&
        geo.overlap(q,s.x-hx*1.7,s.z-hz*1.7,2.65))) continue
      const hand = Math.sign(offset) || 1
      if (!feet.clear(s.x-hz*hand*(width+.39),p.y,s.z+hx*hand*(width+.39))) continue
      delta.set(hx-hz*hand*bend,0,hz+hx*hand*bend).setLength(pace(input))
      return
    }
  }

  // Repeated pushes into a flat face can rebuild a sideways run after
  // the impact. Keep a slow slide and release it near the end of the face.
  // The normal response to traffic and movement on a vehicle stay intact.
  function dampSlide({s,nx,nz},input) {
    const inward = -nx*heading.x-nz*heading.z
    const side = Math.abs(nx*s.cos-nz*s.sin)
    if (inward <= .968 || s.r || side > 1e-6 && side < .999999) return 0
    const width = side > .5 ? s.d : s.w
    const along = intent.x*nz-intent.z*nx
    const edge = width*.5-Math.sign(along)*((p.x-s.x)*nz-(p.z-s.z)*nx)
    if (width < .7 || edge <= .24) return 0
    const press = MathUtils.smoothstep(inward,.968,.995)*MathUtils.smoothstep(edge,.24,.6)*
      (1-MathUtils.smoothstep(Math.abs(input.x || 0)/Math.max(.05,flat(intent)),0,.18))
    const stride = Math.abs(along)*pace(input)
    const limit = stride-press*Math.max(0,stride-.4)
    const tangent = clamp(v.x*nz-v.z*nx,-stride,stride)
    if (!press || stride <= .4 || Math.abs(tangent) <= limit) return 0
    const slide = (tangent-clamp(tangent,-limit,limit))*MathUtils.smoothstep(faceTime,.15,.3)
    v.x -= nz*slide
    v.z += nx*slide
    return press
  }

  function walk(dt,input,grip) {
    const driver = support.s?.dynamic && support.s.tag === 'car' ? support : null
    if (driver) follow(dt)
    delta.copy(intent).multiplyScalar(pace(input))
    // A dance glide: slide straight back without turning to face it,
    // and stop short of any edge rather than glide off the roof.
    if (input.glide && action.mode === 'ground') {
      backward.set(-Math.sin(motor.yaw),0,-Math.cos(motor.yaw))
      // Read-only probes: sample() would overwrite the shared toe contact.
      const level = d => {
        const floor = feet.below(p.x+backward.x*d,p.y+1,p.z+backward.z*d,2,.055)
        return floor && Math.abs(floor.y-p.y) < .12
      }
      if (level(.45) && level(.9)) delta.addScaledVector(backward,input.glide)
    }
    if (action.mode === 'ground' && (input.run || input.grip)) passPier(input,false)
    const rx = v.x-support.vx, rz = v.z-support.vz, pace0 = Math.hypot(rx,rz)
    // Speed the feet cannot use has to go somewhere: a fast landing is
    // rolled out, a quicker one skids, and so does a stop from a sprint.
    const wanted = pace0 > .1 ? Math.max(0,(delta.x*rx+delta.z*rz)/pace0) : 0
    delta.x += support.vx-v.x
    delta.z += support.vz-v.z
    // Keep the first skid when touching down, then blend into the stride.
    const remaining = .35-action.age
    if (landed && !grip && !driver) {
      const spare = slide-wanted
      if (slide > ROLL && spare > 6) move('roll')
      else if (slide > SKID && spare > 5) move('skid')
    } else if (!action.move && action.mode === 'ground' && !driver && !grip && flat(intent) < .05 &&
        pace0 > SKID && !input.walk) {
      slide = pace0
      move('skid')
    }
    landed = false
    if (action.move === 'roll' || action.move === 'skid') {
      if (grip || pace0-wanted < .6 || pace0 < 1) action.move = null
      else skid(dt,rx,rz,pace0,wanted)
    }
    // At a run like that, cars and benches are hurdled before they are met.
    if (power?.scale && pace0 > 12 && action.mode === 'ground' && !input.jump) {
      const reach = Math.min(15,pace0*.33)
      eyeing.copy(p).y += .7
      ahead.copy(eyeing)
      ahead.x += rx/pace0*reach
      ahead.z += rz/pace0*reach
      const free = geo.cast(eyeing,ahead,.3,true)
      if (free < reach-.05) {
        eyeing.y = ahead.y = p.y+2.7
        if (geo.cast(eyeing,ahead,.4,true) >= reach-.05 && feet.clear(p.x,p.y+1.5,p.z)) {
          const x = v.x, z = v.z
          takeOff(12.6)
          v.x = x
          v.z = z
          return
        }
      }
    }
    if (action.move) delta.set(0,0,0)
    else if (action.mode === 'land' && remaining > 0)
      delta.multiplyScalar(grip ? 0 : Math.min(1,1.4*dt/remaining))
    else {
      const braking = (v.x-support.vx)*delta.x+(v.z-support.vz)*delta.z < 0
      // Keep the response to a turn short at full stride. A fast stop
      // should still finish within a step of the edge.
      const drive = power?.drive ?? (input.walk ? 28 : input.run ? 94 : 56)
      const stop = Math.max(44,Math.min(146,8.3*pace0))
      delta.clampLength(0,dt*(braking ? Math.max(stop,drive) : drive))
    }
    v.add(delta)
    v.y = support.s?.vy || 0
    wind(p,v,dt,false,heading)
    const onLedge = support.s?.tag === 'parapet'
    const utility = support.s?.tag === 'duct' || support.s?.tag === 'condenser' || support.s?.tag === 'parked'
    const result = feet.move(p,v,dt,support,flat(intent) > .05 ? heading : null)
    support = result.support
    if (driver && support?.s === driver.s) {
      support.vx = driver.vx
      support.vz = driver.vz
    }
    const {side:hit,corner} = result
    const flow = !input.walk && !input.dive && action.mode === 'ground' && support && !support.s?.dynamic
    // A stride held into a wall at a glance steps up onto it and runs
    // along it. The same wall needs a fresh approach before the next run.
    runner.rest(hit?.s)
    if (flow && hit && !corner && !grip && !input.grip && !blocked && !dropping && !input.jump && buffer <= 0 &&
        wallWait <= 0 && flat(intent) > .3 && runner.start(hit,heading,false,pace0,true)) {
      support = null
      braced = pushing = grace = 0
      mode('air')
      move('wallrun')
      return
    }
    // The runner takes a wall met head on straight up, on the same stride.
    if (power?.scale && hit && !corner && !dropping && !input.jump && buffer <= 0 && wallWait <= 0 && pace0 > 8 &&
        hit.nx*heading.x+hit.nz*heading.z < -.72) {
      into.set(-hit.nx,0,-hit.nz)
      if (ascent.enter(hit,into,false,true)) {
        coast = true
        support = null
        braced = pushing = grace = 0
        mode('air')
        return
      }
    }
    // Leave the first stride after landing and the initial impact alone.
    const blocker = flow && action.age >= .25 && hit && !corner && !blocked && !dropping && !input.jump && !input.grip &&
      input.y > 0 && aiming <= 0 ? hit.s : null
    faceTime = blocker && blocker === lastFace ? faceTime+dt : 0
    lastFace = blocker
    const pressure = faceTime > .15 ? dampSlide(hit,input) : 0
    const ledge = corner && walls.cornerStep(hit,corner,intent,delta)
    const facing = hit && hit.nx*intent.x+hit.nz*intent.z < -.54
    // In a tight corner the larger impulse can come from a glancing
    // blow. The other wall may be the one the player is pressing into.
    const other = corner?.s.tag === 'building' && (hit.s.tag === 'building' || hit.s.tag === 'prop') &&
      corner.nx*intent.x+corner.nz*intent.z < -.42
    if (hit && (facing || other || ledge === hit || ledge?.s.tag === 'freight') && !grip && !dropping) {
      // A normal wall responds in .1 s. Wait for the landing to finish
      // and the feet to stay planted for .17 s before climbing a corner
      // or carrying forward input through the end of a dive.
      // A slow press can plant a foot for a vault or an awning climb.
      const stopped = action.mode === 'ground' && support && flat(v) < .18+.27*pressure
      braced = stopped ? braced+dt : 0
      pushing = facing ? pushing+dt : 0
      const planted = braced >= .17
      const pressing = !input.dive && pushing >= .1
      // Keep the stride from hood to windscreen without bracing twice.
      const hood = flow && hit.s.tag === 'parked' && support.s?.tag === 'parked' && hit.speed > 1.1
      if (planted && corner?.s.tag === 'building' && hit.s.tag === 'building' &&
          Math.abs(corner.nx*hit.nx+corner.nz*hit.nz) < .01) hit.pilaster = true
      if ((planted || pressing || hood) && facing && catchWall(hit,true,planted,intent,flow) ||
          planted && ledge && catchWall(ledge,true,true,delta) ||
          planted && other && catchWall({...corner,braced:true},true,true,intent,flow)) {
        heldDive = !!input.dive
        return
      }
      // Something low overhead, a marquee or a balcony: up over it.
      if (facing && pushing > .3 && !input.dive && hit.s.maxY > p.y+2.4 && !feet.clear(p.x,p.y+2.2,p.z) && overhang(into.set(hit.nx,0,hit.nz))) return
    } else braced = pushing = 0
    // Quick enough, the river holds.
    if (!support && power?.water && action.water != null && flat(v) > 10 && Math.abs(p.y-action.water) < .7) {
      p.y = action.water
      v.y = 0
      support = {y:p.y,s:null,vx:0,vz:0}
    }
    if (!support) {
      if (onLedge && input.run && flat(v) > 4 && intent.lengthSq() > .25) takeOff(5.3)
      else {
        mode('air')
        stepDown = utility
      }
    }
    else {
      if (!onLedge && support.s?.tag === 'parapet' && !input.run) v.multiplyScalar(.36)
      motor.runSpeed = Math.hypot(v.x-support.vx,v.z-support.vz)
      if (action.mode === 'land' && remaining <= 0 && !action.move) mode('ground')
    }
  }

  // Slide on the spare speed. It bites hardest at the touch and eases as
  // the speed runs out, over a time set by the speed brought in, so the
  // distance grows with it. The stick can only lean it.
  function skid(dt,rx,rz,speed,wanted) {
    const rolling = action.move === 'roll'
    const time = rolling ? ROLL_TIME*(1+.3*MathUtils.smoothstep(slide,30,60)) : SKID_TIME
    const share = Math.min(1,speed/slide)
    let brake = slide/time*(.55+.9*share)
    const ux = rx/speed, uz = rz/speed
    if (!wanted) {
      // Standing still was the aim: pull up short of a drop.
      const stop = slide*time*(share/.9-.679*Math.log(1+1.636*share))
      if (!feet.below(p.x+ux*(stop+.5),p.y+.6,p.z+uz*(stop+.5),3.2)) {
        let edge = stop
        for (let i=4; i>0; --i) {
          const d = stop*i/5
          if (!feet.below(p.x+ux*d,p.y+.6,p.z+uz*d,3.2)) edge = d
        }
        brake = Math.min(150,Math.max(brake,speed*speed/(2*Math.max(.3,edge-.5))))
      }
    }
    const next = Math.max(wanted,speed-brake*dt)
    let c = 1, q = 0
    if (wanted > 0) {
      const angle = Math.atan2(heading.x*rz-heading.z*rx,heading.x*rx+heading.z*rz)
      const yaw = clamp(angle,-1.7*dt,1.7*dt)
      c = Math.cos(yaw)
      q = Math.sin(yaw)
    }
    v.x = support.vx+(ux*c+uz*q)*next
    v.z = support.vz+(uz*c-ux*q)*next
  }

  // Steer by banking into a turn. Rotate the horizontal momentum, then
  // let line tension, gravity and the player's pumping set its magnitude.
  function steer(dt,amount,dive,grip,power,cruise) {
    if (amount < .04) return
    let speed = flat(v)
    // Lean into a long fall when the player holds a direction. Trade
    // vertical speed for forward speed without changing kinetic energy.
    if (!dive && !action.anchor && v.y < -15 && action.clearance > 58 &&
        action.drop > 5 && speed > 3 && v.dot(heading) > speed*.9) {
      const drive = clamp((grip ? 26 : 21)-speed,0,dt*16*amount)
      v.x += drive*v.x/speed
      v.z += drive*v.z/speed
      v.y = -Math.sqrt(Math.max(0,v.y*v.y-drive*(2*speed+drive)))
      speed += drive
    }
    const glide = !grip && !dive && action.releaseRise > 0
    // A release can leave a whole block of fast, shallow flight. Carry
    // the swing's corner clearance through that coast while steering.
    const skim = glide && speed > 55 && action.catchAge < 5 && v.dot(heading) > speed*.94 &&
      ascent.skim(heading,speed)
    const dot = v.x*heading.x+v.z*heading.z
    if (action.anchor) {
      // A pendulum on its way back is left to swing.
      if (rope.returning(heading)) return
      // On the line, bank the arc towards the stick. The turn bites at
      // the loaded bottom of the swing and eases off as the line unloads.
      // Asked for more than a quarter turn, the line carries the speed
      // round harder instead of braking and starting again.
      if (speed > 2) {
        const angle = Math.atan2(heading.x*v.z-heading.z*v.x,dot)
        const cap = 1.05+.75*action.tension+1.4*MathUtils.smoothstep(-dot/speed,0,.6)
        const yaw = clamp(angle*6,-cap,cap)*amount*dt
        const c = Math.cos(yaw), q = Math.sin(yaw)
        v.set(v.x*c+v.z*q,v.y,v.z*c-v.x*q)
        if (speed < (power ? 28 : 22)) {
          const drive = Math.min((power ? 28 : 22)-speed,dt*14*amount)
          v.x += drive*v.x/speed
          v.z += drive*v.z/speed
        }
        return
      }
      delta.copy(heading).multiplyScalar(Math.max(22,speed))
      delta.x -= v.x
      delta.z -= v.z
      delta.clampLength(0,dt*amount*(dot <= 0 ? 112 : 32))
      v.add(delta)
      return
    }
    // Off the line the body keeps its momentum. A hop is steered like a
    // stride. A fast flight can only be leaned: the stick bends the path
    // at a fixed sideways pull and never brakes or turns it back.
    const carry = MathUtils.smoothstep(speed,AIR_HOP,AIR_CARRY)
    if (carry > 0 && speed > .5) {
      const angle = Math.atan2(heading.x*v.z-heading.z*v.x,dot)
      const rate = Math.min(AIR_TURN,AIR_LEAN/speed)*amount*carry*dt
      // Shaving a projecting corner at full tilt is the one firm correction.
      const yaw = skim ? clamp(angle*7,-2.4,2.4)*amount*dt : clamp(angle,-rate,rate)
      const c = Math.cos(yaw), q = Math.sin(yaw)
      v.set(v.x*c+v.z*q,v.y,v.z*c-v.x*q)
    }
    if (carry < 1) {
      const target = Math.max(grip ? 22 : dive ? 21 : cruise,speed)
      delta.copy(heading).multiplyScalar(target)
      delta.x -= v.x
      delta.z -= v.z
      delta.clampLength(0,dt*amount*(1-carry)*(grip && dot <= 0 ? 112 : dot < 0 || grip ? 32 : 19))
      v.add(delta)
    }
    // Leaning forward still builds a slow drift up to gliding pace.
    const glidePace = grip ? 22 : dive ? 21 : cruise
    if (carry > 0 && dot > .7*speed && speed < glidePace) {
      const drive = Math.min(glidePace-speed,dt*19*amount*carry)
      v.x += drive*v.x/speed
      v.z += drive*v.z/speed
    }
  }

  function fly(dt,input,grip,pitch) {
    if (runner.on) return wallFly(dt,input,grip)
    if (line === 'corner') return cornerFly(dt,input,grip)
    if (line) return zipFly(dt,grip)
    const {dive} = input
    cling = 0
    crest -= dt
    // Fresh off a kick from a wall run, the stick cannot steer straight
    // back into the wall: only its part along the wall counts.
    if (shove > 0) {
      shove -= dt
      const back = -heading.dot(runner.normal)
      if (grip || dive || action.anchor) shove = 0
      else if (back > 0) {
        heading.addScaledVector(runner.normal,back)
        if (heading.lengthSq() < .09) heading.copy(runner.along)
        heading.normalize()
      }
    }
    const before = v.length(), level = flat(v)
    const amount = flat(intent)
    // With the view in hand, by a captured mouse or a thumb on the swing
    // button, the swing goes where it looks without the stick's help.
    // A button held after its line has gone still steers the flight as a
    // held one does: only a new line waits for the next press.
    const hand = grip || spent
    const steering = hand && (input.locked || input.aim) ? 1 : amount
    // The toes can still touch a low parapet during the first few ticks
    // after takeoff. Finish the push-off once they have cleared its cap.
    if (toe && leapTime < .155 && v.y > 0 && launch.dot(heading) > 0) {
      v.x = launch.x
      v.z = launch.z
    }
    // A wall run made without the line ends at a jump, a dive or a pull
    // away from the wall. Taking the line up carries it on as usual.
    if (coast && (grip || dive || buffer > 0 || !action.ascent || intent.dot(into) < -.2)) {
      coast = false
      if (!grip) ascent.clear()
      if (buffer > 0 && !grip) {
        v.y = Math.max(6,v.y+6)
        buffer = 0
      }
    }
    if ((action.anchor || action.ascent) && !coast && (!grip || buffer > 0)) {
      const release = !dive && !action.boundary && !action.ascent && !ascent.aiming() &&
        (input.gripUp || !input.grip || buffer > 0)
      ascent.clear()
      if (buffer > 0) {
        v.y = Math.max(6,v.y+6)
        v.addScaledVector(heading,2)
        buffer = 0
      }
      recast = grip ? .31 : 0
      if (release) rope.launch(heading,true)
      else rope.release()
      mode('air')
    }
    if (action.mode === 'jump' && action.age >= .32) mode('air')
    if (!grip && !coast || buffer > 0) ascent.clear()
    const rising = coast ? ascent.guide(into,false,dt,true) : grip && ascent.guide(heading,input.run,dt)
    if (coast && !rising) {
      coast = false
      if (power?.scale && v.y > 9) v.y = 9
      // Short of the roof the run ends in a hold on the wall. The hands
      // keep it for a moment with the stick at rest: time to choose.
      const face = ascent.spent
      if (face && catchWall({s:face,nx:-into.x,nz:-into.z,speed:1},false,false,
          intent.lengthSq() > .05 ? intent : into)) {
        cling = 1.1
        return
      }
      // Run out at the top of one face with another standing on it: the
      // hands take that one if the body comes up against it.
      crest = .3
    }
    if (!rising && grip) ascent.align(heading)
    if (rising && action.anchor && action.mode !== 'swing') mode('swing')
    if (!action.anchor && action.mode === 'swing') mode('air')
    // A hard turn asked for on the line goes round the nearest corner.
    // So does a throw of the swing button, without waiting to be held.
    // A line in hand is traded for the corner only when the stick or the
    // keys ask for the turn, never by a turn of the view alone.
    const able = grip && !rising && !action.ascent && !ascent.aiming() && !pushOff && leapTime > .2 && recast <= 0 &&
      !rope.returning(heading)
    let whip = able ? corner.wants(dt,heading) : (corner.reset(),0)
    if ((action.anchor || caught) && Math.abs(input.x || 0) < .5) whip = 0
    const thrown = able && flick && flickTry <= 0
    if (thrown) {
      whip = flick
      flickTry = FLICK.every
    }
    if (whip && corner.start(whip,!!thrown)) {
      flick = 0
      viewHold = null
      ascent.clear()
      rope.release()
      action.anchor = corner.anchor
      action.hand = corner.side
      line = 'corner'
      move('corner')
      zip.restore()
      return cornerFly(dt,input,grip)
    }
    // With the corner still coming up, hold the line rather than turn
    // into the wall before it, and keep the view from running on ahead.
    if (corner.coming) {
      heading.set(v.x,0,v.z).normalize()
      if (flick) swivel(viewHold ??= view,dt)
    } else viewHold = null
    if (action.ironCast && (!straight(input) || heading.dot(action.ironCast) > -.98))
      pushOff = action.ironCast = null
    if (pushOff && leapTime > pushOff.span+.0001) pushOff = null
    const ready = grip && recast <= 0 && !rising && !pushOff && leapTime >= .1
    if (ready && ascent.approach(heading,input.run,steering)) mode('swing')
    // A press casts one line: one that has had its line keeps it.
    if (ready && !action.anchor && !caught) {
      course.set(v.x,0,v.z).normalize()
      if (steering > .05 || flat(v) < 3) course.copy(heading)
      else course.lerp(heading,.28).normalize()
      if (rope.attach(dt,course,pitch,input.run)) {
        hidden = 0
        mode('swing')
        zip.restore()
      }
    }
    // A well-timed release floats for a moment at the top of its arc.
    const hang = !action.anchor && !dive && action.releaseAge < 2.4 ?
      action.releaseQuality*(1-MathUtils.smoothstep(Math.abs(v.y),1.5,7.5)) : 0
    action.hang = hang
    const gravity = dive ? G*2.15 : G*(1-.62*hang)
    // Retain the short-hop trajectory. A longer fall builds toward
    // terminal velocity with drag proportional to vertical speed squared.
    const falling = !action.anchor && !rising && v.y < -29
    const terminal = dive ? 108 : 105
    const drag = falling ? clamp((v.y*v.y-900)/(terminal*terminal-900),0,1) : 0
    v.y -= dt*gravity*(1-drag)
    // Leaving a low pipe on foot should not launch a jog into a sprint.
    // Restore free flight immediately at a roof edge or on a fresh cast.
    if (stepDown && (grip || dive || !feet.below(p.x,p.y,p.z,1.5,.02))) stepDown = false
    if (coast && rising && power?.scale && intent.dot(into) > .2) v.y = Math.max(v.y,power.scale)
    if (!rising) steer(dt,steering,dive,hand,input.run,stepDown || curto ? pace(input) : 12)
    if (action.anchor && !rope.swing(dt,heading,steering,input.run,pitch,rising,ascent.aiming())) {
      if (rising || ascent.aiming()) rope.release(.12)
      else rope.launch(heading,false)
      mode('air')
    }
    let paid = 0
    if (dive) rope.cancel()
    else paid = rope.follow(dt)
    if (dive) {
      // Dive gravity starts immediately. Keep the first push off a ledge
      // so a simultaneous jump and dive can clear the takeoff surface.
      if (leapTime >= .09 || flat(launch) < 5) v.y -= clamp(v.y+4,0,dt*190)
      // A hands-free dive brakes into a landing. Steer to carry speed.
      const brake = Math.exp(-1.1*(1-amount)*dt)
      v.x *= brake
      v.z *= brake
    }
    v.multiplyScalar(1-dt*.025)
    // Only travel over the ground is capped: a swing chain's pace, plus
    // whatever a fast catch or a good release has banked, bleeding away.
    // The fall itself is left to gravity and its own terminal speed.
    const limit = action.bound ? 90 : dive ? 57 : SWING_PACE+SWING_FLOW*action.flow+(hand && input.run ? 4 : 0)
    const retention = action.catchAge < 5 && before > 55 ? 2.4 : 8
    const across = flat(v), most = Math.max(limit,(action.anchor ? before : level)-retention*dt)+paid
    if (across > most) {
      v.x *= most/across
      v.z *= most/across
    }
    v.clampLength(0,114)
    ascent.ramp(heading,dt)
    canopy.rise(heading,G)
    wind(p,v,dt,true,heading)
    // Sweep the short tuck with the body. It carries no lateral
    // momentum into the cast and yields immediately to manual input.
    if (shoulder) {
      if (leapTime > .101 || !straight(input) || !grip || action.anchor || v.y < 12) shoulder = null
      else {
        delta.subVectors(shoulder,p).setY(0).multiplyScalar(1/Math.max(dt,.11-leapTime)).clampLength(0,v.y*.51)
        v.x = delta.x
        v.z = delta.z
      }
    }
    // A shallow outward arc lets the line take up on the next real
    // wall contact. Sweep every tick and leave the height to gravity.
    if (pushOff) {
      const back = 4.01*(leapTime-dt*.5)/pushOff.span
      v.x = launch.x-action.ironCast.x*back
      v.z = launch.z-action.ironCast.z*back
    }
    const speedIn = flat(v)
    const {support:floor,side,impact,head} = feet.move(p,v,dt,false,steering > .05 ? heading : null,grip)
    if (shoulder || pushOff && side && !grip) v.x = v.z = 0
    toe = !!side && side.s.maxY-p.y < 1.2
    if (side || head) rope.cancel()
    if (head && !dive && (rising || coast || side) && overhang(action.ascent ?? (side && into.set(side.nx,0,side.nz)))) return
    if (grip && head) {
      blocked = true
      overhead.copy(p)
      blockedCourse.copy(heading)
      if (rising) ascent.block()
      recast = .48
      rope.release()
      mode('air')
    }
    if (grip && recast <= 0 && !head && !floor && !rising) {
      const prior = action.anchor
      if (ascent.enter(side,heading,input.run) && (prior !== action.anchor || !prior))
        mode(action.anchor ? 'swing' : 'air')
    } else if (!grip && !dive && !head && !floor && !rising && !scramble(side,speedIn)) {
      if (crest > 0 && side && intent.lengthSq() < .01 &&
          catchWall(side,false,false,into.set(-side.nx,0,-side.nz))) {
        crest = 0
        cling = 1.1
        return
      }
      // A wall met at a glance with no line on is run along, whatever
      // the stick is doing short of pulling away. Above swinging speed
      // the wall is only brushed, as before.
      if (side && !coast && !action.anchor && !input.grip && !blocked && !dropping && wallWait <= 0 && buffer <= 0 &&
          side.speed < .7*speedIn && runner.start(side,heading,intent.lengthSq() < .0025,speedIn,false)) {
        grace = 0
        mode('air')
        move('wallrun')
        action.touchdown = eta = Infinity
        return
      }
    }
    const climbing = rising || ascent.aiming()
    if (action.anchor && !rope.visible(climbing)) {
      if (!hidden) hiddenInDive = v.y < -29
      hidden += dt
      if (climbing || hidden >= HIDDEN-1e-9) {
        lostInDive = hiddenInDive
        hidden = 0
        rope.release(.13)
        mode('air')
      }
    } else hidden = 0
    if (river?.contact() && power?.water && flat(v) > 11 && !dive) {
      river.observe()
      p.y = action.water ?? p.y
      v.y = 0
      land({y:p.y,s:null,vx:0,vz:0},4)
      return
    }
    if (river?.contact()) {
      ascent.clear()
      if (river.enter(dive,impact)) {
        if (!action.anchor) mode('air')
      } else {
        rope.release()
        mode('swim')
        action.impact = action.splash
        motor.runSpeed = flat(v)
      }
      return
    }
    if (power?.leap && side && !floor && !head && !dive && wallWait <= 0 && side.s?.grip && !side.s.dynamic && side.s.maxY-p.y > 1.6) {
      into.set(-side.nx,0,-side.nz)
      // Both hands into the wall, however fast it came.
      if (action.bound || intent.dot(into) > .35) {
        const hard = Math.hypot(speedIn,v.y)
        v.y = Math.max(-18,Math.min(8,v.y))
        if (catchWall({...side,speed:Math.max(1,side.speed)},false,false,into)) {
          cling = action.bound ? 1.3 : .25
          action.cravou = {force:hard,t:action.age}
          action.bound = false; salto.voando = 0; v.set(0,0,0)
          return
        }
      }
    }
    if (floor) land(floor,impact)
    else if (coast || grip || blocked || dive || !catchWall(side)) {
      action.dive = !!dive
      action.touchdown = eta = feet.touchdown(p,v,gravity,action)
    }
  }

  function land(floor,impact) {
    // A ceiling met on the way up is no longer overhead on another level.
    if (blocked && Math.abs(floor.y-level) > 1) {
      blocked = false
      recast = 0
    }
    ascent.clear()
    rope.release()
    endLine()
    support = floor
    shove = 0
    // Down like a load of bricks: it stays where it falls.
    if (power?.leap && impact > 13) { v.x = support.vx+(v.x-support.vx)*.10; v.z = support.vz+(v.z-support.vz)*.10 }
    if (action.bound) { descanso = LEAP.wait; action.bound = false; action.caiu = {force:impact,t:salto.voando}; salto.voando = 0 }
    mode('land')
    action.impact = impact
    motor.runSpeed = slide = Math.hypot(v.x-support.vx,v.z-support.vz)
    action.landSpeed = slide
    action.impactSpeed = Math.hypot(slide,impact)
    landed = true
    eta = Infinity
    zip.restore()
  }

  // A wall met square on at speed, with no line in hand, is run up on
  // the speed brought to it rather than stopping the flight dead.
  function scramble(side,speed) {
    if (!side || blocked || action.anchor || side.speed < 12 || side.speed < .7*speed) return false
    into.set(-side.nx,0,-side.nz)
    if (intent.dot(into) < -.2 || !ascent.enter(side,into,false,true)) return false
    coast = true
    if (action.mode !== 'air') mode('air')
    return true
  }

  // Along a wall: Jump kicks off it, away and up, with the speed kept.
  // So does letting the stick go, more gently, and so does the run when
  // its time is up. The stick held into the wall takes it in the hands
  // to climb, the line or a dive lets go.
  function wallFly(dt,input,grip) {
    action.touchdown = eta = Infinity
    const still = intent.lengthSq() < .0025
    let how = runner.wants(dt,heading,still)
    if (buffer > 0) how = 'kick'
    else if (grip || input.dive) how = 'away'
    if (how === 'climb') {
      const {face,normal} = runner
      if (catchWall({s:face,nx:normal.x,nz:normal.z,speed:flat(v)},false,false,heading)) {
        runner.leave('climb')
        return
      }
      how = null
    }
    if (!how) {
      const going = runner.run(dt)
      if (going === true && !river?.contact()) return
      if (going === 'over' && !river?.contact()) how = 'hop'
      else {
        runner.leave()
        if (going?.support) land(going.support,going.impact)
        else {
          mode('air')
          wallWait = .2
        }
        return
      }
    }
    runner.leave(how)
    wallWait = .25
    if (how === 'away') {
      dropping = !!input.dive
      mode('air')
      return
    }
    buffer = 0
    zip.restore()
    takeOff(v.y)
    shove = how === 'kick' ? .5 : .35
  }

  // Spring off a perch. A jump timed to the arrival earns the full boost.
  function spring(quality) {
    zip.launch(heading,quality)
    takeOff(v.y)
    move('launch')
    action.releaseQuality = quality
    action.releaseAge = 0
    action.releaseRise = v.y
    action.flow = Math.min(1,action.flow+.25*quality)
  }

  function zipFly(dt,hold) {
    const point = action.move === 'point'
    const going = point ? zip.travel(dt,tapped) : zip.pull(dt)
    wind(p,v,dt,true,heading)
    const speedIn = flat(v)
    const {support:floor,side,impact,head} = feet.move(p,v,dt,false,null,false)
    action.touchdown = eta = Infinity
    if (river?.contact()) {
      endLine()
      mode('air')
      return
    }
    if (point && !going) {
      endLine()
      if (!zip.arrive()) return mode('air')
      support = feet.below(p.x,p.y+.055,p.z,.11)
      if (!support) return mode('air')
      p.y = support.y
      if (zip.armed()) return spring(zip.timing())
      // Passing through with the stick or the line held hops straight
      // off again, without the boost a timed jump earns.
      if (flat(intent) > .3 || hold) return spring(.2)
      // Settle on the point. A late jump still gets a lesser spring.
      v.set(support.vx,support.s?.vy || 0,support.vz)
      mode('land')
      action.impact = 5
      action.landSpeed = action.impactSpeed = 0
      zip.restore()
      return
    }
    if (floor) return land(floor,impact)
    // A point zip grazing something its sight line missed slides past
    // it, lifting over a lip, and only gives up if it stays held up.
    if (point && going && (side || head)) {
      snag += dt
      if (side && !head) p.y += 7*dt
      if (snag < .22) return
    } else snag = 0
    if (!going || side || head) {
      snag = 0
      endLine()
      mode('air')
      if (!point) {
        // The burst leaves a short float before the fall takes over.
        action.releaseQuality = .45
        action.releaseAge = 0
      }
      if (!head && !hold) scramble(side,speedIn)
    }
  }

  // Turn the view towards a yaw at a pace the eye can follow. The view
  // belongs to the camera: the turn is only asked for, through the action.
  // Whatever else is turning it meanwhile, a thumb still held over on
  // the button for one, is taken back out.
  function swivel(yaw,dt) {
    const error = wrap(yaw-view)
    action.swivel = clamp(error*12*dt,-6*dt,6*dt)-drift
    return error
  }

  function cornerFly(dt,input,grip) {
    const held = grip && !input.dive && corner.swing(dt,heading,true)
    // A thrown turn takes the view round with the travel.
    if (corner.thrown) swivel(Math.atan2(-v.x,-v.z),dt)
    v.y -= dt*G*.25
    wind(p,v,dt,true,heading)
    const {support:floor,side,impact,head} = feet.move(p,v,dt,false,null,true)
    action.touchdown = eta = Infinity
    if (floor) return land(floor,impact)
    if (held && !side && !head) return
    // Out of a thrown turn the view settles down the street it came out on.
    if (corner.made) {
      settle = FLICK.settle
      settleYaw = Math.atan2(-corner.exit.x,-corner.exit.z)
    }
    const turned = corner.release()
    endLine()
    mode('air')
    recast = .12
    if (!side && !head && turned > .5) {
      action.releaseQuality = .55
      action.releaseAge = 0
      action.flow = Math.min(1,action.flow+.1)
    }
  }

  // Up from the street to a front on the sling's two lines (motion/estilingue.js).
  function estilinga(dir,passo) {
    rope.release()
    ascent.clear()
    const {frente,alto} = sling.atira(dir,passo)
    action.linhas = [sling.a,sling.b]
    action.sling = sling
    action.tension = .95
    v.set(sling.dir.x*frente,0,sling.dir.z*frente)
    takeOff(alto)
    move('estilingada')
    action.flow = Math.min(1,action.flow+.2)
    caught = spent = false
    recast = .2
    zip.restore()
  }

  // Whether there is a front that way, `e` radians up: met square on, not at
  // a glance down the length of a street. A roof counts from well above it.
  function fachada(dir,e,longe=ALCANCE) {
    olho.copy(p).y += 1.28
    mira.set(dir.x*Math.cos(e),Math.sin(e),dir.z*Math.cos(e)).multiplyScalar(longe).add(olho)
    const hit = geo.fachada(olho,mira)
    if (!hit) return false
    if (hit.nx || hit.nz) return hit.nx*dir.x+hit.nz*dir.z < -.5
    return hit.ny > 0 && hit.t*longe > 12 && olho.y+Math.sin(e)*longe*hit.t < p.y-3
  }

  // The way to the front the player has before them, or null: where the view
  // looks or, with the stick to one side, where they are going. Just off a
  // wall it is the one across from it.
  function adiante(yaw,pitch) {
    const e = clamp(-(pitch || 0),-.9,1)
    alvo.copy(heading)
    if (deParede) {
      if (alvo.dot(deParede) < .2) alvo.lerp(deParede,.9).normalize()
      return fachada(alvo,Math.max(.1,e)) ? alvo : null
    }
    // From near by, a little to each side too: a gap between two fronts is no
    // street. Far off, that would find the corners down the one looked along.
    for (const k of [0,.14,-.14]) {
      const longe = k ? 26 : ALCANCE
      alvo.set(-Math.sin(yaw+k),0,-Math.cos(yaw+k))
      if (fachada(alvo,Math.max(.1,e),longe) || e < .1 && fachada(alvo,e,longe)) return alvo
    }
    return flat(intent) > .5 && fachada(alvo.copy(heading),.1) ? alvo : null
  }

  // A tap for a swing. The line in hand is kept for the whole of its arc;
  // one already well on its way up is let go of, for the next.
  function embala() {
    embalo = EMBALO
    if (action.mode !== 'swing' || !action.anchor || action.age < .4 || v.y < 3) return
    rope.launch(heading,true)
    mode('air')
    caught = false
    recast = clamp((v.y-3)/G,.1,.7)
    embalo += recast
  }

  // Hung by the hands (motion/barra.js).
  function pendurado(dt,input,cast) {
    const fim = bar.passo(dt,{intent,pula:tapped,desce:!!input.dive,corda:cast})
    tapped = false; buffer = 0
    action.barra = bar
    action.linhas = bar.ponta ? [null,bar.at] : null
    action.touchdown = Infinity
    if (action.move !== 'barra') move('barra')
    if (Math.abs(Math.cos(bar.ang)) > .1) motor.yaw = Math.atan2(bar.n.x,bar.n.z)
    apex = p.y
    if (!fim) return
    action.barra = action.linhas = null
    zip.restore()
    leapTime = 0
    if (fim === 'solta') { takeOff(v.y); move('barrada'); action.flow = Math.min(1,action.flow+.2); action.releaseQuality = .8; action.releaseAge = 0; action.releaseRise = v.y }
    else mode('air')
    recast = fim === 'corda' ? 0 : .1
  }

  function climb(dt,grip,input) {
    // Hand over hand, in heaves (powers/, strike.js).
    if (power?.leap) {
      if (action.mode === 'wall') action.garra = (action.garra ?? 0)+Math.min(9,v.length())*dt/3.3
      const q = Math.sin(Math.PI*2*((action.garra ?? 0)%.5))
      walls.hurry(power.climb*(.42+1.05*q*q))
    }
    // The line, a jump or a dive can interrupt even a mantle. Only a
    // deliberate jump kicks away. Releasing the wall simply lets go.
    if (walls.short() && (grip || buffer > 0)) {
      // Over a low ledge, launch in the chosen direction as on foot.
      v.set(0,0,0)
      jump(grip,input.run)
      pulo = null
      wallWait = .16
    } else if (walls.short() && intent.dot(action.wall) > .2) {
      v.set(0,Math.min(0,v.y),0)
      mode('air')
      wallWait = .12
    } else if (grip) {
      if (action.mode === 'wall' && action.ironwork && straight(input) && intent.dot(action.wall) < -.98)
        action.ironCast = action.wall
      pushOff = walls.launch(heading,input.run,dt)
      deParede = (deParede ?? new Vector3()).copy(action.wall); deParedeT = .5
      const rise = input.run ? 22 : 18
      takeOff(pushOff ? Math.min(rise,pushOff.rise/pushOff.span+G*(pushOff.span+dt)*.5) : rise)
      wallWait = .33
    } else if (buffer > 0) {
      walls.rebound(heading)
      takeOff(18.5)
      wallWait = .33
    } else if (input.dive && !heldDive) {
      // A fresh dive lets go. Finish the fall before reaching again,
      // keeping the separate lockout for a deliberate kick or head hit.
      dropping = true
      v.y = -5
      mode('air')
      wallWait = .22
    } else if (action.mode === 'vault' && (!walls.covering() || intent.dot(action.wall) <= -.18)) {
      const floor = walls.vault(dt)
      if (floor === null) return
      support = floor
      v.set(0,0,0)
      if (floor && walls.short()) {
        v.copy(intent).multiplyScalar(pace(input)*.82)
        motor.runSpeed = flat(v)
      }
      if (floor && walls.covering()) pushing = .1
      mode(floor ? 'ground' : 'air')
    } else if (cling > 0 && action.mode === 'wall' && intent.lengthSq() < .01) {
      cling -= dt
      v.set(0,0,0)
    } else if (action.mode === 'wall' && !power?.scale && !power?.fly && !walls.covering() && !action.lip &&
        (intent.lengthSq() < .01 || intent.dot(action.wall) > -.42)) {
      // They stick: still, sideways, and backwards down it. A jump kicks
      // off, a dive lets go.
      const out = intent.dot(action.wall)
      const going = walls.rasteja(dt,intent,out > .42 ? -5.6*out : 0)
      if (going?.support) land(going.support,3)
      else if (!going) {
        v.y = Math.min(v.y,0)
        mode('air')
        wallWait = .12
      }
    } else if (intent.dot(action.wall) > -.18) {
      if (walls.covering()) v.x = v.z = 0
      v.y = Math.min(v.y,0)
      mode('air')
      wallWait = .12
    } else if (walls.canVault()) mode('vault')
    else if (!walls.ascend(dt,intent,input.dive ? 0 : G)) {
      if (overhang(walls.normal)) return
      mode('air')
      wallWait = .19
    }
  }

  function swim(dt,input,grip,cast) {
    if ((buffer > 0 || grip && (cast || action.age >= .18)) && river.launchClear()) {
      jump(grip,input.run)
      pulo = null
      v.y = Math.max(v.y,16.3)
      face(v.x,v.z,dt)
      return
    }
    const result = river.swim(dt,intent,input,wind,heading)
    if (walls.mount(result.side,intent)) {
      mode('vault')
      motor.yaw = Math.atan2(-action.wall.x,-action.wall.z)
    } else if (result.support && result.support.y > (action.water ?? geo.nivel.agua)) {
      support = result.support
      mode('ground')
    } else {
      motor.runSpeed = flat(v)
      face(v.x,v.z,dt)
    }
  }

  // In the air on their own (motion/voo.js): nothing of the rest applies.
  function voando(t,dt,input,viewYaw,viewPitch) {
    const voa = !!input.grip
    if (!asas.on && action.wall && !voa) return false
    if (!asas.on && voa) { ascent.clear(); runner.clear(); endLine() }
    geo.update(t,p,dt)
    const standing = !!support || action.mode === 'swim'
    const was = asas.on
    if (!asas.step(dt,{...input,voa},viewYaw,viewPitch,power,standing)) { if (was) { mode('air'); apex = p.y; leapTime = 1 } return false }
    support = null
    grace = buffer = 0
    if (action.mode !== 'air' || action.wall) mode('air')
    action.support = action.grade = action.sample = action.beam = action.beamAxis = null
    action.dive = action.windup = action.boundary = false
    action.touchdown = Infinity
    action.age += dt
    action.speed = v.length()
    motor.runSpeed = 0
    apex = p.y
    action.drop = 0
    const near = feet.below(p.x,p.y+.03,p.z,151)
    action.clearance = clamp(p.y-(near?.y ?? geo.nivel.agua),0,150)
    if (flat(v) > 3) face(v.x,v.z,dt); else face(-Math.sin(viewYaw),-Math.cos(viewYaw),dt)
    lastYaw = viewYaw; lastPitch = viewPitch; lastView = viewYaw; lastJump = !!input.jump
    return true
  }

  // On a ride through the sky (espaco/trilho.js): it has the body, and what is
  // in the way is let by.
  function noTrilho(t,dt,input,viewYaw) {
    const r = motor.trilho
    if (!r.pegou) { r.pegou = true; ascent.clear(); runner.clear(); rope.release(); endLine(); asas.sai(); ledge.reset(); bar.reset(); action.barra = action.linhas = null }
    support = null; grace = buffer = 0
    if (action.mode !== 'air' || action.wall) mode('air')
    action.wall = null
    action.support = action.grade = action.sample = action.beam = action.beamAxis = null
    action.dive = action.windup = action.boundary = false
    action.touchdown = Infinity
    let segue = r.passo(dt,input,p,v,viewYaw)
    // Up from the street itself, the first ticks are still this low.
    if (p.y < feet.street(p.x,p.z)+1) { p.y = feet.street(p.x,p.z)+1; if (v.y <= 0) segue = false }
    action.age += dt; action.speed = v.length(); action.drop = 0; action.clearance = 150
    motor.runSpeed = 0; apex = p.y
    if (flat(v) > 5) face(v.x,v.z,dt); else face(-Math.sin(viewYaw),-Math.cos(viewYaw),dt)
    lastYaw = viewYaw; lastView = viewYaw; lastJump = !!input.jump
    if (!segue) { motor.trilho = null; geo.update(t,p,dt); if (power?.fly && !ctx.semVoo) asas.entra(); else { mode('air'); apex = p.y; leapTime = 1 } }
  }

  function step(t,dt,input={},viewYaw=0,viewPitch=0) {
    if (!(dt > 0)) return
    if (motor.trilho) return noTrilho(t,dt,input,viewYaw,viewPitch)
    if (power?.fly && !ctx.semVoo && voando(t,dt,input,viewYaw,viewPitch)) return
    if (river) {
      action.splashAge += dt
      action.wetTouch = false
    }
    action.catchAge += dt
    action.releaseAge += dt
    if (power) {
      // No rope in this suit. The same button leaps, or runs flat out.
      const press = !!input.grip && !asked
      asked = !!input.grip
      leaping = false
      descanso = Math.max(0,descanso-dt)
      if (salto.voando) salto.voando += dt
      if (power.leap) {
        const pode = descanso <= 0 && !input.dive && (support || action.wall) && action.mode !== 'swim'
        if (press && pode) { salto.on = true; salto.k = salto.t = 0 }
        if (salto.on) {
          const x = input.x || 0, y = input.y || 0
          if (Math.hypot(x,y) > .25) salto.dir.set(Math.cos(viewYaw)*x-Math.sin(viewYaw)*y,0,-Math.sin(viewYaw)*x-Math.cos(viewYaw)*y).normalize()
          else salto.dir.set(-Math.sin(viewYaw),0,-Math.cos(viewYaw))
          if (!pode) { salto.on = false; salto.n = 0 }
          else {
            salto.t += dt; salto.k = Math.min(1,Math.max(0,salto.t-.10)/LEAP.full)
            if (!asked) leaping = true
            else {
              mirar()
              // Down on the haunches, facing where it will go.
              if (support) face(salto.dir.x,salto.dir.z,dt); else cling = .2
              input = {...input, x:0, y:0, jump:false, jumpDown:false}
            }
          }
        }
      } else salto.on = false
      input = {...input, run:input.run || !!power.sprint && asked, turbo:!!power.sprint && asked, grip:false, gripDown:false, gripUp:false, whip:0}
    }
    advance(t,dt,input,viewYaw,viewPitch)
    hop(input,dt)
    if (holding) {
      if (action.anchor && (!line || line === 'corner')) caught = true
      // A line lost in a dive, with the body still falling at diving speed
      // or cut by something met while it was, never held it: the button
      // may catch one more.
      else if (caught && !action.anchor && !line && !action.ascent) {
        // So may one whose line was cut short.
        if (v.y < -29 || lostInDive || (support || blocked) && toque < CEDO) caught = false
        else spent = true
      }
    }
    lostInDive = false
    corner.scout(dt,!support && !action.wall && !line && action.mode !== 'swim')
    // The chain is spent by standing around, climbing or a long fall
    // without a line. It survives the gap between two swings.
    if (support || action.wall || action.mode === 'swim') action.flow = Math.max(0,action.flow-dt*1.6)
    else if (!action.anchor && action.releaseAge > 3.2) action.flow = Math.max(0,action.flow-dt*.22)
    action.speed = onFoot(action.mode) || action.mode === 'swim' ? motor.runSpeed : v.length()
    if (!action.ascent && action.mode !== 'jump') action.ironCast = null
    if (support || action.mode === 'swim' || action.wall) {
      apex = p.y
      action.clearance = 0
    } else {
      apex = v.y > 0 ? p.y : Math.max(apex,p.y)
      const near = feet.below(p.x,p.y+.03,p.z,151)
      const lead = v.y < 0 ? feet.below(p.x+v.x*.22,p.y+.03,p.z+v.z*.22,151) : null
      action.clearance = clamp(p.y-Math.max(near?.y ?? geo.nivel.agua,lead?.y ?? geo.nivel.agua),0,150)
    }
    // A visual cue only. Keep the jump and the first stride immediate.
    action.windup = !!input.run && !input.x && !input.y && !input.walk && !input.dive && !input.grip &&
      action.mode === 'ground' && !motor.runSpeed && support?.s?.tag === 'building' &&
      support.s.roof && !action.support && !action.sample
    action.drop = apex-p.y
    river?.observe()
  }

  function advance(t,dt,input,viewYaw,viewPitch) {
    if (!input.dive) {
      heldDive = false
      if (support || input.grip && !spent || input.jumpDown) dropping = false
    }
    if (support) level = support.y
    geo.update(t,p,dt)
    // Carry the rider's relative stride through acceleration and stops,
    // including the frame in which they jump off the car.
    if (support?.s?.tag === 'tram') {
      v.x += support.s.vx-support.vx
      v.z += support.s.vz-support.vz
      support.vx = support.s.vx
      support.vz = support.s.vz
    }
    motor.runSpeed = 0
    action.age += dt
    action.touchdown = Infinity
    action.dive = false
    wallWait -= dt
    recast -= dt
    leapTime += dt
    buffer -= dt
    grace = support ? .11 : grace-dt
    const turned = lastYaw !== null && (viewYaw !== lastYaw || input.locked && viewPitch !== lastPitch)
    aiming = turned ? .14 : aiming-dt
    lastYaw = viewYaw
    lastPitch = viewPitch
    view = viewYaw
    drift = lastView === null ? 0 : wrap(view-lastView)-action.swivel
    lastView = view
    action.swivel = 0
    // One throw of the swing button is one request, however long the
    // thumb stays over. While it does, the view stays where the turn left it.
    if (!input.whip) flicked = false
    else if (!flicked) {
      flicked = true
      flick = -input.whip
      flickAge = flickTry = settle = 0
      viewHold = null
    }
    if (flick) {
      flickAge += dt
      flickTry -= dt
      if (flickAge > FLICK.most || flickAge > FLICK.wait && !corner.coming) flick = 0
    }
    if (settle > 0) {
      settle -= dt
      const error = swivel(settleYaw,dt)
      if (input.whip) settle = Math.max(settle,dt)
      else if (Math.abs(error) < .03) settle = 0
    }
    const x = input.x || 0, y = input.y || 0
    forward.set(-Math.sin(viewYaw),0,-Math.cos(viewYaw))
    intent.set(-forward.z*x+forward.x*y,0,forward.x*x+forward.z*y).clampLength(0,1)
    heading.copy(intent.lengthSq() > .0025 ? intent : forward).normalize()

    action.boundary = boundary(p,heading)
    let pressed = !!(input.grip || input.gripDown) && !input.gripUp && !input.dive && !action.boundary
    const cast = input.gripDown || (pressed && !lastGrip)
    // The web button held is a swing, always. Tapped, it is a pull to the
    // front the player looks at; with none there it is a swing all the same,
    // and the button counts as held until its line is gone.
    const largou = lastGrip && !pressed && !power && !input.dive && !action.boundary
    const tapa = largou && toque < TOQUE, curto = largou && toque < CURTO
    lastGrip = pressed
    toque = cast ? 0 : toque+dt
    puxao = null
    if (cast) { embalo = 0; daRua = null }
    const livre = !action.wall && !action.lip && !line && !runner.on && !ledge.on && !bar.on && action.mode !== 'swim'
    if (curto && livre && !support) {
      const frente = adiante(viewYaw,viewPitch)
      if (frente && tapa && (daRua !== null || zip.ready())) puxao = frente
      else if (tapa || !frente) embala()
    }
    if (embalo > 0) {
      if (!livre || support && toque > CEDO || spent || input.dive || input.jump || input.jumpDown || action.boundary) embalo = 0
      else if (support || action.anchor || action.ascent || (embalo -= dt) > 0) {
        pressed = true
        input = {...input, grip:true, gripUp:false}
      } else if (zip.ready()) puxao = alvo.copy(heading)
    }
    // A line that ends with the button still down, at a landing, in water,
    // under a ceiling, at the end of a corner swing or a climb, or where it
    // can no longer hold, is not followed by another: the button counts as
    // up until it is let go and pressed again.
    if (!pressed || cast) caught = spent = false
    if (spent) input = {...input, grip:false, gripDown:false}
    const held = holding = pressed && !spent
    // Under a reachable platform, let a forward press climb clear
    // before the held line launches. Keep explicit jumps available.
    const sheltered = held && !support?.s?.dynamic && walls.shelter(intent,!!support)
    // Once a cast hits a solid ceiling, keep walking and steering available.
    // Resume pulling when the player turns, moves clear or casts again.
    // Left standing there with the line still held, try it again.
    stalled = blocked && support && flat(v) < .5 ? stalled+dt : 0
    if (blocked && (!held || cast || sheltered || stalled > .7 || heading.dot(blockedCourse) < .95 ||
        Math.hypot(p.x-overhead.x,p.z-overhead.z) > 1.1)) {
      blocked = false
      recast = 0
    }
    // Keep a held line clear of the canvas until the feet have landed.
    // A new cast still interrupts the pull immediately.
    const grip = held && !blocked && !sheltered && (cast || !walls.covering())
    if (cast && !action.anchor) {
      recast = 0
      rope.release()
    }
    tapped = !!(input.jumpDown || (input.jump && !lastJump))
    if (tapped) buffer = .14
    if (leaping && (support || action.wall)) { leaping = false; return bound() }
    lastJump = !!input.jump
    zip.tick(dt)
    action.moveAge += dt
    ledge.tick(dt)
    if (ledge.on) {
      const done = ledge.step(dt)
      if (done) {
        move(null)
        support = done === 'chao' ? feet.below(p.x,p.y+.25,p.z,.6) : null
        if (support) {
          p.y = support.y
          v.y = 0
          mode('ground')
        } else {
          walls.reset()
          mode('air')
          wallWait = .02
        }
      }
      platform()
      return
    }
    sling.passa(dt); bar.tick(dt)
    if ((deParedeT -= dt) < 0) deParede = null
    // The two lines of the sling hold for a moment after the throw.
    if (action.linhas && !bar.on && sling.solto > .13) { action.linhas = null; action.tension = 0 }
    if (bar.on) { pendurado(dt,input,cast); platform(); return }
    if (action.anchor || action.mode === 'swim') runner.rest()
    if (action.mode === 'swim') {
      swim(dt,input,grip,cast)
      platform()
      return
    }
    if (action.lip && !action.wall) {
      // Between push-off and catch the player has no wall to kick.
      // If forward is released in mid-reach, arrest the outward spring
      // at the deck, then let go. Steering, a dive or a cast still wins.
      const catchOnly = action.lip.rail && !intent.lengthSq()
      if (!grip && !input.dive && (catchOnly || intent.dot(walls.normal) < -.18)) {
        if (!walls.cross(dt,G) || catchOnly && action.wall) {
          mode('air')
          wallWait = .19
        }
        platform()
        return
      }
      // A cancelled reach under canvas carries no automatic kick away.
      if (action.lip.tread && intent.dot(walls.normal) <= 0) v.x = v.z = 0
      mode('air')
      wallWait = .19
      dropping = !!input.dive
    }
    if (action.wall) {
      climb(dt,grip,input)
      if (action.wall && walls.curved()) face(-action.wall.x,-action.wall.z,dt)
      platform()
      return
    }

    walls.approach(support,intent)
    const ready = grip && support && feet.clear(p.x,p.y+.6,p.z)
    if (support && !support.s?.dynamic && (braced >= .17 || ready && flat(v) <= .18) && buffer <= 0 &&
        !blocked && !input.dive && wallWait <= 0 && walls.canvas(intent,G)) {
      support = null
      braced = pushing = grace = 0
      motor.yaw = Math.atan2(-walls.normal.x,-walls.normal.z)
      mode('wall')
      if (!walls.cross(dt,G)) mode('air')
      platform()
      return
    }
    // A jump just after reaching a perch still springs, if less far:
    // from standing on it, or over the top of the passing hop.
    const hopped = !support && action.move === 'launch' && action.moveAge < ZIP.late && action.releaseQuality < .5
    if (!power && tapped && (hopped || support && zip.late && !support.s?.dynamic)) {
      buffer = 0
      spring(.5)
    } else if ((grace > 0 && buffer > 0) ||
        (ready && (cast || action.mode !== 'land' || action.age >= .10))) {
      const lip = support && (grip || intent.lengthSq() > .1) && canopy.start(heading)
      if (grip && support?.s?.tag === 'prop') passPier(input,true)
      if (cast && support) daRua = flat(v)
      jump(grip,input.run)
      if (lip) { v.y = Math.max(v.y,canopy.speed); pulo = null }
    } else if (support && ctx.movers && (p.y < 0 || support.s?.tag === 'bridge' || support.s?.portal)) {
      const s = support.s
      const pressing = action.mode === 'ground' && !input.dive && !grip && intent.lengthSq() > .36 ? heading : null
      const lift = s?.dynamic && (s.portal || leaving(p,s)) ?
        feet.dismount(p,v,s,G,heading) :
        feet.hurdle(p,v,G,input.walk ? null : pressing,s?.dynamic ? null : pressing)
      if (lift) takeOff(lift)
    }
    // A jump with nothing underfoot is a rope zip: to a perch ahead if
    // there is one, otherwise a flat burst along the heading.
    // So is a tap of the web button at a front: up to a roof, or over to a
    // wall. Off the street it is the sling that takes them there.
    const puxa = puxao && daRua === null && zip.ready()
    if (puxao && daRua !== null) estilinga(puxao,daRua)
    daRua = toque < TOQUE && !puxao ? daRua : null
    if (puxa) {
      rope.release(); ascent.clear()
      if (action.mode === 'swing') mode('air')
      leapTime = Math.max(leapTime,.3)
      heading.copy(puxao)
    }
    if ((puxa || tapped && leapTime > .22 && eta > .2) && !support && grace <= 0 && !line && !action.anchor && !action.ascent && !action.lip &&
        !runner.on && !power && zip.ready()) {
      buffer = 0
      ascent.clear()
      rope.release()
      pushOff = shoulder = null
      if (deParede && heading.dot(deParede) < .2) heading.lerp(deParede,.9).normalize()
      const kind = zip.start(heading)
      line = kind
      move(kind)
    }
    if (onFoot(action.mode)) {
      walk(dt,input,grip)
      if (!action.wall) face(intent.x,intent.z,dt)
    } else if (!line && !action.ascent && !runner.on && !coast && !input.dive && !power && !grip && (v.y < 5 && v.length() < 27 || tapped || v.y < 15 && flat(v) < 6) && leapTime > .18 && bar.pega(heading)) {
      rope.release(); ascent.clear()
      buffer = 0; recast = 0; zip.restore()
      mode('air'); move('barra')
      action.barra = bar
      pendurado(dt,{},false)
    } else {
      fly(dt,input,grip,viewPitch)
      if (action.ascent) {
        ascent.measure()
        motor.yaw = Math.atan2(-action.ascent.x,-action.ascent.z)
      } else if (!action.wall && !action.ironCast) face(v.x,v.z,dt)
    }
    platform()
  }

  reset()
  return motor
}
