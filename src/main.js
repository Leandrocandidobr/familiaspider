import './letras.js'
import {rodou,falhou,botao,quando,ouve as ouveApp} from './atualiza.js'
import './senha.js'
import {carregando,pronto,fechar} from './abertura.js'
import {names as climate} from './game/weather.js'
import {Texture} from 'three'
import {load,person} from './load.js'
import {makeStage,makeRenderer} from './render/index.js'
import {openContext,stillborn} from './render/open.js'
import {release} from './render/release.js'
import {sheetBudget} from './render/budget.js'
import {play,beat} from './game/play.js'
import {controls} from './game/controls.js'
import {outfitPanel} from './game/input/outfits.js'
import {createSound} from './sound.js'
import {cameraAssist} from './game/input/assist.js'
import {lookSettings} from './game/input/sense.js'
import {multiplayer} from './game/multiplayer.js'
import {haptics} from './game/input/haptics.js'
import {study} from './study.js'
import {playStats} from './game/stats.js'
import {raceAttempts} from './game/attempts.js'
import {course as chosen} from './game/routes/chosen.js'
import {lookOf,looks} from './game/look.js'
import {perf} from './perf.js'
import {firstView,atBottom,picked,probe} from './probe.js'
import {figureShadows} from './player/shade.js'
import {graphics,returns} from './graphics.js'
import {looker} from './render/fault.js'
import {vitals,refusal,family,unlinked} from './vitals.js'
import {leaderboard,ownBest,player,follow} from './game/routes/board.js'
import {savedBest} from './game/routes.js'
import {closet} from './game/closet.js'
import {webs,swatch} from './game/fiber/webs.js'
import {racePanel} from './game/routes/panel.js'
import {usernameSection} from './game/routes/username.js'
import {check} from './game/routes/names.js'
import {nick,chamaSe} from './nick.js'
import {mudaNick} from './game/ui/nick.js'
import {secondPad,pads,asks} from './game/duo/pad.js'
import {songs,jukebox} from './game/tema.js'
import {own,songsPanel} from './game/musicas.js'
import {quickMenu} from './game/ui/menu.js'
import {sounds as sons} from './game/brawl/sounds.js'
import {desceu,doCeu} from './game/espaco/chegada.js'
import {ceu} from './game/espaco/ceu.js'
import {sobe} from './game/espaco/trilho.js'
import {chegaDescendo,veioDoFundo} from './cosmos/cidades.js'
import {chave,sala} from './senha.js'
import {conta} from './mundo/conta.js'
import {mundo as mundoSalvo} from './mundo/index.js'
import {acerta} from './mundo/acerta.js'
import {TABELA} from './mundo/tabela.js'
import {online as quemOnline} from './game/ui/online.js'
import {vestir,roupaDe,roupasDe,escolher,aberta,premiar,PREMIOS} from './game/roupas.js'
import {chegou} from './game/ui/chegou.js'
import {livre,solto,CADETES,NOVATOS} from './game/libertos.js'
import {fala} from './game/ui/fala.js'
import {personagens} from './game/ui/personagens.js'
import {guide} from './game/ui/guia.js'
import {grafico} from './game/ui/grafico.js'
import {leve,escolhida,sofreu,sufoco,nomes as NIVEIS} from './leve.js'
import {icone,poderes} from './game/ui/icones.js'
import {marks} from './game/ui/bussola.js'
import {marcador,lugares} from './game/marcador.js'
import {cityName,island,remember,linkedMap,mapName,cities,place,travelTo} from './map.js'
import {voz} from './game/alianca/voz.js'
import {multiplayerPanel} from './crowd/panel.js'
import {invited} from './crowd/rooms.js'
import {budget} from './budget.js'
import {cadencia,TETO} from './cadencia.js'
import {efforts} from './quality.js'
import {tela} from './tela.js'
import {splitMode,wideMode} from './island/perf/runs.js'
import {earlyMode} from './island/perf/early.js'
import {livePill,courseButton,mapPanel,hold} from './game/live.js'
import {controlsPanel} from './game/input/guide.js'
import {dancer} from './game/dances.js'
import {atlas} from './game/routes/atlas.js'
import {door} from './game/routes/plot.js'
import {free,ends,aim,landing,arrived,grounds} from './game/routes/travel.js'

let canvas=document.getElementById('scene')
const screen=document.getElementById('dawn')
const dial=document.getElementById('dawn-progress')
const message=document.getElementById('dawn-message')
const percent=document.getElementById('dawn-percent')
const stageLine=document.getElementById('dawn-stage')
const params=new URLSearchParams(location.search)
const proof=__CAPTURE__&&params.has('proof')
// The capture target can also run the real loop and menus, to test them step by step.
const live=proof&&params.has('live')
// The radio, the game's music (radio/index.js), loads once play begins;
// ?radio=0 leaves it out, as a capture does, and the score is the music.
// ?radio=1 brings it into a capture, to see where it sits.
const tuner=params.get('radio')==='1'||params.get('radio')!=='0'&&!proof
let lost=false,again=false,refused='silent'
// Everyone else in the city, once joined (crowd/): left at once when the
// graphics are lost, so a page that reloads to get them back is one player.
let people=null
// Multiplayer or single player (the Multiplayer panel), kept in this browser.
const online=multiplayer()
// A friend's room, from an invite's link (#room=manhattan-2, crowd/rooms.js),
// joined when the crowd is: the link leaves the address at once, so a
// reload or a link copied from here is the page's own.
let invite=invited(location.hash,cities.map(c=>c.name))
if(invite?.city!==mapName)invite=null
if(invite)history.replaceState(history.state,'',location.pathname+location.search)
// Whether a page in this tab lost its graphics, or died, with the crowd on
// or, on a phone, on its way (crowd/index.js, mark()): then this tab does
// not join again by itself.
const shy=(()=>{try{return sessionStorage.getItem('swing-crowd')==='in'}catch{return false}})()
// Whether a context has lived, whether the game has drawn its first frame, and
// what a loss now would end (realtime): a run under way, the course maker.
// While the first one is being opened, its loss is not the page's.
let opening=false,lived=false,started=false,ending=()=>({})
// What the GPU holds, once there is a renderer: told on the performance
// timeline as the graphics are lost (gfx:lost), with what the crowd drew.
let holding=()=>null
const later=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))
// How long the way to a spot picked on the big map waits at most for the
// city there to arrive, in seconds, as the way to a course's start does.
const TRIP=14
const gfx=graphics(params,proof,{city:mapName}),{low,quality,portions}=gfx
const report=proof?null:vitals()
// A step of the level of detail is told before anything is made again for
// it (alive.js, acts): this hears of it first.
quality.on(()=>report?.act('size'))
// Whether the island starts its workers with the page (island/perf/early.js).
const early=island&&earlyMode(params.get('early'),proof)
// Each city's builder is a module of its own, and a page loads only its
// city's, asked for as the page starts: it arrives beside the scene. Started
// early, the island's workers start as soon as it has come, to be ready for
// its build.
const islandModule=island?import('./island/index.js').then(m=>{if(early)m.hire(low);return m}):null
const builder=island?islandModule.then(m=>m.island):place?import('./places/index.js').then(m=>m.place):import('./world.js').then(m=>m.city)

function progress(value){
  const v=Math.max(Number(dial.getAttribute('aria-valuenow')),Math.round(value*100))
  dial.setAttribute('aria-valuenow',v)
  dial.style.setProperty('--fraction',v/100)
  percent.textContent=v+'%'
  carregando(v)
}
// What the loading is at, in words, on its own line under the percentage,
// set once a stage: it is read out too. It goes quiet once the graphics are
// lost or the load has failed.
const stage=text=>{
  if(lost||screen.classList.contains('error')||stageLine.textContent===text)return
  stageLine.textContent=text
}

function failed(reason,error){
  if(error)report?.error(error)
  report?.stage('failed')
  if(!started)falhou()
  screen.classList.remove('ready')
  screen.classList.add('error')
  fechar()
  message.textContent=reason
  screen.querySelector('button').hidden=false
}

function watch(scene){
  scene.addEventListener('webglcontextlost',e=>{
    // A canvas tried or given up while opening (render/open.js). Nothing else
    // hears of it either, or the browser would go on trying to restore it.
    if(opening||scene!==canvas)return e.stopImmediatePropagation()
    gone(e)
  })
  scene.addEventListener('webglcontextcreationerror',e=>{refused=refusal(e.statusMessage)})
  // When the browser hands the context back, reload by itself, a few times at
  // most (graphics.js, returns). After that the button does.
  scene.addEventListener('webglcontextrestored',()=>{
    if(scene!==canvas)return
    report?.restored()
    if(again)inSight(anew)
  })
}
function gone(e){
  e?.preventDefault()
  if(lost)return
  lost=true
  try{
    const s=people?.stats
    performance.mark('gfx:lost',{detail:{playing:started,memory:holding(),
      crowd:s&&{tier:s.tier,others:s.others,figures:s.figures,full:s.full,lines:s.lines}}})
  }catch{/* No timeline. */}
  report?.lost(gfx.before,gfx.lowest(canvas.clientWidth,canvas.clientHeight))
  // Nothing of the crowd's may keep the page from coming back.
  try{people?.stop()}catch{}
  // The scene's source data is released after upload, so it cannot be
  // restored in place. Reload, at the same settings.
  const ended=ending()
  again=gfx.lost({playing:started,...ended})
  // Where every context was lost at birth (render/open.js), nothing the page
  // can ask for helps: the browser must start afresh.
  const button=()=>failed(lived?'A imagem parou. Tente de novo.':
    'A imagem parou. Feche tudo e abra de novo.')
  // A page that shows an error already keeps its button.
  if(!again||!lived||screen.classList.contains('error'))return button()
  screen.classList.remove('ready')
  percent.textContent=''
  stageLine.textContent=''
  message.textContent='Voltando a imagem…'+over(ended)
  // The browser most often gives the context back within a second or two.
  inSight(()=>setTimeout(button,returns.wait))
}
// Reload by itself, counted (graphics.js, returns.most).
const anew=()=>{if(gfx.reload())location.reload()}
const over=({run})=>run?' A corrida acabou.':''
// Now, or when the player comes back to a page out of sight.
function inSight(then){
  if(!document.hidden)return then()
  document.addEventListener('visibilitychange',function seen(){
    if(document.hidden)return
    document.removeEventListener('visibilitychange',seen)
    then()
  })
}
watch(canvas)
function fresh(old){
  canvas=old.cloneNode(false)
  watch(canvas)
  old.replaceWith(canvas)
  return canvas
}
screen.querySelector('button').onclick=()=>location.reload()

// Someone other than Rook: their model and their module, fetched together,
// once. Without them, for any reason, Rook plays.
const arrivals=new Map()
function join(who){
  if(!who.look)return Promise.resolve(null)
  if(!arrivals.has(who.id))arrivals.set(who.id,Promise.all([who.novo?null:person(who.id),who.look(roupaDe(who.id).corpo)])
    .then(([asset,look])=>({id:who.id,asset,look})).catch(()=>{
      arrivals.delete(who.id)
      return null
    }))
  return arrivals.get(who.id)
}

