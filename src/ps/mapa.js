// A map as it was baked (scripts/ps/assa.mjs), ready to be drawn in one go:
// every wall and floor in one mesh, its pictures in one stack of textures,
// its light in one image worked out beforehand. What stops feet and shots is
// in solidos (fisica.js).
import * as T from 'three'
import {placas} from './placas.js'
import {alvos} from './alvos.js'
const arquivos=import.meta.glob('../../art/ps/*.{bin,webp}',{eager:true,query:'?url',import:'default'}),url=n=>arquivos['../../art/ps/'+n]
export const MAPAS=[
  {id:'poeira',nome:'Poeira 2',lugar:'Interior de Goiás',dica:'Rua comprida, meio com portão e a pamonharia. O clássico.'},
  {id:'reparticao',nome:'Repartição',lugar:'Centro administrativo',dica:'Guichês, arquivo morto e a copa do cafezinho. Pegue sua senha.'},
  {id:'rodoviaria',nome:'Rodoviária',lugar:'Plataforma 13',dica:'Ônibus parado, mala no caminho e banheiro a dois reais.'},
  {id:'camelodromo',nome:'Camelódromo',lugar:'Tudo original',dica:'Corredor apertado, lona colorida. Lugar de doze.'},
  {id:'obra',nome:'Obra Parada',lugar:'Viaduto pra nada',dica:'Um viaduto que parou no meio. Lá de cima, quem tem luneta manda.'}
].filter(m=>url(m.id+'.bin'))
export const linear=h=>new T.Color(h)

// What every surface of the game shares: the light's scale, the haze, and
// the way from light to screen.
export const TELA=/* glsl */`
uniform vec3 nevoa;uniform vec2 neblina;uniform float exposicao;
vec3 naTela(vec3 c,float d){
  c=mix(vec3(dot(c,vec3(.25,.62,.13))),c,.88);c=mix(c*exposicao,nevoa,(1.-exp(-max(0.,d-neblina.x)/neblina.y))*.86);
  c=clamp(c*(2.51*c+.03)/(c*(2.43*c+.59)+.14),0.,1.);
  return mix(c*12.92,1.055*pow(max(c,vec3(1e-5)),vec3(1./2.4))-.055,step(.0031308,c));
}`

const busca=async(n,como)=>{const r=await fetch(url(n));if(!r.ok)throw Error(n+' '+r.status);return r[como]()}
let folha=null
// The stack of pictures, one for all maps.
async function texturas(nomes,colunas,lado){
  const img=await createImageBitmap(await busca('texturas.webp','blob')),S=img.width/colunas,c=document.createElement('canvas');c.width=c.height=lado
  const g=c.getContext('2d',{willReadFrequently:true}),d=new Uint8Array(lado*lado*4*nomes.length)
  g.imageSmoothingQuality='high'
  // The first row of a texture is its foot.
  g.setTransform(1,0,0,-1,0,lado)
  nomes.forEach((_,i)=>{g.drawImage(img,(i%colunas)*S,Math.floor(i/colunas)*S,S,S,0,0,lado,lado);d.set(g.getImageData(0,0,lado,lado).data,i*lado*lado*4)})
  img.close?.()
  const t=new T.DataArrayTexture(d,lado,lado,nomes.length);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;t.minFilter=T.LinearMipmapLinearFilter;t.magFilter=T.LinearFilter;t.generateMipmaps=true;t.anisotropy=lado>128?4:2;t.needsUpdate=true;t.onUpdate=()=>{t.image.data=null;t.onUpdate=null}
  return t
}

