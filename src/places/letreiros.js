// Goiânia's lettering and its kerbs: the painted fronts of the shops, the
// blue plates of the streets, and the concrete posts with their crossarms,
// their lamps and all their wires. The shops are made up, as any on those
// avenues might be; three of them are the family's.
import * as T from 'three'
import {AVENUES} from './avenidas.js'

// name, line under it, ground, letters, second colour, manner
const SHOPS=[
  ['Pamonharia da Vovó','pamonha de sal e de doce','#f4c21f','#1f5a2c','#1f7a3a','faixa'],
  ['Pit Dog do Zé','aberto até de madrugada','#c4201f','#ffe14d','#ffb81f','raio'],
  ['Empadão Goiano da Nena','feito na hora','#fff1d0','#9c2a16','#d9641f','xadrez'],
  ['Casa do Pequi','conserva · polpa · licor','#1f7a3a','#ffd93b','#f4b81f','faixa'],
  ['Açaí do Cerrado','na tigela e no copo','#4b1a63','#ffffff','#8fd14a','bola'],
  ['Drogaria Santo Antônio','entrega grátis','#ffffff','#c4201f','#1f5aa8','faixa'],
  ['Sorveteria Ipê Roxo','sabores do cerrado','#c65aa8','#ffffff','#ffe3f4','bola'],
  ['Padaria Pão da Praça','pão quentinho toda hora','#7a3f1c','#ffe6b0','#e0a040','liso'],
  ['Ótica Serra Dourada','exame de vista','#12355e','#ffffff','#f2b820','bola'],
  ['Boteco da Rua 8','espetinho e cerveja gelada','#1d1b1a','#ffcf3f','#c4201f','xadrez'],
  ['Churrascaria Boi na Brasa','rodízio','#8e1b14','#ffffff','#ffb81f','raio'],
  ['Espetinho do Tião','jantinha completa','#e2571c','#ffffff','#1d1b1a','faixa'],
  ['Jeans da 44','atacado e varejo','#1c3f7a','#ffffff','#e8b23a','liso'],
  ['Moda Feira Hippie','peças a partir de R$ 20','#e23a7a','#ffffff','#ffd93b','faixa'],
  ['Lotérica Trevo','faça aqui o seu jogo','#1f8a4a','#ffffff','#ffe14d','bola'],
  ['Auto Escola Araguaia','carro e moto','#ffd21f','#1d1b1a','#1d1b1a','xadrez'],
  ['Papelaria Anhanguera','material escolar','#1f6fc4','#ffffff','#ffd21f','faixa'],
  ['Móveis Campininha','em 10x sem juros','#d42a1c','#ffffff','#ffd21f','raio'],
  ['Calçados Tocantins','conforto pra família','#f2f0ea','#12355e','#d42a1c','faixa'],
  ['Salão da Cida','corte · escova · unha','#f3b7cf','#8a1f52','#ffffff','letra'],
  ['Barbearia do Leandro','barba, cabelo e bigode','#17171a','#ffffff','#c4201f','barbeiro'],
  ['Ateliê da Bruna','moda e costura','#fbe3ec','#c23a78','#e88ab0','letra'],
  ['Big José Brinquedos','diversão de verdade','#1f6fe0','#ffffff','#e23a2c','bola'],
  ['Caldo de Cana Goiás','com pastel é melhor','#3f9a3a','#ffffff','#e6f29a','faixa'],
  ['Pastelaria Central','20 sabores','#ffcf1f','#b01f14','#b01f14','raio'],
  ['Chaveiro 24 Horas','carimbos · controles','#f28a1c','#1d1b1a','#ffffff','liso'],
  ['SOS Celular','conserto na hora','#101c3a','#3fe0d0','#3fe0d0','liso'],
  ['Tudo por R$ 10','utilidades e presentes','#ffe11f','#d4141c','#d4141c','raio'],
  ['Mercadinho Boa Vizinhança','hortifruti fresquinho','#e8412c','#ffffff','#3f9a3a','faixa'],
  ['Clínica Sorriso','dentista','#e8f6fa','#1f7fa8','#4fc0d8','bola'],
  ['Pet Shop Au Au','banho e tosa','#4fb8d8','#ffffff','#ffd21f','bola'],
  ['Academia Cerrado','1ª aula grátis','#1d1b1a','#a8f01f','#a8f01f','liso'],
  ['Botina & Chapéu','moda country','#5a3216','#ffe0a8','#c98a3f','letra'],
  ['Selaria Goiana','arreios e selas','#8a5a2c','#fff1d0','#3a1f10','letra'],
  ['Hotel Araguaia','ar-condicionado · garagem','#1f5a4a','#fff1d0','#e8b23a','liso'],
  ['Restaurante Fogão a Lenha','comida caseira por quilo','#a83a1c','#fff1d0','#ffcf3f','xadrez'],
  ['Galinhada da Tia Lurdes','almoço todo dia','#ffb81f','#7a1f10','#7a1f10','faixa'],
  ['Lanchonete Trem Bão','salgado + suco','#2a7a4a','#fff1d0','#ffcf3f','xadrez'],
  ['Casa de Carnes Nelore','cortes especiais','#ffffff','#b01f14','#b01f14','faixa'],
  ['Floricultura Ipê Amarelo','arranjos e coroas','#2f6a34','#ffe14d','#ffe14d','letra'],
  ['Copiadora do Estudante','xerox · impressão','#ffffff','#1f3f8a','#1fa8d8','liso'],
  ['Bicicletaria do Baiano','peças e consertos','#f2521c','#ffffff','#1d1b1a','faixa'],
  ['Discos & Violas','música sertaneja de raiz','#3a1f4a','#ffd98a','#e8783a','letra'],
  ['Farmácia Cerrado','genéricos','#1f9a5a','#ffffff','#ffffff','bola'],
  ['Tecidos Goyaz','cama, mesa e banho','#7a1f4a','#ffffff','#f2b8c8','liso'],
  ['Eletrônica Bandeirante','peças · conserto de TV','#e8e4d8','#1f3f7a','#d42a1c','faixa'],
  ['Material de Construção Goiá','cimento · tinta · piso','#f2a01c','#1f2a5a','#1f2a5a','liso'],
  ['Doces da Cidade de Goiás','cristalizados e alfenim','#fff1d0','#7a3a1c','#c4682c','letra'],
  ['Ferragista União','tem de tudo','#1f4f8a','#ffe14d','#d42a1c','faixa'],
  ['Estacionamento','rotativo · mensalista','#ffd21f','#1d1b1a','#1d1b1a','bola'],
  ['Aluga-se','tratar aqui','#ffffff','#d4141c','#d4141c','liso'],
  ['Peixaria Rio Araguaia','pintado · tucunaré','#1f7fa8','#ffffff','#9fe0f0','faixa'],
  ['Cafezinho da Praça','pão de queijo na hora','#4a2a1a','#ffe6c0','#c98a4a','letra'],
  ['Banca do Goiás','revistas · figurinhas','#1f6f4a','#ffffff','#ffd21f','faixa']]
