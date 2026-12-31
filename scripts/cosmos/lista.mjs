// What goes into each parcel, and from where. All of it is in the public
// domain (CC0): Quaternius, Kenney and Kay Lousberg (KayKit); but for what is
// in `dele`, which is CC BY 4.0, by those named in the README.
const Q='quaternius-showcase/public/glb/',N=Q+'spaceships_pack/',E=Q+'ultimate_space_pack/',F='free-low-poly-models/glb/',K='KayKit-Space-Base-Bits-1.0/addons/kaykit_space_base_bits/Assets/gltf/'
// The ships' noses all look down +z, as they come.
const aerea=o=>({f:'dele/flying_aircraft_carrier__sci-fi_sky_airbase.glb',k:3,pai:true,centro:false,...o})
const nave=(f,o={})=>({f:N+f+'.glb',foto:512,meio:true,...o}),dela=(f,o={})=>({f:'dele/prontas/'+f+'.glb',foto:512,q:84,meio:true,erro:.02,...o})
// What takes the colour of the world it is in (a shine of 13, tinta.js): the
// green of the creatures, the orange of the robots, the brown of the rocks.
const TOM=13,claro=c=>Math.max(c[0],c[1],c[2]),verde=c=>c[1]>c[0]*1.18&&c[1]>c[2]*1.18
const bicho=(f,o={})=>{let foi=false;return {f:E+f+'-transformed.glb',cor:c=>{foi=verde(c);return foi?[0,1,2].map(()=>Math.min(1,claro(c)/.52)):c},brilho:()=>foi?TOM:0,...o}}
const robo=(f,o={})=>{let foi=false;return {f:Q+'cyberpunk_pack/'+f+'.glb',cor:(c,p,m)=>{foi=/^(main|material\.001|orange)$/i.test(m);return foi?[.92,.92,.92].map(v=>v*Math.min(1,claro(c)/.9)):c},brilho:(c,p,m)=>foi?TOM:/^(eye|material)$/i.test(m)?255:/edge|main2|002|004|grey/i.test(m)?60:0,...o}}
const pedra=(f,o={})=>{let foi=false;return {f:E+f+'-transformed.glb',cor:c=>{foi=true;const v=c[0]*.45+c[1]*.4+c[2]*.15;return [v/.56,v/.56,v/.56].map(x=>Math.min(1,x))},brilho:()=>TOM,...o}}
const mato=(f,o={})=>({f:E+f+'-transformed.glb',...o}),kit=(f,o={})=>({f:K+f+'.gltf',k:4.2,...o})
// Wood that has been long in the water.
const velho=c=>[c[0]*.60,c[1]*.64,c[2]*.72]
const GENTE={parado:'Idle',anda:'Walk',corre:'Run',acena:'Wave',sim:'Yes',nao:'No'}
const VOA={parado:'Flying_Idle',anda:'Flying_Idle',corre:'Fast_Flying',bate:'Headbutt',soco:'Punch',leva:'HitReact',cai:'Death'},PE={parado:'Idle',anda:'Walk',corre:'Run',bate:'Punch',arma:'Weapon',leva:'HitReact',cai:'Death',pula:'Jump_Idle',festa:'Wave'}
const LATA={parado:'Idle',anda:'Walk',corre:'Run',bate:'Attack',atira:'Shoot',cai:'Death',pula:'Jump'},MECH={parado:'Idle',anda:'Walk',corre:'Run',bate:'Punch',chuta:'Kick',atira:'Shoot',leva:'HitRecieve_1',cai:'Death',pula:'Jump',danca:'Dance'}
export const PARCELAS={
  bichos:{
    pingo:bicho('Enemy_ExtraSmall',{anda:VOA}),bicudo:bicho('Enemy_Small',{anda:VOA}),trio:bicho('Enemy_Flying',{anda:VOA}),grandao:bicho('Enemy_Large',{anda:PE,simples:.8})
  },
  robos:{
    lata:robo('Enemy_2Legs',{anda:LATA,simples:.6}),latao:robo('Enemy_2Legs_Gun',{anda:LATA,simples:.6}),zangao:robo('Enemy_Flying_Gun',{anda:{...LATA,cai:'Dead'},simples:.6}),tonel:robo('Enemy_Large_Gun',{anda:LATA,simples:.5}),
    torre:robo('Turret_GunDouble'),canhao:robo('Turret_Cannon'),teleporte:robo('Turret_Teleporter'),
    parafuso:{f:Q+'mech_pack/Mike.glb',anda:MECH,foto:256,simples:.6},rebite:{f:Q+'mech_pack/George.glb',anda:MECH,foto:256,simples:.55}
  },
  gente:Object.fromEntries([['abelha','BarbaraTheBee'],['flamingo','FernandoTheFlamingo'],['sapo','FinnTheFrog'],['panda','RaeTheRedPanda']].map(([n,f])=>[n,{f:E+'Astronaut_'+f+'-transformed.glb',anda:GENTE,simples:.45,sem:/Pistol|Gun|Weapon|Rifle/i}])),
  base:Object.fromEntries([['modulo','basemodule_A'],['moduloB','basemodule_B'],['moduloC','basemodule_D'],['estufa','basemodule_E'],['garagem','basemodule_garage'],['deposito','cargodepot_A'],['depositoB','cargodepot_C'],['caixa','cargo_A'],['caixas','cargo_A_stacked'],['caixaB','cargo_B_packed'],['tambores','containers_A'],['tamboresB','containers_C'],['tamboresC','containers_B'],['broca','drill_structure'],['modulolunar','lander_A'],['pouso','landingpad_large'],['poste','lights'],['telhado','roofmodule_cargo_B'],['paineis','roofmodule_solarpanels'],['painel','solarpanel'],['jipe','spacetruck'],['caminhao','spacetruck_large'],['torreBaixa','structure_low'],['torreAlta','structure_tall'],['turbina','windturbine_tall'],['tunel','tunnel_straight_A']].map(([n,f])=>[n,kit(f)])),
  mato:{
    pedra1:pedra('Rock_1'),pedra2:pedra('Rock_2'),pedra3:pedra('Rock_4'),rocha1:pedra('Rock_Large_1'),rocha2:pedra('Rock_Large_2'),rocha3:pedra('Rock_Large_3'),
    gelatina:mato('Bush_1',{simples:.4}),caracol:mato('Bush_3'),capim:mato('Grass_1'),blocos:mato('Grass_2'),espinho:mato('Grass_3'),flor:mato('Plant_1',{simples:.7}),trancada:mato('Plant_2'),samambaia:mato('Plant_3',{simples:.4}),
    polvao:mato('Tree_Blob_1',{simples:.28}),polvinho:mato('Tree_Blob_3',{simples:.6}),mola:mato('Tree_Floating_2',{simples:.35}),nuvem:mato('Tree_Floating_3',{simples:.35}),brasa:mato('Tree_Lava_2',{simples:.7}),abajur:mato('Tree_Light_1',{simples:.5}),luminaria:mato('Tree_Light_2',{simples:.7}),
    garra:mato('Tree_Spikes_1',{simples:.45}),fita:mato('Tree_Spiral_2',{simples:.7}),pirulito:mato('Tree_Swirl_1',{simples:.5}),pirulitoB:mato('Tree_Swirl_2',{simples:.7})
  },
  naves:{
    jabuticaba:nave('Challenger'),caca:nave('Striker',{simples:.7,foto:256}),garra:nave('Dispatcher',{foto:256}),martelo:nave('Executioner',{simples:.75,foto:256}),
    cargueiro:nave('Imperial',{foto:256}),capivara:nave('Insurgent',{simples:.6}),flecha:nave('Omen',{foto:256}),besouro:nave('Bob',{foto:256}),argola:nave('Zenith',{foto:256})
  },
  // Ships of other hands, with a drawing of their own (atlas.mjs first): each by itself, fetched when somebody flies it.
  'casco-calango':{calango:dela('calango',{simples:.25})},'casco-garca':{garca:dela('garca',{simples:.38})},'casco-carcara':{carcara:dela('carcara',{simples:.40})},'casco-tatu':{tatu:dela('tatu')},'casco-arraia':{arraia:dela('arraia',{simples:.45,gira:90})},
  // The band of the Sucata: three little monsters and two great machines (Quaternius).
  viloes:{roxinho:{f:F+'cute-alien.glb',foto:256},zoiao:{f:F+'cyclops-monster.glb',foto:256},morcego:{f:F+'cute-octopus-monster.glb',foto:256},marretao:{f:Q+'mech_pack/Stan.glb',anda:MECH,foto:256,simples:.55},brocao:{f:Q+'mech_pack/Leela.glb',anda:MECH,foto:256,simples:.55}},
  // The base that flies (aerea.js), by PolyNeast: what holds it up, its rings, and what stands on it.
  ninho:{
    casco:aerea({so:/\/(Hull|Stripe|Deck|Keel|Bridge|BridgeDeck|Tower\w*|Cab(Floor|Glass|Roof)|Mast|Antenna|Beacon|RoofUnit|Pipe|DishPole|RadarDish|Strut|Nozzle|Window|Threshold|Dash|Edge|PadRing|NetArm|NetBar|Rail|RailPost|Container|Crate)[_.]/,sem:/\/(Jet_|CargoVTOL|Tug)/,simples:.72,erro:.004}),
    dutos:aerea({so:/\/(Duct|DuctTrim|Cap)[_.]/,simples:.26,erro:.02}),aneis:aerea({so:/\/GlowRing[_.]/,simples:.14,erro:.02}),
    jato:{...aerea({so:/\/Jet_1_/,sem:/Wheel|Lamp/}),centro:true},vtol:{...aerea({so:/\/CargoVTOL\.001_/,sem:/Wheel|Lamp/}),centro:true}
  },
  // What went to the bottom of the sea (Kenney).
  mar:{navio:{f:F+'shipwreck.glb',k:3.5,cor:velho},canhao:{f:F+'low-poly-ship-cannon.glb',k:1.15,cor:velho},bote:{f:F+'pirate-rowboat.glb',k:1.9,cor:velho},bau:{f:F+'treasure-chest-full-of-gold.glb',k:2.4}}
}