// The fastest finish this browser knows of: its own best splits, or its
// best on the boards, in hundredths.
function fastest(){
  const times=[savedBest()?.at(-1),ownBest()].filter(t=>t>0)
  return times.length?Math.min(...times):null
}

// Someone else's person, built as the player is, for the others in the
// city (crowd/actors.js), by their place in looks.person.
function castOf(game,wardrobe){
  return place=>{
    const who=wardrobe.people.find(p=>p.id===looks.person[place])
    if(!who)return null
    if(!who.look)return game.castLater(who.id).then(made=>made.pattern())
    return join(who).then(joined=>joined&&game.castLater(joined.id,joined.asset,joined.look).then(made=>made.pattern()))
  }
}

function realtime(ctx,game,wardrobe){
  let fora=null,naveDaqui=null
  const assist=cameraAssist(),pulse=haptics(),sense=lookSettings()
  // Sound and the radio are on by default. Browsers let them start on the first key or tap.
  for(const type of ['keydown','pointerdown','pointerup','touchend'])addEventListener(type,()=>{sound.start()},{capture:true})
  // Both records carry the look played in: three short ids, nothing more.
  const looking=()=>lookOf(wardrobe)
  const stats=playStats(looking)
  const {state,race}=game
  // Jelly Games' card (jelly/), in a build that has it, once loaded, and the
  // seconds of play on this visit, which it asks for.
  let jelly=null,played=0
  // One record per race attempt, beside the play counts and under their switch.
  const attempts=raceAttempts(stats,race,()=>({course:chosen.version,physics:chosen.physics,input:ui.device,
    assist:assist.on,tier:low?'low':'high',veteran:!!savedBest()}),looking)
  // A finished run goes on the board from its results card.
  const board=leaderboard()
  let card=0,tabbed=false,prize=[]
  // Courses players make (game/courses), once loaded, and the attempts at a
  // published one, recorded as the city's are, under its key.
  let courses=null,coming=null,courseRace=null,courseKey=null,courseAttempts=null
  ending=()=>{
    const run=race.state==='run'||!!courses?.running
    attempts?.lost()
    courseAttempts?.lost()
    // The maker, or a test run from it. A course from a link is in the address.
    return {run,maker:!!courses?.current&&!linkedMap()}
  }
  // G dances on whoever plays, and Left and Right switch the dance (dances.js).
  // Its name shows a moment in the note at the foot of the screen.
  const dancing=dancer({actor:()=>game.actor,say:text=>ui.say(text,1800)})
  let pairing=null
  try{pairing=sessionStorage.getItem('duo')}catch{/* None. */}
  const actions={
    sound,
    turnSky(){ui.say('Céu: '+climate[game.sky.turn()],1600);sync()},
    turnRain(){ui.say('Chuva: '+climate[game.sky.wet()],1600);sync()},
    suit(){game.suit.turn(1)},suitBack(){game.suit.turn(-1)},
    suit1(){game.suit.wear('corda')},suit2(){game.suit.wear('forte')},suit3(){game.suit.wear('veloz')},suit4(){game.suit.wear('covid')},suit5(){game.suit.wear('voador')},
    // Two at one screen, on or off (game/duo/).
    duo(){if(game.second)partWays();else pairUp()},
    reserved:()=>pairing==='keys'&&!game.second,
    togglePause(){
      // The course maker and a course's own cards hold the game until done.
      if(courses?.holds)return
      // Escape, B or a click outside the big map opened from the menu goes
      // back to the page it was opened from.
      if(chart.showing&&chart.from!=='play')return shut(chart.from)
      state.paused=!state.paused
      // Opening the menu is a moment to look for a board that was out of reach.
      if(state.paused){stats?.idle();board.retry()}
      // Closing the results card returns the city to free roam, with no
      // course until a restart.
      else{
        tabbed=false
        if(race.finished)race.roam()
        // The same for a published course's run, which ends the course.
        courses?.roam()
      }
      sync()
    },
    quality(){imagem.open()},
    toggleSound(){sound.toggle();sync()},
    robots(){game.fight.toggle()},
    // M, and the tuner's power switch: the music on or off, the radio or the
    // game's own score.
    toggleMusic(){sound.toggleMusic();sync()},
    // U: the tuner, as a tap on its pill (on a gamepad, the pill is on the
    // pause menu's way round).
    openRadio(){radio?.toggle(true)},
    assist,
    sense,
    haptics:pulse,
    multiplayer:online,
    toggleAssist(){assist.set(!assist.on);sync()},
    // Off leaves the room at once and lets go of all of it; on begins as
    // a new page would.
    toggleMultiplayer(){
      online.set(!online.on)
      if(online.on)together(0)
      else apart()
      sync()
    },
    toggleHaptics(){pulse.set(!pulse.on);sync()},
    board(){tabbed=false;panel.board('menu')},
    // Tab, from play or the pause menu: the leaderboard, and Tab again to leave it.
    leaderboard(){
      if(!board.available)return
      if(panel.showing){
        panel.back()
        if(tabbed)this.togglePause()
      }else{
        tabbed=!state.paused
        if(tabbed)this.togglePause()
        panel.board(race.finished||courses?.finished?'results':'menu',tabbed)
      }
    },
    // The map's key, a click or tap on the corner map, Y on a gamepad,
    // or the big map's Close: the big
    // map over a still frame, as the leaderboard opens from play. Again, it
    // goes back to play, or to the menu it was opened from. Not on the
    // results card, nor in the moment before it comes up.
    map(){
      if(courses?.holds)return
      const step=door({showing:chart.showing,from:chart.from,paused:state.paused,viewing:ui.menu.viewing,
        finished:race.finished,able:!!race.chart})
      if(step?.close==='play')this.togglePause()
      else if(step?.close)shut(step.close)
      else if(step?.open){
        if(step.open==='play')this.togglePause()
        chart.open(step.open)
      }
    },
    // View map, on the Map page: the big map, and back to the page as it closes.
    look(){
      if(courses?.holds||!race.chart||race.finished||!state.paused)return
      chart.open('map')
    },
    // T, a tap on the race's arrow or a click of the right stick turns the
    // view to the sphere the race leads to.
    face(){if(!state.paused)game.lens.face()},
    // G: a dance, never in the menu or the course maker. The arrows switch
    // it only while one plays (controls.js).
    dance(){if(!state.paused&&!courses?.holds)dancing.toggle()},
    get dancing(){return dancing.on},
    previousDance(){if(!state.paused)dancing.step(-1)},
    nextDance(){if(!state.paused)dancing.step(1)},
    // R always goes back to the summit. During a run or on its results
    // card that clears the race too, for a clean retry from the start.
    // During a course a player made, its own start; in the maker, nothing.
    reset(){
      trip?.note?.()
      trip=null
      if(courses?.holds)return
      if(courses?.racing)courseAttempts?.restart()
      if(courses?.retry())return resume()
      heard();attempts?.restart();stats?.reset();game.summit();resume()
    },
    // Make a course, from the pause menu (game/courses).
    maker(){making().then(c=>{if(!c)return;resume();c.make()})},
    // Out of a course from a link, into free roam where the player is.
    leaveCourse(){courses?.leave()},
    // On a course this browser published, its page, with its link.
    ownCourse(){courses?.page()},
    // The course list: this city's own race, from its start, out of the
    // maker or any course; or a community course, raced as its link would
    // be, in its own city.
    mainCourse(){
      const away=!!courses?.current
      courses?.home()
      if(away||race.roaming||race.finished||race.state==='idle')this.reset()
      if(away)race.retitle()
    },
    pickCourse(entry){
      if(entry.city&&entry.city!==mapName){location.hash='c='+entry.code+'&p='+entry.id;return}
      making().then(c=>{if(c?.choose(entry))resume()})
    }
  }
  // A second player: the pad the first is not using, or the only one, and
  // then the first keeps the keyboard or the screen. Kept through a portal.
  let joining=false,held=new Set()
  function remembered(how){pairing=how;try{if(how)sessionStorage.setItem('duo',how);else sessionStorage.removeItem('duo')}catch{/* This page only. */}}
  async function pairUp(given){
    if(game.second||joining)return
    const all=pads(),mine=ui.pad.index
    const g=given??all.find(p=>p.index!==mine)??all[0]
    if(!g)return ui.say('Pra jogar em 2: ligue um controle, aperte um botão nele e toque em +2P',4200)
    joining=true
    const alone=g.index===mine
    if(alone)ui.pad.yield()
    remembered(alone||mine===undefined?'keys':'pads')
    try{
      const order=['jose','leandro','bruna','hicaro','miguel'],who=order.map(id=>wardrobe.people.find(p=>p.id===id)).find(p=>p&&livre(p.id)&&p.id!==game.playing&&(!p.look||p.novo||__PEOPLE__[p.id]))
      const joined=who?.look?await join(who):null
      if(who&&joined)await game.castLater(joined.id,joined.asset,joined.look)
      const id=joined?.id??(game.playing==='rook'?'jose':'rook')
      const made=game.join(id,joined?.asset,joined?.look,secondPad(g.index,{pause:()=>actions.togglePause(),sense}))
      const set=wardrobe.list.find(s=>s.id===(who?.outfit??id));if(set)made.actor.wear(set)
      made.suit.dress(made.actor)
      made.fight.tell((who?.name??'Jogador 2')+' entrou! RT teia · A pula · X golpe · LB especial · direcional troca a roupa',5)
      ui.say('2 jogadores',1600)
    }catch(error){console.warn('Two players',error);remembered(null)}
    joining=false;refresh=true
    
  }
  function partWays(){game.part();remembered(null);refresh=true;ui.say('1 jogador',1400)}
  // A second pad that presses A or Menu joins by itself.
  function calling(){
    if(game.second){if(game.second.input.here)gone=0;else if(!gone)gone=performance.now();else if(performance.now()-gone>5000){gone=0;partWays()}return}
    if(joining)return
    const all=pads(),mine=ui.pad.index
    for(const g of all){
      const press=asks(g),had=held.has(g.index)
      if(press)held.add(g.index);else held.delete(g.index)
      if(press&&!had&&g.index!==mine&&(mine!==undefined||pairing==='keys'))return pairUp(g)
    }
  }
  let gone=0,halted=false,stilled=0
  const ui=controls(canvas,actions)
  // The fight's sounds and screen buttons (game/brawl/).
  // Louder than the music, and held together so that a big fight never tears.
  let mesa=null
  ctx.brawlSound=play=>{if(sound.enabled)sound.effect((ac,out)=>{
    if(mesa?.out!==out){
      const boost=ac.createGain(),squash=ac.createDynamicsCompressor();boost.gain.value=1.75
      squash.threshold.value=-12;squash.knee.value=10;squash.ratio.value=5;squash.attack.value=.002;squash.release.value=.14
      boost.connect(squash).connect(out);mesa={out,boost}
    }
    play(ac,mesa.boost)
  })}
  // Who speaks in the city is heard through the same (game/alianca/voz.js).
  ctx.voz=voz;voz.poeSaida(play=>ctx.brawlSound(play))
  ctx.brawlFeel=heavy=>ui.rumble?.(heavy?.7:.3,heavy?.5:.35,heavy?110:60)
  if(matchMedia('(pointer:coarse)').matches)game.fight.page?.classList.add('touchy')
  game.fight.page?.querySelectorAll('[data-brawl]').forEach(b=>{
    const set=on=>e=>{e.preventDefault();e.stopPropagation();b.classList.toggle('down',on);ui.hold(b.dataset.brawl,on)}
    b.addEventListener('pointerdown',set(true))
    for(const type of ['pointerup','pointercancel','lostpointercapture'])b.addEventListener(type,set(false))
  })
  // Without the radio, the game's own score is the music.
  let radio=null
  if(params.get('radio')!=='1'){
    // The game's own songs, or the family's (game/tema.js).
    ctx.themed=true
    if(tuner||params.has('songs'))songs().then(lists=>{
      ctx.jukebox=jukebox(lists,{sound,paused:()=>state.paused,fala:()=>!!ctx.alianca?.radio.agora.falando,moment:()=>{const f=game.fight,q=ctx.esquadrao?.musica;if(q)return q;if(ctx.nave?.la)return 'espaco';return f.chefao?.on||ctx.evento?.on&&ctx.evento.modo!=='festa'||f.arena?.boss&&!f.arena.over?'chefe':f.fighting&&(f.arena||f.clash<7)?'combate':ctx.u.dusk.value>.55?'noite':'cidade'}})
      ui.menu.rename?.('toggleMusic','Música');ctx.trazidas=lists.familia.length>0
      own().then(mine=>ctx.jukebox.change(mine))
      ui.menu.offer(songsPanel(mine=>ctx.jukebox.change(mine)),'songs')
    })
  }else import('./radio/index.js').then(m=>{
    radio=m.radio({sound,paused:()=>state.paused,
      hold(on){if(on!==state.paused)actions.togglePause()},
      music:()=>actions.toggleMusic(),
      keep:(node,back)=>ui.menu.keep(node,back)})
    if(!radio.offered)ui.menu.rename?.('toggleMusic','Music')
    sync()
  }).catch(()=>{sound.soundtrack(true);sync()})
  // The Character panel, offered to the pause menu: a person, an outfit or a
  // rope color applies at once, on the figure behind it.
  // The player's name, the leaderboard's, is its first section: changed
  // there, and told to the others in the city as it changes.
  // Only the people whose models were packed with this build.
  const todos=wardrobe.people.filter(p=>!p.look||p.novo||__PEOPLE__[p.id])
  const wearing={
    get list(){return wardrobe.list},
    get worn(){return wardrobe.worn},
    choose(id){
      const answer=wardrobe.choose(id)
      game.actor.wear(answer.set)
      refresh=true
      return answer
    },
    get people(){return todos.filter(p=>livre(p.id))},
    get person(){return wardrobe.person},
    // Rook changes at once; anyone else once their model has arrived.
    async cast(id){
      const who=wardrobe.cast(id)
      const joined=who.look?await join(who):null
      if(who.look&&!joined)return wardrobe.cast(game.playing)
      if(wardrobe.person!==who)return wardrobe.person
      const next=game.swap(who.id,joined?.asset,joined?.look)
      // Their own outfit, unless the player has picked one.
      game.suit.dress(next)
      release(ctx,next.root)
      refresh=true
      return who
    },
    webs:webs.map(r=>({id:r.id,name:r.name,swatch:swatch(r)})),
    get web(){return wardrobe.web},
    dye(id){
      game.web(wardrobe.dye(id))
      refresh=true
    }
  }
  // One name for the player everywhere: their nick, which a leaderboard, where
  // there is one, is told of too.
  const apelido={get name(){return nick()||board.name},
    async rename(name){
      if(check(nick()).name===name)return {name:nick()}
      chamaSe(name)
      return board.name?board.rename(name):{name}
    }}
  const character=outfitPanel({name:usernameSection({board:apelido}),wardrobe:wearing})
  // The family's faces beside the suits: anyone, at any time. The one the
  // second player has changes places with the first's.
  const heroes=['jose','bruna','leandro','miguel','hicaro','rafael','valdeir','noah','jeremy','juan','kira'].map(id=>todos.find(p=>p.id===id)).filter(Boolean)
  // Those anyone may play: the rest are still held somewhere (libertos.js).
  const soltos=()=>heroes.filter(p=>livre(p.id))
  let turning=false
  if(params.has('debug'))globalThis.ELENCO=wearing
  async function become(id){
    if(turning||id===game.playing||trip)return
    if(!livre(id))return TABELA.loja.heroi.itens[id]&&conta.falta('heroi',id)
    turning=true
    try{
      const was=game.playing,taken=game.second?.id===id
      const cast=()=>wearing.cast(id)
      if(!taken||!await other(was,true,cast))await cast()
      game.fight.tell(wardrobe.person.name,1.6)
    }finally{turning=false}
  }
  // The second player as someone else, where they are.
  // `then` happens while there is only one: a figure is one of each person.
  async function other(id,quiet,then){
    const now=game.second,who=wardrobe.people.find(p=>p.id===id);if(!now||!who)return
    const joined=who.look?await join(who):null
    if(who.look&&!joined||game.second!==now)return
    if(joined)await game.castLater(joined.id,joined.asset,joined.look)
    const {input,motor,lens}=now,at=motor.position.toArray(),yaw=motor.yaw,view=[lens.yaw,lens.pitch]
    game.part()
    if(then){const player=game.playing;await then();if(game.playing===player)return true}
    const made=game.join(who.id,joined?.asset,joined?.look,input)
    const set=wardrobe.list.find(s=>s.id===who.outfit);if(set)made.actor.wear(set)
    made.suit.dress(made.actor)
    made.place(at,yaw,view,game.t)
    if(!quiet)made.fight.tell(who.name,1.6)
    refresh=true
    return true
  }
  ctx.nextHero=async()=>{
    if(turning||!game.second)return
    turning=true
    try{const l=soltos(),i=l.findIndex(p=>p.id===game.second.id);for(let k=1;k<=l.length;k++){const p=l[(i+k+l.length)%l.length];if(p.id!==game.playing){if(p.id!==game.second.id)await other(p.id);break}}}finally{turning=false}
  }
  heroes.forEach((p,i)=>{actions['hero'+(i+1)]=()=>become(p.id)})
  actions.hero=()=>{const l=soltos(),i=l.findIndex(p=>p.id===game.playing);if(l.length)become(l[(i+1)%l.length].id)}
  // The screen in play: the compass, the thumbs' buttons and three dots.
  document.body.classList.add('limpa')
  for(const [role,name] of [['grip','balanco'],['jump','pulo'],['dive','mergulho']])document.querySelector(`[data-hold=${role}]`)?.insertAdjacentHTML('beforeend',icone(name))
  // The great button's picture goes with the suit.
  game.suit.onchange?.(now=>{
    const b=document.querySelector('[data-hold=grip]'),[,,,,does,name]=poderes[now.id]
    if(!b)return
    b.querySelector('.ic').outerHTML=icone(does);b.setAttribute('aria-label',name)
  })
  // Whether the picture is to be drawn again. Here, before whatever may ask for it while the page is
  // still being put together: the clothes of whoever has everything are put right as the game opens.
  let refresh=false
  const still=on=>{halted=on;ui.reset?.();refresh=true}
  const book=guide({arena:()=>game.fight?.arena,espaco:()=>ctx.subiu(),hold:still,here:mapName,go:name=>travelTo(name),bigMap:()=>actions.map?.(),online:()=>{const n=ctx.others?.spots?.(new Float32Array(400));return n==null?null:n},missao:()=>ctx.missao,chamados:()=>ctx.chamados,alianca:()=>ctx.alianca,marca:()=>ctx.marcador,cidade:()=>lugares(ctx,game.motor.position)})
  ctx.marcador=marcador({ctx,game,map:mapName});ctx.tick(ctx.marcador.tick)
  // The mask on or off, seen from in front where there is ground to stand on.
  const poder=()=>['forte','covid','voador'].includes(game.suit.id)
  let perto=false
  const mascarar=()=>{
    const m=game.actor.mask;if(!m||poder()||trip)return
    m.wear(!m.on)
    // A close look at the face while it goes on, then back as it was.
    if(game.motor.action.mode==='ground'&&!game.fight.fighting&&!game.second&&!perto){
      const {lens,motor}=game,was={yaw:lens.yaw,pitch:lens.pitch,zoom:lens.zoom??5.24},from=motor.position.clone()
      perto=true
      lens.reset({yaw:motor.yaw+.3,pitch:.02,zoom:1.3})
      const back=()=>{
        const walked=motor.position.distanceTo(from)>1
        if(m.moving&&!walked)return setTimeout(back,120)
        setTimeout(()=>{perto=false;lens.reset(walked||motor.position.distanceTo(from)>1?{...was,yaw:motor.yaw+Math.PI}:was)},walked?0:900)
      }
      back()
    }
    refresh=true
  }
  actions.mascara=()=>{if(!state.paused)mascarar()}
  const vestido=()=>({mascara:!!game.actor.mask?.on,podeMascara:!!game.actor.mask&&!poder(),poder:game.suit.list.find(p=>p.id===game.suit.id)?.name})
  // What the account may put on (mundo/): their own, what was bought, what was won. The first
  // is everybody's; and some go with a power, which has to be theirs too.
  const daConta=(h,r)=>conta.livre||r.empresta||!!r.premio||r.id==='segunda'||conta.veste(h,r.id),comPoder=r=>!r.poder||r.empresta||conta.tem('poder',r.poder)
  const podeUsar=(h,r)=>aberta(r)&&daConta(h,r)&&comPoder(r),nomePoder=id=>game.suit.list.find(p=>p.id===id)?.name??''
  // A look that goes with a power is no use without it: said before its price.
  const comoTer=(h,r)=>!aberta(r)?PREMIOS[r.premio]:!comPoder(r)?'Precisa do poder '+nomePoder(r.poder):daConta(h,r)?undefined:`Tá na loja por ${TABELA.loja.roupa.preco.g} de grana`
  // Clothes put on: seen at once on the page, and said out loud in play.
  const trocar=id=>{
    const quer=roupasDe(game.playing).find(r=>r.id===id);if(quer&&!podeUsar(game.playing,quer))return null
    const roupaAnterior=roupaDe(game.playing)
    const r=escolher(game.playing,id);if(!r)return null
    const alvo=r.poder??(poder()||roupaAnterior?.visual?'corda':game.suit.id)
    if(game.suit.id!==alvo)game.suit.wear(alvo)
    game.suit.dress(game.actor);refresh=true
    const p=game.motor.position
    game.suit.ring(p.clone().setY(p.y+.1),2.4,.5,[1.4,1.1,.5]);game.suit.ring(p.clone().setY(p.y+1),1.8,.6,[1.2,1.2,1.4])
    ctx.brawlSound?.(sons.suit())
    game.fight.tell(wardrobe.person.name+' · '+r.name,1.8)
    return r
  }
  // The view turned to something worth seeing, from where the hero stands.
  ctx.olha=(x,z,pitch=0,zoom=6)=>{const p=game.motor.position;game.lens.reset({yaw:Math.atan2(x-p.x,z-p.z)+Math.PI,pitch,zoom})}
  if(params.has('debug'))globalThis.NEVE=()=>ctx.jukebox?.festa();if(params.has('debug'))Object.defineProperty(globalThis,'familia',{configurable:true,get:()=>ctx.familia})
  if(params.has('debug'))globalThis.FALANTE=id=>import('./game/alianca/gente.js').then(m=>m.figura(ctx,id))
  ctx.vestirNatal=()=>trocar('natal');ctx.vestir=trocar
  // Past the sky (game/espaco): by flying up out of it, or from the maps.
  if(!proof&&mapName!=='bistro'){ctx.ceu=ceu(ctx);ctx.juntos=()=>!!game.second;ctx.ceu.voa=()=>!!(game.motor.voo?.on||game.motor.trilho);if(params.has('debug'))globalThis.CEU=ctx.ceu}
  const espaco=async()=>{
    if(!fora){const m=await import('./game/espaco/index.js');fora??=m.espaco({ctx,game,ui,toca:n=>ctx.brawlSound?.(sons[n]())})}
    if(params.has('debug'))globalThis.ESPACO=fora
    return fora
  }
  ctx.quaseLa=()=>{game.fight.tell('Continua subindo! O espaço é logo ali',3);espaco().then(f=>f.prepara()).catch(()=>{})}
  ctx.subiu=async({voando=false}={})=>{
    if(proof||game.second||fora?.fase)return
    try{
      // From the maps: up they go, whoever it is, from wherever they are.
      if(!voando&&ctx.ceu){if(game.motor.trilho)return;espaco().then(f=>f.prepara()).catch(()=>{});game.motor.trilho=sobe(ctx);game.fight.tell('Segura firme! Partiu espaço!',2.4);ctx.brawlSound?.(sons.voa());return}
      await (await espaco()).entra({voando})
    }catch(e){console.warn('Espaço',e)}
  }
  // The family's ship (cosmos/): called from the three dots, flown over the
  // roofs, and out to the moon and the other worlds. Where there is no sky there is no ship.
  // The same menu out there as here (game/ui/menu.js), and the shops' pages over whatever is being played.
  const menuLa={folha:{abre:(la,fim)=>three.open(la,fim),fecha:()=>three.close(),get aberta(){return three.isOpen}},loja:(aba,qual)=>salvo.abreLoja(aba,qual)}
  // Somebody else, or other clothes, up there as well as here.
  const viraEu=id=>{const n=ctx.nave;return n?.la||n?.dentro?n.vira(id):become(id)}
  const temNave=()=>!proof&&!!ctx.ceu,daNave=()=>naveDaqui??=import('./cosmos/cidade.js').then(m=>ctx.nave=m.naveDaCidade({ctx,game,ui,leve,menu:menuLa,mapa:mapName,viaja:id=>travelTo(id),
    toca:play=>{if(sound.enabled)sound.effect(play)},sente:forte=>ui.rumble?.(forte?.8:.35,forte?.6:.3,forte?160:60),
    async quem(){const w=wardrobe.person,j=w.look?await join(w):null;return {id:w.id,asset:j?.asset??ctx.corpo0,look:j?.look,roupa:roupaDe(w.id).id,outro:async id=>(await import('./cosmos/colegas.js')).corpos(heroes,person,vestir)(id),vestir(jogo){jogo.suit.vestir=vestir;jogo.suit.dress(jogo.actor);jogo.web(wardrobe.web)}}}}))
  // Whoever has joined them up there goes on from here too (cosmos/cidade.js).
  ctx.viraHeroi=id=>become(id)
  ctx.chamaNave=async()=>{if(!temNave()||fora?.fase)return;if(ctx.carro?.dentro)return game.fight.tell('Saia do carro primeiro!',2);try{await (await daNave()).chama()}catch(e){naveDaqui=null;console.warn('Nave',e);game.fight.tell('A nave não veio. Tenta de novo!',2.6)}}
  // The great ship of the family (cosmos/bordo.js), for up to four of them: on a page of its own.
  ctx.vaiCapivara=()=>{const u=new URL('nave.html'+location.search,location.href);u.searchParams.set('bordo','1');location.href=u.href}
  if(temNave()&&mapName!=='bistro'&&!params.has('debug'))import('./cosmos/convite.js').then(m=>m.convite({ctx,game})).catch(()=>{})
  // What they have to drive goes about the streets too (cosmos/rodas.js).
  let garagem=null
  const daGaragem=()=>garagem??=import('./cosmos/rodas.js').then(m=>{ctx.carro=m.rodas({ctx,game,leve,mapa:mapName,toca:play=>{if(sound.enabled)sound.effect(play)},sente:forte=>ui.rumble?.(forte?.8:.35,forte?.6:.3,forte?160:60)});if(params.has('debug'))globalThis.CARRO=ctx.carro;return ctx.carro}).catch(e=>{garagem=null;throw e})
  const chamaCarro=async id=>{const n=ctx.nave;if(n?.la)return n.alem?.chamaVeiculo(id);if(n?.dentro)return game.fight.tell('Saia da nave primeiro!',2);if(mapName==='bistro')return game.fight.tell('Na arena não cabe carro!',2);try{await (await daGaragem()).chama(id)}catch(e){console.warn('Carro',e);game.fight.tell('O carro não veio. Tenta de novo!',2.4)}}
  // And down, wherever they swim (cosmos/mergulho.js).
  ctx.mergulha=async ir=>(await daNave()).mergulha(ir)
  if(temNave())import('./cosmos/mergulho.js').then(m=>{ctx.mar=m.mergulho({ctx,game,vai:ctx.mergulha})
    const o=veioDoFundo();if(o?.id===mapName){ctx.aguas.ja('',{deserto:'areia',ninho:'ceu'}[o.ir]??'');game.leva({position:o.p,heading:o.heading,view:{yaw:o.yaw,pitch:.12,zoom:6}});ctx.aguas.desce()}}).catch(e=>console.warn('Mar',e))
  if(params.has('debug'))globalThis.MAOS=ui
  // Come here by ship, they are in the clouds until it is there to be flown.
  if(temNave()&&chegaDescendo()===mapName){
    const nuvem=document.createElement('div');nuvem.style.cssText='position:fixed;inset:0;z-index:39;background:#eaf2fb;transition:opacity 1.1s ease-in';document.body.append(nuvem);const abre=()=>{nuvem.style.opacity=0;setTimeout(()=>nuvem.remove(),1200)}
    daNave().then(n=>n.chega()).catch(e=>console.warn('Nave',e)).then(()=>requestAnimationFrame(()=>requestAnimationFrame(abre)))
  }
  actions.desvia=a=>{const n=ctx.nave;if(!n||!n.la&&!n.dentro)return false;if(a==='togglePause'||a==='menu')n.pausa();return !['fullscreen','toggleSound'].includes(a)}
  if(ctx.casas&&!proof)import('./game/casa/index.js').then(m=>{ctx.casa=m.casa({ctx,game});if(params.has('debug'))globalThis.CASA=ctx.casa}).catch(e=>console.warn('Casa',e))
  if(place&&!proof)import('./game/missao/index.js').then(m=>{ctx.missao=m.missoes({ctx,game,map:mapName});ctx.tick(ctx.missao.tick);if(params.has('debug'))globalThis.MISSAO=ctx.missao}).catch(e=>console.warn('Missão',e))
  if(!place&&!proof&&mapName==='manhattan')import('./game/maremoto/index.js').then(m=>{ctx.missao=m.maremoto({ctx,game});ctx.maremoto=ctx.missao.evento;ctx.tick(ctx.missao.tick)}).catch(e=>console.warn('Maremoto',e))
  if(!place&&!proof&&mapName==='sunset')import('./game/esquadrao/index.js').then(m=>{ctx.missao=ctx.esquadrao=m.esquadrao({ctx,game,become,trocar});ctx.tick(ctx.missao.tick);if(params.has('debug'))globalThis.ESQUADRAO=ctx.esquadrao}).catch(e=>console.warn('Esquadrão',e))
  // What the weapon of a Dino suit does, wherever it is worn.
  if(!proof)import('./game/esquadrao/armas.js').then(m=>m.armas({ctx,game})).catch(e=>console.warn('Armas',e))
  // The city calls for help (game/chamados).
  if(!proof&&mapName!=='bistro')import('./game/chamados/index.js').then(m=>{ctx.chamados=m.chamados({ctx,game,map:mapName,herois:{get lista(){return heroes.filter(p=>solto(p.id)||!CADETES.includes(p.id)&&!NOVATOS.includes(p.id))},model:id=>heroes.find(p=>p.id===id)?.novo?null:person(id),entrou:p=>setTimeout(()=>chegada.mostra(p),1300)}});ctx.tick(ctx.chamados.tick);if(params.has('debug'))globalThis.CHAMADOS=ctx.chamados}).catch(e=>console.warn('Chamados',e))
  // New Year's Eve (game/anonovo): `festa` shows it on any day, that many seconds before midnight.
  if(!proof&&mapName!=='bistro')import('./game/anonovo/index.js').then(m=>{const q=params.has('festa')?+params.get('festa')||0:null,h=new Date();if(q==null&&!(h.getMonth()===11&&h.getDate()>=30||h.getMonth()===0&&h.getDate()<=2))return;ctx.anonovo=m.anoNovo({ctx,game,teste:q==null?null:new Date(h.getFullYear()+(h.getMonth()===11?1:0),0,1).getTime()-q*1000-performance.now()});ctx.tick(ctx.anonovo.tick)}).catch(e=>console.warn('Ano novo',e))
  // The arena's posters, and the strip that says how far along it is.
  if(!proof&&mapName==='bistro')import('./game/arena/painel.js').then(m=>{ctx.arena.painel=o=>m.painelDaArena({...o,hold:still,som:(n,...x)=>game.suit.som?.(n,...x)})}).catch(e=>console.warn('Arena',e))
  // The two alliances (game/alianca): their houses, who leads them, what they ask.
  if(!proof&&mapName!=='bistro')import('./game/alianca/index.js').then(m=>{ctx.alianca=m.aliancas({ctx,game,map:mapName,hold:still,viajar:n=>travelTo(n),comSom:()=>sound.on,herois:{lista:heroes,model:()=>null}});ctx.tick(ctx.alianca.tick);if(params.has('debug'))globalThis.ALIANCA=ctx.alianca}).catch(e=>console.warn('Alianças',e))
  // Somebody who has just been freed: the call is over, and they are played.
  const chegada=chegou({act:{hero:id=>{ctx.chamados?.larga();return become(id)}}})
  const cast=personagens({heroes,hold:still,state:()=>({hero:game.playing,arena:mapName==='bistro',...vestido(),roupa:roupaDe(game.playing).id,
    roupas:roupasDe(game.playing).map(r=>({id:r.id,name:r.name,aberta:podeUsar(game.playing,r),como:comoTer(game.playing,r)}))}),act:{hero:id=>become(id),mascara:mascarar,roupa:trocar,salva(id){
    if(TABELA.loja.heroi.itens[id])return void ctx.lojas?.marca('treino')
    // Juan and Kira join whoever wins with the Esquadrão Dino.
    if(NOVATOS.includes(id)){if(mapName==='sunset')return void ctx.esquadrao?.begin();return void import('./game/missao/index.js').then(m=>{m.marcar('esquadrao');travelTo('sunset')})}
    // Those who are up in space are met there (cosmos/cadetes.js).
    if(CADETES.includes(id)){const nome=heroes.find(p=>p.id===id).name,vai=temNave()&&mapName!=='bistro';return void fala('Rádio da Família',['O '+nome+' tá lá no espaço, no Porto Estrela! '+(id==='noah'?'A cápsula dele ficou sem combustível. Fala com o Jeremy, no Clube dos Cadetes.':'Ele vive escondido. Procura o Clube dos Cadetes e brinca com ele.')],{colour:'#2f6fe0',then:Object.assign(vai?[{label:'Chamar a nave',act:()=>ctx.chamaNave()},{label:'Depois'}]:[{label:'Beleza!'}],{text:vai?'Quer chamar a nave agora?':'É só chamar a nave quando estiver na cidade.'})})}
    if(!ctx.chamados)return game.fight.tell('Calma! A cidade ainda está chegando...',2.6)
    if(ctx.missao?.state&&ctx.missao.state!=='livre')ctx.missao.stop?.()
    ctx.chamados.pede('heroi',id);game.fight.tell('Procurando onde prenderam ele...',2.4)}}})
  // An invitation to President Strike, or to somebody's ship, with the game already open in the app.
  globalThis.casaConvite=q=>{const c=/(^|&)cla=([a-z0-9]{6,12})(&|$)/i.exec(q);if(c)return salvo.abreCla?.(c[2].toLowerCase());const m=/(^|&)(ps|nave)=[A-Z0-9]{5}(&|$)/.exec(q);if(m)location.href=m[2]+'.html?app=android&'+q}
  // The family, on their own phones (game/junto): only behind the door, whose
  // word opens the line between them.
  let familia=null
  const palavra=proof?null:sala()
  const juntos=quemOnline({heroes,hold:still,state:()=>({pode:!!palavra,ligada:!!familia?.ligada,gente:familia?.gente??[],nick:nick()}),
    act:{ate(id){if(familia?.ate(id))refresh=true},nick:()=>chama.open()}})
  const chama=mudaNick({hold:still,diz(text){game.fight.tell(text,2.6)}})
  if(palavra&&params.get('junto')!=='nao')setTimeout(()=>import('./game/junto/index.js').then(m=>{
    const local=/^(localhost|127\.0\.0\.1)$/.test(location.hostname)&&params.get('linha')
    familia=ctx.familia=ctx.others=m.junto({ctx,game,word:palavra,people:heroes,model:id=>heroes.find(p=>p.id===id)?.novo?null:person(id),map:mapName,travel:travelTo,
      houses:local?[local]:undefined,wear:{now:()=>roupaDe(game.playing).id,on:(actor,hero,power,id)=>vestir(actor,power,id)},
      say(text){game.fight.tell(text,2.6)},onchange(){refresh=true}})
  }).catch(e=>console.warn('Junto',e)),low?2500:1200)
  // How it is drawn. Into Baixa and out of it the page opens again, with the
  // choice in its address where it could not be kept.
  const imagem=grafico({now:()=>escolhida(''),hold:on=>{still(on);if(!on)sync()},usa(id,abre){
    const ficou=gfx.escolhe(id);sync();if(!abre)return
    const u=new URL(location.href),antes=u.href;if(ficou)u.searchParams.delete('quality');else u.searchParams.set('quality',id)
    if(u.href===antes)location.reload();else location.replace(u.href)
  }})
  const three=quickMenu({heroes,suits:game.suit.list,hold:still,guide:at=>book.open(at),
    state:()=>({...vestido(),conta:salvo.resumo(game.suit.id),meu:id=>conta.tem('poder',id),nave:temNave()&&'Chamar a nave',lojas:mapName!=='bistro'&&'Achar lojas',capivara:temNave()&&'Nave pra 4',mar:temNave()&&!!ctx.mar&&'Fundo do mar',deserto:temNave()&&!!ctx.mar&&'Deserto',ninho:temNave()&&!!ctx.mar&&'Base aérea',nick:nick(),app:botao(),versao:quando(),online:familia?.gente.length??0,hero:game.playing,suit:game.suit.id,duo:!!game.second,sound:sound.on,music:sound.on&&sound.music,sky:game.sky.sky,imagem:NIVEIS[escolhida('')],trazidas:!!ctx.trazidas,robots:game.fight.state.enabled}),
    act:{nave:()=>ctx.chamaNave(),capivara:()=>ctx.vaiCapivara(),mar:()=>ctx.mar?.desce(),deserto:()=>ctx.mar?.deserto(),ninho:()=>ctx.mar?.ninho(),online:()=>juntos.open(),nick:()=>chama.open(),imagem:()=>imagem.open(),atualizar:()=>botao()?.vai(),elenco:()=>salvo.abreMeu('heroi'),extra:()=>salvo.abreMeu('extra'),mascote:()=>salvo.abreMeu('mascote'),naves:()=>salvo.abreMeu('nave'),carros:()=>salvo.abreMeu('veiculo'),lojas:()=>ctx.lojas?.marca(),conta:()=>salvo.abreConta(),cla:()=>salvo.abreCla(),mascara:mascarar,suit(id){if(id!==game.suit.id)game.suit.wear(id);refresh=true},roupa:()=>salvo.abreMeu('roupa'),
      dois:()=>actions.duo(),som:()=>actions.toggleSound(),tocar(){if(!sound.on){actions.toggleSound();if(!sound.music)actions.toggleMusic()}else actions.toggleMusic()},ceu(){actions.turnSky();refresh=true},chuva(){actions.turnRain();refresh=true},robos:()=>actions.robots(),
      ajustes:()=>actions.togglePause(),musicas(){actions.togglePause();ui.menu.openPanel('play','songs')}}})
  actions.menu=()=>three.isOpen?three.close():three.open()
  // The account of whoever plays on this phone, and what comes with it (mundo/).
  if(!conta.livre)for(const p of heroes)if(TABELA.loja.heroi.itens[p.id])Object.defineProperty(p,'espera',{configurable:true,get:()=>[`${p.name} ainda não tá no seu time. Custa ${TABELA.loja.heroi.preco.g.toLocaleString('pt-BR')} de grana.`,'Achar a loja']})
  // The clothes and the power put right: on whoever has something on that is not theirs.
  const arruma=()=>{
    if(conta.tudo)for(const p of Object.keys(PREMIOS))premiar(p)
    for(const h of heroes){const r=roupaDe(h.id);if(r&&!podeUsar(h.id,r))escolher(h.id,'segunda')}
    if(!conta.tem('poder',game.suit.id)&&!roupaDe(game.playing).empresta)game.suit.turn(1);else game.suit.wear(game.suit.id,true)
    game.suit.dress(game.actor);refresh=true;three.refaz()
  }
  const salvo=mundoSalvo({carro:id=>chamaCarro(id),heroes,suits:game.suit.list,still,palavra,porta:chave,quem:()=>game.playing,poder:()=>game.suit.id,troca:viraEu,veste:id=>{const r=trocar(id);if(r&&(ctx.nave?.la||ctx.nave?.dentro))ctx.nave.vira(game.playing);return r},arruma,abreNick:()=>chama.open(),diz:text=>game.fight.tell(text,2.8),
    som:n=>ctx.brawlSound?.(sons[{ok:'pronto',compra:'refaz',nao:'vazio'}[n]]()),
    roupas:h=>roupasDe(h).map(r=>({id:r.id,name:r.name,aberta:podeUsar(h,r),usando:h===game.playing&&roupaDe(h).id===r.id,premio:aberta(r)?'':PREMIOS[r.premio],falta:aberta(r)&&!comPoder(r)?'Precisa do poder '+nomePoder(r.poder):''}))})
  // The shops of this city (game/lojas), in its squares.
  if(!proof&&mapName!=='bistro')import('./game/lojas/index.js').then(m=>{ctx.lojas=m.lojas({ctx,game,map:mapName,abre:(aba,qual)=>salvo.abreLoja(aba,qual)});ctx.tick(ctx.lojas.tick);if(params.has('debug'))globalThis.LOJAS=ctx.lojas}).catch(e=>console.warn('Lojas',e))
  // The little friend that goes along, bought in the shop (game/bicho).
  if(!proof)setTimeout(()=>import('./game/bicho/leva.js').then(m=>{ctx.bicho=m.levaBicho(ctx,game);if(params.has('debug'))globalThis.BICHO=ctx.bicho}).catch(e=>console.warn('Bichinho',e)),low?1800:700)
  // And what they have on over their clothes (game/extras).
  if(!proof)setTimeout(()=>import('./game/extras/leva.js').then(m=>{ctx.extras=m.levaExtras(ctx,game,{quem:()=>game.playing})}).catch(e=>console.warn('Extras',e)),low?1500:500)
  if(params.has('debug'))globalThis.LOJA=salvo.abreLoja
  // A later version is here: said once, and marked on the way to it.
  let avisado=false
  ouveApp(e=>{
    three.refaz();three.dots.classList.toggle('novo',e.pronta||e.app)
    if(e.pronta&&!avisado){avisado=true;game.fight.tell('Atualização pronta! Está no menu dos três pontinhos.',4)}
  })
  actions.guide=()=>book.open('mapas')
  ui.menu.offer(character)
  follow(()=>people?.rename())
  const panel=racePanel({host:ui.menu.raceCard,board,view:ui.menu.view,device:()=>ui.device,
    outfits:()=>ui.menu.openPanel('race')})
  ui.menu.raceKeys=panel.navigate
  // Back from the big map to the page it was opened from: the Map page, or
  // the menu's main page.
  function shut(from){
    if(from==='map')ui.menu.openPanel('menu','map')
    else ui.menu.view('menu')
  }
  const noMapa=()=>[...marks({foes:game.fight.foes,friend:game.second?.motor.position,online:ctx.others,chamados:ctx.chamados?.alvos(),mission:ctx.alianca?.ocupado?ctx.alianca.alvo():null}),...lugares(ctx,game.motor.position).filter(l=>!l.loja).map(l=>({x:l.x,z:l.z,y:l.y,nome:l.nome,icon:l.icon,logo:l.logo,colour:l.cor,size:25})),...ctx.marcador?.alvo?[{x:ctx.marcador.alvo.x,z:ctx.marcador.alvo.z,icon:ctx.marcador.alvo.icon,logo:ctx.marcador.alvo.logo,colour:ctx.marcador.cor,nome:ctx.marcador.alvo.nome,size:32}]:[]]
  const chart=atlas({about:noMapa,marca:ctx.marcador,host:ui.menu.atlasCard,view:ui.menu.view,race,routes:()=>game.routes,camera:ctx.camera,
    motor:game.motor,low,device:()=>ui.device,trip:{free:roams,ends:running,aim:(x,z)=>aim(x,z,city()),go:travel,fecha:()=>resume()}})

  // Going somewhere from the big map (routes/travel.js), at any time in
  // play: never in the course maker, on the way to a course's start or on
  // a course's own card. A run under way ends as it goes, with nothing
  // recorded. The city round the spot arrives first, in a streamed city,
  // then the player stands there, still, the view behind them, with the
  // course off until a restart, so no run can start but from its own start.
  let trip=null,here=null
  const city=()=>here??=grounds(ctx,game.motor)
  function roams(){
    return !trip&&free({holds:!!courses?.holds})
  }
  // Whether going now ends a run, on the city's course or a player's.
  function running(){
    return ends({state:race.state,racing:!!courses?.running})
  }
  function travel(x,z,olha){
    if(!roams())return false
    // A run under way ends here, its attempt sent as a restart, as leaving
    // the course sends it, with no time and no board entry, and the course
    // turned off. A player's course is left where the player
    // is, its start too, so that no run of it starts from the spot.
    if(running()||courses?.racing){
      heard()
      if(race.state==='run')attempts?.restart()
      if(courses?.racing)courseAttempts?.restart()
      courses?.leave()
      race.roam()
    }
    // Facing the way the view looks now, with the view behind.
    const e=ctx.camera.matrixWorld.elements,fx=-e[8],fz=-e[10]
    trip={x,z,y:120,yaw:olha??(fx||fz?Math.atan2(-fx,-fz):0),t:0,calm:0,note:null}
    resume()
    if(ctx.island)trip.note=ui.say('A caminho…',(TRIP+1)*1000)
    return true
  }
  ctx.viaja=(x,z,olha)=>travel(x,z,olha)
  // A frame of the way there: the city drawn from over the spot while it
  // arrives, then the player put down in it.
  function travelling(dt){
    const w=trip,cam=ctx.camera
    w.t+=dt
    if(ctx.island){
      cam.position.set(w.x+40,w.y+30,w.z+40)
      cam.lookAt(w.x,w.y-30,w.z)
      ctx.render(game.t+w.t,dt,cam.position.clone().set(w.x,w.y,w.z),game.actor)
      w.calm=w.t>.25&&arrived(ctx.island.tiles,w)?w.calm+1:0
      if(w.calm<=4&&w.t<=TRIP)return
    }
    trip=null
    w.note?.()
    ctx.cut?.()
    // Asked again as the city stands now: still free to go, and a place to stand.
    const spot=free({holds:!!courses?.holds})&&landing(w.x,w.z,city())
    if(!spot){
      ui.say('Ali não dá pra ficar em pé',2200)
      refresh=true
      return
    }
    heard()
    game.reset({position:spot,heading:Math.PI+w.yaw,view:{yaw:w.yaw,pitch:.32,zoom:6.1},start:game.t})
    race.roam()
    sync()
  }
  board.on(e=>{if(e.type==='status')sync()})
  board.probe()
  // The pages of the pause menu the top row opens straight from play:
  // Multiplayer (crowd/panel.js), from its count, and Map, from the course.
  // Paused already, on the main page or the results card, the same page
  // opens there, and its Back returns.
  function page(at){
    if(courses?.holds)return
    if(state.paused)return ui.menu.openPanel(ui.menu.raceCard.hidden?'menu':'race',at)
    actions.togglePause()
    if(state.paused)ui.menu.openPanel('play',at)
  }
  const crowdPanel=multiplayerPanel({online,toggle:()=>actions.toggleMultiplayer(),people:()=>people,
    live:()=>playing.count,city:mapName,cities})
  ui.menu.offer(crowdPanel,'crowd')
  const playing=livePill({open:()=>page('crowd')})
  ui.menu.dock(playing.node)
  // The course raced now, which opens Map: the big map, the Course
  // Builder and every course, each city's own course (the way to the other
  // city; this one is the player's last), then the community's
  // (courses/pick.js).
  const course=courseButton({open:()=>page('map')})
  ui.menu.dock(course.node)
  ui.menu.offer(mapPanel({courses:{load:()=>import('./game/courses/pick.js'),host:{
    current:()=>courses?.current??null,main:()=>actions.mainCourse(),race:entry=>actions.pickCourse(entry),
    make:()=>actions.maker()}},look:()=>actions.look(),resume}),'map')
  // Controls: every control, for the device in use first.
  ui.menu.offer(controlsPanel({device:()=>ui.device,sense}),'controls')
  if(!proof)remember()
  // Courses players make: the maker, and a course a link brings, loaded the
  // first time either is wanted and never before.
  // Offline, it comes to nothing and is asked for again next time.
  const making=()=>coming??=import('./game/courses/index.js').then(m=>courses??=m.courses({ctx,game,resume,
    home:()=>actions.reset(),input:()=>ui.device,
    bell(index,last){
      sound.effect((bell,out)=>chime(bell,out,index,last))
      ui.rumble?.(last?.55:.2,last?.85:.5,last?140:65)
    },
    // The city's race gives way: a run under way ends as a restart would,
    // and `all` turns its course off until the next restart.
    leave(all){
      if(race.state==='run')attempts?.restart()
      if(all||race.state==='run')race.roam()
    },
    // A published course races for its own board, on the city's results
    // card and leaderboard, and its finish comes up as the city's does.
    board(use){panel.use(use)},
    finish(result){
      state.paused=true
      stats?.idle()
      panel.results(result,[])
      sync()
    },
    // Its race, and its key, for the attempts at it; none when it is done.
    track(other,key){
      courseAttempts?.restart()
      courseRace=other
      courseKey=key
      if(other)courseAttempts??=raceAttempts(stats,{get elapsed(){return courseRace?.elapsed??0},get state(){return courseRace?.state??'idle'}},
        ()=>({course:courseKey,physics:chosen.physics,input:ui.device,assist:assist.on,
          tier:low?'low':'high',veteran:!!courseRace?.best}),looking)
    },
    heard(news){if(courseRace)courseAttempts?.heard(news)}})).catch(()=>coming=null)
  if(linkedMap())making().then(c=>c?.arrived(location.hash))
  // Back in the maker after a lost graphics context, the course on its bench.
  else if(gfx.returned?.maker)actions.maker()
  // A course's link pasted over this page's address: load it.
  addEventListener('hashchange',()=>{
    if(linkedMap())return location.reload()
    // An invite's link pasted over this page's address: its room, here and
    // now in this city, else the other city loads with it.
    const asked=invited(location.hash,cities.map(c=>c.name))
    if(!asked)return
    if(asked.city!==mapName)return location.reload()
    history.replaceState(history.state,'',location.pathname+location.search)
    if(people)return people.join(asked.index)
    invite=asked
    if(!online.on)playSolo()
  })

  let prev=performance.now(),lastStep=prev,pending=0,resize=false,moved=false
  // A streamed city is arriving while it has tiles or layers on their way in.
  const pace=gfx.pace(ctx.renderer,()=>{resize=true},()=>ctx.island?.pending>0)

  function fit(){
    const {clientWidth:w,clientHeight:h,width,height}=canvas
    ctx.resize(...pace.size(w,h))
    if(canvas.width!==width||canvas.height!==height)report?.did('size')
    resize=refresh=false
  }

  // What the race has said since the last frame.
  function heard(){
    for(let news;(news=race.poll());){
      attempts?.heard(news)
      radio?.hear(news)
      if(news.type==='start'){card=0;prize=[]}
      else if(news.type==='pass'){
        sound.effect((bell,out)=>chime(bell,out,news.index,news.last))
        ui.rumble?.(news.last?.55:.2,news.last?.85:.5,news.last?140:65)
      }
      else if(news.type==='finish'){
        card=game.t+.2
        // Any finish opens what it earns, board or no board.
        prize=wardrobe.finish(race.result.time)
      }
    }
  }

  function resume(){
    tabbed=false
    ui.reset()
    state.paused=false
    sync()
  }
  function sync(){
    ui.sync({...state,sound:sound.on,music:sound.music,assist:assist.on,haptics:pulse.on,multiplayer:online.on,
      boundary:game.motor.action.boundary,quality:quality.mode,sky:game.sky.sky,rain:game.sky.rain,board:board.available})
    sound.update(game.listen())
    radio?.sync()
    if(__JELLY__)jelly?.sync(state.paused)
    pending=0;lastStep=prev=performance.now()
    refresh=true
  }

  addEventListener('resize',()=>{resize=true})
  document.addEventListener('visibilitychange',()=>{
    lastStep=prev=performance.now()
    pending=0
    pace.reset()
    batida.zera()
  })
  fit()
  sync()
  if(!proof&&desceu())doCeu(game,ctx)
  // The usual time between frames here, in seconds.
  let ritmoQuadro=1/60
  // On a phone that cannot keep its screen's pace, frames at an even beat.
  const batida=cadencia({ligado:!proof&&gfx.coarse&&params.get('cadencia')!=='livre',presa:leve})
  if(batida.presa)pace.beat(TETO)
  // One that cannot, though Auto did not know: told once, and Baixa from the
  // next visit on (leve.js).
  const falta=!proof&&!leve&&gfx.coarse&&navigator.deviceMemory<=4?sufoco():null
  function paint(now){
    if(lost)return
    const called=performance.now()
    requestAnimationFrame(paint)
    if(document.hidden||!batida.pode(now))return
    report?.turn()
    // The row and the radio show in play (paused, the menu has them), and
    // are asked here, before a paused frame returns, for a pause draws no
    // frames.
    calling()
    playing.show(!ui.hide&&!place)
    if(document.body.dataset.heroi!==game.playing)document.body.dataset.heroi=game.playing
    document.body.classList.toggle('correndo',game.routes.state==='run'&&game.routes.mark>0)
    if(three.dots.hidden!==!!(state.paused||ui.hide))three.dots.hidden=!!(state.paused||ui.hide)
    course.show(!ui.hide)
    radio?.show(!ui.hide)
    course.name(place?cityName():courses?.title)
    // A queued callback may predate a reset or resume.
    now=Math.max(now,prev)
    const elapsed=(now-prev)*.001
    prev=now
    // Held still by the menu or the guide: a picture now and then, for what
    // is changed there to be seen.
    if(halted&&now-stilled>220){stilled=now;refresh=true}
    if((state.paused||halted||!elapsed)&&!refresh&&!resize)return
    // Out among the worlds with the ship, the same.
    if(ctx.nave?.la){
      if(resize){fit();ctx.nave.tamanho()}
      refresh=false
      if(!ctx.parado)ctx.nave.frame(elapsed)
      if(!ctx.nave.la)refresh=true
      heard()
      return
    }
    // Out in space, that draws the frame.
    if(fora?.on){
      if(resize){fit();fora.tamanho()}
      refresh=false
      fora.frame(elapsed)
      if(!fora.on)refresh=true
      heard()
      return
    }
    // The way to a spot picked on the big map draws the frame, until there.
    if(trip&&courses?.holds){trip.note?.();trip=null}
    if(trip){
      if(resize)fit()
      refresh=false
      travelling(elapsed)
      return
    }
    // The course maker, or the way to a course's start, draws the frame.
    if(courses?.holds){
      // No dance goes on into the maker.
      dancing.stop()
      const again=resize||refresh
      if(resize)fit()
      refresh=false
      courses.frame(elapsed,again)
      return
    }
    // After a frame far longer than the rest (something arrived, the browser
    // was busy) the game does not run after all of the time lost: that frame
    // would be long in its turn. It goes on from there, a moment late.
    ritmoQuadro+=(Math.min(elapsed,.25)-ritmoQuadro)*.08
    const folego=Math.min(12,Math.max(3,Math.ceil(ritmoQuadro/beat*1.6)))
    if(!state.paused&&!halted&&!ctx.parado)pending+=Math.min(elapsed,folego*beat)*(game.fight?.ritmo??1)
    // Rounded timestamps can alternate missed and double ticks at 60 Hz.
    // Within 1 ms of a tick, favour a regular cadence and carry the error.
    const span=(now-lastStep)*.001
    const expected=Math.max(1,Math.round(elapsed/beat))
    const regular=Math.abs(span-beat)<=.001||Math.abs(elapsed-expected*beat)<=.001
    const slack=regular?.001:0
    // Cap physics catch-up to avoid a spiral on slow devices. Apportion
    // the visible wall time across those ticks for actual playtime and FPS.
    const clock=Math.max(beat,Math.min(elapsed,3)/12)
    // How many ticks this frame runs. The pointer is read once, on the
    // first: the view draws what it read over all of them (camera.js).
    let due=0
    for(let left=pending;left+1e-8+(due<expected?slack:-slack)>=beat&&due<12;left-=beat)due++
    let n=0
    const began=perf.now()
    while(pending+1e-8+(n<expected?slack:-slack)>=beat&&n<12){
      // The view follows by itself, when the player has asked it to.
      game.lens.assist=assist.on
      const input=ui.read()
      if(!moved&&(input.x||input.y||input.jump||input.grip||input.dive)){
        moved=true
        report?.stage('input')
      }
      if(__JELLY__&&moved)played+=beat
      const look=ui.look(beat)
      look.span=due-n
      game.step(input,look)
      // A dance ended by a step, a jump or a swing takes its note with it.
      dancing.watch()
      ui.feel?.(game.motor.action)
      stats?.step(input,ui.device,game.motor.action,game.challengeOn,game.finished,beat,clock)
      attempts?.step(!!(input.x||input.y||input.jump||input.grip||input.dive),beat)
      if(courseRace)courseAttempts?.step(!!(input.x||input.y||input.jump||input.grip||input.dive),beat)
      pending-=beat
      n++
      if(sound.enabled)sound.update(game.listen())
    }
    const {frame}=perf
    frame.step=perf.now()-began
    // Count new game frames. Fast displays may call paint several times per tick.
    if(n){
      stats?.painted()
      lastStep=now
    }
    heard()
    courses?.heard()
    // The card comes up as the finish is crossed, once its flash has cleared.
    if(card&&!state.paused&&game.t>=card){
      card=0
      if(race.finished){
        state.paused=true
        stats?.idle()
        panel.results(race.result,prize)
        prize=[]
        sync()
      }
    }
    if(!n&&!refresh&&!resize)return
    if(resize)fit()
    refresh=false
    ui.sync({sound:sound.on,music:sound.music,boundary:game.motor.action.boundary})
    const drawing=perf.now()
    game.render(n*beat,ui.hide)
    frame.render=perf.now()-drawing
    if(n){
      // The governor sees the wall time between drawn frames and how much
      // of it the main thread used. A new scale applies from the next frame.
      pace.frame(span,frame.step+frame.render,now)
      const minimo=quality.mode!=='high'&&(quality.effort===efforts.length-1||gfx.lowest(tela.w,tela.h))
      if(batida.fez(now,span,frame.step+frame.render,minimo))pace.beat(batida.presa?TETO:null)
      if(quality.mode==='auto'&&falta?.(span,minimo)){sofreu();game.fight.tell('Tá pesado nesse celular? Nos três pontinhos, em Imagem, escolha Baixa.',6)}
      report?.played(span,performance.now()-called)
    }
  }
  requestAnimationFrame(paint)
  // Everyone else in the city (crowd/), a few seconds into play, and never
  // with ?crowd=off. ?crowd=N asks the room for N stand-in players. On a
  // phone they wait for the city to settle first (crowd/calm.js).
  // Not in single player, nor by itself in a tab whose
  // graphics were lost or whose page died with the crowd on (`shy`).
  const asked=params.get('crowd')
  let session=null
  function together(wait){
    if(asked==='off'||lost||session||place||palavra)return
    const mine=session={on:true,people:null}
    const wanted=()=>mine.on&&!lost
    setTimeout(()=>{
      if(!wanted())return
      // An invite's room, asked for once.
      const room=invite?.index??null
      invite=null
      import('./crowd/index.js').then(m=>wanted()?m.crowd({ctx,game,city:mapName,who:player,
        bots:/^\d{1,3}$/.test(asked??'')?Number(asked):null,perf,report:params.has('crowdstats'),
        look:looking,paused:()=>state.paused,cast:castOf(game,wardrobe),wanted,away:apart,
        room,told(text){
          if(!text)return
          crowdPanel.tell(text)
          ui.say(text,3200)
        }}):null).then(joined=>{
        if(!joined)return
        if(!wanted())return joined.stop(true)
        // The map shows where the others are (routes/minimap.js).
        people=ctx.others=mine.people=joined
      }).catch(()=>{})
    },wait)
  }
  // Out of the room and rid of everything of it, as if never joined.
  function apart(){
    const mine=session
    session=null
    if(!mine)return
    mine.on=false
    mine.people?.stop(true)
    if(people===mine.people)people=ctx.others=null
    for(const id of game.uncast())if(id!==wardrobe.person.id)arrivals.delete(id)
  }
  // An invite while playing single player: the Multiplayer panel, where
  // Play multiplayer joins the room.
  function playSolo(){
    if(online.on)return
    ui.say('Entre no modo online pra jogar na sala',3200)
    if(ui.menu.viewing!=='panel')page('crowd')
  }
  if(online.on&&!shy&&!gfx.returned)together(3000)
  else if(invite&&!online.on)setTimeout(playSolo,3000)
  // Jelly Games' card, once on a device and never in play (jelly/index.js).
  // It greets no one who came by a link to a course or a room, or whose
  // page came back from losing its graphics: they are on their way already.
  if(__JELLY__&&!proof){
    const plain=!linkedMap()&&!invite&&!gfx.returned
    import('./jelly/index.js').then(m=>{
      jelly=m.jelly({
        facts:()=>({played,run:running(),hidden:document.hidden,framed:!!document.getElementById('open-full'),
          arriving:race.titled&&!state.paused&&!trip&&!courses?.current,
          menu:ui.menu.viewing==='menu'&&!radio?.open}),
        show(card){
          ui.menu.offer(card,'jelly')
          page('jelly')
        }})
      jelly.sync(state.paused)
      // Its moment is once the loading screen has faded.
      if(plain)inSight(()=>jelly.arrive(Promise.allSettled(screen.getAnimations().map(fade=>fade.finished))))
    }).catch(()=>{})
  }
}

