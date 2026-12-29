// What both headquarters are made with: the painted sheet with their names,
// banners and pictures; the emblem cut out in relief; the great screens their
// leaders speak from; fire, light and what grows in pots.
import * as T from 'three'
import {ALIANCAS,pinta,formas} from '../../game/alianca/logos.js'
import {people} from '../../player/people/index.js'

import {FALANTES} from '../../game/alianca/falantes.js'
export {FALANTES}
const FACE="'Barlow Condensed',sans-serif"
export const HEROIS=[['jose','José'],['leandro','Leandro'],['bruna','Bruna'],['miguel','J. Miguel'],['hicaro','Hicaro'],['rafael','Rafael'],['valdeir','Valdeir']]
// Where everything is on the sheet, of 1024 by 1024: [x, y, w, h].
export const PARTES={
  nome:[2,2,1020,146],bandeira:[2,152,196,470],logo:[202,152,330,330],flamula:[536,152,300,200],piso:[840,152,182,182],
  lema:[536,356,486,82],mapa:[536,442,486,180],dados:[202,486,330,136],
  ...Object.fromEntries(HEROIS.map(([id],i)=>['heroi-'+id,[2+i*146,626,142,190]])),
  a:[2,820,338,66],b:[344,820,338,66],c:[686,820,336,66],d:[2,890,338,66],e:[344,890,338,66],f:[686,890,336,66],
  lider:[2,960,676,62],branco:[686,960,60,60]
}
const imagem=url=>new Promise(ok=>{const i=new Image();i.onload=()=>ok(i);i.onerror=()=>ok(null);i.src=url})

