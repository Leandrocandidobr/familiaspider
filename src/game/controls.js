import { overlay } from './input/overlay.js'
import { pointers } from './input/pointers.js'
import { gamepad } from './input/gamepad.js'
import { switches, arrows } from './dances.js'
import { MAP_KEY } from './routes/plot.js'

const shortcuts = {
  KeyP:'togglePause', Escape:'togglePause', Slash:'togglePause',
  KeyR:'reset', KeyV:'reset', KeyF:'face', KeyT:'face', KeyH:'hide', KeyM:'toggleMusic', KeyU:'openRadio', KeyG:'dance', KeyB:'robots', KeyY:'suit', Digit1:'suit1', Digit2:'suit2', Digit3:'suit3', Digit4:'suit4', Digit0:'duo', KeyO:'menu', Digit5:'hero1', Digit6:'hero2', Digit7:'hero3', Digit8:'hero4', Digit9:'hero5', Comma:'mascara', KeyL:'turnSky', KeyI:'turnRain',
  [MAP_KEY]:'map'
}
const actions = {
  KeyE:'grip', KeyJ:'hit', KeyX:'hit', KeyK:'cord', KeyZ:'cord', Space:'jump', KeyQ:'dive', ControlLeft:'dive', ControlRight:'dive'
}
const directions = new Set([
  'KeyW','KeyA','KeyS','KeyD','KeyC','ShiftLeft','ShiftRight',
  'ArrowLeft','ArrowRight','ArrowUp','ArrowDown'
])

// A quick tap between simulation steps must still get one full tick, even
// during frame drops. Overlapping hands/keys count as one continuous hold.
function button() {
  const sources = new Set()
  let value = false, edges = 0
  return {
    set(source, on) {
      const before = sources.size > 0
      if (on) sources.add(source)
      else sources.delete(source)
      if (before !== (sources.size > 0)) edges++
    },
    tick() {
      if (edges) {
        edges--
        value = !value
      }
      return value
    },
    get value() { return value },
    reset() { sources.clear(); value = false; edges = 0 }
  }
}

