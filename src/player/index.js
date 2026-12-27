import * as T from 'three'
import { cuttingTable } from './atelier.js'
import { movement } from './movement.js'
import { spool } from './tailor.js'
import { hairSpring } from './hair.js'
import { cut } from './cut.js'
import { print } from './print.js'
import { denim, redye } from './denim.js'
import { dusk, outfit, dress } from './wardrobe.js'
import { layers, depth } from './layers.js'
import { droplets } from './wet.js'
import { wallContacts } from './climb.js'
import { cadence, poseHold } from './cadence.js'
import { director } from './phases.js'
import { figureShadows } from './shade.js'
import { bounded } from './bounded.js'
import { dance } from './dance.js'
import { strikes } from './strike.js'
import { mascara, gorro, mascarado, lembrar, costura } from './mascara.js'
import { gracas } from './gracas.js'
import { bodyOf, headed, sculpture, sculpted, suits, solDe } from './form.js'
import { capa } from './capa.js'
import { heroi } from '../heroi/index.js'

const u = value => ({value})

// Release the temporary cutting patterns and scan geometry before play.
// `sewn` is the figure already cut from this model elsewhere (cut.js).
function assemble(asset, uniforms, look, sewn = null) {
  const table = cuttingTable(asset)
  uniforms.scan = u(table.source.material.map)
  const actor = table.finish(layers(uniforms, look.portrait, look.accent, look.warm), sewn ?? cut(table, look))
  if (look.accent) accent(actor, look.accent)
  actor.castShadow = true
  actor.customDepthMaterial = depth(uniforms)

  // Track each outlet with the same two weights as the tailored cuff.
  const exits = [1,-1].map(side => {
    const {p,w} = spool(table,side)
    const sockets = []
    for(let i=0; i<w.length; i+=2){
      const index = table.index[w[i]]
      const point = p.clone().multiplyScalar(.001).applyMatrix4(actor.skeleton.boneInverses[index])
      sockets.push({point,bone:table.bones[index],weight:w[i+1]})
    }
    return sockets
  })
  return { actor, bones:table.bones, bind:table.bind, exits }
}

// A person's own colour on the jacket's turquoise details (Rook keeps hers).
// The parts are listed so a new outfit can paint them again after dyeing.
const pool = [0x3c,0xde,0xd3]
function accent(actor, hex) {
  const pigment = actor.geometry.getAttribute('pigment').array
  const own = [hex>>16,hex>>8&255,hex&255].map(v=>v/255), at = []
  for (let i = 0; i < pigment.length; i += 4) {
    if (pool.every((v,k) => Math.abs(pigment[i+k]*255-v) < .5)) {
      at.push(i)
      pigment.set(own,i)
    }
  }
  actor.userData.accent = {at, own}
}

