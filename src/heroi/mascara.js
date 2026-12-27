// The mask, a shell round their own head that comes with the body, pulled on
// from the crown to the chin; the hair is not seen under it.
const SEG=1.1,suave=x=>x*x*(3-2*x)
export function mascara(b,mat,dados){
  const m=dados.mascara;if(!m)return null
  const U=mat.uniforms;let k=0,quer=false,moving=false,pisca=2.4,t=0,aperta=0;const pose={kind:'mascara',u:0,side:1,w:1}
  const mostra=()=>{const q=1-(1-k)**1.7;U.mascara.value.set(m.alto+(m.baixo-m.alto)*q,k>0?1:0,m.alto*(1-q**5)*1.02-.05,0)}
  return {
    poe(on,rapido){quer=on;if(rapido){k=on?1:0;moving=false}else moving=k!==(on?1:0);mostra()},at(v){k=v;moving=false;mostra()},get moving(){return moving},
    get pose(){if(!moving)return null;pose.u=1-(1-k)**1.7;pose.w=Math.min(1,Math.min(k,1-k)*7+.05);return pose},
    passo(dt,v){t+=dt;if(moving){k=Math.max(0,Math.min(1,k+(quer?1:-1)*dt/SEG));if(k===(quer?1:0))moving=false;mostra()}
      if(k>0){pisca-=dt;if(pisca<-.16)pisca=1.8+3.6*((t*7.31)%1);aperta+=(Math.min(1,Math.max(0,(v-22)/26))-aperta)*Math.min(1,dt*5);U.lente.value.set(pisca<0?Math.sin(Math.PI*Math.min(1,-pisca/.16)):0,aperta)}}
  }
}
