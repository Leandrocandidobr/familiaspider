// The three screens of the dashboard: what is about, how fast, how high.
// `info()`: {espaco, nome, v (metres a second), h (metres), yaw, x, z, pontos: [{x,z,cor}]}.
const {floor,round,min,max,hypot,atan2,sin,cos}=Math
export function telasDe(info,alcance=2600){
  let t=0
  return (x,w,h,i)=>{
    const o=info();if(!i)t+=.12;x.fillStyle='#0b1626';x.fillRect(0,0,w,h);const f=(s,k,y,c='#7ff0ff',al='left',px=w*.07)=>{x.font='800 '+floor(h*k)+'px "Barlow Condensed",sans-serif';x.fillStyle=c;x.textAlign=al;x.fillText(s,px,h*y)}
    if(i===0){
      const cx=w/2,cy=h*.55,R=h*.41;x.strokeStyle='#1f6f86';x.lineWidth=2;for(const k of [1,.66,.33]){x.beginPath();x.arc(cx,cy,R*k,0,7);x.stroke()}x.beginPath();x.moveTo(cx,cy);const g=t*2.2;x.lineTo(cx+cos(g)*R,cy+sin(g)*R);x.strokeStyle='#2fd0e8';x.lineWidth=3;x.stroke()
      x.fillStyle='#ffd23f';x.beginPath();x.moveTo(cx,cy-7);x.lineTo(cx+5,cy+6);x.lineTo(cx-5,cy+6);x.fill()
      for(const v of o.pontos){const dx=v.x-o.x,dz=v.z-o.z,d=hypot(dx,dz),r=R*min(1,d/(o.alcance??alcance)),q=atan2(dx,-dz)+o.yaw;x.fillStyle=v.cor??'#fff';x.beginPath();x.arc(cx+sin(q)*r,cy-cos(q)*r,5,0,7);x.fill()}
      f(o.nome,.13,.13,'#7ff0ff','center',cx)
    }else if(i===1){const v=o.v*3.6;f('VELOCIDADE',.17,.24);f(v<1e4?String(round(v)):round(v/1000).toLocaleString('pt-BR')+' mil',.44,.68,'#fff3dc');f('km/h',.17,.90,'#ffd23f')}
    else{const a=max(0,o.h),s=a<1000?[round(a),'m']:a<1e6?[(a/1000).toFixed(a<1e4?1:0).replace('.',','),'km']:[(a/1e6).toFixed(1).replace('.',','),'mil km'];f(o.espaco?'DISTÂNCIA':'ALTURA',.17,.24);f(String(s[0]),.44,.68,'#fff3dc');f(s[1],.17,.90,'#ffd23f')}
  }
}