// `placas`: the words of the six small signs, a to f; `lider`: who speaks.
export async function folha(ctx,id,{placas=[],lider='',estilo}={}){
  const A=ALIANCAS[id],S=ctx.low?1024:2048,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d')
  const [retratos]=await Promise.all([Promise.all(HEROIS.map(([q])=>imagem(people.find(p=>p.id===q).picture))),Promise.race([document.fonts?.load("800 60px "+FACE).catch(()=>{}),new Promise(go=>setTimeout(go,1500))])])
  g.scale(S/1024,S/1024);g.textAlign='center';g.textBaseline='middle'
  const em=(n,f)=>{const [x,y,w,h]=PARTES[n];g.save();g.translate(x,y);g.beginPath();g.rect(0,0,w,h);g.clip();f(w,h);g.restore()}
  const letra=(t,px,x,y,w,cor,{fonte=`800 ${px}px ${FACE}`,contorno='',lado='center',esp=0}={})=>{g.font=fonte.replace(/\d+px/,px+'px');if('letterSpacing' in g)g.letterSpacing=esp+'px';const m=g.measureText(t).width;g.save();g.textAlign=lado;g.translate(x,y);if(m>w)g.scale(w/m,1);if(contorno){g.lineJoin='round';g.strokeStyle=contorno;g.lineWidth=px*.14;g.strokeText(t,0,0)}g.fillStyle=cor;g.fillText(t,0,0);g.restore()}
  const listra=(w,h,a,b)=>{const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,a);q.addColorStop(1,b);g.fillStyle=q;g.fillRect(0,0,w,h)}
  em('nome',(w,h)=>{listra(w,h,estilo.placa[0],estilo.placa[1]);g.fillStyle=A.cor2;g.fillRect(0,0,w,7);g.fillRect(0,h-7,w,7);g.fillRect(0,14,w,2);g.fillRect(0,h-16,w,2);for(const x of [74,w-74])pinta(g,id,x,h/2,118);letra('ALIANÇA',34,w/2,34,300,A.cor2,{esp:14});letra(A.curto.toUpperCase(),82,w/2,90,w-330,A.tinta,{esp:4})})
  em('bandeira',(w,h)=>{g.beginPath();g.moveTo(0,0);g.lineTo(w,0);g.lineTo(w,h-54);g.lineTo(w/2,h-2);g.lineTo(0,h-54);g.closePath();g.clip();listra(w,h,estilo.pano[0],estilo.pano[1]);g.strokeStyle=A.cor2;g.lineWidth=9;g.beginPath();g.moveTo(9,0);g.lineTo(9,h-60);g.lineTo(w/2,h-14);g.lineTo(w-9,h-60);g.lineTo(w-9,0);g.stroke();g.globalAlpha=.16;for(let k=0;k<9;k++){g.fillStyle=k%2?'#fff':'#000';g.fillRect(k*w/9,0,w/9,h)}g.globalAlpha=1;pinta(g,id,w/2,150,158);const [p,...q]=A.curto.toUpperCase().split(' ');letra(p,46,w/2,272,w-40,A.tinta);letra(q.join(' '),46,w/2,318,w-40,A.cor2);g.fillStyle=A.cor2;g.fillRect(34,352,w-68,3)})
  em('logo',(w,h)=>{g.beginPath();g.arc(w/2,h/2,w/2-1,0,7);g.clip();const q=g.createRadialGradient(w/2,h/2,10,w/2,h/2,w/2);q.addColorStop(0,estilo.disco[0]);q.addColorStop(1,estilo.disco[1]);g.fillStyle=q;g.fillRect(0,0,w,h);g.strokeStyle=A.cor2;g.lineWidth=10;g.beginPath();g.arc(w/2,h/2,w/2-8,0,7);g.stroke();g.lineWidth=2.5;g.beginPath();g.arc(w/2,h/2,w/2-20,0,7);g.stroke();pinta(g,id,w/2,h/2,w*.66)})
  em('piso',(w,h)=>{g.fillStyle=estilo.disco[1];g.fillRect(0,0,w,h);pinta(g,id,w/2,h/2,w*.86)})
  em('flamula',(w,h)=>{listra(w,h,estilo.pano[0],estilo.pano[1]);g.fillStyle=A.cor2;g.fillRect(0,0,w,9);g.fillRect(0,h-9,w,9);pinta(g,id,w/2,h/2,h*.78)})
  em('lema',(w,h)=>{letra(A.lema.toUpperCase(),52,w/2,h/2,w-20,A.tinta,{contorno:estilo.placa[1],esp:3})})
  // The plan of the city, with what goes on in it.
  em('mapa',(w,h)=>{listra(w,h,'#0b2036','#07131f');g.strokeStyle='#1f5f86';g.lineWidth=1;for(let x=0;x<w;x+=27){g.beginPath();g.moveTo(x,0);g.lineTo(x+14,h);g.stroke()}for(let y=0;y<h;y+=20){g.beginPath();g.moveTo(0,y);g.lineTo(w,y+8);g.stroke()}g.fillStyle='#174a6b';for(let k=0;k<44;k++){const x=(k*73)%w,y=(k*47)%h;g.fillRect(x,y,14+(k*7)%18,9+(k*5)%12)}g.strokeStyle='#59d6ff';g.lineWidth=3;g.beginPath();g.moveTo(20,h-30);g.lineTo(130,h-70);g.lineTo(230,60);g.lineTo(360,84);g.lineTo(450,30);g.stroke();for(const [x,y,q] of [[130,h-70,'#ffcf3f'],[230,60,'#ff5a3a'],[360,84,'#7fe08a'],[450,30,'#ff5a3a']]){g.strokeStyle=q;g.lineWidth=3;g.beginPath();g.arc(x,y,13,0,7);g.stroke();g.fillStyle=q;g.beginPath();g.arc(x,y,5,0,7);g.fill()}})
  em('dados',(w,h)=>{listra(w,h,'#102a1e','#0a1a18');for(let k=0;k<11;k++){g.fillStyle=['#7fe08a','#59d6ff','#ffcf3f'][k%3];const a=18+((k*37)%62);g.fillRect(14+k*28,h-14-a,18,a)}g.strokeStyle='#ffffff';g.lineWidth=2.5;g.beginPath();for(let x=0;x<w;x+=6)g.lineTo(x,36+16*Math.sin(x*.07)*Math.sin(x*.019+1));g.stroke()})
  HEROIS.forEach(([q,n],i)=>em('heroi-'+q,(w,h)=>{g.fillStyle='#fffaf0';g.fillRect(0,0,w,h);g.fillStyle=A.cor;g.fillRect(5,5,w-10,h-10);const im=retratos[i];if(im)g.drawImage(im,7,7,w-14,w-14);g.fillStyle=estilo.placa[1];g.fillRect(7,w-7,w-14,h-w);letra(n.toUpperCase(),30,w/2,w+17,w-26,A.cor2)}))
  'abcdef'.split('').forEach((n,i)=>em(n,(w,h)=>{const t=placas[i];if(!t)return;listra(w,h,estilo.placa[0],estilo.placa[1]);g.strokeStyle=A.cor2;g.lineWidth=5;g.strokeRect(4,4,w-8,h-8);letra(t.toUpperCase(),36,w/2,h/2+1,w-34,A.tinta,{esp:2})}))
  em('lider',(w,h)=>{g.fillStyle=A.cor;g.fillRect(0,0,w,h);g.fillStyle=A.cor2;g.fillRect(0,0,w,5);letra(lider,40,w/2,h/2+3,w-20,A.tinta,{esp:2})})
  em('branco',(w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h)})
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=ctx.low?2:4;t.name='Folha '+id;return t
}
// A piece of the sheet, `w` wide, standing at (x, y, z) and facing yaw;
// `deitado`: laid on the floor instead.
export function peca(b,n,x,y,z,yaw,w,{h=0,glow=.2,deitado=false}={}){
  const [X,Y,W,H]=PARTES[n],e=1,u0=(X+e)/1024,u1=(X+W-e)/1024,v1=1-(Y+e)/1024,v0=1-(Y+H-e)/1024,uv=[[u0,v0],[u1,v0],[u1,v1],[u0,v1]],c={color:0xffffff,kind:'paint',glow};h||=w*H/W
  b.push(x,y,z,yaw);if(deitado)b.quad([-w/2,0,h/2],[w/2,0,h/2],[w/2,0,-h/2],[-w/2,0,-h/2],c,uv);else b.quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],c,uv);b.pop()
}

