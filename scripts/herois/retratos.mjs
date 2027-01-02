// The pictures of the menu, taken in the game itself: a portrait of each
// hero and one of each thing they can wear, in front of a comic's sunburst.
//   [SO=mar,ouro] node scripts/herois/retratos.mjs [saida] [quem,...]   (the game served at PORTA, with ?debug)
import {chromium} from 'playwright-core'
import {mkdirSync,existsSync} from 'fs'
const saida=process.argv[2]??'/tmp/retratos',SO=process.env.SO?.split(','),quem=(process.argv[3]??'jose,leandro,bruna,miguel,hicaro,rafael,valdeir,noah,jeremy,juan,kira').split(','),PORTA=process.env.PORTA??5181
mkdirSync(saida,{recursive:true})
const FUNDO={jose:['#ffd23f','#ffb21f'],leandro:['#ff6a4d','#e0412f'],bruna:['#ff9ac8','#f56fae'],miguel:['#b7f04a','#8fd424'],hicaro:['#5fc8ff','#2fa3ee'],rafael:['#ffd23f','#ffb21f'],valdeir:['#7fd6d0','#4fbdb8'],noah:['#7fe6f0','#37bcd0'],jeremy:['#d6f27a','#a9d63e'],juan:['#8fc2ff','#4f8dff'],kira:['#ffe27a','#ffc83a']},NOITE=['#4a4fb8','#343a94'],NATAL=['#3fae62','#26884a'],OURO=['#fff0b0','#ffd865'],MAR=['#5fe8e0','#23b8c4'],RESGATE=['#dff3ff','#a9dcf5'],NACAO=['#ffe9a6','#ffd163'],VIDA=['#d9fbdf','#aef0bd'],CASA=['#7fd6d0','#4fbdb8'],ELAS=['bruna','kira']
// The Dino suits and the jackets (src/game/esquadrao/quem.js), each before its own colour.
const DINO={vermelho:['#ffb3a8','#ff8577'],azul:['#a9ccff','#77a9f7'],preto:['#d5dbea','#aab4d0'],verde:['#aef0c4','#74d99a'],rosa:['#ffc4e0','#ff94c6'],amarelo:['#fff0a8','#ffdb5c']}
const dinos=q=>Object.entries(DINO).filter(([c])=>['rosa','amarelo'].includes(c)===ELAS.includes(q)).flatMap(([c,f])=>[['dino'+c,f],['jaqueta'+c,f]])
const b=await chromium.launch({executablePath:process.env.CHROME??'/opt/pw-browsers/chromium_headless_shell-1243/chrome-headless-shell-linux64/chrome-headless-shell',args:['--use-angle=swiftshader','--enable-unsafe-swiftshader']})
for(const q of quem){
  const p=await (await b.newContext({viewport:{width:360,height:456}})).newPage();p.setDefaultTimeout(120000);p.on('pageerror',e=>console.log('ERR',e.message))
  await p.addInitScript(q=>{sessionStorage.setItem('swing-visit','goiania');localStorage.setItem('familia-clima','{"sky":"dia","rain":"nao"}');localStorage.setItem('swing-character',JSON.stringify({person:q}));localStorage.setItem('familia-premios','{"natal":1,"ouro":1,"mar":1,"resgate":1,"nacao":1,"vida":1,"dino":1}');localStorage.setItem('familia-libertos','{"rafael":1,"valdeir":1,"noah":1,"jeremy":1,"juan":1,"kira":1}')},q)
  await p.goto(`http://localhost:${PORTA}/jogo/?debug&crowd=off`);await p.waitForFunction(()=>window.game&&document.querySelector('.tres'));await p.waitForTimeout(2500)
  await p.addStyleTag({content:'.brawl,.ink-controls,.ink-route,.bussola,.tres,.portal-note,.missao-faixa,.casa-botao,.chamado-faixa,.chamado-baloes,.radio{visibility:hidden!important}'})
  await p.evaluate(()=>{
    ESTUDIO.parar();game.fight.toggle(false);game.motor.yaw=0;ESTUDIO.passo(60)
    const a=game.actor,V=ESTUDIO.ctx.camera.position,cena=a.root.parent;let topo=cena;while(topo.parent)topo=topo.parent
    // The sunburst, on the floor and a wall behind them, drawn over the screen.
    const {malha,mat}={malha:a.corpo.b.malha,mat:a.corpo.mat},G=Object.getPrototypeOf(malha.geometry).constructor,A=malha.geometry.attributes.position.constructor
    let M=null;topo.traverse(o=>{if(!M&&o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh)M=o.constructor});const S=Object.getPrototypeOf(mat).constructor.name?mat.constructor:mat.constructor
    const g=new G(),L=14;g.setAttribute('position',new A(new Float32Array([-L,.035,-L, L,.035,-L, L,.035,L, -L,.035,L, -L,-2,-3.2, L,-2,-3.2, L,L,-3.2, -L,L,-3.2]),3));g.setIndex([0,2,1,0,3,2,4,5,6,4,6,7])
    const cor=c=>[1,3,5].map(i=>(parseInt(c.slice(i,i+2),16)/255)**2.2)
    window.SOL=new M(g,new S({side:2,uniforms:{c1:{value:[1,1,1]},c2:{value:[1,1,1]},tela:{value:[360,456,.5,.55]}},vertexShader:'varying vec3 vL;void main(){vL=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader:'uniform vec3 c1,c2;uniform vec4 tela;varying vec3 vL;void main(){vec2 p=gl_FragCoord.xy/tela.xy-tela.zw;p.x*=tela.x/tela.y;float a=atan(p.y,p.x),r=step(.5,fract(a*18./6.28318+.12));vec3 c=mix(c1,c2,r);vec2 q=fract((gl_FragCoord.xy*mat2(.7071,-.7071,.7071,.7071))/9.)-.5;c=mix(c,c2*.86,step(length(q),.30*smoothstep(.22,.75,length(p))));float s=vL.y<.05&&vL.z>-3.?1.-smoothstep(.06,.44,length(vL.xz*vec2(1.,1.3))):0.;c*=1.-.55*s;gl_FragColor=vec4(c,1.);}'}))
    SOL.frustumCulled=false;SOL.cor=(x,y)=>{SOL.material.uniforms.c1.value=cor(x);SOL.material.uniforms.c2.value=cor(y)};SOL.lugar=()=>{const m=game.motor.position;SOL.position.set(m.x,m.y,m.z);SOL.rotation.y=.36;SOL.updateMatrixWorld(true)};cena.add(SOL)
    Object.defineProperty(a,'blow',{get:()=>window.POSE,set(){}});window.POSE={kind:'retrato',u:0,side:1,w:1};Object.defineProperty(a,'olhar',{get:()=>window.OLHO??null,set(){}})
    game.leva({position:[game.motor.position.x,game.motor.position.y,game.motor.position.z],heading:0,view:{yaw:Math.PI,pitch:.1,zoom:5}});ESTUDIO.passo(40)
  })
  const tira=async(nome,rosto,cores)=>{
    await p.evaluate(([rosto,cores])=>{
      const some=[],esconde=()=>{for(const o of game.actor.root.parent.children)if(o!==game.actor.root&&o!==SOL&&!o.isLight&&o.visible){o.visible=false;some.push(o)}};window.VOLTA=()=>some.forEach(o=>o.visible=true)
      SOL.cor(...cores);SOL.lugar();esconde();ESTUDIO.passo(30);esconde()
      const m=game.motor.position,c=ESTUDIO.ctx.camera,a=game.actor;for(let i=0;i<10;i++)game.render(1/30,false)
      const h=a.corpo.b.ossos.find(b=>b.name==='head'),v=m.clone().setFromMatrixPosition(h.matrixWorld),alto=v.y-m.y,ang=rosto?.40:.36,k=alto/1.55,topo_=alto+.36*(.68+.32*k),at=rosto?v.y+.085*(.55+.45*k):m.y+topo_*.5,d=rosto?1.30*(.62+.38*k):topo_*2.06,x=rosto?v.x:m.x,z=rosto?v.z:m.z
      const f=()=>{c.fov=30;c.updateProjectionMatrix();c.position.set(x+Math.sin(ang)*d,at+(rosto?.03:.06),z+Math.cos(ang)*d);c.up.set(0,1,0);c.lookAt(x,at,z);c.updateMatrixWorld(true)}
      window.OLHO=v.clone().set(x+Math.sin(ang*.8)*d*3,at+.05,z+Math.cos(ang*.8)*d*3);for(let i=0;i<30;i++){f();game.render(1/30,false)}esconde()
      for(let i=0;i<3;i++){f();game.render(1/60,false)}
    },[rosto,cores])
    await p.screenshot({path:`${saida}/${nome}.png`,...(rosto?{clip:{x:0,y:48,width:360,height:360}}:{})});await p.evaluate(()=>VOLTA())
  }
  if(!SO)await tira(q,true,FUNDO[q])
  for(const [r,cor] of [['segunda',FUNDO[q]],['original',q==='rafael'?FUNDO.rafael:CASA],['noite',NOITE],['natal',NATAL],['ouro',OURO],['mar',MAR],['resgate',RESGATE],['nacao',NACAO],['vida',VIDA],...dinos(q),...[1,2,3,4,5,9,10,11,12].filter(n=>SO?.includes('skin'+n)).map(n=>['skin'+n,FUNDO[q]])].filter(([r])=>(!SO||SO.includes(r))&&!existsSync(`${saida}/${q}-${r}.png`))){
    await p.evaluate(r=>ESTUDIO.ctx.vestir(r),r);await p.waitForTimeout(r==='original'||r==='noite'||r.startsWith('jaqueta')?5000:300);await tira(q+'-'+r,false,cor)
  }
  await p.context().close();console.log(q)
}
await b.close()
