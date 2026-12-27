// Traffic over a real city's streets: a lane along each side of each road,
// a turn from every lane into those it may take, and the lights. Each car
// keeps behind the one ahead, wherever that is, stops at a red light, lets
// another through where there is none, and picks its way at each corner.
import {rng} from '../../world/batch.js'

const CICLO=28,GRANDE=60
// `praca`: the junction where everyone on foot crosses at once.
// `fechado`: while it is true nobody drives into that junction. `mao`: the
// side they drive on, -1 the left, 1 the right. `raio`: in a city too wide to
// fill, how far from the eye there are cars at all: whoever falls behind
// comes round again ahead. `zona`: {x, z, r}, the middle of that junction,
// that nothing drives into while people are going over.
export function transito(ctx,d,{Y,fora=()=>false,praca=-1,altas=[],fechado=()=>false,mao=-1,raio=0,zona=null}){
  const r=rng(77),F=[],n=d.vnp.length,KV=d.kv??40;let p=0,q=0
  const faixa=(pts,resto)=>{const m=pts.length/2,c=new Float32Array(m);for(let k=1;k<m;k++)c[k]=c[k-1]+Math.hypot(pts[2*k]-pts[2*k-2],pts[2*k+1]-pts[2*k-1]);const f={i:F.length,p:pts,c,len:Math.max(.05,c[m-1]),l:[],prox:[],g:-1,v:8,peso:1,lig:false,no:-1,grau:0,...resto};F.push(f);return f}
  for(let i=0;i<n;i++){
    const m=d.vnp[i],a=new Float32Array(2*m);for(let k=0;k<2*m;k++)a[k]=d.vp[p+k]/KV;p+=2*m
    const f=faixa(a,{g:d.vg[i],v:d.vv[i]/10,peso:d.vpeso[i]/40,lig:!!d.vlig[i],no:d.vno[i],grau:d.vgrau[i],bus:!!d.vbus?.[i]});for(let k=0;k<d.vnx[i];k++)f.prox.push(d.vprox[q+k]);q+=d.vnx[i]
  }
  // Roads up in the air, from end to end: {p, y, v}.
  for(const a of altas)faixa(new Float32Array(a.p),{y:a.y,v:a.v,peso:3,volta:true})
  const temEntrada=new Set();for(const f of F)for(const x of f.prox)temEntrada.add(x)
  const ruas=F.filter(f=>!f.lig&&!f.volta&&!f.bus),corredores=F.filter(f=>!f.lig&&f.bus),grandes=ruas.filter(f=>f.v>=7.9),entradas=ruas.filter(f=>!temEntrada.has(f.i)&&f.len>8),nos=new Map()

  // --- The lights ----------------------------------------------------------------
  function fase(g,t){
    if(g<0)return 'g'
    const k=g>>1,lado=g&1
    if(k===praca){if(fechado())return 'r';const a=((t%GRANDE)+GRANDE)%GRANDE;return lado?a>=17&&a<28?'g':a>=28&&a<30.5?'y':'r':a<13?'g':a<15.5?'y':'r'}
    const a=(((t+k*5.3)%CICLO)+CICLO)%CICLO,b=lado?a-14:a;return b>=0&&b<11?'g':b>=11&&b<13.4?'y':'r'
  }
  // Everyone may cross: from when, and for how long still.
  const atravessa=t=>{const a=((t%GRANDE)+GRANDE)%GRANDE;return a>=34&&a<GRANDE-1?GRANDE-1-a:0}
  const semaforos=[]
  {const vistos=[];for(const f of ruas){
    if(f.g<0)continue
    const m=f.p.length,x=f.p[m-2],z=f.p[m-1],l=Math.hypot(x-f.p[m-4],z-f.p[m-3])||1,ux=(x-f.p[m-4])/l,uz=(z-f.p[m-3])/l
    let o=vistos.find(v=>v.g===f.g&&v.ux*ux+v.uz*uz>.93&&(v.x-x)**2+(v.z-z)**2<100)
    if(!o)vistos.push(o={g:f.g,ux,uz,x,z,n:0,larg:0})
    // The lane furthest to the kerb has the post.
    const lado=(x-o.x)*uz-(z-o.z)*ux;if(lado*mao<0){o.x=x;o.z=z}o.n++
  }
  for(const o of vistos){const x=o.x-mao*o.uz*2.5+o.ux*1.2,z=o.z+mao*o.ux*2.5+o.uz*1.2;if(!fora(x,z))semaforos.push({x,z,ux:o.ux,uz:o.uz,g:o.g,mao,yaw:Math.atan2(o.ux,o.uz),braco:2.2+Math.min(3,o.n-1)*1.5})}}

  // --- Cars ------------------------------------------------------------------------
  const carros=[]
  const lugar=c=>{
    const f=F[c.f],a=f.c;let k=c.k??1;if(k>=a.length)k=a.length-1;while(k>1&&a[k-1]>c.s)k--;while(k<a.length-1&&a[k]<c.s)k++;c.k=k
    const s=Math.max(0,Math.min(1,(c.s-a[k-1])/Math.max(.001,a[k]-a[k-1]))),x0=f.p[2*k-2],z0=f.p[2*k-1],x1=f.p[2*k],z1=f.p[2*k+1];c.x=x0+(x1-x0)*s;c.z=z0+(z1-z0)*s;c.y=f.y??Y
    const alvo=Math.atan2(x1-x0,z1-z0);c.yaw=c.yaw==null?alvo:c.yaw+Math.atan2(Math.sin(alvo-c.yaw),Math.cos(alvo-c.yaw))*(c.vira??1)
  }
  const escolhe=(f,c)=>{
    if(!f.prox.length)return -1
    let soma=0;const w=f.prox.map(i=>{const g=F[i],fim=g.lig&&g.prox.length?F[g.prox[0]]:g,cheia=g.l.length&&g.l.at(-1).s<5||fim.l.length&&fim.l.at(-1).s<4.5;const k=(g.peso||.1)*(c.pesado&&fim.v<7.9?.02:1)*(cheia?.15:1);soma+=k;return k})
    let x=r()*soma;for(let i=0;i<w.length;i++)if((x-=w[i])<=0)return f.prox[i];return f.prox.at(-1)
  }
  function entra(c,f,s){c.f=f.i;c.s=s;c.k=1;c.nx=escolhe(f,c);let k=f.l.length;while(k&&f.l[k-1].s<s)k--;f.l.splice(k,0,c);c.vira=1;c.yaw=null;lugar(c)}
  // `faz(tipo)`: the rest of a car of that kind; in it, `L`, how long it is.
  function frota(quantos,sorteia){
    const total=ruas.reduce((a,f)=>a+f.len*f.peso,0)
    for(const f of ruas){
      if(f.len<9||fora(f.p[0],f.p[1]))continue
      const m=f.len*f.peso/total*quantos,k=Math.floor(m+r());for(let i=0;i<k;i++){const c=sorteia(f.v>=7.9,r);c.now=c.v=f.v*(.85+.25*r());entra(c,f,(i+.2+.6*r())/k*f.len);carros.push(c)}
    }
    for(const f of corredores)if(f.len>30&&!fora(f.p[0],f.p[1])&&r()<Math.min(1,f.len/(ctx.low?700:480))){const c=sorteia(true,r,false,true);c.now=c.v=f.v*(.9+.15*r());c.bus=true;entra(c,f,f.len*(.2+.6*r()));carros.push(c)}
    for(const f of F)if(f.volta)for(let s=8;s<f.len-8;s+=ctx.low?64:44){const c=sorteia(true,r,true);c.now=c.v=f.v*(.9+.2*r());entra(c,f,s+10*r());carros.push(c)}
    return carros
  }
  const livre=(f,s)=>f.l.every(o=>Math.abs(o.s-s)>13)
  // Lanes by the square of ground, to come back near by.
  const LADO=130,perto=new Map();if(raio)for(const f of ruas)if(f.len>14){const m=f.p.length>>2<<1,k=Math.floor(f.p[m]/LADO)+','+Math.floor(f.p[m+1]/LADO);if(!perto.has(k))perto.set(k,[]);perto.get(k).push(f)}
  function reaparece(c,eye){
    for(let k=0;k<9;k++){
      const a=r()*6.283,R=raio*(.42+.52*r()),l=perto.get(Math.floor((eye.x+R*Math.cos(a))/LADO)+','+Math.floor((eye.z+R*Math.sin(a))/LADO));if(!l)continue
      const f=l[Math.floor(r()*l.length)];if(r()*3>f.peso||c.pesado&&f.v<7.9)continue
      const s=f.len*(.15+.7*r()),i=Math.max(1,Math.min(f.p.length/2-1,Math.round(s/f.len*(f.p.length/2-1)))),D=(f.p[2*i]-eye.x)**2+(f.p[2*i+1]-eye.z)**2;if(D<130**2||D>raio*raio||!livre(f,s))continue
      entra(c,f,s);return true
    }
    return false
  }
  let vez=0
  function volta(c,eye){
    if(raio&&eye&&!c.bus)return reaparece(c,eye)
    if(c.bus){const f=corredores[Math.floor(r()*corredores.length)];if(!f||f.len<20||!livre(f,0)||eye&&(f.p[0]-eye.x)**2+(f.p[1]-eye.z)**2<120**2)return false;entra(c,f,0);return true}
    const casa=F[c.f];if(casa?.volta){if(livre(casa,0)){entra(c,casa,0);return true}return false}
    for(let k=0;k<6;k++){const l=k<4&&entradas.length?entradas:grandes,f=l[Math.floor(r()*l.length)];if(!f)continue;const s=l===entradas?0:r()*f.len,x=f.p[0],z=f.p[1];if(eye&&(x-eye.x)**2+(z-eye.z)**2<150**2||!livre(f,s)||c.pesado&&f.v<7.9)continue;entra(c,f,s);return true}
    return false
  }
  function sai(c){const l=F[c.f]?.l,i=l?l.indexOf(c):-1;if(i>=0)l.splice(i,1)}

  let t=0,antes=false
  function step(dt,agora,hero,eye,junk){
    t=agora
    // The moment it is shut, whatever stands in the middle is gone from there.
    const agora_=!!fechado();if(agora_&&!antes&&zona)for(const c of carros)if(!c.fora&&!F[c.f].volta&&(c.x-zona.x)**2+(c.z-zona.z)**2<(zona.r+9)**2){sai(c);c.fora=true;c.pausa=2+4*r();c.now=0;c.x=c.z=1e5}
    antes=agora_
    for(const c of carros){
      const longe=junk.has(c.id);if(longe&&!c.fora){sai(c);c.fora=true}else if(c.fora&&!longe&&(c.pausa=(c.pausa??0)-dt)<=0){if(volta(c,eye)){c.fora=false;c.now=0}else c.pausa=1.2}
    }
    if(raio&&eye)for(let k=0;k<10&&carros.length;k++){const c=carros[vez=(vez+1)%carros.length];if(c.bus||c.fora||junk.has(c.id))continue;const D=(c.x-eye.x)**2+(c.z-eye.z)**2;if(D>(raio+40)**2){const f=F[c.f],s=c.s,l=f.l;sai(c);if(!reaparece(c,eye)){let k=l.length;while(k&&l[k-1].s<s)k--;l.splice(k,0,c)}}}
    const corte=zona&&(fechado()||(t%GRANDE+GRANDE)%GRANDE>31&&(t%GRANDE+GRANDE)%GRANDE<GRANDE-2)
    for(const f of F){
      if(!f.l.length)continue
      const fila=f.l.length>1?f.l.slice():f.l,vermelho=f.g>=0?fase(f.g,t):'g'
      for(let i=0;i<fila.length;i++){
        const c=fila[i];if(c.parado)continue;let want=Math.min(c.v,f.v*1.15)
        // The one ahead: in this lane, or in those it is going into.
        let g=1e3,o=null
        if(i)o=fila[i-1],g=o.s-c.s-(o.L+c.L)/2
        else{let dist=f.len-c.s,x=c.nx;for(let k=0;k<3&&x>=0&&dist<34;k++){const h=F[x];if(h.l.length){o=h.l.at(-1);g=dist+o.s-(o.L+c.L)/2;break}dist+=h.len;x=h.prox[0]??-1}}
        if(g<34)want=Math.min(want,Math.max(0,(g-1.9)*.95))
        const fim=f.len-c.s-c.L/2
        // Not into a junction that there is no way out of.
        if(!i&&f.g>=0&&fim>-.4&&fim<16&&c.nx>=0){const h=F[c.nx],s=h.lig&&h.prox.length?F[h.prox[0]]:h,u=s.l.length?s.l.at(-1):null;if(u&&u.now<2.5&&u.s-u.L/2<Math.min(s.len-1,c.L+4))want=Math.min(want,Math.max(0,(fim-.6)*.9))}
        if(vermelho!=='g'&&fim>-.4&&fim<30&&(vermelho==='r'||fim>c.now*.9))want=Math.min(want,Math.max(0,(fim-.6)*.9))
        else if(f.g<0&&!f.lig&&f.grau>2&&fim<7){
          // No lights: whoever got there first goes, one road at a time.
          const n=nos.get(f.no);if(n&&n.f!==f.i&&n.ate>t&&(c.espera=(c.espera??0)+dt)<5)want=Math.min(want,Math.max(0,(fim-.4)*1.1));else{if(!n)nos.set(f.no,{f:f.i,ate:t+1.7});else{n.f=f.i;n.ate=t+1.7}c.espera=0}
        }
        if(corte&&!f.volta){const dx=zona.x-c.x,dz=zona.z-c.z,D=dx*dx+dz*dz;if(D>zona.r**2&&D<50**2){const a=dx*Math.sin(c.yaw)+dz*Math.cos(c.yaw),h=zona.r**2-(D-a*a);if(a>0&&h>0){const g=a-Math.sqrt(h)-c.L/2-.6;if(g<28)want=Math.min(want,Math.max(0,g*.9))}}}
        // They brake for people, and for a hero.
        if(c.gente!=null&&(c.espera_=(c.espera_??0)+dt)<9)want=Math.min(want,Math.max(0,(c.gente-1.1)*.8));else if(c.gente==null)c.espera_=0
        if(hero&&Math.abs(hero.y-c.y)<4){const dx=hero.x-c.x,dz=hero.z-c.z,fx=Math.sin(c.yaw),fz=Math.cos(c.yaw),a=dx*fx+dz*fz,s=Math.abs(dx*fz-dz*fx);if(a>0&&a<13+c.L/2&&s<2.1)want=0}
        c.now+=(want-c.now)*Math.min(1,(want<c.now?4.5:1.5)*dt);if(c.now<.02)c.now=0
        c.s+=c.now*dt;c.vira=Math.min(1,9*dt)
        let casa=f
        while(c.s>casa.len){
          if(c.nx<0){sai(c);c.fora=true;c.pausa=0;break}
          const h=F[c.nx];casa.l.splice(casa.l.indexOf(c),1);c.s-=casa.len;c.f=h.i;c.k=1;c.nx=escolhe(h,c);let k=h.l.length;while(k&&h.l[k-1].s<c.s)k--;h.l.splice(k,0,c);casa=h
        }
        if(!c.fora)lugar(c);else{c.x=1e5;c.z=1e5}
      }
    }
  }
  // Something that stands in a lane for a while, a fire engine at work: those
  // behind it wait, or were let by before.
  function trava(f,s,L){const o={s,L,now:0,v:0,parado:true};let k=f.l.length;while(k&&f.l[k-1].s<s)k--;f.l.splice(k,0,o);return ()=>{const i=f.l.indexOf(o);if(i>=0)f.l.splice(i,1)}}
  return {F,carros,frota,step,fase,semaforos,atravessa,trava,get t(){return t}}
}