// The emblem in relief, `w` across, its middle at (x, y, z): every part of it
// cut out, one on the other, and the same from behind. `m` lays it otherwise.
export function relevo(b,id,x,y,z,yaw,w,{fundo=.10,glow=.22,verso=true,m=null}={}){
  b.push(m??new T.Matrix4().makeRotationY(yaw).setPosition(x,y,z))
  formas(T,id).forEach(([cor,s],i)=>{
    const d=fundo+i*.006,g=new T.ExtrudeGeometry(s,{depth:verso?2*d:d+fundo,bevelEnabled:false,curveSegments:5}).translate(0,0,verso?-d:-fundo).scale(w,w,w)
    b.mesh(g,{color:cor,kind:'paint',glow});g.dispose()
  })
  b.pop()
}

// The faces of those who speak, in a sheet of rows (who) and columns (the
// mouth shut, half open, open, glad, the eyes closed).
let rostos=null
export const folhaRostos=()=>rostos??=new T.TextureLoader().loadAsync(new URL('../../../art/aliancas/rostos.webp',import.meta.url).href).then(t=>{t.colorSpace=T.NoColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=2;return t}).catch(e=>{console.warn('Rostos',e);return null})

// A great screen: the emblem while nobody speaks, whoever speaks while they
// do. All of them show the same (game/alianca moves `u`).
export function telas(ctx,id,sheet){
  const A=ALIANCAS[id],[lx,ly,lw,lh]=PARTES.logo,cor=c=>new T.Color(c).convertLinearToSRGB(),u={t:{value:0},rosto:{value:new T.Vector2(0,0)},fala:{value:0},ruido:{value:0},folha:{value:sheet},rostos:{value:null},a:{value:cor(A.cor)},b:{value:cor(A.cor2)},f:{value:cor(A.fundo)},logo:{value:new T.Vector4(lx/1024,1-(ly+lh)/1024,lw/1024,lh/1024)}}
  folhaRostos().then(t=>{u.rostos.value=t})
  const material=(asp,lados)=>{const m=new T.ShaderMaterial({name:'Telão',uniforms:{...u,asp:{value:asp},lados:{value:lados?1:0}},side:T.DoubleSide,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:`uniform sampler2D folha,rostos;uniform vec2 rosto;uniform float t,fala,ruido,asp,lados;uniform vec3 a,b,f;uniform vec4 logo;varying vec2 q;
    float H(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
    void main(){
      vec2 p=q;float salto=step(.965,H(vec2(floor(q.y*26.),floor(t*17.))))*ruido;p.x+=salto*(H(vec2(floor(t*31.),q.y))-.5)*.3;
      vec2 c=(p-.5)*vec2(asp,1.);float r=length(c),an=atan(c.y,c.x);
      float raio=smoothstep(.42,.58,abs(fract(an*14./6.28318+t*.02)-.5)*2.*1.);
      vec3 col=mix(mix(f,a,.42+.30*raio),f*.55,smoothstep(.15,.95,r));
      col+=b*.10*smoothstep(.02,.0,abs(fract((c.y+t*.03)*9.)-.5)-.47);
      // The emblem, breathing; at both sides of whoever speaks.
      float pulso=1.+.03*sin(t*2.1);
      if(fala<.5){vec2 g=c/(.86*pulso)+.5;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){vec4 m=texture2D(folha,logo.xy+g*logo.zw);col=mix(col,m.rgb,smoothstep(.4,.6,m.a));}float an2=abs(r-.47*pulso);col+=b*.5*smoothstep(.02,.0,an2);}
      else{
        if(lados>.5){vec2 g=vec2(abs(c.x)-asp*.36,c.y)/(.42*pulso)+.5;if(g.x>0.&&g.x<1.&&g.y>0.&&g.y<1.){vec4 m=texture2D(folha,logo.xy+vec2(c.x<0.?g.x:g.x,g.y)*logo.zw);col=mix(col,m.rgb*.85,smoothstep(.4,.6,m.a));}}
        vec2 g=vec2(c.x,c.y+.02*sin(t*1.7)*0.+.0)/1.04+vec2(.5,.5);
        if(g.x>.004&&g.x<.996&&g.y>.004&&g.y<.996){vec2 s=(vec2(rosto.x,${FALANTES.length-1}.-rosto.y)+g)/vec2(5.,${FALANTES.length}.);vec4 m=texture2D(rostos,s);float brilho=smoothstep(.0,.5,m.a);col=mix(col,m.rgb,brilho);}
      }
      // The grain of a screen, and what comes over the air.
      col*=.93+.07*sin(q.y*420.);col+=ruido*.35*(H(floor(q*vec2(220.,130.))+floor(t*24.))-.45);
      float borda=min(min(q.x,1.-q.x)*asp,min(q.y,1.-q.y));col*=smoothstep(.0,.05,borda)*.35+.65;
      gl_FragColor=vec4(col*1.08,1.);
    }`});return m}
  const lista=[]
  return {u,lista,poe(x,y,z,yaw,w,h,{lados=true,raio=260}={}){
    const m=new T.Mesh(new T.PlaneGeometry(w,h),material(w/h,lados&&w/h>1.5));m.position.set(x,y,z);m.rotation.y=yaw;m.name='Telão';ctx.scene.add(m);lista.push([m,raio]);return m
  }}
}
// A beam up into the sky, and a flame that never goes out.
export function facho(ctx,x,y,z,cor,{alto=260,r0=1.1,r1=2.6,k=.5}={}){
  const m=new T.ShaderMaterial({name:'Facho da aliança',transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},cor:{value:new T.Color(cor)},k:{value:k}},vertexShader:'varying vec2 q;varying float d;void main(){q=uv;vec4 p=modelMatrix*vec4(position,1.);d=smoothstep(6.,40.,distance(p.xz,cameraPosition.xz));gl_Position=projectionMatrix*viewMatrix*p;}',
    fragmentShader:'uniform float t,k;uniform vec3 cor;varying vec2 q;varying float d;void main(){float a=(1.-q.y)*(1.-q.y)*(.72+.28*sin(q.y*60.-t*3.))*(.6+.4*sin(q.x*37.7+t*.7));gl_FragColor=vec4(cor*a*k*d,1.);}'})
  const o=new T.Mesh(new T.CylinderGeometry(r1,r0,alto,20,1,true).translate(0,alto/2,0),m);o.position.set(x,y,z);o.frustumCulled=false;o.renderOrder=4;o.name='Facho da aliança';ctx.scene.add(o);return o
}
export function chama(ctx,x,y,z,s=1){
  const g=new T.Group(),mats=[]
  for(let i=0;i<3;i++){const m=new T.ShaderMaterial({name:'Chama',transparent:true,depthWrite:false,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:1},n:{value:i}},vertexShader:'varying vec2 q;uniform float t,n;void main(){q=uv;vec3 p=position;float a=uv.y;p.x+=.16*a*a*sin(t*5.+n*2.+a*4.);p.z+=.12*a*a*sin(t*4.3+n*1.3+a*3.);gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}',
    fragmentShader:'varying vec2 q;uniform float t,k,n;float H(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1.,0.)),f.x),mix(H(i+vec2(0.,1.)),H(i+1.),f.x),f.y);}void main(){float x=abs(q.x-.5)*2.,y=q.y,v=N(vec2(q.x*4.+n*7.,y*3.-t*2.6))*.6+N(vec2(q.x*9.+n*3.,y*6.-t*4.2))*.4;float w=(1.-pow(y,.75))*.92*(.62+.55*v)*smoothstep(-.04,.10,y);float d=w-x;if(d<.02||k<.02)discard;vec3 c=mix(vec3(.93,.20,.06),vec3(1.,.55,.10),smoothstep(.04,.22,d));c=mix(c,vec3(1.,.86,.34),smoothstep(.18,.46,d));c=mix(c,vec3(1.,.98,.82),smoothstep(.42,.75,d));gl_FragColor=vec4(c*1.15,smoothstep(.02,.07,d)*k);}'});mats.push(m)
    const f=new T.Mesh(new T.PlaneGeometry(1.7*s,2.5*s,6,10).translate(0,1.25*s,0),m);f.rotation.y=i*Math.PI/3;f.renderOrder=5;g.add(f)}
  g.position.set(x,y,z);g.name='Chama';ctx.scene.add(g)
  return {g,passo(t){for(const m of mats)m.uniforms.t.value=t},forca(k){for(const m of mats)m.uniforms.k.value=k;g.visible=k>.02}}
}

