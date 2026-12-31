// Ships of others, about their business: they come down out of the sky to a
// free pad, stay a while, and are gone again.
import * as T from 'three'
const V=(...a)=>new T.Vector3(...a),{sin,cos,atan2,hypot,min,max,exp,pow,random,PI}=Math,suave=x=>{x=max(0,min(1,x));return x*x*(3-2*x)}
const CASCOS=[['argola','feira'],['besouro','outra'],['flecha','leandro'],['besouro','bruna'],['argola','outra'],['flecha','feira']]
export function trafego({cena,frota,po,som,leve}){
  const naves=[],e=new T.Euler(0,0,0,'YXZ'),q=new T.Quaternion(),a=V();let espera=2,abriu=false,qual=Math.floor(random()*6)
  const larga=n=>{if(n.pouso?.quem===n)n.pouso.quem=null;n.c.solta();naves.splice(naves.indexOf(n),1)}
  function nova(p,ja=false){const [m,cor]=CASCOS[qual++%CASCOS.length],c=frota.faz(m,cor),n={c,pouso:p,ato:ja?'chao':'vem',t:0,dura:ja?8+18*random():14+5*random(),w:p.sai!=null?p.sai+(random()-.5)*1.1:random()*6.283,yaw:0,h:0,lado:(random()-.5)*.8};p.quem=n;cena.add(c.g);naves.push(n);return n}
  // Those that only go by, over the roofs: one, or three together.
  let falta=1.5;const passam=[]
  function cruza(olho,ja,piso_){
    const w=random()*6.283,r=(random()-.5)*260,h=46+random()*120,v=62+random()*46,n=random()<.4&&!leve?3:1,[m,cor]=CASCOS[qual++%CASCOS.length],s0=ja?-300+600*random():-1500
    for(let i=0;i<n;i++){const c=frota.faz(m,cor);c.forca.value=.9;cena.add(c.g);passam.push({c,w,piso:piso_,x:olho.x,z:olho.z,r:r+(i?(i*2-3)*13:0),h:h-(i?3:0),v,s:s0-(i?13:0),t:random()*6})}
  }
  function voam(dt,olho,quantos,piso){
    falta-=dt;if(falta<=0&&passam.length<quantos){falta=5+9*random();cruza(olho,passam.jaFoi!==true,piso);passam.jaFoi=true}
    for(let i=passam.length-1;i>=0;i--){const o=passam[i],S=sin(o.w),C=cos(o.w);o.s+=o.v*dt;o.t+=dt;if(o.s>1700){o.c.solta();passam.splice(i,1);continue}o.c.g.position.set(o.x-S*o.s+C*o.r,o.piso+o.h+2.2*sin(o.t*.7),o.z-C*o.s-S*o.r);e.set(.03*sin(o.t*.9),o.w,.07*sin(o.t*.6));o.c.g.quaternion.setFromEuler(e)}
  }
  return {naves,passam,limpa(){falta=1.5;passam.jaFoi=false;for(const o of passam)o.c.solta();passam.length=0;abriu=false;espera=min(espera,2);for(const n of [...naves])larga(n)},
    // `pousos`: the pads there are; `olho`: the eye.
    passo(dt,pousos,olho,cor=0xd0d0dc,{most=leve?1:4,cheio=0,pare=false,ceu=0,piso=0}={}){
      if(ceu||passam.length)voam(dt,olho,pare?0:ceu,piso)
      const livres=pousos.filter(p=>!p.quem&&!p.meu);espera-=dt;if(!pare&&espera<=0&&livres.length&&naves.length<most){const ja=naves.length<cheio&&!abriu;espera=ja?0:(7+9*random())*4/max(4,most);nova(livres[Math.floor(random()*livres.length)],ja||naves.length===0&&random()<.7);if(naves.length>=cheio)abriu=true}
      for(const n of [...naves]){
        const {c,pouso:p}=n,meio=c.tam.y*.5+.55;n.t+=dt;let d=0,h=0,gas=.4,giro=0,tomba=0
        if(n.ato==='vem'){const k=min(1,n.t/n.dura),r=pow(1-k,2.3);d=1500*r;h=15+430*pow(r,.8);gas=.75-.4*k;tomba=-.12*(1-k)+.10*suave((k-.55)/.3)*(1-suave((k-.85)/.15));if(k>=1){n.ato='desce';n.t=0}}
        else if(n.ato==='desce'){const k=min(1,n.t/5);h=15*(1-suave(k))**1.4;gas=.55;if(h<8&&!leve&&random()<dt*16)po?.roda(a.set(p.x,p.y+.2,p.z),2,8,2.2,1.1,cor,.5);if(k>=1){n.ato='chao';n.t=0;n.dura=13+24*random();if(olho.distanceTo(c.g.position)<160)som('pousou')}}
        else if(n.ato==='chao'){gas=0;if(n.t>n.dura){n.ato='sobe';n.t=0;if(olho.distanceTo(c.g.position)<160)som('liga')}}
        else if(n.ato==='sobe'){const k=min(1,n.t/3.6);h=16*suave(k);gas=.8;if(p.sai!=null){n.w0??=n.w;n.w=n.w0+(p.sai+PI+n.lado-n.w0)*suave(k)}if(h<8&&!leve&&random()<dt*16)po?.roda(a.set(p.x,p.y+.2,p.z),2,9,2.2,1.1,cor,.5);if(k>=1){n.ato='vai';n.t=0;n.dura=13}}
        else{const k=min(1,n.t/n.dura),r=pow(k,2.5);d=-1900*r;h=16+620*pow(k,2);gas=1.1;tomba=.34*suave(k*4);if(k>=1){larga(n);continue}}
        const sx=sin(n.w),sz=cos(n.w);c.g.position.set(p.x+sx*d,p.y+meio+h,p.z+sz*d);
        // Its nose (-z) goes the way it goes; standing, as it came.
        e.set(tomba,n.w,.05*sin(n.t*1.3)*(h>1?1:0));c.g.quaternion.setFromEuler(e);c.forca.value+=(gas-c.forca.value)*(1-exp(-dt*3));c.fogo.visible=c.forca.value>.05
      }
    }}
}