export function controls(canvas, config) {
  const abort = new AbortController()
  function on(target, type, fn, options) {
    target.addEventListener(type, fn, { signal:abort.signal, ...options })
  }
  // `assist` is the view that follows by itself, `haptics` the pulse
  // under a pressed button, and `multiplayer` others in the city.
  const state = { paused:false, sound:false, music:false, night:false, hide:false, boundary:false, summit:false,
    board:false, quality:'auto', assist:false, haptics:false, multiplayer:false, sky:'ciclo', rain:'passa' }
  // The saved settings, so the first frame does not announce them.
  state.sound = !!config.sound?.on
  state.music = !!config.sound?.music
  state.assist = !!config.assist?.on
  state.haptics = !!config.haptics?.on
  state.multiplayer = !!config.multiplayer?.on
  const keys = new Set()
  const jump = button(), grip = button(), dive = button(), hit = button(), cord = button()
  let gripWins = false
  const held = {jump, grip, dive, hit, cord}
  const ui = overlay(on, state, invoke, !!config.haptics?.able)
  // The great button can be left on with a tap, for whoever has only two
  // thumbs: it runs, or swings from line to line, by itself, until tapped
  // again. `config.auto` says when to hold and when to let go (main.js).
  const great = ui.pad.querySelector('[data-hold="grip"]')
  const latch = {on:false, turn(on) {
    on = !!on && config.auto?.can !== false && !state.paused
    if (on === latch.on) return
    latch.on = on
    if (!on) { grip.set('trava',false); jump.set('trava',false) }
    great?.classList.toggle('ligado',on)
    great?.setAttribute('aria-pressed',String(on))
    config.haptics?.tap('grip')
    config.latched?.(on)
  }}
  const pointer = pointers(on, canvas, state, held, ui, invoke, role=>config.haptics?.tap(role), latch)
  const pad = gamepad(on, state, held, ui, invoke, g=>!!config.reserved?.(g))
  // The pause menu offers Vibration to a gamepad that can rumble.
  ui.rumbles = pad.haptic

  function invoke(action, event) {
    if (action === 'hide') return sync({hide:!state.hide})
    if (action === 'fullscreen') return ui.fullscreen()
    // Escape, B or Resume from a panel the menu opened goes back to the menu.
    if (action === 'togglePause' && ui.back()) return
    if (event?.type === 'cancel' && pointer.justExited) return
    // A mouse click that resumes play at a new location also restores look.
    const capture = state.paused && pointer.restore && event?.pointerType === 'mouse'
    config[action === 'resume' ? 'togglePause' : action]?.()
    if (capture && !state.paused) pointer.lock(event)
  }

  function keyboard(e) {
    const {code} = e
    if (e.type === 'keyup') {
      keys.delete(code)
      held[actions[code]]?.set(code, false)
      return
    }
    const typing = e.isComposing || e.target.isContentEditable || e.target.matches?.('textarea, input, select')
    // Tab opens and closes the leaderboard. Shift+Tab, and Tab in a text
    // field, still move focus.
    if (code === 'Tab' && !e.shiftKey && !e.ctrlKey && !e.metaKey && !e.altKey && !typing) {
      e.preventDefault()
      reset()
      if (!e.repeat) invoke('leaderboard')
      return
    }
    // OS shortcuts can swallow keyup, particularly on macOS.
    if (code === 'Tab' || e.metaKey || e.altKey) return reset()
    if (e.defaultPrevented || typing) return
    const command = shortcuts[code]
    if (e.ctrlKey && !code.startsWith('Control') && command) return
    if (code === 'Space' && e.target.matches?.('button')) return
    if (!command && (state.paused || !actions[code] && !directions.has(code))) return
    e.preventDefault()
    if (e.repeat || code === 'Escape' && pointer.justExited) return
    if (command !== 'hide') ui.activity('keys')
    if (command) return invoke(command)
    // While a dance plays, Left and Right switch it and leave the view alone.
    if (config.dancing && switches[code]) return invoke(switches[code])
    if (actions[code]) held[actions[code]].set(code, true)
    else keys.add(code)
  }
  on(window,'keydown',keyboard)
  on(window,'keyup',keyboard,{capture:true})
  // With the mouse captured, its left button strikes and its right one is
  // the rope.
  const click = e => {
    const role = e.button === 0 ? hit : e.button === 2 ? cord : null
    if (!role) return
    if (e.type === 'mouseup') role.set('mouse',false)
    else if (!state.paused && document.pointerLockElement) role.set('mouse',true)
  }
  on(window,'mousedown',click)
  on(window,'mouseup',click)
  on(window,'contextmenu',e=>{ if (document.pointerLockElement) e.preventDefault() })
  on(window,'blur',reset)
  on(window,'pagehide',reset)
  on(document,'visibilitychange',reset)
  on(document,'freeze',reset)

  function reset() {
    latch.turn(false)
    keys.clear()
    grip.reset()
    jump.reset()
    dive.reset()
    hit.reset()
    cord.reset()
    gripWins = false
    pointer.reset()
    pad.reset()
  }

  function sync(next) {
    let dirty = false
    for (const key in state) {
      if (next[key] === undefined) continue
      // Every option is a switch except the graphics mode, which has a name.
      const value = key === 'quality' || key === 'sky' || key === 'rain' ? next[key] : !!next[key]
      if (value === state[key]) continue
      state[key] = value
      dirty = true
      if (key === 'paused') {
        pointer.pauseChanged()
        reset()
      }
    }
    if (dirty) ui.update()
  }

  function read() {
    // A resting stick must not skew keyboard movement or cancel forward.
    const right = keys.has('KeyD'), left = keys.has('KeyA')
    const forward = keys.has('KeyW'), back = keys.has('KeyS')
    const steering = right || left || forward || back
    const x = steering ? right - left : pointer.x + pad.x
    const y = steering ? forward - back : pointer.y + pad.y
    const length = Math.max(1, Math.hypot(x,y))
    if (latch.on) {
      const now = config.auto?.({x:x/length,y:y/length}) ?? {grip:true}
      if (now.off) latch.turn(false)
      else { grip.set('trava',!!now.grip); jump.set('trava',!!now.jump) }
    }
    const jumped = jump.value, gripped = grip.value, diving = dive.value
    const swing = grip.tick(), plunge = dive.tick()
    // Overlap is normal when exchanging Q for E at the bottom of a
    // dive. Honour the new press before the previous finger lifts.
    if (swing && !gripped) gripWins = true
    else if (plunge && !diving) gripWins = false
    return {
      x:x/length, y:y/length,
      walk:keys.has('KeyC'),
      run:keys.has('ShiftLeft') || keys.has('ShiftRight') || pointer.run || pad.run,
      hit:hit.tick(), cord:cord.tick(),
      jump:jump.tick(), jumpDown:jump.value && !jumped,
      grip:swing, gripDown:swing && !gripped, gripUp:!swing && gripped,
      dive:plunge && !(swing && gripWins),
      // The swing button thrown sideways: -1 left, 1 right.
      whip:pointer.whip,
      // A thumb on the swing button aims the swing with the view.
      aim:pointer.aiming
    }
  }

  // Per-tick rates for sticks and arrow keys. Pointer deltas are integrated
  // once, independent of how many fixed steps fall in a single frame.
  function look(dt=1/60) {
    const delta = pointer.look(dt)
    const turn = arrows(keys, !!config.dancing)
    delta.dx += (turn.x * 2.35 + pad.dx) * dt
    delta.dy += (turn.y * 1.38 + pad.dy) * dt
    delta.zoom += pad.zoom*dt
    // The Controls page's camera settings: the vertical look the other way
    // round, and a speed for every look (input/sense.js).
    return config.sense ? config.sense.apply(delta) : delta
  }

  function dispose() {
    reset()
    abort.abort()
    pointer.dispose()
    pad.dispose()
    ui.dispose()
  }

  return { read, look, reset, latch, hold:(role,on)=>held[role]?.set('screen',on), sync, menu:ui, say:ui.say, rumble:pad.rumble, feel:pad.feel, pad,
    get device(){return ui.device}, get hide() { return state.hide }, dispose }
}