const folhagem=c=>({color:c,kind:'leaf',glow:.06})
// A small tree, its crown in clouds of leaves; `flor`: with blossom among them.
export function arvoreta(b,x,y,z,s=1,{cores=[0x3f8a3a,0x57a546,0x74bb52],flor=null,alto=1.5,raio=1,tronco=0x6b4a2f}={}){
  const m={color:tronco,kind:'wood',glow:.03},h=alto*s,R=raio*s;b.rod([x,y,z],[x+.06*s,y+h,z],.10*s,m,7,.065*s)
  for(let i=0;i<3;i++){const a=i*2.09+.4;b.rod([x+.05*s,y+h*.82,z],[x+R*.5*Math.cos(a),y+h+R*.42,z+R*.5*Math.sin(a)],.05*s,m,5,.028*s)}
  const n=9;for(let i=0;i<n;i++){const a=i*2.4,v=1-1.7*(i+.5)/n,q=Math.sqrt(Math.max(0,1-v*v))*.62*R,r=R*(.50+.10*((i*7)%4)/3);b.sphere(x+q*Math.cos(a),y+h+R*.72+v*R*.52,z+q*Math.sin(a),r,r*.82,r,folhagem(cores[i%cores.length]),9,6)}
  if(flor)for(let i=0;i<26;i++){const a=i*2.4,v=1-1.5*(i+.5)/26,q=Math.sqrt(Math.max(0,1-v*v))*1.08*R;b.sphere(x+q*Math.cos(a),y+h+R*.74+v*R*.95,z+q*Math.sin(a),.085*s,.075*s,.085*s,{color:flor[i%flor.length],kind:'paint',glow:.35},5,4)}
}
// A bush cut round or to a point, in its pot.
export function vaso(b,x,y,z,s=1,{pote=0xf4efe4,faixa=0xe0b44a,forma='cone',cor=0x3f7f3a}={}){
  const p={color:pote,kind:'stone',glow:.08};b.rod([x,y,z],[x,y+.52*s,z],.30*s,p,14,.40*s).rod([x,y+.50*s,z],[x,y+.58*s,z],.44*s,{color:faixa,kind:'iron',glow:.12},14)
  if(forma==='cone')for(let i=0;i<4;i++)b.rod([x,y+(.56+i*.46)*s,z],[x,y+(1.20+i*.46)*s,z],(.46-.10*i)*s,folhagem(i%2?cor:0x4f9444),11,(.20-.055*i)*s)
  else{b.rod([x,y+.5*s,z],[x,y+1.0*s,z],.05*s,{color:0x6b4a2f,kind:'wood'},6);b.sphere(x,y+1.42*s,z,.52*s,.50*s,.52*s,folhagem(cor),12,8);for(let i=0;i<8;i++)b.sphere(x+.40*s*Math.cos(i*.785),y+(1.42+.22*Math.sin(i*2.4))*s,z+.40*s*Math.sin(i*.785),.20*s,.18*s,.20*s,folhagem(0x5aa04a),7,5)}
}
// A bed of flowers along a line, in a box.
export function canteiro(b,x,y,z,w,d,{caixa=0xf4efe4,flores=[0xd8322a,0xf2c53d,0xffffff],alto=.42}={}){
  b.box(x,y+alto/2,z,w,alto,d,{color:caixa,kind:'stone',glow:.06}).box(x,y+alto+.01,z,w-.14,.04,d-.14,{color:0x4a3524,kind:'tar'})
  const n=Math.round(w*d*7),r=k=>(Math.sin(k*127.1+x*3.7+z*1.3)*43758.5453)%1;for(let k=0;k<n;k++){const u=x+(Math.abs(r(k))-.5)*(w-.3),v=z+(Math.abs(r(k+.5))-.5)*(d-.3),h=.16+.14*Math.abs(r(k+.25));b.sphere(u,y+alto+h*.45,v,.13,h*.55,.13,folhagem(k%3?0x4f9444:0x63ad52),5,4);if(k%2)b.sphere(u,y+alto+h*1.05,v,.075,.06,.075,{color:flores[k%flores.length],kind:'paint',glow:.25},6,4)}
}
// A pole, and the flag on it; the cloth hangs still, in folds, but from near.
export function mastro(b,s,n,x,y,z,yaw,{alto=7,w=2.4}={}){
  b.rod([x,y,z],[x,y+alto,z],.07,{color:0xd9dde2,kind:'iron',glow:.05},9,.05).sphere(x,y+alto+.1,z,.13,.13,.13,{color:0xe0b44a,kind:'iron',glow:.2},9,6).rod([x,y,z],[x,y+.22,z],.26,{color:0xb8b2a4,kind:'stone'},12)
  const [X,Y,W,H]=PARTES[n],h=w*H/W,k=6;s.push(x,y+alto-.15-h/2,z,yaw);for(let i=0;i<k;i++){const a=i/k,c=a+1/k,f=u=>.16*Math.sin(u*6.5)*u;const u0=(X+2+(W-4)*a)/1024,u1=(X+2+(W-4)*c)/1024,v1=1-(Y+2)/1024,v0=1-(Y+H-2)/1024;s.quad([.07+w*a,-h/2-.10*a,f(a)],[.07+w*c,-h/2-.10*c,f(c)],[.07+w*c,h/2-.10*c,f(c)],[.07+w*a,h/2-.10*a,f(a)],{color:0xffffff,kind:'cloth',glow:.15},[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])}s.pop()
}