// The sound, made with the page. Nothing of it plays before a key or tap.
const sound=createSound({act:name=>report?.act(name)})

async function start(){
  progress(.018)
  stage('Baixando a cidade…')
  if(gfx.returned){
    message.textContent='A imagem voltou.'+over(gfx.returned)
    report?.returned()
  }
  // Materials can compile while their paintings and the actor download.
  // Keep the same texture objects when the decoded images arrive. The
  // flight mural hangs in the roof studio (world/studio.js), which only
  // Sunset City has: Manhattan leaves it undecoded.
  const sky=new Texture(),art={east:new Texture(),flight:new Texture()}
  // What share of its painted size each kind of sheet is sent to the card
  // at (render/budget.js), from the tier and the most real pixels the
  // canvas can have along a side: a window can grow to its screen after the
  // sheets are sent. ?textures=full|0.5|ground:0.5,... asks for others, to compare.
  const sheets=sheetBudget({low,ask:params.get('textures'),
    longest:Math.max(innerWidth,innerHeight,window.screen.width,window.screen.height)*devicePixelRatio})
  // Who this browser plays, their outfit and rope color, read before loading:
  // anyone but Rook brings a model of their own.
  acerta()
  const wardrobe=closet({best:fastest})
  const joining=join(wardrobe.person)
  let downloaded=0,built=0,loadError
  const loading=load(n=>{
    downloaded=.2*n
    progress(built+downloaded)
  },low,{sundown:sky,...art,...(island&&{flight:null})},sheets).then(scene=>{
    report?.stage('scene')
    return scene
  }).catch(error=>{loadError=error})
  async function checkpoint(){
    await later()
    if(loadError)throw loadError
  }
  await checkpoint()
  let mark=perf.span('boot')
  let opened
  try{
    opening=true
    opened=await openContext(canvas,makeRenderer,fresh)
  }finally{
    opening=false
    // Tally the visit with its GPU family, or with none when WebGL 2 is missing.
    report?.gpu(opened?.renderer.getContext())
    report?.stage('page')
  }
  lived=true
  report?.opened(opened.tried)
  // A program the card will not link draws nothing: an error like any other.
  opened.renderer.debug.onShaderError=(...told)=>{const said=unlinked(...told);console.error(said);report?.error(said)}
  const apple=!proof&&family(opened.renderer.getContext())==='apple'
  // What this device gives the game to hold (budget.js), now that its card
  // is known: the same on every visit, whatever pages before it went
  // through. ?budget=N asks for N MB.
  const touch=gfx.coarse
  const means=budget({low,coarse:touch,memory:navigator.deviceMemory,cores:navigator.hardwareConcurrency,gpu:apple?'apple':'',ask:params.get('budget')})
  // The city's sounds are fetched and decoded from here, behind the scene's
  // own download and waited for by nothing: decoding them takes the most
  // memory the sound ever does, and here the page holds almost none. At the
  // first key or tap, where they were decoded before, the city is coming in
  // round the player and the page holds most. They wait for the budget: the
  // card is opened as the page starts, and nothing is downloaded by then.
  // A device short of memory leaves them to the first touch, as a capture
  // does to its first key: an iPhone's load lost its graphics twice as
  // often once they were decoded during it (one page in seventeen, from one
  // in thirty-five).
  if(!proof&&means.ahead)sound.ahead()
  // The painted sheets go to the card at the share the budget gives them,
  // in every city: said before the stage paints its own and before any
  // reaches the card. A streamed city spends the rest of the budget
  // (island/index.js); a city built whole has nothing else to hold back,
  // and its sheets are most of what it holds.
  sheets.atMost(means.sheets)
  const ctx=makeStage(opened.renderer,{sky,art,low,portions,quality,sheets})
  ctx.budget=means
  // Counted at the first frame (vitals.js), with how far into the city the
  // budget reached by then.
  report?.budget(means,{apple:apple&&touch,reached:()=>ctx.island?.budget.reached})
  // How many of the city's workers stay in play (island/index.js).
  // ?single=1 or 0 asks for one or for all.
  ctx.builders=params.has('single')?params.get('single')!=='0'?1:Infinity:means.builders
  // What the streamed city may hold on the card with everything else there
  // (island/index.js, room): the card's part of the budget. ?room=N asks
  // for N MB of the city itself, and the capture builds keep all unless it
  // or ?budget does.
  ctx.card=proof&&!means.asked?null:means.card
  ctx.room=params.has('room')?Number(params.get('room'))*1048576:0
  holding=()=>({...opened.renderer.info.memory,programs:opened.renderer.info.programs?.length??0})
  // And their bytes (render/held.js): the band they fall in is counted with
  // the frame rate, and with a page the browser ends (vitals.js).
  report?.holds(()=>ctx.held().total)
  // Where the load's time goes (vitals.js): what goes to the card while the
  // city is built counts as uploads.
  if(report){
    // What the page is about to do that is heavy, told before it begins
    // (alive.js, acts).
    ctx.act=report.act
    ctx.phase=name=>report.phase(name)
    const send=ctx.send
    ctx.send=meshes=>{
      const was=report.phase('uploads')
      report.did('tile')
      report.act('tile')
      try{send(meshes)}finally{report.phase(was)}
    }
    const {rebake}=ctx
    ctx.rebake=part=>{
      report.did('bake')
      report.act('light')
      rebake(part)
    }
  }
  // There too, a loss in the load is counted under the step that failed
  // (render/fault.js).
  const look=report&&apple&&touch?looker(opened.renderer.getContext(),report):null
  if(look){
    ctx.step=look
    report.begin('made')
  }
  // How the island draws its squares (island/perf/runs.js).
  ctx.split=splitMode(params.get('split'),!!opened.renderer.getContext().getExtension('WEBGL_multi_draw'),apple,touch)
  // And its wide scenery and the far blocks round the player: on a computer
  // with Apple graphics as they were drawn before (island/perf/runs.js).
  ctx.wide=wideMode(params.get('wide'),apple,touch)
  const w=canvas.clientWidth,h=canvas.clientHeight
  const factor=proof?1:gfx.nominal(w,h)
  ctx.resize(w*factor,h*factor)
  built=.06
  progress(built+downloaded)
  mark=perf.span('stage',mark)
  await checkpoint()
  ctx.early=early
  report?.phase('city')
  if(mapName==='manhattan'&&island&&!proof)await import('./places/ny.js').then(m=>m.dentro(ctx)).catch(e=>console.warn('Salas',e))
  const build=await builder
  await build(ctx,async n=>{
    built=.06+n*.60
    progress(built+downloaded)
    stage(n===1?'Pintando o céu…':'Montando os prédios…')
    // The last checkpoint precedes source release and the shadow bake.
    if(n===1){
      const was=report?.phase('download')
      await loading
      report?.phase(was)
    }
    await checkpoint()
  })
  mark=perf.span('city',mark)
  await ctx.step('player')
  report?.stage('world')
  report?.phase('download')
  const {asset}=await loading
  report?.phase('rest')
  stage('Aquecendo…')
  progress(.87);await later()
  mark=perf.now()
  const first=await joining
  if(!first&&wardrobe.person.look)wardrobe.cast('rook')
  ctx.corpo0=asset
  const game=play(ctx,asset,first)
  if(params.has('debug'))globalThis.ESTUDIO={parar(on=true){ctx.parado=on},ctx,sound,passo(n=1,input={}){for(let i=0;i<n;i++)game.step({x:0,y:0,...input,...(typeof input.f==='function'?input.f(i):{})},{dx:0,dy:0,zoom:0,span:1})},pinta(){game.render(1/60,true);game.render(1/60,true)}}
  if(params.has('debug')){globalThis.game=game;game.sound=()=>sound;game.fleet=ctx.cars}
  // The outfit and rope color this browser chose, on before the first frame.
  game.suit.vestir=vestir
  game.suit.dress(game.actor)
  game.web(wardrobe.web)
  ctx.shapes.length=0
  if(!proof)game.summit()
  report?.phase('draws')
  await ctx.step('programs')
  ctx.prime()
  release(ctx,game.actor.root)
  mark=perf.span('player',mark)
  // A linked shader can still stall the first turn when its geometry and
  // samplers reach the driver for the first time. Exercise the other sides
  // on a small buffer under the loading screen, without advancing the game.
  if(!proof){
    const {camera}=ctx, q=camera.quaternion.clone()
    const spot=camera.position.clone(),pivot=game.motor.position
    const yAxis=pivot.clone().set(0,1,0)
    const scale=Math.min(factor,320/Math.max(1,w,h))
    await ctx.step('drawn',()=>ctx.resize(w*scale,h*scale))
    for(const turn of [1,2,3]){
      const yaw=turn*Math.PI/2
      camera.position.copy(spot).sub(pivot).applyAxisAngle(yAxis,yaw).add(pivot)
      camera.quaternion.copy(q)
      camera.rotateOnWorldAxis(yAxis,yaw)
      game.render(0,true)
      if(turn===1)await ctx.step('turned')
      progress(.93+.017*turn)
      await later()
    }
    camera.position.copy(spot)
    camera.quaternion.copy(q)
    await ctx.step('picture',()=>ctx.resize(w*factor,h*factor))
    ctx.cut?.()
  }
  progress(.985);await later()
  game.render(0,proof)
  // On some pages in Manhattan, how the first view's frame splits between work of a fixed
  // size and work that goes with pixels (probe.js), for the frame-rate tally.
  if(!proof&&mapName==='manhattan'&&picked({coarse:matchMedia('(pointer:coarse)').matches,
    side:Math.min(window.screen.width,window.screen.height),lost:gfx.before})){
    // Half of them where Auto ends, then back to their own level and buffer
    // before anything is shown.
    const render=()=>game.render(0),gl=ctx.renderer.getContext(),size=(a,b)=>ctx.resize(a,b)
    const bottom=Math.random()<probe.bottom?gfx.bottom(w,h):null
    if(bottom){
      const was={level:quality.level,scale:quality.scale}
      const level=(l,scale)=>{quality.setLevel(l);quality.scale=scale}
      report?.probe(atBottom(render,gl,size,level,w*factor,h*factor,bottom,was),'bottom')
    }
    else report?.probe(firstView(render,gl,size,w*factor,h*factor))
    ctx.cut?.()
  }
  if(!proof)gfx.measure(()=>game.render(0),ctx.renderer.getContext(),w,h)
  report?.started(gfx.started)
  if(lost)return
  started=true
  // The figures' shadows from fewer triangles, now that loading is over:
  // in Manhattan, where the city's shade hides most of the difference, and
  // never in a capture, which must draw the same every time.
  if(!proof&&mapName==='manhattan')figureShadows.begin()
  // From here a shadow bake is small enough to go to the card in one piece
  // again (render/portions.js).
  ctx.portions=false
  perf.span('first frames',mark)
  perf.span('ready')
  report?.stage('frame')
  stage('')
  progress(1)
  await later()
  if(proof){
    screen.hidden=true
    window.study=study(ctx,game)
    if(live){
      game.summit()
      realtime(ctx,game,wardrobe)
    }
  }else{
    screen.classList.add('ready')
    rodou()
    if(await pronto())sound.start()
    // "Made with RenderBoy" reads in full through loading, then folds to
    // its logo as the count of players does (game/live.js).
    setTimeout(()=>document.getElementById('made-with')?.classList.add('folded'),hold)
    realtime(ctx,game,wardrobe)
  }
}