export const PIT=1,NEWS=53
const plate=name=>/^\d+$/.test(name)?'Av. '+name:/^Rua/.test(name)?name:'Av. '+name
const COLS=4,ROWS=17

// All of them on one sheet, 4 by 16.
export async function sheet(ctx){
  const W=ctx.low?256:512,H=W/4,c=document.createElement('canvas');c.width=W*COLS;c.height=H*ROWS
  const g=c.getContext('2d'),face="'Barlow Condensed',sans-serif"
  await Promise.race([Promise.all([document.fonts?.load('800 60px '+face),document.fonts?.load('italic 800 60px '+face)]).catch(()=>{}),new Promise(go=>setTimeout(go,2500))])
  const write=(text,font,size,x,y,w,colour)=>{
    g.fillStyle=colour;g.font=font.replace('$',size);const m=g.measureText(text).width
    if(m>w){g.save();g.translate(x,y);const k=Math.max(.72,w/m),s=Math.min(1,w/m/k);g.scale(k*s,s);g.fillText(text,0,0);g.restore()}else g.fillText(text,x,y)
  }
  g.textAlign='center';g.textBaseline='middle'
  const cell=i=>[i%COLS*W,Math.floor(i/COLS)*H],u=H/128
  SHOPS.forEach(([name,sub,ground,ink,second,how],i)=>{
    const [x,y]=cell(i);g.save();g.beginPath();g.rect(x,y,W,H);g.clip();g.translate(x,y);g.scale(u,u)
    g.fillStyle=ground;g.fillRect(0,0,512,128)
    let at=256,wide=478
    if(how==='faixa'){g.fillStyle=second;g.fillRect(0,100,512,28)}
    if(how==='raio'){g.globalAlpha=.2;g.fillStyle=second;for(let k=0;k<18;k++){const a=k*Math.PI/9;g.beginPath();g.moveTo(256,70);g.lineTo(256+500*Math.cos(a),70+500*Math.sin(a));g.lineTo(256+500*Math.cos(a+.17),70+500*Math.sin(a+.17));g.fill()}g.globalAlpha=1}
    if(how==='xadrez')for(let k=0;k<43;k++)for(const [yy,o] of [[0,0],[6,1],[116,0],[122,1]])if((k+o)%2){g.fillStyle=second;g.fillRect(k*12,yy,12,6)}
    if(how==='bola'){g.fillStyle=second;g.beginPath();g.arc(62,64,44,0,7);g.fill();write(name.replace(/^(Drogaria|Farmácia|Clínica) .*/,'+')[0],'800 $px '+face,72,62,68,80,ground);at=306;wide=380}
    if(how==='barbeiro')for(const x0 of [0,484])for(let k=-2;k<8;k++){g.fillStyle=['#c4201f','#ffffff','#1f4fa8'][(k+3)%3];g.beginPath();g.moveTo(x0,k*20);g.lineTo(x0+28,k*20-16);g.lineTo(x0+28,k*20+4);g.lineTo(x0,k*20+20);g.fill()}
    if(how==='barbeiro')wide=430
    if(how==='letra'){g.strokeStyle=second;g.lineWidth=4;g.strokeRect(9,9,494,110)}
    const font=how==='letra'?"italic 700 $px Georgia,'Noto Serif',serif":how==='raio'||how==='bola'?'italic 800 $px '+face:'800 $px '+face
    if(how==='raio'){g.lineWidth=8;g.lineJoin='round'}
    write(how==='letra'?name:name.toUpperCase(),font,how==='letra'?50:64,at,how==='faixa'?52:54,wide,ink)
    write(sub,'600 $px '+face,27,at,how==='faixa'?115:how==='xadrez'?98:100,wide-30,how==='faixa'?(parseInt(second.slice(1,3),16)+parseInt(second.slice(3,5),16)>330?'#1d1b1a':'#ffffff'):ink)
    g.restore()
  })
  AVENUES.forEach(([name],k)=>{
    const [x,y]=cell(SHOPS.length+k);g.save();g.translate(x,y);g.scale(u,u)
    g.fillStyle='#f4f4f0';g.fillRect(0,0,512,128);g.fillStyle='#17489a';g.fillRect(7,7,498,114)
    write(plate(name),'800 $px '+face,72,256,56,460,'#ffffff');write('Goiânia','600 $px '+face,24,256,103,300,'#cfe0ff');g.restore()
  })
  {const [x,y]=cell(COLS*ROWS-2);g.save();g.translate(x,y);g.scale(u,u);g.fillStyle='#1d3f78';g.fillRect(0,0,512,128);g.fillStyle='#f2c21f';g.fillRect(0,0,512,10);g.fillRect(0,118,512,10);write('BIG JOSÉ STUDIO','italic 800 $px '+face,66,256,54,470,'#ffffff');write('aqui nascem os jogos','600 $px '+face,28,256,98,440,'#f2c21f');g.restore()}
  {const [x,y]=cell(COLS*ROWS-3);g.save();g.translate(x,y);g.scale(u,u);g.fillStyle='#1d3f78';g.fillRect(0,0,512,128);g.fillStyle='#f2c21f';g.fillRect(0,0,512,8);g.fillRect(0,120,512,8);write('BASE DA FAMÍLIA','800 $px '+face,64,256,54,470,'#ffffff');write('entrada só para heróis','600 $px '+face,28,256,99,430,'#f2c21f');g.restore()}
  // The family's building, in the last cell.
  {const [x,y]=cell(COLS*ROWS-1);g.save();g.translate(x,y);g.scale(u,u);g.fillStyle='#1d3f78';g.fillRect(0,0,512,128);g.fillStyle='#f2c21f';g.fillRect(0,112,512,16);write('EDIFÍCIO BIG JOSÉ','800 $px '+face,62,256,60,470,'#ffffff');g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=ctx.low?2:4
  return t
}
// A sign's face, `w` wide about (x, y, z), looking along yaw (0: +z), with
// its edges when it stands out by `deep`.
export function sign(b,i,x,y,z,yaw,w,deep=0,h=w/4){
  if(i==='edificio')i=COLS*ROWS-1
  if(i==='estudio')i=COLS*ROWS-2
  if(i==='base')i=COLS*ROWS-3
  const e=.006,u0=(i%COLS+e)/COLS,u1=(i%COLS+1-e)/COLS,v1=1-(Math.floor(i/COLS)+e*3)/ROWS,v0=1-(Math.floor(i/COLS)+1-e*3)/ROWS
  const ink={color:0xffffff,kind:'paint',glow:.14},a=w/2,c=h/2,um=u0+.004,vm=v1-.002
  b.push(x,y,z,yaw)
  b.quad([-a,-c,0],[a,-c,0],[a,c,0],[-a,c,0],ink,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
  if(deep){
    const edge=[[um,vm],[um,vm],[um,vm],[um,vm]]
    b.quad([a,-c,0],[a,-c,-deep],[a,c,-deep],[a,c,0],ink,edge).quad([-a,-c,-deep],[-a,-c,0],[-a,c,0],[-a,c,-deep],ink,edge)
      .quad([-a,c,0],[a,c,0],[a,c,-deep],[-a,c,-deep],ink,edge).quad([-a,-c,-deep],[a,-c,-deep],[a,-c,0],[-a,-c,0],ink,edge)
  }
  b.pop()
}
export const plates=k=>SHOPS.length+k
const tone=c=>parseInt(c.slice(1),16)

// The front a shop paints round its door: posts, a panel over it, and now
// and then a striped awning. (x, z) is the middle of its strip of wall.
export function front(b,i,x,Y,z,yaw,w,out,awning){
  const [,,ground,,second]=SHOPS[i],own={color:tone(ground),kind:'paint'},other={color:tone(second)===0xffffff?0xe9e4d8:tone(second),kind:'paint'}
  b.push(x,Y,z,yaw)
  for(const s of [-1,1])b.box(s*(w/2-.16),1.45,out/2,.3,2.9,out,own)
  b.box(0,3.05+w*.119,out/2-.02,w-.04,w*.25+.34,out,own).box(0,2.82,out/2+.03,w-.04,.12,out+.1,other)
  if(awning){
    const n=Math.round(w/.62),step=(w-.5)/n,white={color:0xf4f0e6,kind:'cloth'},dyed={color:tone(ground)>0xe8e8e0?tone(second):tone(ground),kind:'cloth'}
    for(let k=0;k<n;k++){const x0=-w/2+.25+k*step,x1=x0+step,c=k%2?white:dyed;b.quad([x0,2.36,out+1.45],[x1,2.36,out+1.45],[x1,2.84,out],[x0,2.84,out],c).quad([x0,2.14,out+1.46],[x1,2.14,out+1.46],[x1,2.36,out+1.46],[x0,2.36,out+1.46],c)}
  }
  b.pop()
}
// What a shop puts out on the pavement.
export function wares(b,kind,x,Y,z,yaw,r){
  b.push(x,Y,z,yaw)
  if(kind===0){
    // Fruit, in crates on a stepped stand.
    const wood={color:0xa8783f,kind:'wood'},fruit=[0xe8791c,0xd8321f,0xf2c21f,0x5f9a2f,0x8a2f5a,0xf0a03a]
    for(let k=0;k<4;k++)for(let j=0;j<2;j++){const X=-1.2+.8*k,Z=.25+.55*j,H=.85-.3*j;b.box(X,H/2,Z,.76,H,.5,wood);const c={color:fruit[Math.floor(r()*6)],kind:'plain'};for(let n=0;n<6;n++)b.sphere(X-.24+.24*(n%3),H+.07,Z-.1+.2*Math.floor(n/3),.11,.1,.11,c,7,5)}
  }else if(kind===1){
    // Two plastic tables, as every bar has them.
    const c={color:[0xf2c21f,0xd8302a,0xf4f1e8][Math.floor(r()*3)],kind:'paint'}
    for(const X of [-1.3,1.3]){b.rod([X,0,.9],[X,.7,.9],.05,c,6).box(X,.72,.9,.74,.05,.74,c);for(const d of [-.66,.66])b.box(X+d,.42,.9,.4,.05,.4,c).box(X+d*1.28,.7,.9,.05,.5,.4,c).box(X+d,.2,.9,.32,.4,.32,c)}
  }else if(kind===2){
    // Box and palm in round pots.
    for(const X of [-1.6,1.6]){b.rod([X,0,.45],[X,.55,.45],.3,{color:0xd9d2c3,kind:'stone'},10,.4).sphere(X,.95,.45,.48,.46,.48,{color:0x4f7f35,kind:'leaf'},9,7)}
  }else{
    // Clothes on a rail.
    const steel={color:0x9aa0a4,kind:'zinc'};for(const X of [-1.1,1.1])b.rod([X,0,.6],[X,1.55,.6],.03,steel,5);b.rod([-1.1,1.55,.6],[1.1,1.55,.6],.03,steel,5)
    for(let k=0;k<11;k++)b.box(-1+.2*k,1.1,.6,.07,.8,.42,{color:[0xe23a7a,0x1f6fc4,0xf2c21f,0x2f8f55,0xf4f1e8,0xe2571c,0x6a3f8a][Math.floor(r()*7)],kind:'cloth'})
  }
  b.pop()
}
// A shelter at a bus stop, its back to the shops.
export function shelter(ctx,b,signs,i,x,Y,z,yaw){
  const steel={color:0x3f6f4a,kind:'iron'},glass={color:0xa9c4c6,kind:'zinc'}
  b.push(x,Y,z,yaw)
  for(const s of [-1,1])for(const Z of [-.6,.5])b.rod([s*2.1,0,Z],[s*2.1,2.5,Z],.05,steel,6)
  b.box(0,2.58,.1,4.8,.12,1.9,steel).box(-.7,1.35,-.62,2.7,1.5,.04,glass).box(-.6,.48,-.3,2.6,.07,.42,{color:0xb88a56,kind:'wood'});for(const X of [-1.6,.4])b.box(X,.23,-.3,.08,.46,.36,steel)
  b.box(1.5,1.3,-.62,1.3,1.9,.12,{color:0x2b2d31,kind:'iron'})
  b.pop()
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(X,Z)=>[x+X*c+Z*s,z-X*s+Z*c]
  const [ax,az]=at(1.5,-.55);sign(signs,i,ax,Y+1.75,az,yaw,1.2,0,.42);const [bx,bz]=at(1.5,-.55);sign(signs,(i*7+3)%53,bx,Y+1.05,bz,yaw,1.2,0,.42)
  const [tx,tz]=at(0,1.06);sign(signs,(i*5+11)%53,tx,Y+2.58,tz,yaw,1.6,0,.3)
  ctx.solid(...[x-s*.6,Y+1.3,z-c*.6],4.4,2.6,.2,{yaw,tag:'prop',grip:false});ctx.solid(x,Y+2.6,z,4.8,.14,1.9,{yaw,tag:'prop',grip:false})
}

// The posts of one side of every avenue, and the wires between them.
export function wires(ctx,b,{Y,gap,r}){
  const wood={color:0xa7a299,kind:'stone'},arm={color:0x7d776c,kind:'wood'},wire={color:0x24252a,kind:'iron'},lit=[],steel={color:0x9aa0a4,kind:'zinc'}
  AVENUES.forEach((a,k)=>{
    const [,x0,z0,x1,z1,w]=a,l=Math.hypot(x1-x0,z1-z0),ux=(x1-x0)/l,uz=(z1-z0)/l,s=k%2?1:-1
    const ix=uz*s,iz=-ux*s,yaw=Math.atan2(ux,uz)
    let last=null,n=0
    for(let t=9;t<l-6;t+=34){
      const x=x0+ux*t-uz*s*(w+.75),z=z0+uz*t+ux*s*(w+.75)
      if(gap(x,z)<.3)continue
      b.rod([x,Y-.1,z],[x,Y+9.6,z],.17,wood,8,.11)
      const lx=ix,lz=iz
      for(const y of [9.3,8.6])b.beam([x-lx*1.15,Y+y,z-lz*1.15],[x+lx*1.15,Y+y,z+lz*1.15],.09,.11,arm)
      for(const o of [-1.05,-.45,.45,1.05])b.rod([x+lx*o,Y+9.35,z+lz*o],[x+lx*o,Y+9.52,z+lz*o],.045,{color:0x6d4a38,kind:'iron'},5)
      // The lamp, reaching out over the road.
      let p=[x,Y+7.2,z];for(let i=1;i<=4;i++){const u=i/4,q=[x+lx*2.7*u,Y+7.2+1.25*Math.sin(u*1.5),z+lz*2.7*u];b.rod(p,q,.045,steel,5);p=q}
      b.beam([p[0]-lx*.1,p[1]-.02,p[2]-lz*.1],[p[0]+lx*.6,p[1]+.02,p[2]+lz*.6],.26,.11,steel).beam([p[0],p[1]-.09,p[2]],[p[0]+lx*.5,p[1]-.05,p[2]+lz*.5],.2,.04,{color:0xfff2cf,kind:'paint',glow:.8})
      lit.push([p[0]+lx*.2,p[1]-.1,p[2]+lz*.2])
      if(n%4===2)b.rod([x-lx*.42,Y+6.9,z-lz*.42],[x-lx*.42,Y+7.9,z-lz*.42],.33,{color:0x8d9296,kind:'zinc'},10)
      ctx.solid(x,Y+4.8,z,.34,9.6,.34,{r:.17,tag:'prop',grip:false,roof:false,camera:false})
      const here=[[-1.05,9.5,.012],[-.45,9.5,.012],[.45,9.5,.012],[1.05,9.5,.012],[.12,7.35,.035],[.12,7.0,.045],[-.1,6.75,.028]].map(([o,y,R])=>[x+lx*o,Y+y,z+lz*o,R])
      if(last&&t-last.t<70)here.forEach((e,i)=>{
        const f=last.here[i],sag=(i>3?.62:.42)*(.8+.4*r()),N=ctx.low?4:6;let p=f
        for(let j=1;j<=N;j++){const u=j/N,q=[f[0]+(e[0]-f[0])*u,f[1]+(e[1]-f[1])*u-4*sag*u*(1-u),f[2]+(e[2]-f[2])*u];b.rod(p,q,Math.max(.016,e[3]),wire,3);p=q}
      })
      last={t,here};n++
    }
  })
  return lit
}
// After dark each lamp lights the road under it, and has a halo.
export function lamplight(ctx,lit,Y){
  const g=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({name:'Luz dos postes',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:ctx.u.night},
    vertexShader:'attribute float halo;uniform float night;varying vec2 q;varying float h;void main(){q=position.xy;h=halo;vec3 c=vec3(instanceMatrix[3]);vec4 p;if(halo>.5){p=viewMatrix*vec4(c,1.);p.xy+=q*1.5;}else p=viewMatrix*vec4(c+vec3(q.x*11.,0.,-q.y*11.),1.);gl_Position=night<.02?vec4(2.,2.,2.,1.):projectionMatrix*p;}',
    fragmentShader:'uniform float night;varying vec2 q;varying float h;void main(){float r=dot(q,q);if(r>1.)discard;float a=h>.5?pow(1.-sqrt(r),3.)*.8:(1.-r)*(1.-r)*.34;gl_FragColor=vec4(vec3(1.,.72,.38)*a*night,1.);}'})
  const mesh=new T.InstancedMesh(g,mat,2*lit.length),halo=new Float32Array(2*lit.length),m=new T.Matrix4()
  lit.forEach(([x,y,z],i)=>{mesh.setMatrixAt(2*i,m.makeTranslation(x,Y+.12,z));mesh.setMatrixAt(2*i+1,m.makeTranslation(x,y,z));halo[2*i+1]=1})
  g.setAttribute('halo',new T.InstancedBufferAttribute(halo,1));mesh.name='Luz dos postes';mesh.frustumCulled=false;mesh.castShadow=false;mesh.renderOrder=3;ctx.scene.add(mesh)
}
// The plates at the corners, on posts of their own: each avenue's name along it.
export function corners(ctx,b,signs,{Y,parks,ground}){
  const iron={color:0x5d6468,kind:'iron'}
  AVENUES.forEach((a,i)=>AVENUES.forEach((c,j)=>{
    if(j<=i)return
    const [,x0,z0,x1,z1,w]=a,[,X0,Z0,X1,Z1,W]=c,l=Math.hypot(x1-x0,z1-z0),L=Math.hypot(X1-X0,Z1-Z0),ux=(x1-x0)/l,uz=(z1-z0)/l,vx=(X1-X0)/L,vz=(Z1-Z0)/L,k=ux*vz-uz*vx
    if(Math.abs(k)<.3)return
    const s=((X0-x0)*vz-(Z0-z0)*vx)/k,q=((X0-x0)*uz-(Z0-z0)*ux)/k
    if(s<-2||s>l+2||q<-2||q>L+2)return
    const px=x0+ux*s,pz=z0+uz*s
    // Where people cross: white bars over each arm, and the line cars stop at.
    for(const [X,Z,dx,dz,half,mid,far,len,at] of [[px,pz,ux,uz,w,a[6],W,l,s],[px,pz,vx,vz,W,c[6],w,L,q]])for(const f of [-1,1]){
      const d=(far/Math.abs(k)+3.1)*f,pos=at+d;if(pos<6||pos>len-6)continue
      const cx=X+dx*d,cz=Z+dz*d;if(parks.some(([X2,Z2,R])=>Math.hypot(cx-X2,cz-Z2)<R+3))continue
      ground.push(cx,Y,cz,Math.atan2(dx,dz))
      const bar=(x0,x1,z0,z1)=>ground.quad([x0,.022,z1],[x1,.022,z1],[x1,.022,z0],[x0,.022,z0],{color:0xe9e6dc,kind:'paint'})
      for(let o=-half+.5;o<half-.6;o+=1.05)if(!mid||Math.abs(o+.25)>mid+.2)bar(o,o+.52,-1.5,1.5)
      ground.pop()
    }
    for(const [m,n] of [[1,1],[-1,-1]]){
      // The corner where the two kerbs meet, on the pavement.
      const A=(w+1.5)/Math.abs(k),B=(W+1.5)/Math.abs(k),x=px+vx*A*n+ux*B*m,z=pz+vz*A*n+uz*B*m
      if(parks.some(([X,Z,R])=>Math.hypot(x-X,z-Z)<R))continue
      b.rod([x,Y,z],[x,Y+3.5,z],.045,iron,6)
      for(const [id,dx,dz,y] of [[i,ux,uz,3.3],[j,vx,vz,2.95]])for(const f of [0,Math.PI])sign(signs,plates(id),x+dx*.66,Y+y,z+dz*.66,Math.atan2(dx,dz)-Math.PI/2+f,1.25,0,.31)
      ctx.solid(x,Y+1.7,z,.12,3.4,.12,{r:.06,tag:'prop',grip:false,roof:false,camera:false})
    }
  }))
}
// A pit dog, Goiânia's own: a painted trailer selling sandwiches, its awning
// up and its plastic tables out in front.
export function pitdog(ctx,b,signs,x,Y,z,yaw,id=PIT,colour=0xd8302a){
  const red={color:colour,kind:'paint'},white={color:0xf4f1e8,kind:'paint'},grey={color:0x34363c,kind:'iron'}
  b.push(x,Y,z,yaw)
  b.box(0,1.45,0,4.6,2.2,2.2,red).box(0,.62,0,4.66,.3,2.26,white).box(0,2.62,0,4.8,.14,2.4,white)
  b.box(0,1.75,1.08,3.6,1.05,.1,{color:0x2b2320,kind:'plain'}).box(0,1.75,1.1,3.4,.9,.06,{color:0xffd98a,kind:'paint',glow:.35}).box(0,1.16,1.32,3.8,.08,.5,{color:0xc9ccd0,kind:'zinc'})
  for(let i=0;i<8;i++)b.push(-1.75+.5*i,2.42,1.62).box(0,0,0,.5,.05,1.15,i%2?white:red).pop()
  for(const X of [-1.5,1.5])b.rod([X-.12,.32,1.0],[X+.12,.32,1.0],.32,grey,10)
  if(id!==NEWS)for(const [X,Z] of [[-1.7,4],[1.5,4.4]]){
    const p={color:0xf2c21f,kind:'paint'};b.rod([X,0,Z],[X,.7,Z],.05,p,6).box(X,.72,Z,.8,.05,.8,p)
    for(const [dx,dz] of [[.75,0],[-.75,0],[0,.75]]){b.box(X+dx,.42,Z+dz,.42,.05,.42,p).box(X+dx*1.26,.68,Z+dz*1.26,dx?.05:.42,.5,dx?.42:.05,p);for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.box(X+dx+i*.18,.2,Z+dz+j*.18,.04,.4,.04,p)}
  }
  b.pop()
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(X,Z)=>[x+X*c+Z*s,z-X*s+Z*c]
  let [sx,sz]=at(0,1.24);sign(signs,id,sx,Y+3.22,sz,yaw,4.4,.12);[sx,sz]=at(0,1.1);sign(signs,id,sx,Y+3.22,sz,yaw+Math.PI,4.4)
  ctx.solid(x,Y+1.4,z,4.7,2.7,2.3,{yaw,tag:'prop',grip:false})
}
// An orelhão: the blue egg over a public telephone.
export function orelhao(ctx,b,x,Y,z,yaw){
  b.push(x,Y,z,yaw).rod([0,0,-.2],[0,1.6,-.2],.05,{color:0x8d9296,kind:'zinc'},6).sphere(0,1.75,0,.48,.56,.42,{color:0x1f6fd0,kind:'paint'},12,8).box(0,1.55,.3,.5,.62,.3,{color:0x15181d,kind:'plain'}).box(0,1.52,.36,.26,.36,.22,{color:0xc9ccd0,kind:'zinc'}).pop()
  ctx.solid(x,Y+1.1,z,.8,2.2,.8,{r:.4,tag:'prop',grip:false,roof:false,camera:false})
}