// The computer of the missions, standing by the table: its case and its keys.
// The picture on it is put there by game/alianca.
export function computador({o,f,x,y,z,yaw,liso,luzir}){
  const CAIXA=liso(0x2a3125,.16),ESCURO=liso(0x12160f,.10),AMBAR=luzir(0xffb62e,.95)
  f.push(x,y,z,yaw).box(0,.05,-.04,1.34,.10,.92,ESCURO).box(0,.56,-.10,.80,.94,.44,CAIXA).box(0,.56,.125,.52,.70,.02,ESCURO)
  for(let k=0;k<5;k++)f.box(0,.36+.10*k,.14,.40,.03,.02,k===2?AMBAR:CAIXA)
  f.box(0,1.03,.12,1.22,.08,.56,CAIXA).box(0,1.075,.12,1.10,.015,.46,ESCURO);for(let i=0;i<3;i++)for(let j=0;j<9;j++)f.box(-.42+j*.075,1.09,-.02+i*.085,.055,.02,.06,(i*9+j)%7===3?AMBAR:liso(0xd9d4c4,.2));f.box(.36,1.09,.08,.16,.02,.20,luzir(0xb6f02a,.8))
  f.box(0,1.36,-.16,.24,.62,.14,CAIXA).box(0,2.10,-.14,1.92,1.30,.16,CAIXA).box(0,2.10,-.052,1.80,1.18,.02,ESCURO);for(const q of [-1,1])f.box(0,2.10+q*.605,-.04,1.84,.025,.03,AMBAR);f.box(0,2.86,-.14,1.30,.20,.10,ESCURO).box(0,2.86,-.085,1.20,.03,.02,AMBAR).pop()
  o.solid(x,y+1.4,z,1.8,2.8,.8,{turn:yaw,camera:false})
}
