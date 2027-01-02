// What those who are not robots do (bichos.js). Out of the saucer come
// Verdinho, who keeps his distance and thinks sparks at you; Polvinho, here
// and gone and then behind you; and Brutão, who puts his head down and runs.
// The saucer has a cow. And now and then one of the villains comes to town,
// with a name, a bar, and three tricks taken in turn: each shows what is
// coming, and leaves a moment after it to strike back.
import * as T from 'three'
import {nave as pecas,vaca as rez,cubo,ponta} from './bichos.js'
import {luta} from './novatos-luta.js'

const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z),up=V(0,1,0),G=23.5
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)),rnd=(a,b)=>a+(b-a)*Math.random()
export const ALIENS=['verde','polvo','bruto']
export const VILOES={
  apagao:{nome:'Apagão',hp:92,size:1.24,cor:0x59d6ff,diz:'Vou apagar a cidade toda!'},
  vespa:{nome:'Rainha Vespa',hp:80,size:1.2,cor:0xffc21f,diz:'Bzzz! A cidade agora é minha!'},
  fantasma:{nome:'Fantasma',hp:80,size:1.2,cor:0x9a5ae8,diz:'Buuu! Adivinha qual sou eu?'},
  magnetao:{nome:'Magnetão',hp:104,size:1.30,cor:0xd8322a,diz:'Tudo que é de ferro agora é meu!'},
  nevasca:{nome:'Dona Nevasca',hp:90,size:1.2,cor:0x7fc8f4,diz:'Acabou o calor! Vou congelar tudo!'},
  // Of the arena only.
  rei:{nome:'Rei Sucata',hp:185,size:2.15,cor:0xff8a2a,diz:'Eu sou o REI SUCATA! Quem ousa entrar na minha arena?',cai:'Minha coroa! Amassaram a minha coroa!'},
  // The four who came last (novatos.js, novatos-luta.js).
  rojao:{nome:'Capitão Rojão',hp:90,size:1.26,cor:0xffb030,diz:'Hoje é São João! O ano INTEIRO!',cai:'Fui! Virei foguete!'},
  enchente:{nome:'Dona Enchente',hp:86,size:1.18,cor:0x58c4ee,diz:'Choveu, alagou! Cadê o seu guarda-chuva?',cai:'Abriu o sol! Que seca!'},
  tatu:{nome:'Tatu-Tanque',hp:106,size:1.36,cor:0xa3b063,diz:'Sai da frente que o tanque sou eu!',cai:'Vou voltar pro meu buraco!'},
  carrapicho:{nome:'Zé Carrapicho',hp:94,size:1.30,cor:0x86c662,diz:'Grudou em mim, não solta mais!',cai:'Arrancaram meus espinhos!'}
}
// In the order they turn up in the street.
export const RUA=['rojao','apagao','enchente','vespa','tatu','fantasma','carrapicho','magnetao','nevasca']
// How they are heard when they come, and where they go to when they have had
// enough blows on end.
const VEM={apagao:'thunder',vespa:'zumbido',magnetao:'ima',nevasca:'neve',rei:'roar',rojao:'rojao',enchente:'ondona',tatu:'cava',carrapicho:'assobio'},SAI={apagao:['some',.2,'psi'],magnetao:['repele',0,'ima'],nevasca:['repele',0,'cristal'],rei:['repele',0,'roar'],rojao:['repele',0,'estouro'],enchente:['repele',0,'agua'],tatu:['cava',0,'cava'],carrapicho:['repele',0,'espeta']}
const HP={verde:3.4,polvo:4,bruto:11},TAM={verde:.98,polvo:1.05,bruto:1.42},COR={verde:0x7bd84f,polvo:0xb25be6,bruto:0xe8733a}

