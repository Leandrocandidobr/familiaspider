// The signs of a map, painted here on one sheet: what each says is with the
// map (scripts/ps/mapas).
import * as T from 'three'
import {TELA} from './mapa.js'
const FACE="'Barlow Condensed',system-ui,sans-serif"
export function placas(lista,u,escala,low){
  lista=lista.filter(p=>p.w>.05);if(!lista.length)return null
  const W=low?1024:2048;let K=low?96:150,c,g
  // As large as they all fit, tallest first.
  for(;;){let x=0,y=0,l=0,cabe=true;for(const p of [...lista].sort((a,b)=>b.h-a.h)){const w=Math.ceil(Math.min(p.w*K,W-4)),h=Math.ceil(p.h*K*Math.min(1,(W-4)/(p.w*K)));if(x+w+4>W){x=0;y+=l;l=0}p.r=[x+2,y+2,w,h];x+=w+4;l=Math.max(l,h+4);if(y+l>W){cabe=false;break}}if(cabe){c=document.createElement('canvas');c.width=W;c.height=y+l<=W/4?W/4:y+l<=W/2?W/2:W;break}K*=.9}
  g=c.getContext('2d');g.textAlign='center';g.textBaseline='middle'
  let s=7;const acaso=()=>(s=s*16807%2147483647)/2147483647
  for(const p of lista){
    const [x,y,w,h]=p.r,d=p.d,letra=(t,px,X,Y,cor,larg,f='italic 800')=>{g.font=`${f} ${px}px ${FACE}`;const m=g.measureText(t).width,k=Math.min(1,larg/Math.max(1,m));g.font=`${f} ${px*k}px ${FACE}`;g.fillStyle=cor;g.fillText(t,X,Y+px*k*.05);return px*k}
    g.save();g.translate(x,y);g.beginPath();g.rect(-1,-1,w+2,h+2);g.clip();g.fillStyle=d.f;g.fillRect(-1,-1,w+2,h+2)
    if(d.pinta)d.pinta(g,w,h)
    if(d.grande){g.lineWidth=h*.055;g.strokeStyle=d.c;g.beginPath();g.arc(w/2,h/2,h*.42,0,7);g.stroke();letra(d.t,h*.74,w/2,h/2,d.c,w*.8,'800')}
    else if(d.t){
      if(!d.liso){g.strokeStyle=d.c;g.lineWidth=Math.max(2,h*.035);g.strokeRect(h*.055,h*.055,w-h*.11,h-h*.11)}
      const linhas=String(d.t).split('\n'),n=linhas.length,area=d.s?h*.62:h*.8,px=Math.min(area/n*.98,h*.8);linhas.forEach((t,i)=>letra(t,px,w/2,(d.s?h*.40:h*.5)+(i-(n-1)/2)*px*.98,d.c,w-h*.36))
      if(d.s)letra(d.s,h*.23,w/2,h*.80,d.c,w-h*.4,'600')
    }
    // Sun, rain and boys' stones.
    for(let i=0;i<w*h/900;i++){g.fillStyle=acaso()<.5?'#0000001a':'#ffffff1f';const q=acaso()*3+1;g.fillRect(acaso()*w,acaso()*h,q*(1+acaso()*3),q)}
    const q=g.createLinearGradient(0,0,0,h);q.addColorStop(0,'#ffffff14');q.addColorStop(1,'#3a1c0a30');g.fillStyle=q;g.fillRect(-1,-1,w+2,h+2);g.restore()
  }
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=low?2:4;t.flipY=false
  const P=[],U=[],L=[],I=[];for(const p of lista)for(const v of p.verso?[0,1]:[0]){const n=P.length/3,[x,y,w,h]=p.r,uv=[[x,y+h],[x+w,y+h],[x+w,y],[x,y]];for(let i=0;i<4;i++){P.push(p.p[3*i]+p.n[0]*.012*(v?-1:1),p.p[3*i+1],p.p[3*i+2]+p.n[2]*.012*(v?-1:1));const k=v?[1,0,3,2][i]:i;U.push(uv[k][0]/c.width,uv[k][1]/c.height);for(let j=0;j<3;j++){const q=p.l[3*i+j]/255;L.push(q*q*escala)}}I.push(...(v?[n,n+2,n+1,n,n+3,n+2]:[n,n+1,n+2,n,n+2,n+3]))}
  const o=new T.BufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(P,3));o.setAttribute('uv',new T.Float32BufferAttribute(U,2));o.setAttribute('luz',new T.Float32BufferAttribute(L,3));o.setIndex(I)
  const m=new T.Mesh(o,new T.ShaderMaterial({name:'Placas',uniforms:{...u,map:{value:t}},vertexShader:'attribute vec3 luz;varying vec2 q;varying vec3 l;varying float d;void main(){q=uv;l=luz;vec4 p=modelViewMatrix*vec4(position,1.);d=length(p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:`uniform sampler2D map;varying vec2 q;varying vec3 l;varying float d;${TELA}void main(){gl_FragColor=vec4(naTela(texture2D(map,q).rgb*l,d),1.);}`}));m.name='Placas';m.frustumCulled=false;return m
}