// Work in local space with the feet on the floor and forward along +Z.
// `look` is a person other than Rook: their face, skin, hair and painted
// features (see people/). Without one, the player is Rook. `sewn`, if
// given, is their figure cut already (cut.js, away()).
export function makePlayer(asset, shared = {}, look = {}, sewn = null) {
  if (look.pacote) return heroi(look,shared)
  const root = new T.Group()
  root.name = 'Rook'
  root.add(asset.scene)
  // A person may stand a little taller or shorter: the drawn figure only.
  if (look.height) asset.scene.scale.setScalar(look.height)
  const uniforms = {
    sun:u(new T.Vector3(.26,.225,-.94).normalize()), paint:u(1), wind:u(.65),
    night:u(0), mist:u(new T.Vector4()), lit:u(1), time:u(0), ...shared,
    art:u(print()), twill:u(denim()),
    ...costura(),
    look:u(new T.Vector4()), motion:u(new T.Vector4()), recognition:u(new T.Vector3()),
    flow:u(new T.Vector3()), curlLag:u(new T.Vector3()), damp:u(new T.Vector2(-1e4,0))
  }
  const {actor,bones,bind,exits} = assemble(asset,uniforms,look,sewn)
  // Its own shadow from fewer triangles, once play has begun (shade.js).
  figureShadows.add(actor)
  const feet = [new T.Vector3(), new T.Vector3()]
  const eyes = new T.Vector3()
  const table = {bones,bind}
  const animate = movement({table,root,uniforms,feet,eyes})
  const blows = strikes(bones,root,bind)
  const groove = dance(table.rig)
  const follow = hairSpring(table,root)
  const hold = poseHold(bones)
  const direct = director()
  const bounds = bounded({table,root,feet,eyes})
  const wrists = [new T.Vector3(), new T.Vector3()]
  // Where the hands of the sculpted bodies are (scripts/people/giant.py): off
  // the bones, on arms that stand farther out.
  const palms = ['hand_l','hand_r'].map((name,i) => {
    const k = bones.findIndex(b => b.name === name), at = new T.Vector3().setFromMatrixPosition(bind[k])
    return {bone:bones[k],inverse:bind[k].clone().invert(),at:at.add(new T.Vector3((i ? -1 : 1)*.08,.08,.04))}
  })
  const where = new T.Vector3()
  const draft = new T.Vector3()
  const up = new T.Vector3(0,1,0), nowhere = {x:0,y:0,z:0}
  let spray
  const player={blow:null,energy:look.energy,tall:look.height??1,rig:bones,root,update,wear,form,get suit(){return suit},feet,eyes,wrists,action:null,limits:null,wallContacts:wallContacts(table),cadence,pace:hold.pace,
    get outfit(){return chosen},
    toggleDance:groove.toggle,playDance:groove.play,get danceName(){return groove.current},
    get dancing(){return groove.active},get travel(){return groove.travel},
    flipDance:groove.flip,pattern}
  // An outfit repaints the colours as cut, once, when it changes. The
  // first change keeps a copy of them; until then the figure is untouched.
  let worn = dusk, cut = null
  // `chosen` is the player's pick; a suit with powers (form) covers it.
  let chosen = dusk, suit = null
  const own = {geometry:actor.geometry}
  // Their mask (mascara.js), as they last left it.
  const mask = mascara({actor,own:own.geometry,uniforms,id:look.traje})
  // `alheio`: someone else's figure (game/junto), whose mask is theirs to say.
  if (mask && !look.alheio && mascarado(look.traje)) mask.wear(true,true)
  player.mask = mask && {get moving() { return mask.moving }, set at(v) { mask.at = v }, get on() { return mask.on }, wear(on,quick) { if (!look.alheio) lembrar(look.traje,on); mask.wear(on,quick) }}
  const play = typeof __CAPTURE__ !== 'undefined' && __CAPTURE__ && !globalThis.gracejar ? null : gracas({root,bones})
  player.play = play
  player.quem = look.traje
  const hat = gorro({actor,own:own.geometry,uniforms})
  player.gorro = on => hat.wear(on)
  // One whose everyday clothes are a body of their own (look.casual) has the
  // jacket for a second suit instead.
  let manto = null
  const swapped = {corda:'traje',traje:'corda'}
  function form(id) { put(look.casual ? swapped[id] ?? id : id) }
  function put(id) {
    suit = id === 'corda' ? null : id
    const h = look.height ?? 1, tail = Math.max(0,(h-.62)/.38)
    // The second suit is a body made for this person, under their own head.
    const sol = suit === 'voador', made = suit === 'traje' ? 'traje-'+look.traje : sol ? solDe(look.traje) : suit, deles = suit === 'traje' || sol
    if (suit === 'traje' && !look.traje) suit = null
    const body = !suit || !sculpted(made) ? null : deles ? headed(made,own.geometry,actor.userData.parts,bones,!sol && !!look.casual,sol ? look.traje : '') : bodyOf(made)
    if (suit && sculpted(made) && !body) sculpture(made).then(ok => { if (ok && suit === id) put(id) })
    own.shadow ??= actor.userData.shadow
    const next = body ?? own
    actor.geometry = next.geometry
    root.userData.fists = !body || deles
    mask?.show(!sol && (!body || deles))
    hat.show(!body || deles)
    actor.userData.shadow = next.shadow
    player.tall = !body || deles ? h : suit === 'forte' ? 1.24+.26*tail : .98+.22*tail
    asset.scene.scale.setScalar(player.tall)
    if (sol && body) manto ??= capa(root,bones,bind); manto?.show(sol && !!body)
    paintAs(suits[suit] ?? chosen)
  }
  function wear(set) {
    if (typeof set === 'string') set = outfit(set)
    chosen = set ||= dusk
    if (!suit) paintAs(set)
  }
  function paintAs(set) {
    if (set === worn) return
    const pigment = own.geometry.getAttribute('pigment')
    cut ??= pigment.array.slice()
    dress(pigment.array,cut,actor.userData.parts,set)
    const trim = actor.userData.accent
    if (trim) for (const i of trim.at) pigment.array.set(trim.own,i)
    pigment.needsUpdate = true
    if (set.trousers !== worn.trousers) redye(uniforms.twill.value,set)
    worn = set
  }
  // What others drawn as this person share with this one (crowd/actors.js):
  // the tailored mesh, its colours as cut, the rig's bind pose, the wrist
  // sockets, and the uniforms, with the frame the skeleton hangs in.
  function pattern() {
    root.updateMatrixWorld(true)
    const top = bones.find(b => !b.parent?.isBone)
    const hang = root.matrixWorld.clone().invert().multiply(top.parent.matrixWorld)
    cut ??= own.geometry.getAttribute('pigment').array.slice()
    return { mesh:suit ? Object.create(actor,{geometry:{value:own.geometry}}) : actor, bones, bind, exits, uniforms, hang, cut, parts:actor.userData.parts, accent:actor.userData.accent }
  }
  // The offline capture build can measure the rig between replayed ticks.
  if(typeof __CAPTURE__!=='undefined' && __CAPTURE__) {
    player.bones=bones
    player.bind=bind
    player.uniforms=uniforms
    globalThis.rook=player
  }
  function update(t,dt,speed,reset,action) {
    player.action=action
    // The solvers read the motor's state through one place: see phases.js.
    action=direct(action,dt,reset)
    blows.restore()
    bounds.restore()
    hold.restore()
    animate(t,dt,speed,reset,action)
    // G: dance in place. Any step, jump or swing hands the figure back.
    const dancing=groove(dt,!action || action.mode==='ground',speed,reset)
    if(dancing) root.updateMatrixWorld(true)
    follow(dt,reset,uniforms.curlLag.value)
    // A dance holds the whole figure between drawings: the hips move on every
    // beat, and a body held above live hips would shake against them. Only
    // a glide keeps its feet live, as they slide along the floor. The tick
    // the dance hands the motor its half turn is a new drawing: a held pose
    // would face the old way for a frame.
    const still=dancing && !groove.travel
    if(hold.apply(t,dt,reset,action,feet.stunt || (groove.turned ? 'turn' : still ? 'dance' : null))) root.updateMatrixWorld(true)
    // Last, so whatever pose was drawn or held, it stays out of the walls.
    if(player.limits) bounds.apply(dt,reset,action,player.limits)
    // A blow or the weight on a rope, over everything else (brawl/).
    const fun=reset || !play ? null : play.step(dt,player.action,!!player.blow || !!dancing || suit==='covid')
    mask?.step(dt,action?.velocity?.length() ?? speed)
    const pose=player.blow ?? mask?.pose ?? fun
    if(pose) blows.apply(pose.aim ? pose : {...pose,aim:nowhere})
    play?.hold()
    manto?.step(dt,reset,action?.velocity,player.tall)
    const velocity = action?.velocity || where.set(0,0,speed).applyAxisAngle(up,root.rotation.y)
    draft.lerp(velocity,reset ? 1 : 1-Math.exp(-dt*13))
    uniforms.flow.value.copy(draft).applyAxisAngle(up,-root.rotation.y)
    for(let i=0; i<2; i++) {
      wrists[i].setScalar(0)
      for(const {point,bone,weight} of exits[i]){
        wrists[i].addScaledVector(where.copy(point).applyMatrix4(bone.matrixWorld),weight)
      }
    }
    if(suit==='covid'||suit==='forte')for(let i=0;i<2;i++){
      const b=palms[i];wrists[i].copy(b.at).applyMatrix4(b.inverse).applyMatrix4(b.bone.matrixWorld)
    }
    feet.stroke=0
    if(action?.mode==='swim' || spray?.active || (reset && spray)) {
      spray ??= droplets(root,bones,feet,uniforms)
      spray.update(t,dt,reset,action)
    }
  }
  return player
}