export async function mapa(id,{low=false,progresso=()=>{}}={}){
  const b=await busca(id+'.bin','arrayBuffer');progresso(.4)
  const n=new Int32Array(b,0,1)[0],c=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),base=4+n,A={Int16Array,Uint16Array,Uint8Array,Uint32Array,Float32Array},pega=k=>{const [t,at,q]=c.partes[k];return new A[t](b,base+at,q)}
  folha??=texturas(c.texturas,c.colunas,low?128:256).catch(e=>{folha=null;throw e})
  const [tex,luz]=await Promise.all([folha,busca(id+'-luz.webp','blob').then(q=>createImageBitmap(q,{colorSpaceConversion:'none',premultiplyAlpha:'none'})),document.fonts?.load("italic 800 20px 'Barlow Condensed'",'Ã').catch(()=>{})]);progresso(.8)
  const ml=new T.Texture(luz);ml.flipY=false;ml.generateMipmaps=false;ml.minFilter=ml.magFilter=T.LinearFilter;ml.colorSpace=T.NoColorSpace;ml.needsUpdate=true
  const dia=c.dia,sol=new T.Vector3(...dia.sol).normalize()
  // Shared by all that is drawn in this map: gente.js, armas.js, tinta.js.
  const u={nevoa:{value:linear(dia.nevoa)},neblina:{value:new T.Vector2(...dia.neblina)},exposicao:{value:dia.exposicao??1},sol:{value:sol},solCor:{value:new T.Vector3(...dia.solCor)},ceuCor:{value:new T.Vector3(...dia.ceu)},t:{value:0}}
  const g=new T.BufferGeometry(),at=(k,i,q,norm=false)=>g.setAttribute(k,new T.BufferAttribute(pega(i),q,norm))
  at('position','pos',3);at('uv','uv',2);at('lm','lm',2,true);at('cor','cor',4);at('luz','luz',4,true);g.setIndex(new T.BufferAttribute(pega('ind'),1));g.boundingSphere=new T.Sphere(new T.Vector3(),1e9)
  const mat=new T.ShaderMaterial({name:'Mapa',glslVersion:T.GLSL3,uniforms:{...u,tex:{value:tex},mapaLuz:{value:ml},escala:{value:c.escala}},vertexShader:/* glsl */`
    in vec2 lm;in vec4 cor,luz;out vec2 vUv,vLm;out vec3 vTinta;out vec4 vLuz;flat out float vCam;out float vD;
    void main(){vUv=uv/512.;vLm=lm;vTinta=pow(cor.rgb/255.,vec3(2.2));vCam=cor.a;vLuz=luz;vec4 p=modelViewMatrix*vec4(position/400.,1.);vD=length(p.xyz);gl_Position=projectionMatrix*p;}`,
  fragmentShader:/* glsl */`
    precision highp sampler2DArray;uniform sampler2DArray tex;uniform sampler2D mapaLuz;uniform float escala;in vec2 vUv,vLm;in vec3 vTinta;in vec4 vLuz;flat in float vCam;in float vD;out vec4 saida;${TELA}
    void main(){
      vec3 a=texture(tex,vec3(vUv,vCam)).rgb*vTinta,m=vLuz.a>.5?vLuz.rgb:texture(mapaLuz,vLm).rgb;
      saida=vec4(naTela(a*m*m*escala,vD),1.);
    }`})
  const malha=new T.Mesh(g,mat);malha.name='Mapa';malha.frustumCulled=false;malha.matrixAutoUpdate=false
  const grupo=new T.Group();grupo.name='Mapa '+id;grupo.add(malha,ceu(u,dia))
  const pl=placas(c.placas,u,c.escala,low);if(pl)grupo.add(pl)
  await document.fonts?.load("400 60px 'Black Ops One'",'AB').catch(()=>{})
  const av=alvos(c.bombas,c.nasce.ataque,u,{low});grupo.add(av.grupo)
  // Light taken every metre; a spot that fell inside a wall has its neighbours'.
  const sonda=pega('sonda').slice(),[PX,PZ]=c.sonda
  for(let v=0;v<5;v++){const era=sonda.slice();let n=0;for(let j=0;j<PZ;j++)for(let i=0;i<PX;i++){const o=3*(j*PX+i);if(era[o]+era[o+1]+era[o+2]>70)continue;let k=0,R=0,G=0,B=0;for(let b=-1;b<2;b++)for(let a=-1;a<2;a++){const x=i+a,z=j+b;if(x<0||z<0||x>=PX||z>=PZ)continue;const q=3*(z*PX+x);if(era[q]+era[q+1]+era[q+2]>70){k++;R+=era[q];G+=era[q+1];B+=era[q+2]}}if(k){sonda[o]=R/k;sonda[o+1]=G/k;sonda[o+2]=B/k;n++}}if(!n)break}
  progresso(1)
  return {id,cab:c,u,grupo,malha,sol,solidos:pega('solidos'),rampas:c.rampas,nasce:c.nasce,bombas:c.bombas,nomes:c.nomes,x:c.x,z:c.z,
    // How much light there is about a place, for what moves through it.
    claro(x,z,out){const X=Math.max(0,Math.min(PX-1.001,x-.5)),Z=Math.max(0,Math.min(PZ-1.001,z-.5)),i=Math.floor(X),j=Math.floor(Z),a=X-i,d=Z-j,p=(m,k)=>{const v=sonda[3*(Math.min(PZ-1,j+(m>>1))*PX+Math.min(PX-1,i+(m&1)))+k]/255;return v*v*c.escala};for(let k=0;k<3;k++)out.setComponent(k,(p(0,k)*(1-a)+p(1,k)*a)*(1-d)+(p(2,k)*(1-a)+p(3,k)*a)*d);return out},
    // The name of where one stands, as it is said over the radio.
    onde(x,z){for(let i=c.nomes.length-1;i>=0;i--){const q=c.nomes[i];if(x>=q[1]&&z>=q[2]&&x<=q[3]&&z<=q[4])return q[0]}return ''},
    solta(){grupo.removeFromParent();av.solta();grupo.traverse(o=>{o.geometry?.dispose();o.material?.dispose()});pl?.material.uniforms.map.value.dispose();ml.dispose();luz.close?.()}}
}

