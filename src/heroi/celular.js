// The phone, on a long way down: out it comes, and a look at what they say.
import * as T from 'three'
import {ID} from './ossos.js'
export function celular({root}){
  let on=false,w=0,t=0,ar=0,quedas=0,feito=false,fone=null
  const p=new T.Vector3(),q=new T.Vector3(),m=new T.Matrix4(),up=new T.Vector3(0,1,0),pose={kind:'celular',u:0,side:1,w:0}
  function passo(dt,a,nao){
    const livre=!!a&&!nao&&(a.mode==='air'||a.mode==='jump')&&!a.dive&&!a.runWall&&!a.wall&&!a.move
    ar=livre?ar+dt:0;if(!livre)feito=false
    if(livre&&!on&&!feito&&ar>.9&&a.velocity.y<-9&&a.clearance>34){feito=true;on=(++quedas)%2===1;t=0}
    if(on&&(!livre||a.clearance<14))on=false
    t+=dt;w+=((on?1:0)-w)*(1-Math.exp(-dt*(on?7:15)));pose.w=w;pose.u=t%1;return w>.02?pose:null
  }
  function segura(c,player){
    if(w<.25){if(fone)fone.visible=false;return}
    if(!fone){
      fone=new T.Group();fone.name='celular';const box=(w,h,d,c)=>new T.Mesh(new T.BoxGeometry(w,h,d),new T.MeshBasicMaterial({color:c}))
      const back=box(.110,.216,.014,0xf2b632),face=box(.100,.206,.004,0x14141c),tela=box(.090,.190,.002,0xd6f3ff);face.position.z=.0066;tela.position.z=.0096
      const bar=box(.090,.026,.002,0xff4a62);bar.position.set(0,.082,.0114);const lens=box(.030,.030,.006,0x14141c);lens.position.set(-.032,.080,-.0096);fone.add(back,face,tela,bar,lens);fone.linhas=[]
      for(const [l,c] of [[.062,0xffffff],[.050,0x3fb4e8],[.066,0xffffff],[.042,0xffd23f],[.058,0x3fb4e8]]){const o=box(l,.018,.002,c);o.position.set((l-.078)/2*(c===0xffffff?1:-1),0,.0106);fone.add(o);fone.linhas.push(o)}
    }
    if(fone.parent!==root.parent)root.parent?.add(fone)
    p.copy(player.wrists[0]);q.copy(player.eyes);fone.scale.setScalar(Math.max(.72,player.tall));m.lookAt(q,p,up);fone.quaternion.setFromRotationMatrix(m);q.sub(p).normalize();fone.position.copy(p).addScaledVector(q,.03);fone.position.y+=.05
    const rola=t*.05+.034*Math.floor(t*1.6)+.034*Math.min(1,(t*1.6%1)*5)
    fone.linhas.forEach((l,i)=>{const y=(((i*.031+rola)%.155)+.155)%.155;l.position.y=-.082+y;l.scale.y=Math.min(1,Math.min(y,.146-y)/.012);l.visible=l.scale.y>.05});fone.visible=true
  }
  return {passo,segura}
}