export function invasores(ctx,o){
  const {motor,suit,foes,sparks,play,flash,pop,tell,feel,recruit,middle,alive,prey,herois,slide,scatter,barra,fx}=o
  const a=V(),b=V(),c=V(),d=V(),e=V()
  let t=0
  const olha=(f,q,dt,k=9)=>{const w=Math.atan2(q.x-f.p.x,q.z-f.p.z);f.yaw+=Math.atan2(Math.sin(w-f.yaw),Math.cos(w-f.yaw))*Math.min(1,k*dt)}
  const chao=(x,y,z,l=4)=>motor.below(x,y,z,l)
  // Whether it came to `x` seconds of what it is doing on this tick, once.
  const cruza=(f,x,dt)=>f.age>x-1e-6&&f.age-dt<=x-1e-6
  // The sweep of an arm, about the height of the chest.
  const arco=(f,{tam=1.25,...x}={})=>{middle(f,a);a.y+=.12*f.size;fx?.arco(a,f.yaw,tam*f.size,{tomba:.28,...x})}
  const nuvem=(p,k=1)=>ctx.quebra?.nuvem?.(p.clone(),k,.8,V(0,1,0),.5)
  // Nearer or farther to keep between `perto` and `longe`, round to one side.
  function passeia(f,dt,q,perto,longe,v,lado=.9){
    d.subVectors(q,f.p);const flat=Math.hypot(d.x,d.z)||1,go=flat>longe?v:flat<perto?-v*.8:0
    f.v.x=d.x/flat*go+d.z/flat*f.flip*lado;f.v.z=d.z/flat*go-d.x/flat*f.flip*lado
    for(const g of foes)if(g!==f&&!g.giant&&alive(g)){a.subVectors(f.p,g.p).setY(0);const l=a.length();if(l<1.8&&l>.01)f.v.addScaledVector(a,(1.8-l)*2.4/l)}
    a.copy(f.p).addScaledVector(f.v,.3);if(!f.air&&!chao(a.x,f.p.y+.6,a.z,1.5)){f.v.x=f.v.z=0;f.flip*=-1}
    return flat
  }
  const ve=(f,q)=>!motor.geo.occluded(middle(f,a),b.copy(q).setY(q.y+1))
  function atira(f,q,v,cor,abre=0,de=0){
    middle(f,a);a.y+=de;b.copy(q).y+=.95;b.sub(a).normalize();if(abre)b.applyAxisAngle(up,abre)
    a.addScaledVector(b,.5*f.size);sparks.push({p:a.clone(),v:b.clone().multiplyScalar(v),age:0,cor,said:!!f.junto})
  }
  // A clear place `r` from the hero, first straight behind them.
  function atras(q,yaw,r,out){
    for(let i=0;i<14;i++){
      const w=yaw+Math.PI+(i%2?1:-1)*.38*Math.ceil(i/2),x=q.x+Math.sin(w)*r,z=q.z+Math.cos(w)*r,u=chao(x,q.y+1.4,z,3)
      if(u&&motor.clear(x,u.y+.02,z)&&!motor.geo.occluded(a.set(q.x,q.y+1,q.z),b.set(x,u.y+1,z)))return out.set(x,u.y,z)
    }
    return null
  }
  const pluf=(f,cor=[1.5,.6,2])=>{middle(f,a);suit.ring(a.clone(),1.5*f.size,.28,cor,false,V(0,0,1));suit.ring(a.clone().setY(f.p.y+.1),1.7*f.size,.3,cor);nuvem(a,.7*f.size)}

  // --- Lightning out of the sky, and round a hand ------------------------------
  const RAIOS=ctx.low?60:110
  const linha=new T.InstancedMesh(new T.CylinderGeometry(1,1,1,5,1,true).translate(0,.5,0),new T.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.95,blending:T.AdditiveBlending,depthWrite:false,toneMapped:false}),RAIOS)
  linha.setColorAt(0,new T.Color(1,1,1));linha.name='Relâmpago';linha.frustumCulled=false;linha.count=0;linha.visible=false;linha.castShadow=false;linha.userData.dynamic=true;linha.renderOrder=3;ctx.scene.add(linha)
  const riscos=[]
  function relampago(from,to,grosso=.09,vida=.2,cor=0x9ae6ff){
    const n=Math.max(3,Math.min(12,Math.round(from.distanceTo(to)/1.6))),pts=[from.clone()]
    for(let i=1;i<n;i++){const p=from.clone().lerp(to,i/n),k=.35+.05*from.distanceTo(to);p.x+=rnd(-k,k)*.6;p.z+=rnd(-k,k)*.6;p.y+=rnd(-k,k)*.3;pts.push(p)}
    pts.push(to.clone());riscos.push({pts,age:0,vida,grosso,cor:new T.Color(cor)});if(riscos.length>14)riscos.shift()
  }
  // Marks on the ground, and what falls there when they have closed.
  const marcas=[]
  function marca(p,tempo,raio,cor,cai){marcas.push({p:p.clone(),t:0,tempo,raio,cor,cai,pulso:0})}

  // --- The three of the saucer ---------------------------------------------------
  const regras={
    verde(f,dt,hunted,q){
      if(f.air)f.v.y-=G*dt
      f.v.x=f.v.z=0;olha(f,q,dt,8)
      if(f.mode==='stand'){
        const flat=passeia(f,dt,q,5.5,10,3.7,1.4);f.wait-=dt
        // Light on his feet.
        if(!f.air&&Math.hypot(f.v.x,f.v.z)>1&&Math.random()<dt*1.6){f.v.y=6.4;f.air=true}
        if(f.wait<=0&&flat<24&&ve(f,q)&&sparks.length<8){f.mode='wind';f.age=0;play('psi')}
      }else if(f.mode==='wind'){
        if(Math.floor(f.age*8)!==Math.floor((f.age-dt)*8)){a.copy(f.p).y+=1.95*f.size;suit.ring(a.clone(),.9-.9*f.age,.18,[1.1,2,.5],false,V(0,0,1))}
        if(f.age>.68){f.mode='punch';f.age=0;atira(f,q,12.5,0x9aff5a,0,.7*f.size);play('zap')}
      }else if(f.age>.45){f.mode='stand';f.wait=rnd(1.5,3)}
      slide(f,dt)
    },
    polvo(f,dt,hunted,q){
      if(f.air)f.v.y-=G*dt
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;olha(f,q,dt,8)
      if(f.mode==='stand'){
        passeia(f,dt,q,2.4,3.6,3.3,.8);f.wait-=dt;f.pulo=(f.pulo??rnd(1.2,2.6))-dt
        if(f.pulo<=0&&far<18&&far>2.2){f.mode='wind';f.age=0;f.vai=true;play('pluf')}
        else if(f.wait<=0&&far<2.6*f.size){f.mode='wind';f.age=0;f.vai=false;play('alert')}
      }else if(f.mode==='wind'&&f.vai){
        // Gone in a puff, and there is somebody behind you.
        const some=clamp(1-f.age/.22,0,1),vem=clamp((f.age-.42)/.18,0,1);f.some=f.age<.42?some:vem
        if(cruza(f,.22,dt))pluf(f)
        if(cruza(f,.42,dt)){const p=atras(q,hunted.motor.yaw??0,2.3,c);if(p){f.p.copy(p);f.yaw=Math.atan2(q.x-p.x,q.z-p.z)}f.air=false;f.v.set(0,0,0);pluf(f);play('pluf')}
        if(f.age>1.05){f.some=1;f.vai=false;f.mode='punch';f.age=0;f.pulo=rnd(2.6,4.4);play('swish',.7);arco(f,{cor:0xb25be6});arco(f,{cor:0xf2a9ff,lado:-1,tomba:-.5,espera:.08});if(f.p.distanceTo(q)<2.7)hunted.struck(f,d.subVectors(q,f.p).setY(0).normalize().clone())}
      }else if(f.mode==='wind'){if(f.age>.6){f.mode='punch';f.age=0;play('swish',.7);arco(f,{cor:0xb25be6,lado:Math.random()<.5?1:-1});if(far<2.4*f.size)hunted.struck(f,d.subVectors(q,f.p).setY(0).normalize().clone())}}
      else if(f.age>.55){f.mode='stand';f.wait=rnd(1.2,2.4)}
      slide(f,dt)
    },
    bruto(f,dt,hunted,q){
      if(f.air)f.v.y-=G*dt
      d.subVectors(q,f.p);const far=d.length(),flat=Math.hypot(d.x,d.z)||1,dy=Math.abs(d.y)
      f.v.x=f.v.z=0
      if(f.mode==='stand'){
        olha(f,q,dt,5);passeia(f,dt,q,2.2,2.6,2.5,.3);f.wait-=dt
        if(f.wait<=0&&dy<2.5&&flat<17){f.mode='wind';f.age=0;f.corre=flat>3.4;play('bufa')}
      }else if(f.mode==='wind'){
        olha(f,q,dt,f.age<.75?7:0)
        // Pawing the ground.
        if(f.corre&&Math.floor(f.age*3.4)!==Math.floor((f.age-dt)*3.4)){a.set(f.p.x-Math.sin(f.yaw)*.7,f.p.y,f.p.z-Math.cos(f.yaw)*.7);suit.shatter(a,4,2.6,f.p.y);nuvem(a,.6);play('hit',.35)}
        if(f.age>(f.corre?.95:.62)){
          f.mode='punch';f.age=0;f.bateu=false;if(!f.corre)arco(f,{cor:0x3fb7a8,tam:1.3,tomba:1.45})
          if(!f.corre){b.copy(f.p).addScaledVector(c.set(Math.sin(f.yaw),0,Math.cos(f.yaw)),1.3*f.size);suit.ring(b.clone().setY(f.p.y+.08),3.1,.4,[1.8,1,.4]);suit.racha?.(b,1.6,up,6);suit.shatter(b,8,4,f.p.y);play('quake',.7);feel?.(true);for(const h of herois())if(h.motor.position.distanceTo(b)<2.9){d.subVectors(h.motor.position,f.p).setY(0).normalize();h.harm(7,d.clone())}}
          else play('swish',.4)
        }
      }else if(f.corre){
        // Head down, straight on; no turning now.
        const v=15.5*clamp(f.age/.16,.3,1)*clamp((1.15-f.age)/.2,0,1);f.v.x=Math.sin(f.yaw)*v;f.v.z=Math.cos(f.yaw)*v
        a.copy(f.p).addScaledVector(f.v,.12);if(!chao(a.x,f.p.y+.8,a.z,2.4)){f.v.x=f.v.z=0;f.age=Math.max(f.age,1.15)}
        if(!f.bateu)for(const h of herois())if(h.motor.position.distanceTo(f.p)<1.75&&f.age<1.1){f.bateu=true;h.harm(10,d.set(Math.sin(f.yaw),0,Math.cos(f.yaw)).clone());play('heavy');middle(f,a);flash(a,.8)}
        const met=slide(f,dt)
        if(met.slammed>8){
          // A wall. It always gets him.
          middle(f,a);flash(a,1.1);pop(a,'TOIN!');play('heavy');play('quake',.7);feel?.(true);b.copy(f.p).addScaledVector(c.set(Math.sin(f.yaw),0,Math.cos(f.yaw)),.9);b.y+=1.3;suit.racha?.(b,1.5,c.clone().negate(),7);suit.shatter(b,9,4.5,f.p.y)
          f.mode='reel';f.wait=2.4;f.age=0;f.hp-=1.5;f.v.set(-Math.sin(f.yaw)*4,3,-Math.cos(f.yaw)*4);f.air=true;f.corre=false;f.tonto=2.4;return
        }
        if(f.age>1.5){f.mode='stand';f.corre=false;f.wait=rnd(1.2,2.2)}
        return
      }else if(f.age>.8){f.mode='stand';f.wait=rnd(1.2,2.2)}
      slide(f,dt)
    },
    // --- The villains ----------------------------------------------------------
    apagao(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      const T0=f.ato
      if(Math.random()<dt*5){middle(f,a);b.copy(a).add(c.set(rnd(-1,1),rnd(-1,1.1),rnd(-1,1)).multiplyScalar(.9));relampago(a.add(c.set(rnd(-.2,.2),rnd(-.4,.4),rnd(-.2,.2))),b,.02,.12)}
      if(!T0){
        olha(f,q,dt,9);passeia(f,dt,q,5,8.5,4.6,1.7);f.mode='stand';f.wait-=dt
        if(f.wait<=0&&far<30){f.vez=(f.vez??-1)+1;f.ato=['raios','some','temporal'][f.vez%3];f.age=0;f.mode='wind';play(f.ato==='temporal'?'thunder':'psi')}
      }else if(T0==='raios'){
        olha(f,q,dt,10)
        if(f.age<.62){f.mode='wind';if(Math.floor(f.age*10)!==Math.floor((f.age-dt)*10)){middle(f,a);a.y+=1.25*f.size;suit.ring(a.clone(),1.1*(1-f.age),.16,[.6,1.6,2.4],false,V(0,0,1))}}
        else{f.mode='punch';const n=Math.floor((f.age-.62)/.17);if(n!==f.n&&n<4){f.n=n;for(const s of n%2?[-.13,.13]:[0])atira(f,q,16.5,0x59d6ff,s,.25);play('zap');middle(f,a);b.copy(q).y+=1;b.lerp(a,.72);relampago(a.clone(),b.clone(),.035,.12)}}
        if(f.age>2)fecha(f,1.1)
      }else if(T0==='some'){
        if(f.age<.34){f.mode='wind';olha(f,q,dt,10)}
        if(cruza(f,.34,dt)){middle(f,a);const de=a.clone(),p=atras(q,hunted.motor.yaw??0,2.5,c);if(p){f.p.copy(p);f.air=false}middle(f,a);relampago(de,a.clone(),.12,.28);relampago(de,a.clone(),.06,.34);suit.ring(de,2,.3,[.6,1.6,2.4],false,V(0,0,1));suit.ring(a.clone(),2.2,.3,[.6,1.6,2.4],false,V(0,0,1));play('zap');play('thunder')}
        if(f.age>=.34){olha(f,q,dt,14);f.mode=f.age<.95?'wind':'punch'}
        if(cruza(f,.98,dt)){play('swish',.5);arco(f,{cor:0x59d6ff});arco(f,{cor:0xeafcff,lado:-1,espera:.10,tomba:.5});if(f.p.distanceTo(q)<3){hunted.harm(8,d.subVectors(q,f.p).setY(0).normalize().clone());middle(f,a);b.copy(q).y+=1;relampago(a.clone(),b.clone(),.08,.2);play('heavy')}}
        if(f.age>2)fecha(f,1.2)
      }else{
        // Three marks on the street; it is best not to stand on them.
        f.mode='wind';olha(f,q,dt,6);middle(f,a);a.y+=1.3*f.size;if(Math.random()<dt*20)relampago(a.clone(),b.copy(a).add(c.set(rnd(-2,2),rnd(1,6),rnd(-2,2))).clone(),.03,.12)
        const n=Math.floor((f.age-.35)/.42)
        if(n>=0&&n<4&&n!==f.n){f.n=n;const v=hunted.motor.velocity;const x=q.x+(v?.x??0)*.35+rnd(-1,1)*(n?1.6:0),z=q.z+(v?.z??0)*.35+rnd(-1,1)*(n?1.6:0),u=chao(x,q.y+1.5,z,30);if(u)marca(b.set(x,u.y,z),.95,2,[.5,1.5,2.4],p=>{relampago(c.copy(p).setY(p.y+34).clone(),p,.20,.3);relampago(c.copy(p).setY(p.y+34).clone(),p,.09,.36);play('thunder');suit.racha?.(p,1.5,up,6);explode(p,2.1,7,'BZZZT!')})}
        if(f.age>2.9)fecha(f,1.4)
      }
      slide(f,dt)
    },
    vespa(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.air=true
      f.zum=(f.zum??0)-dt;if(f.zum<=0){f.zum=.85;play('zumbido',clamp(1.2-far/22,.1,1))}
      if(f.hp<f.cheio*.6&&!f.chamou1||f.hp<f.cheio*.3&&!f.chamou2){
        if(f.chamou1)f.chamou2=true;f.chamou1=true;middle(f,a);pop(a,'ABELHAS!');play('alert');pluf(f,[2,1.5,.3])
        if(!f.remote)for(const s of [-1,1]){const r=recruit(c.set(f.p.x+s*1.6,f.p.y+.8,f.p.z),null,false,'voador');for(const [k,x] of [['skin',0xffc21f],['hair',0x241a26],['top',0xffc21f],['legs',0x241a26],['shoes',0x241a26]])r.colours[k].set(x);r.hp=2;r.size=1}
      }
      if(!f.ato){
        f.orbit+=dt*.85*f.flip;f.mode='stand';olha(f,q,dt,8)
        c.set(q.x+Math.sin(f.orbit)*6.6,q.y+2.7+.5*Math.sin(t*1.9),q.z+Math.cos(f.orbit)*6.6);voa(f,dt,c,5.5,11);f.wait-=dt
        if(f.wait<=0&&far<26){f.vez=(f.vez??-1)+1;f.ato=['ferrao','mergulho'][f.vez%2];f.age=0;f.n=-1;play('alert')}
      }else if(f.ato==='ferrao'){
        olha(f,q,dt,10);f.v.multiplyScalar(Math.exp(-5*dt));anda(f,dt);f.mode=f.age<.5?'wind':'punch'
        const n=Math.floor((f.age-.5)/.2);if(n>=0&&n<4&&n!==f.n){f.n=n;for(const s of n%2?[-.17,.17]:[0])atira(f,q,14,0xffc21f,s,-.3);play('zap')}
        if(f.age>1.5)fecha(f,1.3)
      }else{
        // Up a little; and down at whoever is there, right through.
        if(f.age<.6){f.mode='wind';olha(f,q,dt,12);c.copy(f.p).y=q.y+4.6;voa(f,dt,c,5,8);f.para=null}
        else if(f.age<1.25){
          if(!f.para){f.para=d.copy(q).setY(q.y+.5).sub(f.p).normalize().clone();play('voa')}
          f.mode='punch';f.v.copy(f.para).multiplyScalar(21);if(motor.below(f.p.x,f.p.y+.4,f.p.z,.7)&&f.v.y<0){f.para.y=.02;f.v.y=0}anda(f,dt)
          if(f.p.distanceTo(q)<1.8&&!f.bateu){f.bateu=true;hunted.harm(8,d.copy(f.para).setY(0).normalize().clone());play('heavy')}
        }else{f.mode='stand';f.v.multiplyScalar(Math.exp(-5*dt));anda(f,dt);if(f.age>2.3){f.bateu=false;fecha(f,1)}}
      }
    },
    fantasma(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      if(f.copia&&(!f.dono||f.dono.mode==='gone'||f.dono.mode==='reel')){fumaca(f);return}
      if(!f.ato){
        olha(f,q,dt,8);passeia(f,dt,q,4,6.5,3.6,2);f.mode='stand';f.wait-=dt;f.some=Math.min(1,(f.some??1)+4*dt)
        if(!f.copia&&f.wait<=0&&far<28){f.vez=(f.vez??-1)+1;f.ato=['copias','buu','copias','cartas'][f.vez%4];f.age=0;f.n=-1;f.mode='wind';play('risada')}
      }else if(f.ato==='copias'){
        // Three round the hero, and only one is worth hitting.
        if(!f.copia&&cruza(f,.25,dt)){
          pluf(f);const w0=rnd(0,6.283),vagas=[0,1,2].map(i=>w0+i*2.094).sort(()=>Math.random()-.5),achou=[]
          for(const w of vagas){for(const r of [5.2,4,3]){const x=q.x+Math.sin(w)*r,z=q.z+Math.cos(w)*r,u=chao(x,q.y+1.4,z,3);if(u&&motor.clear(x,u.y+.02,z)){achou.push(V(x,u.y,z));break}}}
          if(achou.length){f.p.copy(achou[0]);f.air=false;for(const p of achou.slice(1)){const g=recruit(p,null,false,'fantasma');Object.assign(g,{copia:true,dono:f,hp:.1,size:f.size,ato:'copias',age:.25,mode:'wind',yaw:f.yaw,boss:false,vilao:null})}}
          for(const g of foes)if(g.kind==='fantasma'&&alive(g)){pluf(g);g.some=.1}
        }
        if(f.age>.25)f.some=Math.min(1,(f.some??1)+5*dt)
        olha(f,q,dt,10)
        // All of them come on at once.
        if(f.age<1.6)f.mode='wind';else{f.mode='punch';const v=f.age<2.2?9.5:0;d.subVectors(q,f.p).setY(0);const l=d.length()||1;if(l>1.2){f.v.x=d.x/l*v;f.v.z=d.z/l*v}
          if(l<1.7&&!f.bateu&&f.age<2.2){f.bateu=true;if(f.copia){pluf(f);fumaca(f);return}hunted.struck(f,d.normalize().clone());play('swish',.6);arco(f,{cor:0x9a5ae8})}}
        if(f.age>2.9){f.bateu=false;if(f.copia){fumaca(f);return}fecha(f,1.6)}
      }else if(f.ato==='buu'){
        if(f.age<.9)f.some=Math.max(0,1-f.age*5)
        if(cruza(f,.2,dt))pluf(f)
        if(cruza(f,.9,dt)){const p=atras(q,hunted.motor.yaw??0,2.1,c);if(p){f.p.copy(p);f.air=false}f.yaw=Math.atan2(q.x-f.p.x,q.z-f.p.z);pluf(f);play('buu')}
        if(f.age>=.9){f.some=Math.min(1,(f.some??0)+7*dt);olha(f,q,dt,12);f.mode=f.age<1.5?'wind':'punch'}else f.mode='wind'
        if(cruza(f,1.5,dt)){arco(f,{cor:0x9a5ae8,tam:1.5});arco(f,{cor:0xc9ff5a,lado:-1,tam:1.3,tomba:-.4,espera:.06});middle(f,a);pop(a,'BUUU!');if(f.p.distanceTo(q)<2.8)hunted.struck(f,d.subVectors(q,f.p).setY(0).normalize().clone())}
        if(f.age>2.6)fecha(f,1.2)
      }else{
        // A hand of cards.
        olha(f,q,dt,10);f.mode=f.age<.55?'wind':'punch';const n=Math.floor((f.age-.55)/.16);if(n>=0&&n<5&&n!==f.n){f.n=n;atira(f,q,13.5,0xc9ff5a,(n-2)*.13,.3);play('swish',1.4)}
        if(f.age>1.9)fecha(f,1.3)
      }
      slide(f,dt)
    },
    magnetao(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      if(!f.ato){
        olha(f,q,dt,7);passeia(f,dt,q,3.6,6.8,3.4,1);f.mode='stand';f.wait-=dt
        if(f.wait<=0&&far<32){f.vez=(f.vez??-1)+1;f.ato=['puxa','sucata','parafusos'][f.vez%3];f.age=0;f.n=-1;f.mode='wind';play(f.ato==='parafusos'?'alert':'ima')}
      }else if(f.ato==='puxa'){
        // Whoever is near comes to him by jerks, unless they are quick; and he claps.
        olha(f,q,dt,10);f.mode=f.age<2.05?'wind':'punch'
        if(f.age<2.05&&Math.floor(f.age*8)!==Math.floor((f.age-dt)*8)){middle(f,a);a.y+=.7*f.size;b.copy(q).y+=1;c.subVectors(b,a).normalize();suit.ring(a.clone().addScaledVector(c,.8+far*(1-(f.age*1.6)%1)),1.25,.28,[2,.7,.5],false,c.clone())}
        const n=Math.floor((f.age-.55)/.45);if(n>=0&&n<3&&n!==f.n){f.n=n;play('ima');for(const h of herois()){d.subVectors(f.p,h.motor.position);const l=d.length();if(l>2.2&&l<18&&h.puxa&&!motor.geo.occluded(middle(f,a),b.copy(h.motor.position).setY(h.motor.position.y+1))){d.normalize();const k=Math.min(11,4+l*.62);h.puxa(d.x*k,3.2+Math.max(0,d.y*6),d.z*k)}}}
        if(cruza(f,2.1,dt)){middle(f,a);a.addScaledVector(c.set(Math.sin(f.yaw),0,Math.cos(f.yaw)),1.1);arco(f,{cor:0xff5a3a,tam:1.5});arco(f,{cor:0xc4ccd6,tam:1.5,lado:-1});play('clang');play('quake',.5);flash(a,.8);pop(a,'CLANG!');suit.ring(a.clone(),2.6,.3,[2,1.6,.6],false,c.clone());feel?.(true);for(const h of herois())if(h.motor.position.distanceTo(f.p)<3.1)h.harm(9,d.subVectors(h.motor.position,f.p).setY(0).normalize().clone())}
        if(f.age>3.1)fecha(f,1.4)
      }else if(f.ato==='sucata'){
        // Scrap, called down on marks. (Of a mission it may be cars: `joga`.)
        f.mode=f.age<2.5?'wind':'stand';olha(f,q,dt,5);const n=Math.floor((f.age-.40)/.40)
        if(n>=0&&n<5&&n!==f.n){f.n=n;const v=hunted.motor.velocity,k=n?2.0:.2,x=q.x+(v?.x??0)*.42+rnd(-k,k),z=q.z+(v?.z??0)*.42+rnd(-k,k),u=chao(x,q.y+1.5,z,30)
          if(u){const p=V(x,u.y,z),T0=1.1;play('desce');if(!f.joga?.(p,T0))cai(p,T0);marca(p,T0,2.1,[2,.9,.4],p=>{play('scrap');suit.racha?.(p,1.5,up,6);suit.shatter(p,10,5,p.y);nuvem(p,1.1);explode(p,2.2,7,['PÁ!','CRÁS!','TUM!'][n%3])})}}
        if(f.age>3.3)fecha(f,1.4)
      }else if(f.ato==='parafusos'){
        olha(f,q,dt,9);f.mode=f.age<.6?'wind':'punch';const n=Math.floor((f.age-.6)/.30);if(n>=0&&n<3&&n!==f.n){f.n=n;for(const s of n%2?[-.22,0,.22]:[-.11,.11])atira(f,q,15,0xd6dde6,s,.3);play('ferro')}
        if(f.age>2.1)fecha(f,1.3)
      }else repele(f,dt,[2,.8,.5],'REPELE!')
      slide(f,dt)
    },
    nevasca(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      f.rastro=(f.rastro??0)-dt
      if(!f.ato){
        // She never walks: she skates round.
        olha(f,q,dt,8);passeia(f,dt,q,5,8.5,6.4,4.6);f.mode='stand';f.wait-=dt
        if(f.rastro<=0&&!f.air){f.rastro=.16;suit.ring(f.p.clone().setY(f.p.y+.06),.75,.34,[.7,1.5,2.1])}
        if(f.wait<=0&&far<30){f.vez=(f.vez??-1)+1;f.ato=['bolas','gelo','pirueta'][f.vez%3];f.age=0;f.n=-1;f.mode='wind';play(f.ato==='bolas'?'risada':'cristal')}
      }else if(f.ato==='bolas'){
        olha(f,q,dt,10);f.mode=f.age<.5?'wind':'punch';const n=Math.floor((f.age-.5)/.17);if(n>=0&&n<7&&n!==f.n){f.n=n;atira(f,q,14,0xe6f6ff,(n-3)*.085,.35);play('neve')}
        if(f.age>2.2)fecha(f,1.2)
      }else if(f.ato==='gelo'){
        // A line over the ground, and teeth of ice along it.
        if(f.age<.75){f.mode='wind';if(f.age<.45||!f.para){olha(f,q,dt,12);f.para=(f.para??V()).set(q.x-f.p.x,0,q.z-f.p.z).normalize()}
          const n=Math.floor(f.age/.075);if(n!==f.m){f.m=n;b.copy(f.p).addScaledVector(f.para,1.5+1.5*(n%10));const u=chao(b.x,f.p.y+1.4,b.z,3);if(u)suit.ring(V(b.x,u.y+.07,b.z),1.0,.5,[.6,1.6,2.4])}}
        else{f.mode='punch';const n=Math.floor((f.age-.75)/.075);if(n>=0&&n<10&&n!==f.n){f.n=n;b.copy(f.p).addScaledVector(f.para,1.5+1.5*n);const u=chao(b.x,f.p.y+1.4,b.z,3)
          if(u&&!motor.geo.occluded(a.copy(f.p).setY(f.p.y+1),c.set(b.x,u.y+1,b.z))){const p=V(b.x,u.y,b.z);brota(p,Math.atan2(f.para.x,f.para.z),.85+.03*n);play('cristal',.7);if(n%2===0)suit.shatter(p,4,3.4,p.y);for(const h of herois())if(Math.hypot(h.motor.position.x-p.x,h.motor.position.z-p.z)<1.25&&Math.abs(h.motor.position.y-p.y)<1.5){h.harm(6.5,d.set(f.para.z,0,-f.para.x).multiplyScalar(Math.random()<.5?1:-1).clone());middle(f,a)}}}}
        if(f.age>2.5){f.para=null;fecha(f,1.2)}
      }else if(f.ato==='pirueta'){
        // Round and round; then straight across the floor; and it makes her dizzy.
        if(f.age<.85){f.mode='wind';f.yaw+=dt*(6+22*f.age);if(f.rastro<=0){f.rastro=.10;suit.ring(f.p.clone().setY(f.p.y+.1+1.3*f.age),1.9-.9*f.age,.26,[.8,1.7,2.4])}f.para=(f.para??V()).set(q.x-f.p.x,0,q.z-f.p.z).normalize()}
        else if(f.age<1.95){
          if(cruza(f,.86,dt)||f.n<0){f.n=0;play('voa');f.bateu=false}
          f.mode='punch';f.yaw+=dt*26;const v=13.5*clamp((1.95-f.age)/.25,0,1);f.v.x=f.para.x*v;f.v.z=f.para.z*v;if(f.rastro<=0){f.rastro=.05;suit.ring(f.p.clone().setY(f.p.y+.06),1,.3,[.8,1.7,2.4]);if(Math.random()<.4)suit.shatter(f.p.clone(),3,2.6,f.p.y)}
          a.copy(f.p).addScaledVector(f.v,.12);if(!chao(a.x,f.p.y+.8,a.z,2.4)){f.v.x=f.v.z=0;f.age=1.95}
          if(!f.bateu)for(const h of herois())if(h.motor.position.distanceTo(f.p)<1.8){f.bateu=true;h.harm(8.5,f.para.clone());play('heavy');middle(f,a);flash(a,.8)}
        }else{f.mode='reel';f.tonto=1.7;f.wait=1.7;f.age=0;f.ato=null;f.para=null;f.v.set(0,0,0);middle(f,a);pop(a,'TÔ TONTA!');play('tonto');return}
      }else repele(f,dt,[.7,1.6,2.4],'BRRR!')
      slide(f,dt)
    },
    // The junk king, of the arena. Heavy: each step is felt; and what he
    // strikes the ground with runs out over it, and is jumped over.
    rei(f,dt,hunted,q){
      const far=f.p.distanceTo(q);f.v.x=f.v.z=0;if(f.air)f.v.y-=G*dt
      // He comes from above.
      if(f.cai){f.mode='wind';slide(f,dt);if(!f.air){f.cai=false;f.mode='stand';pisa(f.p.clone(),3.7,8,'CABUM!');anel(f.p,8,.9,[2.4,1.2,.35],5)}return}
      const k=f.hp/f.cheio
      if(!f.ato&&!f.remote&&(f.chamou??0)<(k<.34?2:k<.67?1:0)){f.chamou=(f.chamou??0)+1;f.ato='chama';f.age=0;f.n=-1;f.mode='wind';play('roar')}
      if(!f.ato){
        olha(f,q,dt,3.6);passeia(f,dt,q,2.6,3.6,3.3,.35);f.mode='stand';f.wait-=dt
        if(!f.air&&Math.hypot(f.v.x,f.v.z)>1&&(f.passo=(f.passo??0)+dt)>.58){f.passo=0;play('dent',.55);suit.ring(f.p.clone().setY(f.p.y+.06),1.5,.26,[.9,.55,.25])}
        if(f.wait<=0&&far<40){f.vez=(f.vez??-1)+1;const at=['martelo','brasas','salto'][f.vez%3];f.ato=at==='martelo'&&far>8?'salto':at;f.age=0;f.n=-1;f.mode='wind';play('alert')}
      }else if(f.ato==='martelo'){
        f.mode=f.age<.95?'wind':'punch';if(f.age<.68)olha(f,q,dt,6)
        if(f.age<.95&&Math.floor(f.age*9)!==Math.floor((f.age-dt)*9)){middle(f,a);a.y+=1.15*f.size;suit.ring(a.clone(),1.6*(1.05-f.age),.18,[2.2,1.1,.3],false,V(0,0,1))}
        if(cruza(f,.95,dt)){arco(f,{cor:0xff8a2a,tam:1.35,tomba:1.45});arco(f,{cor:0xffd23f,tam:1.35,tomba:1.45,lado:-1,espera:.03});b.copy(f.p).addScaledVector(c.set(Math.sin(f.yaw),0,Math.cos(f.yaw)),1.05*f.size);b.y=f.p.y;pisa(b.clone(),3.3,9,'BUM!');anel(b,10.5,.95,[2.4,1.2,.35],7.5)}
        if(f.age>2.6)fecha(f,1.1)
      }else if(f.ato==='brasas'){
        // Out of the furnace.
        olha(f,q,dt,6);f.mode=f.age<.75?'wind':'punch';const n=Math.floor((f.age-.75)/.28)
        if(f.age<.75&&Math.floor(f.age*8)!==Math.floor((f.age-dt)*8)){middle(f,a);a.addScaledVector(c.set(Math.sin(f.yaw),0,Math.cos(f.yaw)),.5*f.size);suit.ring(a.clone(),.5+1.2*f.age,.2,[2.6,1,.2],false,c.clone())}
        if(n>=0&&n<5&&n!==f.n){f.n=n;for(const s of n%2?[-.25,0,.25]:[-.12,.12])atira(f,q,12.5,0xff7a22,s,-.1);play('zap');play('boom',.2)}
        if(f.age>2.9)fecha(f,1.2)
      }else if(f.ato==='salto'){
        // Up, and down on the mark: it follows whoever it is for, and then stays.
        if(f.age<.6){f.mode='wind';olha(f,q,dt,8)}
        if(cruza(f,.6,dt)){const v=hunted.motor.velocity,u=chao(q.x+(v?.x??0)*.25,q.y+1.5,q.z+(v?.z??0)*.25,30);f.de=f.p.clone();f.alvo=u?V(q.x+(v?.x??0)*.25,u.y,q.z+(v?.z??0)*.25):f.p.clone();marca(f.alvo,1.2,3.7,[2.4,1.1,.3],()=>{});play('voa');play('quake',.4);suit.shatter(f.p.clone(),7,4,f.p.y)}
        if(f.age>=.6&&f.age<1.8&&f.alvo){const u=(f.age-.6)/1.2;f.p.lerpVectors(f.de,f.alvo,u);f.p.y+=7.5*4*u*(1-u);f.v.set(0,0,0);f.air=true;f.mode='wind';return}
        if(cruza(f,1.8,dt)&&f.alvo){f.p.copy(f.alvo);f.air=false;f.alvo=null;pisa(f.p.clone(),3.7,10,'CABUM!');anel(f.p,11.5,1.05,[2.4,1.2,.35],7.5)}
        if(f.age>=1.8)f.mode='punch'
        if(f.age>3.4)fecha(f,1)
      }else if(f.ato==='chama'){
        f.mode='wind';olha(f,q,dt,4)
        if(cruza(f,.45,dt)){tell('Robôs! Defendam o rei!',2.6);play('alert');middle(f,a);suit.ring(a.clone(),4.5,.5,[2.2,1.2,.4],false,V(0,0,1))
          if(!f.remote)(f.chamados??['sucata','voador','sucata']).forEach((kind,i)=>{for(let j=0;j<8;j++){const w=f.yaw+(i-1)*1.5+j*.7,x=f.p.x+Math.sin(w)*3.6,z=f.p.z+Math.cos(w)*3.6,u=chao(x,f.p.y+1.5,z,4);if(u&&motor.clear(x,u.y+.02,z)){suit.ring(V(x,u.y+.08,z),2,.4,[.5,1.1,1.5]);recruit(V(x,u.y+(kind==='voador'?3.5:0),z),null,false,kind);break}}})}
        if(f.age>1.9)fecha(f,.9)
      }else repele(f,dt,[2.4,1.1,.3],'SAI DAQUI!')
      slide(f,dt)
    }
  }
  // Both fists, or both feet: those close by are thrown, and a ring runs out
  // over the ground to those who are not; up in the air it goes by under them.
  const aneis=[]
  function pisa(p,raio,forca,palavra){
    flash(c.copy(p).setY(p.y+.8),1.3);pop(c.copy(p).setY(p.y+1.7),palavra);play('quake');play('heavy');feel?.(true);suit.racha?.(p,2.1,up,9);suit.shatter(p,14,7,p.y);nuvem(p,1.6)
    for(const h of herois()){d.subVectors(h.motor.position,p);if(Math.hypot(d.x,d.z)<raio&&Math.abs(d.y)<2.4){d.setY(0);if(d.lengthSq()<.01)d.set(rnd(-1,1),0,rnd(-1,1));h.harm(forca,d.normalize().clone())}}
  }
  function anel(p,raio,tempo,cor,forca){for(const y of [.10,.32])suit.ring(p.clone().setY(p.y+y),raio,tempo,cor);aneis.push({p:p.clone(),t:0,raio,tempo,forca,foi:new Set()})}
  function corre(dt){
    for(let i=aneis.length-1;i>=0;i--){
      const o=aneis[i];o.t+=dt;const u=Math.min(1,o.t/o.tempo),r=o.raio*(1-(1-u)**2.2)
      for(const h of herois()){const p=h.motor.position,x=p.x-o.p.x,z=p.z-o.p.z,l=Math.hypot(x,z);if(o.foi.has(h)||Math.abs(l-r)>.6||l<1.2)continue;o.foi.add(h);if(p.y<o.p.y+.55&&p.y>o.p.y-1.4)h.harm(o.forca,d.set(x/l,0,z/l).clone())}
      if(u>.9)aneis.splice(i,1)
    }
  }
  // Had enough: whoever is about is pushed off, and not hurt by it.
  function repele(f,dt,cor,palavra){
    f.mode=f.age<.42?'wind':'punch';if(f.age<.42&&Math.floor(f.age*14)!==Math.floor((f.age-dt)*14)){middle(f,a);suit.ring(a.clone(),3.4*(1-f.age*1.6),.2,cor,false,V(0,0,1))}
    if(cruza(f,.42,dt)){middle(f,a);flash(a,1);pop(a,palavra);play('quake',.6);play('swish',.4);feel?.(true);for(let i=0;i<3;i++)suit.ring(f.p.clone().setY(f.p.y+.1+.5*i),6.5-i,.42,cor);for(const h of herois()){d.subVectors(h.motor.position,f.p);const l=d.length();if(l<6){d.setY(0);if(d.lengthSq()<.01)d.set(Math.sin(f.yaw),0,Math.cos(f.yaw));d.normalize();(h.puxa??h.motor.fling)?.(d.x*11,5.5,d.z*11)}}}
    // And right away it is their turn.
    if(f.age>1.1){fecha(f,.22);f.apanha=0}
  }
  // --- What falls, and what comes up out of the ground -----------------------------
  const CAI=10,DENTES=26,caindo=[],dentes=[]
  let props=null
  const traz=()=>props??=(()=>{const mat=ctx.material({name:'Coisas dos vilões',side:T.DoubleSide,dynamic:true}),faz=(g,n,nome)=>{const m=new T.InstancedMesh(g,mat,n);m.name=nome;m.count=0;m.visible=false;m.frustumCulled=false;m.castShadow=true;m.userData.dynamic=true;m.instanceMatrix.setUsage(T.DynamicDrawUsage);ctx.scene.add(m);return m};return {cubo:faz(cubo(),CAI,'Ferro-velho'),dente:faz(ponta(),DENTES,'Dentes de gelo')}})()
  function cai(p,tempo){traz();caindo.push({p:p.clone(),t:0,tempo,yaw:rnd(0,6),gira:rnd(2,5)});if(caindo.length>CAI)caindo.shift()}
  function brota(p,yaw,k=1){traz();dentes.push({p:p.clone(),t:0,yaw,k});if(dentes.length>DENTES)dentes.shift()}
  function cenario(dt){
    if(!props)return
    for(let i=caindo.length-1;i>=0;i--)if((caindo[i].t+=dt)>caindo[i].tempo+1.7)caindo.splice(i,1)
    for(let i=dentes.length-1;i>=0;i--)if((dentes[i].t+=dt)>1.5)dentes.splice(i,1)
  }
  function pintaCoisas(){
    if(!props)return
    caindo.forEach((o,i)=>{const u=o.t/o.tempo,k=clamp((o.tempo+1.7-o.t)*3,0.01,1);a.copy(o.p);a.y+=u<1?15*(1-u*u):0;qt.setFromAxisAngle(up,o.yaw+(u<1?o.gira*(1-u):0));if(u<1)qt.multiply(qs.setFromAxisAngle(b.set(1,0,0),(1-u)*o.gira));const m=u>=1?1-.18*Math.max(0,1-(o.t-o.tempo)*6):1;props.cubo.setMatrixAt(i,mt.compose(a,qt,st.set(k*(2-m),k*m,k*(2-m))))})
    dentes.forEach((o,i)=>{const k=o.k*Math.min(1,o.t/.10)*clamp((1.5-o.t)*4,.01,1);props.dente.setMatrixAt(i,mt.compose(o.p,qt.setFromAxisAngle(up,o.yaw),st.set(.9*o.k,Math.max(.01,k),.9*o.k)))})
    for(const [m,l] of [[props.cubo,caindo],[props.dente,dentes]]){m.count=l.length;m.visible=l.length>0;if(l.length)m.instanceMatrix.needsUpdate=true}
  }
  const fecha=(f,espera)=>{f.ato=null;f.age=0;f.n=-1;f.mode='stand';f.wait=espera*rnd(.8,1.25)}
  function voa(f,dt,to,k,max){e.subVectors(to,f.p);f.v.addScaledVector(e,k*dt);f.v.multiplyScalar(Math.exp(-2.2*dt)).clampLength(0,max);anda(f,dt)}
  function anda(f,dt){a.copy(f.p).y+=.9;b.copy(a).addScaledVector(f.v,dt);const l=a.distanceTo(b);if(l>1e-5&&motor.geo.cast(a,b,.45,false)<l-1e-4){f.v.multiplyScalar(-.3);f.flip*=-1;f.v.y=Math.max(f.v.y,2.5)}else f.p.addScaledVector(f.v,dt);const u=motor.below(f.p.x,f.p.y+.6,f.p.z,.8);if(u&&f.p.y<u.y+.05)f.p.y=u.y+.05}
  function explode(p,raio,forca,palavra){
    flash(c.copy(p).setY(p.y+.7),1.1);if(palavra)pop(c.copy(p).setY(p.y+1.2),palavra);feel?.(true);suit.ring(p.clone().setY(p.y+.1),raio*1.4,.35,[1.6,1.6,1.2])
    for(const h of herois()){d.subVectors(h.motor.position,p);const flat=Math.hypot(d.x,d.z);if(flat<raio&&Math.abs(d.y)<2.6){d.setY(0);if(d.lengthSq()<.01)d.set(Math.random()-.5,0,Math.random()-.5);h.harm(forca,d.normalize().clone())}}
  }
  // A copy, when it is touched: only smoke, and a laugh.
  function fumaca(f){if(f.mode==='gone')return;pluf(f);f.mode='gone';f.age=1}
  function errou(f){middle(f,a);pop(a,'ERROU!');play('risada');fumaca(f)}

  // The four who came last have a house of their own.
  const novos=luta(ctx,{motor,suit,sparks,play,flash,pop,tell,feel,middle,herois,slide,chao,olha,passeia,atira,pluf,marca,explode,anel,fecha,repele,cruza,nuvem,fx,rnd,up,G,risco:(pts,grosso,vida,cor)=>{riscos.push({pts,age:0,vida,grosso,cor:new T.Color(cor)});if(riscos.length>14)riscos.shift()}})
  Object.assign(regras,novos.regras)
  // --- How they stand (index.js, carry) --------------------------------------------
  const posa={
    verde(f,dt,s,ease,lean){
      const p=Math.hypot(f.v.x,f.v.z),w=t*7+f.phase*6
      if(f.mode==='wind'){ease(s.armL,2.35,.95,2.1);ease(s.armR,2.35,.95,2.1);ease(s.legL,.2,.12,.3);ease(s.legR,-.1,.12,.2);lean(-.10,.10);return}
      if(f.mode==='punch'){ease(s.armL,1.5,.55,.1);ease(s.armR,1.5,.55,.1);ease(s.legL,.4,.1,.4);ease(s.legR,-.3,.1,.2);lean(.24,.12);return}
      if(p>.4||f.air){f.phase+=dt*p/1.1;const c=f.phase*6.283;ease(s.legL,.7*Math.sin(c),.06,.4+.7*Math.max(0,Math.cos(c)));ease(s.legR,-.7*Math.sin(c),.06,.4+.7*Math.max(0,-Math.cos(c)))}else{ease(s.legL,.05,.10,.1);ease(s.legR,.05,.10,.1)}
      ease(s.armL,.35+.35*Math.sin(w),.55+.15*Math.sin(w*.7),.7);ease(s.armR,.35-.35*Math.sin(w),.55-.15*Math.sin(w*.7),.7)
      lean(.06,.05*Math.sin(w*.5),.08*Math.sin(w*.5),.06*Math.sin(w*.4),0,.03*Math.abs(Math.sin(w*.5)))
    },
    polvo(f,dt,s,ease,lean){
      const w=t*5.2+f.phase*6,p=Math.hypot(f.v.x,f.v.z)
      if(f.mode==='wind'&&!f.vai){ease(s.armL,2.8,.5,-.6);ease(s.armR,2.8,.5,-.6);ease(s.legL,.4,.3,.6);ease(s.legR,.1,.3,.6);lean(-.24);return}
      if(f.mode==='punch'){ease(s.armL,1.2,.25,-.5);ease(s.armR,1.2,.25,-.5);ease(s.legL,.6,.2,.8);ease(s.legR,-.3,.2,.4);lean(.42);return}
      ease(s.armL,.5+.5*Math.sin(w),1.05+.3*Math.sin(w*.8),-.9*Math.sin(w-.9));ease(s.armR,.5+.5*Math.sin(w+2),1.05+.3*Math.sin(w*.8+1),-.9*Math.sin(w+1.1))
      ease(s.legL,.35*Math.sin(w*1.3)+.1*p,.38,.35-.5*Math.sin(w*1.3-.8));ease(s.legR,.35*Math.sin(w*1.3+3.1)+.1*p,.38,.35-.5*Math.sin(w*1.3+2.3));lean(.10*Math.min(1,p/3),0,.1*Math.sin(w*.6),.10*Math.sin(w*.9),0,-.10+.07*Math.sin(w*1.3))
    },
    bruto(f,dt,s,ease,lean){
      const p=Math.hypot(f.v.x,f.v.z)
      if(f.mode==='wind'){const w=Math.sin(f.age*21);if(f.corre){ease(s.armL,-.75,.55,.9);ease(s.armR,-.75,.55,.9);ease(s.legL,.55,.2,.7);ease(s.legR,-.2+.5*w,.2,.6);lean(.62,-.35,0,0,0,-.14)}else{ease(s.armL,2.9,.35,.3);ease(s.armR,2.9,.35,.3);ease(s.legL,.2,.25,.3);ease(s.legR,.0,.25,.3);lean(-.30,-.1)}return}
      if(f.mode==='punch'&&!f.corre){for(const e of [s.armL,s.armR]){e[0]+=(.8-e[0])*Math.min(1,26*dt);e[2]+=(.1-e[2])*Math.min(1,26*dt)}ease(s.legL,.7,.25,1);ease(s.legR,.4,.25,.9);lean(.6,-.2,0,0,0,-.14);return}
      f.phase+=dt*p/1.9;const c=f.phase*6.283,k=f.mode==='punch'?1:.62
      ease(s.legL,k*Math.sin(c),.16,.3+k*Math.max(0,Math.cos(c)));ease(s.legR,-k*Math.sin(c),.16,.3+k*Math.max(0,-Math.cos(c)))
      if(f.mode==='punch'){ease(s.armL,1.0,.75,1.5);ease(s.armR,1.0,.75,1.5);lean(.85,-.55,0,.06*Math.sin(c),0,-.10)}else{ease(s.armL,.15-.45*Math.sin(c),.42,.55);ease(s.armR,.15+.45*Math.sin(c),.42,.55);lean(.16,-.06,.14*Math.sin(c),.07*Math.sin(c),0,.02*Math.abs(Math.sin(c)))}
    },
    apagao(f,dt,s,ease,lean){
      const w=t*2.2
      if(f.mode==='wind'){ease(s.armL,2.7,.62,.35);ease(s.armR,2.7,.62,.35);ease(s.legL,.25,.18,.25);ease(s.legR,-.15,.18,.2);lean(-.16,-.12,0,0,0,.05);return}
      if(f.mode==='punch'){const j=Math.floor(f.age*6)%2;ease(s.armL,j?1.55:.9,.12,j?.05:1.1);ease(s.armR,j?.9:1.55,.12,j?1.1:.05);ease(s.legL,.5,.15,.5);ease(s.legR,-.4,.15,.3);lean(.22,0,j?.4:-.4);return}
      const p=Math.hypot(f.v.x,f.v.z);f.phase+=dt*p/1.7;const c=f.phase*6.283;ease(s.legL,.5*Math.sin(c),.10,.25+.5*Math.max(0,Math.cos(c)));ease(s.legR,-.5*Math.sin(c),.10,.25+.5*Math.max(0,-Math.cos(c)))
      ease(s.armL,.25,.55+.06*Math.sin(w),.75);ease(s.armR,.25,.55-.06*Math.sin(w),.75);lean(.10,.04,.10*Math.sin(w),0,0,.02*Math.sin(w*2))
    },
    vespa(f,dt,s,ease,lean){
      const w=t*2.6,z=.05*Math.sin(t*70)
      if(f.mode==='punch'&&f.ato==='mergulho'){ease(s.armL,2.9,.12,.05);ease(s.armR,2.9,.12,.05);ease(s.legL,-.2,.05,.2);ease(s.legR,-.35,.05,.35);lean(1.15,-.9,z,z);return}
      if(f.mode==='wind'){ease(s.armL,.9,.8,1.7);ease(s.armR,.9,.8,1.7);ease(s.legL,.7,.1,1.3);ease(s.legR,.4,.1,1.1);lean(-.35,.2,z,z);return}
      if(f.mode==='punch'){ease(s.armL,.4,.9,.3);ease(s.armR,.4,.9,.3);ease(s.legL,.9,.1,.8);ease(s.legR,.7,.1,.7);lean(-.62,.5,z,z);return}
      ease(s.armL,.3+.1*Math.sin(w),.55,.9);ease(s.armR,.3-.1*Math.sin(w),.55,.9);ease(s.legL,.15,.06,.55);ease(s.legR,-.15,.06,.95);lean(.18,-.1,z,z+.08*Math.sin(w),0,.04*Math.sin(w*1.7))
    },
    fantasma(f,dt,s,ease,lean){
      const w=t*2+f.phase*6,p=Math.hypot(f.v.x,f.v.z)
      if(f.mode==='wind'){ease(s.armL,2.2,1.15,.7);ease(s.armR,2.2,1.15,.7);ease(s.legL,.1,.1,.15);ease(s.legR,.1,.1,.15);lean(-.12,.1,.12*Math.sin(w*3),0,0,.05+.04*Math.sin(w*4));return}
      if(f.mode==='punch'){ease(s.armL,1.6,.5,.2);ease(s.armR,1.6,.5,.2);ease(s.legL,.5,.1,.5);ease(s.legR,-.4,.1,.4);lean(.4,-.2);return}
      f.phase+=dt*p/1.5;const c=f.phase*6.283;ease(s.legL,.4*Math.sin(c),.04,.2+.5*Math.max(0,Math.cos(c)));ease(s.legR,-.4*Math.sin(c),.04,.2+.5*Math.max(0,-Math.cos(c)))
      ease(s.armL,1.15,.35+.1*Math.sin(w),1.75);ease(s.armR,.2,.35,.9);lean(.05,.08*Math.sin(w*.7),.10*Math.sin(w*.6),0,0,.02*Math.sin(w*2))
    },
    magnetao(f,dt,s,ease,lean){
      const w=t*2,p=Math.hypot(f.v.x,f.v.z),z=.04*Math.sin(t*46)
      if(f.mode==='wind'){const k=f.ato==='sucata'?2.95:1.55;ease(s.armL,k,f.ato==='sucata'?.55:.34,.12);ease(s.armR,k,f.ato==='sucata'?.55:.34,.12);ease(s.legL,.35,.30,.5);ease(s.legR,-.25,.30,.35);lean(f.ato==='sucata'?-.24:.12,-.06,0,z,z,-.03);return}
      if(f.mode==='punch'){if(f.ato==='parafusos'){const j=Math.floor(f.age*6.6)%2;ease(s.armL,j?1.6:.8,.16,j?.05:1.2);ease(s.armR,j?.8:1.6,.16,j?1.2:.05);lean(.18,0,j?.3:-.3)}else{ease(s.armL,1.5,-.12,.35);ease(s.armR,1.5,-.12,.35);lean(.34,-.1)}ease(s.legL,.55,.2,.7);ease(s.legR,-.4,.2,.4);return}
      f.phase+=dt*p/1.9;const c=f.phase*6.283;ease(s.legL,.5*Math.sin(c),.18,.3+.5*Math.max(0,Math.cos(c)));ease(s.legR,-.5*Math.sin(c),.18,.3+.5*Math.max(0,-Math.cos(c)))
      ease(s.armL,.25-.35*Math.sin(c),.52,.75);ease(s.armR,.25+.35*Math.sin(c),.52,.75);lean(.08,.04,.12*Math.sin(c),.05*Math.sin(c),0,.02*Math.sin(w*2))
    },
    nevasca(f,dt,s,ease,lean){
      const w=t*2.4,p=Math.hypot(f.v.x,f.v.z)
      if(f.ato==='pirueta'){ease(s.armL,2.85,.30,.35);ease(s.armR,2.85,.30,.35);ease(s.legL,.05,.02,.05);ease(s.legR,.9,.05,1.7);lean(f.mode==='punch'?.16:0,-.10,0,0,0,.03);return}
      if(f.mode==='wind'){ease(s.armL,2.5,.55,.5);ease(s.armR,.4,.7,.5);ease(s.legL,.25,.1,.3);ease(s.legR,-.15,.1,.2);lean(-.14,-.05,.25);return}
      if(f.mode==='punch'){const j=Math.floor(f.age*5.8)%2;ease(s.armL,j?1.65:2.3,.2,.1);ease(s.armR,j?2.3:1.65,.2,.1);ease(s.legL,.45,.1,.5);ease(s.legR,-.4,.1,.4);lean(.24,0,j?.28:-.28);return}
      // One foot and then the other, long and low, her arms out behind her.
      f.phase+=dt*Math.max(.35,p/5.2)*.8;const c=f.phase*6.283,k=Math.min(1,p/4);ease(s.legL,.15+.55*k*Math.sin(c),.10+.24*k*Math.max(0,Math.sin(c)),.30+.4*k*Math.max(0,-Math.sin(c)));ease(s.legR,.15-.55*k*Math.sin(c),.10+.24*k*Math.max(0,-Math.sin(c)),.30+.4*k*Math.max(0,Math.sin(c)))
      ease(s.armL,-.35-.25*k,.75+.15*Math.sin(c),.25);ease(s.armR,-.35-.25*k,.75-.15*Math.sin(c),.25);lean(.10+.22*k,-.10,.12*Math.sin(c),.14*k*Math.sin(c),0,-.02*k+.02*Math.sin(w))
    },
    rei(f,dt,s,ease,lean){
      const p=Math.hypot(f.v.x,f.v.z),z=.03*Math.sin(t*38)
      if(f.cai||f.ato==='salto'&&f.air){ease(s.armL,2.75,.55,.35);ease(s.armR,2.75,.55,.35);ease(s.legL,1.0,.25,1.5);ease(s.legR,.7,.25,1.3);lean(.18,-.15);return}
      if(f.ato==='salto'&&f.mode==='wind'){ease(s.armL,-.7,.45,.6);ease(s.armR,-.7,.45,.6);ease(s.legL,.75,.3,1.35);ease(s.legR,.65,.3,1.25);lean(.42,-.3,0,0,0,-.26);return}
      if(f.mode==='wind'){const b=f.ato==='brasas';ease(s.armL,b?-.35:2.8,b?.95:.42,b?.9:.45);ease(s.armR,b?-.35:2.8,b?.95:.42,b?.9:.45);ease(s.legL,.3,.28,.4);ease(s.legR,.05,.28,.3);lean(b?-.30:-.26,b?.1:-.2,0,z,z,-.02);return}
      if(f.mode==='punch'){
        if(f.ato==='brasas'){ease(s.armL,-.5,1.05,.7);ease(s.armR,-.5,1.05,.7);ease(s.legL,.35,.3,.5);ease(s.legR,-.1,.3,.3);lean(-.12,-.05,0,z*2,z*2);return}
        for(const e of [s.armL,s.armR]){e[0]+=(.72-e[0])*Math.min(1,28*dt);e[2]+=(.08-e[2])*Math.min(1,28*dt)}ease(s.legL,.75,.3,1.15);ease(s.legR,.45,.3,.95);lean(.58,-.25,0,0,0,-.14);return
      }
      f.phase+=dt*p/2.1;const c=f.phase*6.283;ease(s.legL,.48*Math.sin(c),.17,.25+.5*Math.max(0,Math.cos(c)));ease(s.legR,-.48*Math.sin(c),.17,.25+.5*Math.max(0,-Math.cos(c)))
      ease(s.armL,.2-.4*Math.sin(c),.5,.7);ease(s.armR,.2+.4*Math.sin(c),.5,.7);lean(.10,.02,.14*Math.sin(c),.08*Math.sin(c),0,.03*Math.abs(Math.sin(c))+.012*Math.sin(t*3))
    }
  }

  Object.assign(posa,novos.posa)

  // --- Coming to town ----------------------------------------------------------------
  const feito=(kind,p)=>{const f=recruit(p,null,kind==='bruto',kind);f.hp=HP[kind];f.size=TAM[kind]*(kind==='verde'?rnd(.86,1.12):1);f.cor=COR[kind];for(const k of Object.values(f.colours))k.set(0xffffff);return f}
  // `forca`: so many times as tough. `junto`: others on their own phones have
  // it before them too (conta, ouve).
  function vilao(kind,p,{forca=1,junto=false}={}){
    const v=VILOES[kind],f=recruit(p,null,false,kind);for(const k of Object.values(f.colours))k.set(0xffffff)
    Object.assign(f,{boss:true,vilao:kind,hp:v.hp*forca,cheio:v.hp*forca,junto,size:v.size,cor:v.cor,wait:2.2,daze:0,yaw:Math.atan2(motor.position.x-p.x,motor.position.z-p.z)})
    pluf(f);tell(v.nome+': '+v.diz,3.4);play(VEM[kind]??'risada');barra(true,1,v.nome);return f
  }
  // A villain between two tricks, down and dizzy, or gone.
  function manda(f,dt){
    f.age+=dt;f.fresh-=dt
    if(f.mode==='gone')return
    f.daze=Math.max(0,f.daze-1.2*dt)
    if(f.remote)obedece(f,dt)
    if(f.mode==='reel'){
      f.ato=null;f.some=1;f.bola=0;f.v.y-=G*dt;f.v.x*=1-3*dt;f.v.z*=1-3*dt;slide(f,dt)
      if(Math.floor(f.age*3)!==Math.floor((f.age-dt)*3)){middle(f,a);a.y+=1.2*f.size;suit.ring(a.clone(),.8,.3,[2,1.7,.5])}
      if(f.age>f.wait&&!f.air){f.mode='stand';f.wait=.7;f.age=0;f.v.set(0,0,0);if(f.vilao==='vespa')f.v.y=5}
    }else{const h=prey(f.p);if(!['stand','wind','punch'].includes(f.mode))f.mode='stand';regras[f.vilao](f,dt,h,h.motor.position)}
    barra(true,Math.max(0,f.hp/f.cheio),VILOES[f.vilao].nome)
  }
  // Struck a few times on end, they do not stay for more of it.
  function apanhou(f){
    if(f.mode==='reel'||f.hp<=0||f.remote)return
    f.apanha=t-(f.quando??-9)<2.2?(f.apanha??0)+1:1;f.quando=t
    // Dug out of the ground, or stopped in the middle of its roll: that is that.
    if(f.ato==='cava'&&f.some<.5&&f.age>.5&&f.age<2.3){Object.assign(f,{ato:null,some:1,bola:0,mode:'reel',wait:1.6,age:0,apanha:0});middle(f,a);pop(a,'ACHOU!');play('tonto');suit.shatter(f.p.clone(),10,5,f.p.y);return}
    if(f.apanha<(f.ato&&f.ato!=='repele'?10:6)||f.ato==='bola')return
    f.apanha=0;f.bateu=false;f.n=-1
    if(f.vilao==='vespa'){f.ato=null;f.age=0;f.mode='stand';f.wait=1.1;f.orbit=Math.atan2(f.p.x-motor.position.x,f.p.z-motor.position.z);f.v.set(Math.sin(f.orbit)*9,8,Math.cos(f.orbit)*9);play('voa')}
    else{const [ato,age,nome]=SAI[f.vilao]??['copias',.12,'risada'];f.ato=ato;f.age=age;f.mode='wind';play(nome)}
  }
  function derrota(f){
    if(f.mode==='gone')return
    const v=VILOES[f.vilao];f.mode='gone';f.age=0;middle(f,a);flash(a,1.4);pop(a,'VENCEU!');play('boom',.6);play('cheer');feel?.(true)
    for(let i=0;i<3;i++)suit.ring(a.clone(),2.4+i,.35+.1*i,[1.8,1.6,.6],false,V(0,0,1))
    nuvem(a,1.6);suit.shatter(a,10,6,f.p.y);tell(v.cai??v.nome+' fugiu! Você venceu!',3);barra(false)
    fx?.raia(a,v.cor,3,.6);fx?.solta(a,null,v.cor,18,1.7);if(f.vilao==='rojao')for(let i=0;i<6;i++)setTimeout(()=>novos.estoura(b.copy(f.p).add(c.set(rnd(-3,3),1+rnd(0,3),rnd(-3,3))).clone(),0,0,['PÁ!','PÔU!','TRÁ!'][i%3]),160*i)
    for(const g of foes)if(g.copia||g.kind==='voador'&&f.vilao==='vespa')g.mode='gone',g.age=1
    try{const k='familia-viloes',s=JSON.parse(localStorage.getItem(k)||'{}');s[f.vilao]=(s[f.vilao]??0)+1;localStorage.setItem(k,JSON.stringify(s))}catch{}
    // In the Cidade dos Heróis whoever loses grows (game/esquadrao).
    ctx.esquadrao?.caiu(f.vilao,v.nome,f.p,!!f.remote)
  }

  // --- The same villain on several phones ------------------------------------------------
  // One phone keeps it, and says five times a second which trick it is at and
  // since when, about where, and what is left of it. On the others it does
  // the same trick by the same rules; what flies and falls there is each
  // one's own, and so is whoever gets hit by it.
  const ATOS=['','raios','some','temporal','ferrao','mergulho','copias','buu','cartas','puxa','sucata','parafusos','repele','bolas','gelo','pirueta','martelo','brasas','salto','chama','rojoes','buscape','traques','onda','jorro','bolhas','bola','cava','canhao','espinhos','laco','moitas'],MODOS=['stand','wind','punch','reel'],QUAIS=Object.keys(VILOES)
  const r2=x=>Math.round(x*100)/100
  const conta=f=>[QUAIS.indexOf(f.vilao),r2(f.p.x),r2(f.p.y),r2(f.p.z),r2(f.yaw),r2(Math.max(0,f.hp)),r2(f.cheio),Math.max(0,MODOS.indexOf(f.mode)),r2(f.age),f.vez??-1,Math.max(0,ATOS.indexOf(f.ato??'')),r2(f.wait),f.id??0]
  function ouve(l,dono){
    if(!Array.isArray(l)||l.length<13||!l.every(Number.isFinite))return null
    const kind=QUAIS[l[0]];if(!kind)return null
    let f=foes.find(f=>f.vilao===kind&&f.remote===dono&&f.mode!=='gone')
    if(l[5]<=0){if(f)derrota(f);return null}
    if(!f){f=vilao(kind,V(l[1],l[2],l[3]),{junto:true});f.remote=dono;f.rid=l[12];f.yaw=l[4]}
    f.cheio=clamp(l[6],1,900);f.guia={x:l[1],y:l[2],z:l[3],hp:clamp(l[5],0,900),modo:MODOS[l[7]]??'stand',age:clamp(l[8],0,20),vez:l[9],ato:ATOS[l[10]]??'',wait:clamp(l[11],0,9),novo:true}
    return f
  }
  function obedece(f,dt){
    const g=f.guia;if(!g)return
    if(g.novo){
      g.novo=false;f.hp=Math.max(.3,g.hp)
      if(g.modo==='reel'){if(f.mode!=='reel'){if(f.ato==='bola'){middle(f,a);pop(a,'TÔ TONTO!');play('tonto')}f.mode='reel';f.ato=null;f.age=g.age}g.fim=g.wait}
      else{
        if(f.mode==='reel'){f.mode='stand';f.age=0}
        if(g.ato!==(f.ato??'')||g.ato&&g.vez!==f.vez){f.vez=g.vez;f.ato=g.ato||null;f.age=g.age;f.n=f.m=-1;f.bateu=false;f.para=f.alvo=null;f.quica=f.bola=0;f.mode=g.modo;f.some=1}
      }
    }
    f.wait=f.mode==='reel'?g.fim??1.7:9
    a.set(g.x,g.y,g.z);const l=a.distanceTo(f.p);if(l>7)f.p.copy(a);else if(l>.12)f.p.lerp(a,1-Math.exp(-6*dt))
  }

  // --- The saucer -----------------------------------------------------------------------
  let disco=null,boi=null
  const n={on:false}
  function monta(){
    const q=pecas(),grupo=new T.Group(),mat=ctx.material({side:T.DoubleSide,dynamic:true,name:'Nave'})
    const poe=(geo,m,sombra=false,ordem=0)=>{const x=new T.Mesh(geo,m);x.castShadow=sombra;x.frustumCulled=false;x.userData.dynamic=true;x.renderOrder=ordem;grupo.add(x);return x}
    poe(q.casco,mat,true);const piloto=poe(q.piloto,mat)
    const luz=new T.InstancedMesh(q.luz,mat,q.luzes.length);q.luzes.forEach((p,i)=>{luz.setMatrixAt(i,new T.Matrix4().setPosition(p));luz.setColorAt(i,new T.Color(1,1,1))});luz.frustumCulled=false;luz.castShadow=false;luz.userData.dynamic=true;grupo.add(luz)
    poe(q.vidro,new T.MeshBasicMaterial({color:0xbfe8ff,transparent:true,opacity:.20,depthWrite:false}),false,3)
    const u={time:{value:0},forca:{value:0}}
    const feixe=new T.Mesh(new T.CylinderGeometry(.85,2.0,1,36,1,true).translate(0,-.5,0),new T.ShaderMaterial({name:'Feixe',uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
      vertexShader:'varying vec2 q;varying float r;void main(){q=uv;vec4 v=modelViewMatrix*vec4(position,1.);vec3 n=normalize(normalMatrix*vec3(normal.x,0.,normal.z));r=abs(dot(n,normalize(v.xyz)));gl_Position=projectionMatrix*v;}',
      fragmentShader:'uniform float time,forca;varying vec2 q;varying float r;void main(){float a=fract(q.y*5.+time*1.5),b=smoothstep(.0,.25,a)*(1.-smoothstep(.55,.95,a));float k=(.16+.34*b)*pow(clamp(r,.001,1.),1.3)*(.55+.45*q.y)*forca;gl_FragColor=vec4(vec3(.62,1.,.36)*k,1.);}'}))
    feixe.frustumCulled=false;feixe.castShadow=false;feixe.userData.dynamic=true;feixe.renderOrder=3
    boi=new T.Mesh(rez(),mat);boi.castShadow=true;boi.frustumCulled=false;boi.userData.dynamic=true;boi.visible=false
    grupo.name='Disco voador';feixe.name='Feixe';boi.name='Vaca';grupo.visible=feixe.visible=false;ctx.scene.add(grupo,feixe,boi)
    disco={grupo,luz,feixe,u,piloto}
  }
  // Somewhere open near the hero, with room for it to hang over the street.
  // Ahead of the view, if there is room there: it is a thing to see come.
  function vaga(q){
    const frente=o.vista()
    for(let i=0;i<34;i++){
      const w=i<16?frente+(i%2?1:-1)*.07*i:rnd(0,6.283),r=i<16?17-(i%4)*2.2:rnd(8,18),x=q.x+Math.sin(w)*r,z=q.z+Math.cos(w)*r,u=chao(x,q.y+1.5,z,8)
      if(!u||u.s?.dynamic||!motor.clear(x,u.y+.02,z))continue
      for(const h of [10.5,14,19,26]){a.set(x,u.y+70,z);b.set(x,u.y+h,z);if(motor.geo.cast(a,b,4.7,false)>=70-h-.05&&!motor.geo.occluded(b,c.set(x,u.y+1.4,z)))return {x,z,y:u.y+h,chao:u.y}}
    }
    return null
  }
  function invade(fila){
    const q=motor.position,v=vaga(q);if(!v)return false
    if(!disco)monta()
    const w=rnd(0,6.283)
    Object.assign(n,{on:true,fase:'vem',t:0,alvo:V(v.x,v.y,v.z),p:V(v.x+Math.sin(w)*90,v.y+75,v.z+Math.cos(w)*90),de:null,chao:v.chao,piso:v.chao,fila:[...fila],hp:26,gira:0,tomba:V(),bate:0,prox:.5,tiro:4,vaca:true,berro:2,puxa:0,so:0})
    n.de=n.p.clone()
    n.foe={p:n.p.clone(),v:V(),kind:'nave',giant:true,boss:true,mode:'stand',size:2,folga:3.6,hp:26,wraps:0,guard:0,wall:null,fly:false,air:true,age:0,fresh:0,phase:0,yaw:0,flip:1,daze:0,pose:null,turn:new T.Quaternion(),tumble:V(),colours:{top:new T.Color(0xc9d4ea),legs:new T.Color(0x8450dc)},chefe:{struck:(f,h,forte)=>levou(h,forte)}}
    foes.push(n.foe);tell('Invasão alienígena! Salva a vaca!',3);play('teremim');return true
  }
  function levou(h,forte){
    if(!n.on||n.fase==='cai'||n.fase==='foge')return
    n.hp-=n.fase==='solta'||n.fase==='vem'?h*.35:h;n.bate=.35;n.tomba.set(rnd(-1,1),0,rnd(-1,1)).normalize().multiplyScalar(forte?.34:.18)
    a.copy(n.p).add(c.subVectors(motor.position,n.p).normalize().multiplyScalar(3.4));flash(a,forte?1.1:.7);if(forte||Math.random()<.4)pop(a,['CLANG!','BLAM!','TOIN!'][Math.floor(3*Math.random())]);play('clang');play(forte?'heavy':'hit',1);feel?.(forte);suit.shatter(a,forte?8:4,5,n.chao)
    if(n.hp<=0){n.fase='cai';n.t=0;n.giro=0;play('scrap');play('naveCai');pop(n.p.clone(),'ACERTOU!')}
  }
  function sai(){n.on=false;n.foe.mode='gone';const i=foes.indexOf(n.foe);if(i>=0)foes.splice(i,1);disco.grupo.visible=disco.feixe.visible=false}
  function nave(dt){
    if(!n.on)return
    n.t+=dt;n.bate-=dt;const q=prey(n.p).motor.position
    if(n.fase==='vem'){
      const k=clamp(n.t/1.9,0,1),s=1-(1-k)**3;n.p.lerpVectors(n.de,n.alvo,s);n.p.y+=Math.sin(k*Math.PI)*6
      n.tomba.set((n.alvo.z-n.de.z)*-.004*(1-s),0,(n.alvo.x-n.de.x)*.004*(1-s))
      if(k>=1){n.fase='solta';n.t=0}
    }else if(n.fase==='solta'){
      n.prox-=dt
      if(n.fila.length&&n.prox<=0){
        n.prox=.95;const kind=n.fila.shift(),f=feito(kind,b.set(n.p.x+rnd(-.5,.5),n.p.y-2.4,n.p.z+rnd(-.5,.5)));f.desce=true;f.air=true;f.fresh=.5;play('desce')
      }
      if(!n.fila.length&&n.prox<=-1.4){n.fase='fica';n.t=0}
    }else if(n.fase==='fica'){
      // Over the fight, a little to one side, never through a building.
      // Its height is from the street or the roof under the hero, not from the
      // hero, or the two would go up together.
      const piso=chao(q.x,q.y+1,q.z,60)?.y;if(piso!=null)n.piso+=(piso-n.piso)*Math.min(1,1.2*dt)
      c.set(q.x+Math.sin(t*.25)*7,n.piso+(n.alvo.y-n.chao)+.4*Math.sin(t*1.4),q.z+Math.cos(t*.25)*7);e.subVectors(c,n.p).clampLength(0,4.2).multiplyScalar(Math.min(1,.9*dt))
      if(motor.geo.cast(n.p,b.copy(n.p).add(e),4.5,false)>=e.length()-1e-3)n.p.add(e);else n.p.y+=(n.p.y<n.piso+34?1.5:0)*dt
      n.tiro-=dt
      if(n.tiro<=0&&n.p.distanceTo(q)<40){
        n.tiro=rnd(3,4.4);const u=chao(q.x,q.y+1,q.z,30)
        if(u){play('psi');marca(b.set(q.x,u.y,q.z),1.05,2.2,[1,2,.4],p=>{relampago(n.p.clone().setY(n.p.y-1.1),p,.26,.16,0x9aff5a);play('boom',.4);suit.racha?.(p,1.4,up,5);explode(p,2.2,6,'ZUUM!')})}
      }
      // Alone, it hangs about a while longer: the cow can still be had.
      if(foes.some(f=>f!==n.foe&&alive(f)))n.so=0;else{if(!n.so)tell('Agora a nave! Salva a vaca!',2.6);n.so=(n.so??0)+dt}
      if(n.so>13){n.fase='foge';n.t=0;tell('A nave fugiu com a vaca!',2.4);play('teremim')}
    }else if(n.fase==='foge'){n.p.y+=(4+60*n.t*n.t)*dt*3;if(n.t>2.2)return sai()}
    else if(n.fase==='cai'){
      n.giro+=dt*(3+6*n.t);n.p.y-=(2+15*n.t)*dt;n.tomba.set(Math.sin(n.giro),0,Math.cos(n.giro)).multiplyScalar(.30);if(Math.random()<dt*14){a.copy(n.p).add(c.set(rnd(-3,3),rnd(-.5,1.5),rnd(-3,3)));nuvem(a,1);relampago(a.clone(),b.copy(a).add(c.set(rnd(-1.4,1.4),rnd(0,1.6),rnd(-1.4,1.4))).clone(),.04,.12)}
      if(n.p.y<n.chao+1.6){
        b.copy(n.p).setY(n.chao);flash(a.copy(b).setY(n.chao+1.6),2.2);pop(a,'KABUM!');play('boom',1);play('estrondo');play('cheer');suit.racha?.(b,5.2,up,12);suit.laje?.(b,3.2,12,10);suit.shatter(b,18,9,n.chao);nuvem(a,3);feel?.(true)
        for(let i=0;i<3;i++)suit.ring(b.clone().setY(n.chao+.12+.3*i),6+2*i,.5+.1*i,[1.9,1.5,.5])
        for(let i=0;i<3;i++)scatter({p:a.copy(b).add(c.set(rnd(-3,3),1,rnd(-3,3))).clone(),v:V(0,4,0),kind:'nave',cor:[0xc9d4ea,0x8450dc,0xffc62e][i],colours:n.foe.colours})
        for(const f of foes)if(f!==n.foe&&!f.giant&&alive(f)&&f.p.distanceTo(b)<14){f.mode='reel';f.wait=2;f.age=0;f.v.y=5;f.air=true}
        tell('Derrubou a nave! A vaca tá salva!',3);n.vacaLivre=6;n.livre=V(b.x,n.chao,b.z);sai();return
      }
    }
    n.foe.p.set(n.p.x,n.p.y-1.9,n.p.z);n.foe.hp=n.hp
    // Under the beam one goes up, light as a cow.
    const m=motor.position,perto=Math.hypot(m.x-n.p.x,m.z-n.p.z)
    if((n.fase==='solta'||n.fase==='fica')&&perto<1.7&&m.y<n.p.y-3.2&&m.y>n.chao-1&&!motor.voo?.on&&motor.action.mode!=='swing'){if(!n.puxa){play('desce');n.puxa=1}motor.fling(motor.velocity.x*.9,Math.min(7.5,Math.max(2,motor.velocity.y+34*dt)),motor.velocity.z*.9)}else n.puxa=0
  }
  function gado(dt){
    if(!boi)return
    if(n.on&&n.vaca&&n.fase!=='cai'){
      n.berro-=dt;if(n.berro<=0){n.berro=rnd(3.5,6);play('mu')}
      const h=(n.p.y-n.chao)*.46+.5*Math.sin(t*1.3);boi.visible=n.fase!=='vem'||n.t>.2;boi.position.set(n.p.x+.5*Math.sin(t*.9),n.p.y-2.2-h*.7,n.p.z+.5*Math.cos(t*1.1));boi.rotation.set(.5*Math.sin(t*.8),t*.9,.45*Math.cos(t*.7));boi.scale.setScalar(1)
    }else if(n.vacaLivre>0){
      if(n.vacaLivre===6){play('mu');n.queda=6}
      n.vacaLivre-=dt;n.queda=Math.max(0,n.queda-5*dt);boi.visible=true
      boi.position.set(n.livre.x+1.5,n.livre.y+n.queda+Math.abs(Math.sin(t*6))*.22*(n.queda?0:1),n.livre.z);boi.rotation.set(0,Math.atan2(motor.position.x-boi.position.x,motor.position.z-boi.position.z)+(n.queda?n.queda*2:0),0);boi.scale.setScalar(clamp(n.vacaLivre*3,.01,1))
      if(n.vacaLivre<=0){boi.visible=false;a.copy(boi.position).y+=1;suit.ring(a.clone(),2,.4,[2,1.2,1.6],false,V(0,0,1))}
    }else if(boi.visible)boi.visible=false
  }

  function step(dt){
    t+=dt;nave(dt);gado(dt);cenario(dt);corre(dt);novos.step(dt)
    for(let i=riscos.length-1;i>=0;i--){riscos[i].age+=dt;if(riscos[i].age>riscos[i].vida)riscos.splice(i,1)}
    for(let i=marcas.length-1;i>=0;i--){
      const m=marcas[i];m.t+=dt;m.pulso-=dt
      if(m.pulso<=0){m.pulso=.16;suit.ring(m.p.clone().setY(m.p.y+.09),m.raio*(1.15-.55*m.t/m.tempo),.24,m.cor)}
      if(m.t>=m.tempo){marcas.splice(i,1);m.cai(m.p)}
    }
  }
  // Down the beam, turning.
  function desce(f,dt){f.v.set(0,-6.5,0);f.yaw+=4.5*dt;const met=slide(f,dt);if(met.floor||!f.air){f.desce=false;f.v.set(0,0,0);suit.ring(f.p.clone().setY(f.p.y+.08),1.4,.3,[1,2,.5]);f.wait=rnd(.7,1.8)}}
  const mt=new T.Matrix4(),qt=new T.Quaternion(),qs=new T.Quaternion(),st=V(),cor=new T.Color()
  function draw(dt,camera){
    let k=0
    for(const r of riscos){const f=1-r.age/r.vida;for(let i=1;i<r.pts.length&&k<RAIOS;i++){a.copy(r.pts[i-1]);b.subVectors(r.pts[i],a);const l=b.length();qt.setFromUnitVectors(up,b.divideScalar(l||1));const w=Math.max(r.grosso,.0016*camera.position.distanceTo(a))*(.35+.65*f);linha.setMatrixAt(k,mt.compose(a,qt,st.set(w,l*1.03,w)));linha.setColorAt(k++,cor.copy(r.cor).multiplyScalar(.5+1.3*f))}}
    linha.count=k;linha.visible=k>0;if(k){linha.instanceMatrix.needsUpdate=true;linha.instanceColor.needsUpdate=true}
    pintaCoisas();novos.draw(foes)
    if(!disco)return
    disco.grupo.visible=n.on
    if(n.on){
      disco.grupo.position.copy(n.p);const g=n.bate>0?Math.sin(n.bate*30)*n.bate*2:n.fase==='cai'||n.fase==='vem'?1:.12;disco.grupo.rotation.set(n.tomba.x*g+.03*Math.sin(t*1.7),n.fase==='cai'?n.giro*1.3:t*.35,n.tomba.z*g+.03*Math.cos(t*1.3))
      disco.piloto.rotation.y=-disco.grupo.rotation.y+Math.atan2(motor.position.x-n.p.x,motor.position.z-n.p.z);disco.piloto.position.y=.05*Math.sin(t*5)
      for(let i=0;i<12;i++)disco.luz.setColorAt(i,cor.set([0xff4a5a,0xffd23f,0x59d6ff,0x9aff5a][(i+Math.floor(t*5))%4]));disco.luz.instanceColor.needsUpdate=true
    }
    const f=n.on&&(n.fase==='solta'||n.fase==='fica')?1:0;disco.u.forca.value+=(f-disco.u.forca.value)*Math.min(1,6*dt);disco.feixe.visible=n.on&&disco.u.forca.value>.02;disco.u.time.value=t
    if(disco.feixe.visible){disco.feixe.position.set(n.p.x,n.p.y-1.05,n.p.z);disco.feixe.scale.set(1,Math.max(1,n.p.y-1.05-n.chao),1)}
  }
  function reset(){novos.reset();riscos.length=marcas.length=caindo.length=dentes.length=aneis.length=0;if(props)props.cubo.visible=props.dente.visible=false;n.vacaLivre=0;if(n.on)sai();if(boi)boi.visible=false;barra(false)}
  // What the view should come round to: whoever has just come, or is the
  // one to watch.
  function olhar(){
    if(n.on&&(n.fase==='vem'||n.fase==='solta'&&n.t<1.6||n.fase==='cai'))return n.p
    return foes.find(f=>f.vilao&&f.mode!=='gone'&&(f.some??1)>.5)?.p??null
  }
  return {regras,posa,olhar,step,draw,reset,desce,invade,vilao,manda,apanhou,derrota,conta,ouve,errou,feito,relampago,marca,cai,brota,soltos:novos.soltos,prepara(){traz();novos.prepara()},get nave(){return n}}
}
