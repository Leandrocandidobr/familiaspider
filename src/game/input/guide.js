// The Controls page of the pause menu: every control the game has, for
// the device in use first (a keyboard and mouse, a touch screen or a
// gamepad), with tabs for the other two. Each line is what it does and
// the keys, buttons or gestures that do it, as controls.js, pointers.js
// and gamepad.js bind them.
import { head } from './ink.js'
import { SLOWEST, FASTEST, STEP } from './sense.js'

// [what it does, ...keys]. A key is a <kbd>; words (a gesture) are plain.
export const GUIDE = {
  keyboard: {name:'Teclado', rows:[
    ['Andar', 'W', 'A', 'S', 'D'],
    ['Correr', 'Shift'],
    ['Andar devagar (segure)', 'C'],
    ['Balançar (segure)', 'E'],
    ['Pular', 'Espaço'],
    ['Golpe (combo)', 'J', 'X', '~Botão esquerdo'],
    ['Especial: Corda, Pegar e jogar, ou Giro', 'K', 'Z', '~Botão direito'],
    ['Trocar de poder', 'Y', '1', '2', '3', '4'],
    ['José, Bruna ou Leandro', '5', '6', '7'],
    ['2 jogadores (com controle)', '0'],
    ['Céu', 'L'],
    ['Chuva', 'I'],
    ['Robôs liga/desliga', 'B'],
    ['Mergulhar', 'Q', 'Ctrl'],
    ['Olhar', 'Mouse', '← → ↑ ↓'],
    ['Zoom', 'Roda do mouse'],
    ['Olhar pra argola', 'F', 'T'],
    ['Mapa grande', 'N'],
    ['Placar', 'Tab'],
    ['Recomeçar', 'R', 'V'],
    ['Música liga/desliga', 'M'],
    ['Estação', 'U'],
    ['Dançar e trocar a dança', 'G', '← →'],
    ['Esconder a tela', 'H'],
    ['Pausar', 'Esc', 'P']
  ], note:'Clique no jogo pra olhar com o mouse. Esc solta o mouse.'},
  touch: {name:'Toque', rows:[
    ['Andar', '~Arraste embaixo, à esquerda'],
    ['Correr', '~Empurre até a borda'],
    ['Olhar', '~Arraste no resto da tela'],
    ['Zoom', '~Aproxime dois dedos'],
    ['Balançar (segure)', '~Botão grande de cima'],
    ['Mirar o balanço', '~Arraste no botão'],
    ['Virar na esquina', '~Jogue o botão pro lado'],
    ['Pular', '~Seta pra cima'],
    ['Golpe (combo)', '~Botão Golpe'],
    ['Especial: Corda, Pegar ou Giro', '~Botão ao lado do Golpe'],
    ['Trocar de poder', '~Botões à esquerda'],
    ['José, Bruna ou Leandro', '~Os rostos à esquerda'],
    ['Mergulhar', '~Seta pra baixo'],
    ['Olhar pra argola', '~Toque na seta'],
    ['Mapa grande', '~Toque no mapa'],
    ['Pausar', '~Três pontinhos, no alto']
  ], note:'Dá pra passar de um botão pro outro sem tirar o dedo.'},
  gamepad: {name:'Controle', rows:[
    ['Andar', 'Analógico esquerdo'],
    ['Olhar', 'Analógico direito'],
    ['Zoom', '~D-pad pra cima e pra baixo'],
    ['Golpe (combo)', 'X'],
    ['Especial: Corda, Pegar e jogar, ou Giro', 'LB', 'RB'],
    ['Trocar de poder', '~Direcional esquerda e direita'],
    ['José, Bruna ou Leandro', '~Clique no analógico esquerdo'],
    ['2 jogadores', '~A no segundo controle'],
    ['Correr', 'LT'],
    ['Balançar (segure)', 'RT'],
    ['Pular', 'A'],
    ['Mergulhar', 'B'],
    ['Olhar pra argola', '~Clique no analógico direito'],
    ['Mapa grande', 'Y'],
    ['Recomeçar', 'View'],
    ['Pausar', 'Menu']
  ], note:'No menu: o direcional anda, A escolhe e B volta.'}
}
export const DEVICES = ['keyboard','touch','gamepad']