// The sky: its colour, the sun's glow, thin clouds, and hills a long way off.
function ceu(u,dia){
  const m=new T.ShaderMaterial({name:'Céu',side:T.BackSide,depthWrite:false,uniforms:{...u,alto:{value:new T.Vector3(...dia.ceu)},baixo:{value:new T.Vector3(...dia.horizonte)}},vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
    fragmentShader:/* glsl */`varying vec3 d;uniform vec3 sol,solCor,alto,baixo;uniform float t;${TELA}
      float H(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+1.),f.x),f.y);}
      float F(vec2 p){float s=0.,a=.5;for(int i=0;i<4;i++){s+=a*N(p);p=p*2.03+7.1;a*=.5;}return s;}
      void main(){vec3 v=normalize(d);float h=max(v.y,0.);vec3 c=mix(baixo,alto,pow(h,.45));float s=max(dot(v,sol),0.);c+=solCor*(.10*pow(s,6.)+.35*pow(s,90.)+6.*smoothstep(.9994,.9998,s));
        if(v.y>.02){vec2 p=v.xz/(v.y+.18);float n=F(p*1.1+vec2(t*.004,0.));c=mix(c,vec3(1.15,1.1,1.02)*(.75+.4*pow(s,3.)),smoothstep(.52,.86,n)*.62*smoothstep(.02,.22,v.y));}
        float a=atan(v.x,v.z),m=.035+.05*F(vec2(a*3.,1.))+.018*N(vec2(a*21.,3.)),m2=.012+.045*F(vec2(a*5.+9.,4.));
        c=mix(c,mix(nevoa,vec3(.32,.36,.44),.42),smoothstep(.004,-.002,v.y-m));c=mix(c,mix(nevoa,vec3(.42,.30,.16),.55),smoothstep(.004,-.002,v.y-m2));
        gl_FragColor=vec4(naTela(c,0.),1.);}`})
  const o=new T.Mesh(new T.SphereGeometry(1,32,20),m);o.frustumCulled=false;o.renderOrder=10;o.name='Céu';return o
}