start().catch(error=>{
  console.error(error)
  // Workers hired for a build that never began go.
  islandModule?.then(m=>m.dismiss()).catch(()=>{})
  // No try gave a context that works. Its own word of that may have come, and
  // been passed over, while it was being tried.
  if(!lived&&stillborn(canvas))gone()
  if(lost)return
  // With no context at all, tally why, beside the error itself.
  if(String(error).includes('Error creating WebGL')){
    report?.error('WebGL 2 refused: '+refused)
    // Chrome's two minutes after a second loss: this browser can play.
    if(refused==='blocked'){
      const again=gfx.spare
      if(again)setTimeout(()=>inSight(anew),gfx.pause)
      return failed('O navegador pausou a imagem por dois minutos. '+
        (again?'O jogo volta sozinho.':'Depois disso, tente de novo.'),error)
    }
  }
  failed(String(error).includes('WebGL')?
    'Este navegador não consegue abrir o jogo. Tente o Chrome.':'Não deu pra carregar o jogo.',error)
})

// The cue for a checkpoint: a bright bell, a step up a five-note scale each time,
// and a rising chord at the last one. Played with the other sounds, through out.
const step=index=>12*Math.floor(index/5)+[0,2,4,7,9][index%5]
function chime(bell,out,index,last){
  const at=bell.currentTime, root=293.66, loud=last ? .55 : 1
  const notes=last ? [0,4,7,12].map((n,i)=>[root*2**((step(index)+n-12)/12),i*.07,.9]) : [[root*2**(step(index)/12),0,.5]]
  for(const [pitch,delay,length] of notes) for(const [type,ratio,level] of [['triangle',1,.2],['sine',2,.09],['sine',3.01,.04]]){
    const tone=bell.createOscillator(), gain=bell.createGain()
    tone.type=type; tone.frequency.value=pitch*ratio
    gain.gain.setValueAtTime(0,at+delay)
    gain.gain.linearRampToValueAtTime(level*loud,at+delay+.006)
    gain.gain.exponentialRampToValueAtTime(.0001,at+delay+length)
    tone.connect(gain).connect(out)
    tone.start(at+delay); tone.stop(at+delay+length+.05)
  }
}