const escape = text => String(text).replace(/[&<>"]/g,c=>'&#'+c.charCodeAt(0)+';')
const key = k => k.startsWith('~') ? `<span>${escape(k.slice(1))}</span>` : `<kbd>${escape(k)}</kbd>`

// One device's list: a table of two columns, what and how.
export const list = device => {
  const {rows, note} = GUIDE[device]
  return `<dl class="binds">${rows.map(([what,...keys])=>
    `<div><dt>${escape(what)}</dt><dd>${keys.map(key).join('<i>or</i>')}</dd></div>`).join('')}</dl>`+
    `<p class="note">${escape(note)}</p>`
}

// A look speed as the page shows it: 1×, 0.75×, 2.5×.
export const times = speed => `${+speed.toFixed(2)}×`

// The camera's settings under the lists (sense.js), the same on every tab:
// the vertical look the other way round, and how fast every look turns.
export const camera = ({invert = false, speed = 1} = {}) =>
  `<section class="camera" aria-labelledby="camera-title"><h3 id="camera-title">Câmera</h3>`+
  `<div class="row"><span id="invert-label">Inverter pra cima e pra baixo</span>`+
  `<button type="button" class="flip" data-act="invert" aria-pressed="${invert}" aria-labelledby="invert-label">${invert ? 'Sim' : 'Não'}</button></div>`+
  `<div class="row speed"><label for="look-speed">Velocidade de olhar</label>`+
  `<input type="range" id="look-speed" data-act="speed" min="${SLOWEST}" max="${FASTEST}" step="${STEP}" value="${speed}" aria-valuetext="${times(speed)}">`+
  `<output for="look-speed">${times(speed)}</output></div>`+
  `<p class="note">Vale pro mouse, pro toque, pras setas e pro controle. 1× é o normal.</p></section>`

// The page, on `device` ('keyboard', 'touch' or 'gamepad'). `direct`: opened
// straight from play, with an X back to the game. `sense`: the camera's
// settings, shown under the list when given.
export const markup = (device, direct = false, sense = null) => head('controls-title','Controles',direct)+
  `<div class="tabs" role="tablist" aria-label="Device">${DEVICES.map(d=>
    `<button type="button" role="tab" id="controls-${d}" data-device="${d}" aria-selected="${d === device}" aria-controls="controls-list">${GUIDE[d].name}</button>`).join('')}</div>`+
  `<div class="list" id="controls-list" role="tabpanel" tabindex="0" aria-labelledby="controls-${device}">${list(device)}</div>`+
  (sense ? camera(sense) : '')

// For the menu (overlay.js offer(…, 'controls')): `device()`, the one in use;
// `sense`, the camera's settings (sense.js), changed here and kept at once.
export function controlsPanel({device, sense = null}) {
  const node = document.createElement('div')
  node.className = 'guide'
  node.setAttribute('role','group')
  node.setAttribute('aria-labelledby','controls-title')
  let back = () => {}, close = () => {}, shown = 'keyboard'
  function paint(on, direct) {
    shown = on
    node.innerHTML = markup(on,direct,sense)
  }
  // The slider moves the view's speed as it goes, and says it.
  node.addEventListener('input',e=>{
    if (e.target.dataset?.act !== 'speed' || !sense) return
    sense.setSpeed(e.target.value)
    const said = times(sense.speed)
    e.target.setAttribute('aria-valuetext',said)
    node.querySelector('output[for="look-speed"]').textContent = said
  })
  node.addEventListener('click',e=>{
    const hit = e.target.closest('button')
    if (!hit) return
    if (hit.dataset.act === 'back') return back()
    if (hit.dataset.act === 'close') return close()
    if (hit.dataset.act === 'invert' && sense) {
      sense.setInvert(!sense.invert)
      hit.setAttribute('aria-pressed',String(sense.invert))
      hit.textContent = sense.invert ? 'Sim' : 'Não'
      return
    }
    if (hit.dataset.device && hit.dataset.device !== shown) {
      const direct = !!node.querySelector('[data-act="close"]')
      paint(hit.dataset.device,direct)
      node.querySelector(`[data-device="${shown}"]`).focus({preventScroll:true})
    }
  })
  return {node, label:'Controles',
    open(panel, done, from = 'menu', shut = done) {
      back = done
      close = shut
      paint(DEVICES.includes(device()) ? device() : 'keyboard',from === 'play')
      panel.append(node)
      node.querySelector('[aria-selected="true"]').focus({preventScroll:true})
    }}
}
