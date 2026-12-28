import {anatomia} from './anatomia-visual.js'
import {T} from './three-module-qM286T2Q.js'
const paletas=['','dc2433 174087 101324 ffeac0','16132c 29274b 9de8e9 e5dfff','11131e 271621 f1203c ffb375','be223e 177eaa f3b573 fff3da','242535 434453 c99e6b f9ecd4','080911 141522 242937 f4f4f2','56aa47 474493 28275c c9f7ae','56aa47 422337 e2aa51 ffe0a4','b71d45 571931 ffa02d fff5aa','27479b 122441 b9dafa f6fbff','2157ae 10294b ff7540 ffe694','f9faff 111225 e72173 54e7df']
const codigo=`
uniform float modeloB;
uniform vec4 medidasB;
uniform vec3 aB,bB,cB,dB;
float tracoB(float x,float r){
 float w=max(fwidth(x)*.62,.001);
 return 1.-smoothstep(r-w,r+w,abs(x));
}
// Adaptado da arte de abertura assets/familia.webp
float fioB(vec2 p,vec2 a,vec2 b){
 vec2 d=b-a;
 return length(p-a-d*clamp(dot(p-a,d)/dot(d,d),0.,1.));
}
float emblemaOriginal(vec2 p){
 float d=min(length((p-vec2(0.,-.12))*vec2(1.6,1.))-.16,length(p-vec2(0.,.085))-.087);
 for(int j=0;j<4;j++){
  float dir=j<2?1.:-1.,t=mod(float(j),2.);
  vec2 v=vec2(.265+.115*t,dir*(.27-.16*t));
  vec2 w=vec2(.21+.24*t,dir*(.48-.21*t));
  d=min(d,fioB(p,vec2(.025,dir*(.07-.05*t)),v)-.026);
  d=min(d,fioB(p,v,w)-.021);
 }
 return 1.-smoothstep(-.008,.009,d);
}
float redeB(vec2 p){
 float ang=atan(p.y,p.x+.00001)*2.54648;
 float raio=length(p);
 float fi=abs(fract(ang+.5)-.5);
 return max(tracoB(fi*raio,.008),tracoB(fract(raio*4.5+.21*sin(fi*3.14159)+.5)-.5,.036));
}
`
const pintura=`
if(modeloB>.5){
 int idB=int(modeloB+.5);
 float H=medidasB.x, L=medidasB.y;
 float x=abs(vR.x)/L, y=vR.y/H, z=vR.z/L;
 float h=(vR.y-medidasB.z)/L;
 vec2 p=vec2(x,h);
 bool grande=idB>=6&&idB<=8;
 if(idB==6&&tipo==0)c0=aB;
 if(idB==6&&tipo==4)c0=vec3(.95,.98,1.);
 if(idB>=7&&idB<=8&&tipo==0)c0=aB;
 bool braco=x>.94&&y>.64;
 float faixa=h+.64*x;
 if(tipo==6){
   vec2 uv=vec2(abs(vR.x),vR.y-olhos.y)/olhos.w;
   vec3 m=aB;
   if(idB==1||idB==3)m=mix(m,idB==1?bB:cB,redeB(uv*.61)*.55);
   if(idB==2||idB==6)m=mix(m,cB,tracoB(uv.x-.34+.14*sin(uv.y*4.),.048));
   if(idB==5)m=mix(m,bB,step(uv.y,-.52+.18*uv.x));
   if(idB>=9&&idB<=11)m=mix(m,cB,tracoB(abs(uv.y)-.6+.21*uv.x,.095));
   float visor=abs(uv.y-.08-.15*uv.x);
   float lens=(1.-smoothstep(.21,.255,visor))*step(uv.x,1.72)*step(0.,vR.z);
   if(idB==5){
     m=mix(m,cB,tracoB(visor-.32,.045)*step(0.,vR.z));
     m=mix(m,bB,lens);m=mix(m,dB,lens*tracoB(uv.x-.77,.27));
     vidro=0.;
   }else{
     float frame=length((uv-vec2(.8,.02))*vec2(.88,1.34)-vec2(0.,.46*(uv.x-.8)));
     if(idB<=4&&vR.z>0.)m=mix(m,idB==3?cB:vec3(.004),1.-smoothstep(.54,.60,frame));
     m=mix(m,dB,vidro);
   }
   if(idB==12){
     vec2 qB=uv-vec2(.82,.015);
     qB.y-=.43*qB.x;
     float lB=length(qB*vec2(1.36,2.16));
     m=aB;
     if(vR.z>.01){
       m=mix(m,cB,1.-smoothstep(.90,.99,lB));
       m=mix(m,vec3(.12,.014,.075),1.-smoothstep(.76,.81,lB));
       vidro=1.-smoothstep(.64,.71,lB);
       m=mix(m,vec3(1.),vidro);
     }
     fio=0.;
   }
   c0=m;
 }
 if((tipo==0||tipo==5||tipo==8||tipo==9)&&(!grande||y<.995||x>.65)){
   vec3 tecido=bB;
   float luva=abs(vR.x)/medidasB.w;
   float bota=y-.06*x;
   float corte=faixa+.60;
   if(idB==12){
     float recorte=h+.75-.96*x;
     tecido=mix(bB,aB,smoothstep(-.02,.02,recorte));
     if(y<.715)tecido=bB;
     if(y>.9&&x<1.08)tecido=aB;
     if(braco&&y>.74){
       float av=(vR.y-1.36)/L;
       tecido=aB;
       if(av<.18-.45*luva&&luva<.94){
         tecido=mix(cB,dB,redeB(vec2(luva*3.,av)*.92)*.84);
       }
     }
     if(y<.093)tecido=dB;
     if(y<.017)tecido=vec3(.035,.12,.155);
     if(y>.094&&y<.139)tecido=mix(tecido,dB,tracoB(abs(x-.65)-.145+3.*(y-.11),.032));
     fio=0.;
   }else if(idB==1){
     // Cintura acima do quadril. A calça fica inteiramente azul até as botas.
     bool vermelho=braco?(luva>.66||y>.928):(y>.675&&(x<.37+max(0.,y-.765)*4.8||y>.87));
     if(!braco&&y>.647&&y<.68)vermelho=true;
     if(y<.265+.026*x)vermelho=true;
     tecido=vermelho?mix(aB,vec3(.009,.008,.019),redeB(p)*.76):bB;
     fio=0.;
   }else if(idB==2||idB==6){
     float r=length(p), g=sin(7.*atan(h,x+.001)+r*9.+sin(y*32.)*.7);
     tecido=mix(aB,bB,.45+.45*g);
     tecido=mix(tecido,cB,tracoB(g+.3*sin(14.*r),.087)*smoothstep(-1.8,-.1,h));
     if(tipo==8)tecido=mix(aB,cB,tracoB(fract(vUv.x*4.)-.5,.095));
   }else if(idB==3){
     float k=h-.58*x+.46;
     tecido=mix(aB,bB,step(.0,k));
     tecido=mix(tecido,cB,tracoB(k,.091)+tracoB(k+.19,.025));
     if(h>-.27)tecido=mix(tecido,cB,redeB(p)*.38);
     if(luva>.9||bota<.09)tecido=cB;
   }else if(idB==4){
     tecido=aB;
     float u=vR.x/L;
     float rag=abs(fract(u*4.6+.32*sin(u*14.))-.5);
     float hem=.628+.075*rag+.013*sin(u*19.)+.008*sin(u*39.);
     float sleeve=.91+.04*sin(51.*h)+.06*sin(17.*h);
     float edge=min((y-hem)*6.,sleeve-x);
     if(edge>0.){
       tecido=bB*(.88+.1*sin(26.*u+3.*h)+.06*cos(38.*h+u*11.));
       tecido=mix(tecido,vec3(.35,.68,.86),tracoB(edge,.018));
       if(y<.72&&abs(u+.46+.48*h+.54)<.018)tecido=aB;
     }
     if(y<.257){
       tecido=vec3(.011,.012,.019);
       if(y<.018)tecido=vec3(.003);
       if(y>.018&&y<.024)tecido=vec3(.11,.105,.12);
       if(y>.107&&y<.224&&abs(x-.55)<.19&&z>-.19)
         tecido=mix(vec3(.029,.031,.046),vec3(.072,.078,.09),tracoB(fract(y*88.)-.5,.084));
       if(y<.055&&z>.30)tecido=vec3(.027,.028,.039);
     }
     fio=0.;
   }else if(idB==5){
     tecido=mix(aB,bB,step(.32,x)*step(-1.3,h));
     tecido=mix(tecido,cB,tracoB(x-.28-.24*h,.023)*step(-1.42,h));
     if(h< -1.45||braco)tecido=aB;
   }else if(idB==7||idB==8){
     tecido=aB;
     // Ombreado das inserções musculares sem textura de pedra.
     float frente=smoothstep(.05,.31,z);
     float meio=exp(-x*x*1100.)*smoothstep(.63,.72,y)*(1.-smoothstep(.86,.94,y));
     float peitoral=tracoB(y-.811-.064*pow(x-.31,2.),.008)*(1.-smoothstep(.49,.77,x));
     float abdomen=0.;
     for(int j=0;j<3;j++){
       vec2 d=vec2((x-.179)/.19,(y-.659-.058*float(j))/.031);
       abdomen+=exp(-dot(d,d))*(.19+.19*d.y);
     }
     tecido*=1.+frente*(abdomen-.17*meio-.16*peitoral);
     float barra=.35+.024*abs(fract(vR.x*23.)-.5)+.012*sin(32.*x);
     float cintura=idB==7?.687+.009*min(x,1.):.61;
     if(y<cintura&&y>barra){
       tecido=bB*(.86+.10*cos(x*29.+4.*y)+.07*sin(49.*y+6.*x));
       if(y>cintura-.035)tecido=idB==7?cB:bB*.5;
       if(idB==7){
         float costura=tracoB(y-cintura+.031,.0015)+tracoB(y-cintura+.006,.0015);
         tecido+=vec3(.042,.038,.082)*costura;
       }
       if(idB==7&&abs(x-.664)<.016)tecido*=1.38;
     }
     if(idB==8){
       float tira=h-1.04*vR.x/L+.19;
       if((abs(tira)<.12&&y>.63)||bota<.20||luva>.70)tecido=bB;
       tecido=mix(tecido,cB,tracoB(abs(tira)-.113,.014)*step(.63,y));
       if(abs(y-.604)<.015)tecido=cB;
     }
   }else{
     float v=h-.48*x+.45;
     tecido=mix(bB,aB,step(0.,v));
     if(idB==10)v+=.17*sin(7.*h+x*2.);
     if(idB==11)v=length(p)-.54;
     tecido=mix(tecido,cB,max(tracoB(v,.076),tracoB(v+.19,.025)));
     if(bota<.23||luva>.81)tecido=mix(aB,cB,step(.88,luva)+step(bota,.092));
     if(idB==11&&tipo==9)tecido=cB;
   }
   if(idB==6&&tipo==8)tecido=aB;
   if(!braco&&idB!=7&&idB!=8&&abs(h)<.56&&x<.57){
     if(idB==12){if(z>0.)tecido=mix(tecido,bB,emblemaOriginal(p*1.18));}else if(idB<=6){
       float tamanho=idB==1?1.52:idB==3?1.08:idB==4?1.18:.94;
       vec3 tinta=idB==1||idB==4?vec3(.003):idB==3?cB:dB;
       tecido=mix(tecido,tinta,emblemaOriginal(p*tamanho));
     }else{
     float r=length(p),ang=atan(h,x+.0001);
     float petals=idB==11?12.:idB==5?4.:idB==3?6.:8.;
     float raio=.275+.105*cos(ang*petals);
     if(idB==2||idB==6)raio+=.07*sin(ang*3.);
     if(idB==9||idB==10)raio=.27+.095*cos(ang*4.+r*8.);
     tecido=mix(tecido,cB,tracoB(r-raio,.034));
     tecido=mix(tecido,dB,1.-smoothstep(.102,.118,r));
     tecido=mix(tecido,dB,tracoB(r-.455,.014)*step(.1,cos(ang*petals)));
   }
   }
   if(idB==6&&tipo==5)tecido=vCor.rgb;
   c0=tecido; brilho=idB==2||idB==6||idB==10?.65:idB==4?.055:idB==7||idB==8?.095:.21;
 }
}
`
export function aplicarVisual(body,forma,roupa,mascara){
 const n=roupa.poder===forma&&!body.id.endsWith('-casual')?roupa.visual||0:0
 if(!n&&!body.adornos)return
 const {mat,b}=body,J=b.corpo.J,U=mat.uniforms
 if(!U.modeloB){
   U.modeloB={value:0}
   U.medidasB={value:new T.Vector4(J[16],J[21],J[10]+.23*J[21],J[27])}
   for(const k of 'abcd')U[k+'B']={value:new T.Color()}
   mat.fragmentShader=codigo+mat.fragmentShader.replace('float nl=dot(N,sun),nv',pintura+'float nl=dot(N,sun),nv')
   mat.needsUpdate=true
 }
 U.modeloB.value=n
 anatomia(body,n)
 U.temMapa.value=(n>=6&&n<=8)?0:(body.d.mapas.cor?1:0)
 for(const item of body.adornos??[]){item.removeFromParent();item.geometry.dispose();item.material.dispose()}
 const lista=body.adornos=[]
 if(body.mascara)body.mascara.sincroniza=null
 if(!n){if(body.solAtivo)body.mascara?.poe(mascara.on,true);body.solAtivo=false;return}
 body.solAtivo=n===11
 if(n===11)body.mascara?.poe(false,true)
 else body.mascara?.poe(mascara.on,true)
 const cores=paletas[n].split(' ').map(c=>parseInt(c,16))
 cores.forEach((c,i)=>U['abcd'[i]+'B'].value.setHex(c))
 U.tomA.value.copy(U.aB.value)
 const [a,base,metal,luz]=cores
 function peca(osso,g,cor,x,y,z,sx,sy,sz,rz=0,rx=0){
   const m=new T.Mesh(g,new T.ShaderMaterial({
     side:T.DoubleSide,uniforms:{tinta:{value:new T.Color(cor)}},
     vertexShader:'varying vec3 norm; void main(){norm=normalMatrix*normal;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
     fragmentShader:`varying vec3 norm;uniform vec3 tinta;
       void main(){vec3 n=normalize(norm);float l=dot(n,normalize(vec3(.48,.74,.66)));
       float rim=pow(1.-abs(n.z),3.);
       vec3 color=tinta*(.37+.64*smoothstep(-.18,.36,l))+.13*rim+vec3(.32)*pow(max(0.,dot(n,normalize(vec3(.24,.43,.85)))),38.);
       gl_FragColor=vec4(color,1.);

       }`
   }))
   m.position.set(x,y,z);m.scale.set(sx,sy,sz);m.rotation.set(rx,0,rz)
   b.ossos[osso].add(m);lista.push(m);return m
 }
 const esfera=(...v)=>new T.SphereGeometry(1,24,16,...v)
 const caixa=()=>new T.BoxGeometry()
 const L=J[21],D=J[13]-J[10]
 if(n>3&&n!==12&&n!==7&&n!==6)for(const s of [-1,1]){
   const i=s>0?8:27,F= Math.abs(J[27]-J[24])
   for(let j=0;j<(n===4||n===8?4:2);j++){
     let r=F*(n===8?.44:n===7?.4:n===6?.305:.247)-j*.001
     peca(i,new T.CylinderGeometry(r,r*1.04,F*(j===0?.16:.061),16),j%2?metal:base,s*F*(.85-.125*j),0,0,1,1,1,1.571)
   }
   if(n===9||n===10||n===3)for(let j=0;j<3;j++)
     peca(i,new T.ConeGeometry(1,1,4),j===1?luz:metal,s*F*(.67-.14*j),0,-F*.23,F*.084,F*.42,F*.11,s*1.24)
 }
 if(n===12){
   // Capuz com abertura oval e borda dobrada. Medidas locais do osso da cabeça da Bruna.
   const tecido=new T.PlaneGeometry(1,1,64,48),pos=tecido.attributes.position
   const borda=[]
   for(let i=0;i<pos.count;i++){
     const u=pos.getX(i)+.5,t=pos.getY(i)+.5
     const ang=Math.PI*(2*u-1),co=Math.cos(ang),si=Math.sin(ang)
     // As seções envolvem a cabeça a partir da nuca até o contorno da abertura.
     const phi=t*2.19
     const ry=.164*Math.sin(phi),rx=.13*Math.sin(phi)
     const X=si*rx*(1-.17*t**5)+.0025*Math.sin(5*ang)*t*t
     const Y=.085+.016*Math.pow(Math.max(0,co),12)*t+co*ry*(1-.18*t**5)-.014*t**4+.008*Math.cos(3*ang)*t**6-.026*Math.max(0,-co)*t**3
     const Z=-.018-.157*Math.cos(phi)+.032*t**5+.012*co*t**3-.032*Math.max(0,-co)*t**6
     pos.setXYZ(i,X,Y,Z)
     if(t>.999) borda.push(new T.Vector3(X,Y,Z))
   }
   tecido.computeVertexNormals()
   const alto=peca(5,tecido,a,0,0,0,1,1,1)
   alto.material.vertexShader='varying vec2 pano;'+alto.material.vertexShader.replace('norm=','pano=uv;norm=')
   alto.material.fragmentShader='varying vec2 pano;'+alto.material.fragmentShader.replace('gl_FragColor=',`
     float v=pano.y,u=pano.x;
     float f=abs(fract(24.*u+.5)-.5);
     float linha=abs(fract(19.*v+.25*sin(3.14159*f)+.5)-.5);
     if(v>.90){
       color=mix(vec3(.71,.012,.165),vec3(.99,.26,.58),1.-smoothstep(.025,.068,min(f,linha)));
     }else color*=.93+.07*cos(u*37.+v*3.);
     gl_FragColor=`)
   borda.pop()
   const vivo=peca(5,new T.TubeGeometry(new T.CatmullRomCurve3(borda,true),100,.0045,8,true),a,0,0,0,1,1,1)
   const baixo=peca(3,esfera(),a,0,.088,-.164,.125,.112,.072,.04,-.23)
   peca(3,new T.TorusGeometry(.098,.019,12,48),a,0,.166,-.019,1,.93,1,0,1.32)
   const mascara=body.mascara
   if(!mascara.capuz){
     for(const key of ['poe','at','passo']){
       const original=mascara[key]
       mascara[key]=(...args)=>{original(...args);mascara.sincroniza?.()}
     }
     mascara.capuz=true
   }
   mascara.sincroniza=()=>{
     const m=U.mascara.value
     const levantado=m.y>.5&&m.x<1.508
     alto.visible=vivo.visible=levantado
     baixo.visible=!levantado
   }
   mascara.sincroniza()
 }
 if(n===6){
   const path=new T.CatmullRomCurve3([[0,.071,.126],[.008,.064,.19],[.04,.009,.237],[.108,-.048,.242],[.171,-.049,.223],[.198,-.018,.19]].map(v=>new T.Vector3(...v)))
   const g=new T.TubeGeometry(path,42,.026,16,false),p=g.attributes.position
   for(let i=0;i<p.count;i++){
     const t=Math.floor(i/17)/42,o=path.getPointAt(t),d=new T.Vector3().fromBufferAttribute(p,i).sub(o)
     d.y*=.60;d.z*=.8;d.x*=1.24;d.multiplyScalar(.08+1.03*(1-t*t));d.add(o)
     p.setXYZ(i,d.x,d.y,d.z)
   }
   g.computeVertexNormals();peca(5,g,0xdd0c29,0,0,0,1,1,1)
 }
 if(n===7){
   // Base recortada nas têmporas e mechas penteadas para trás.
   function cabelo(g,x,y,z,w,h,d,rz=0,rx=0,cor=0x08090d){
     const m=peca(5,g,cor,x,y,z,w,h,d,rz,rx)
     m.material.fragmentShader=m.material.fragmentShader.replace('.13*rim+vec3(.32)', '.018*rim+vec3(.018)')
     return m
   }
   const topo=esfera(),v=topo.attributes.position
   for(let i=0;i<v.count;i++){
     const x=v.getX(i),y=v.getY(i),z=v.getZ(i)
     const linha=.132+.064*z+.017*Math.abs(x)
     v.setY(i,linha+(.264-linha)*(y+1)*.5)
   }
   topo.computeVertexNormals()
   cabelo(topo,0,0,-.013,.121,1,.146)
   // A nuca acompanha a curva do crânio e entra por baixo das costeletas.
   const nuca=new T.PlaneGeometry(1,1,64,18),pN=nuca.attributes.position
   for(let i=0;i<pN.count;i++){
     const a=pN.getX(i)*Math.PI,t=pN.getY(i)+.5
     const onda=Math.cos(a*19+t*1.6)*.004+Math.sin(a*11-t)*.003
     const base=.043+.052*Math.pow(Math.abs(Math.sin(a)),3)+onda
     const r=.82+.21*Math.sin(t*3.14)+onda*1.9
     pN.setXYZ(i,.118*r*Math.sin(a),base+(.224-base)*t,-.019-(.116+.017*t)*r*Math.cos(a))
   }
   nuca.computeVertexNormals()
   cabelo(nuca,0,0,0,1,1,1)
   for(let j=-5;j<=5;j++){
     const a=j*.256
     cabelo(esfera(),.099*Math.sin(a),.134+.014*Math.abs(Math.sin(a)),-.021-.109*Math.cos(a),.022,.069+.006*Math.cos(j*4),.022,-a*.25,-.23,j%2?0x0e0f15:0x090a0e)
   }
   for(let j=-4;j<=4;j++){
     const k=j/4
     const g=esfera(),p=g.attributes.position
     for(let i=0;i<p.count;i++){
       const t=p.getY(i),r=1-.55*t
       p.setXYZ(i,p.getX(i)*r+.26*t*t,t,p.getZ(i)*r-.75*t*t)
     }
     g.computeVertexNormals()
     cabelo(g,k*.096,.231-.038*k*k,.053-.044*k*k,.024,.055+.015*Math.cos(4*j),.044,-.21-k*.64,-.29,j%2?0x15151b:0x0d0d12)
   }
   for(let j=-3;j<=3;j++){
     const k=j/3
     cabelo(new T.ConeGeometry(1,1,9),k*.085,.204-.019*k*k,.107-.047*k*k,.026,.055+.024*Math.cos(3*j),.022,3.43+.18*k,-.20,0x101016)
     cabelo(new T.ConeGeometry(1,1,9),k*.088,.252-.03*k*k,-.021,.031,.086+.021*Math.cos(3*j),.048,-k*.7,-.68,0x0d0e14)
   }
   for(const s of [-1,1])cabelo(esfera(),s*.106,.162,-.027,.018,.061,.065,-s*.14,-.37)
 }
 if(n===4){
   // Dimensiona as correias pela seção de cada panturrilha em repouso.
   const {position:pos,tipo:tipo}=body.d.geometria.attributes
   const couro=0x181822,gun=0x414453,prata=0xc2c8ce
   for(const s of [-1,1]){
     const i=s>0?45:49,joelho=J[3*i+1],tornozelo=J[3*i+4],canela=joelho-tornozelo
     const fita=(t,h,cor,fivela)=>{
       const y=tornozelo+t*canela
       let minX=9,maxX=-9,minZ=9,maxZ=-9
       for(let j=0;j<pos.count;j++){
         const x=pos.getX(j),z=pos.getZ(j)
         if(x*s<0||Math.abs(pos.getY(j)-y)>canela*.064||![0,5].includes(tipo.getX(j)))continue
         minX=Math.min(x,minX);maxX=Math.max(x,maxX);minZ=Math.min(z,minZ);maxZ=Math.max(z,maxZ)
       }
       const w=(maxX-minX)*.53,d=(maxZ-minZ)*.53
       if(w<=0||d<=0)return
       const X=(maxX+minX)/2-J[3*i],Y=y-joelho,Z=(maxZ+minZ)/2-J[3*i+2]
       peca(i,new T.CylinderGeometry(1.025,.98,1,24),cor,X,Y,Z,w,h*canela,d)
       if(fivela){
         for(const [c,dx,dy,off] of [[prata,.66,1.28,0],[couro,.43,.69,.007]]){
           const m=peca(i,caixa(),c,X+s*w*.54,Y,Z+d*.855+off*canela,w*dx,h*canela*dy,.033*canela)
           m.rotation.y=s*.53
         }
       }
     }
     fita(.715,.083,couro,false)
     fita(.605,.066,gun,true)
     fita(.225,.07,gun,true)
     fita(.128,.045,couro,false)
   }
 }
 if(n===5){
   const m=body.d.dados.mascara,w=m.larg,Y=m.topo-J[16],Z=m.meio-J[17]
   peca(5,new T.CylinderGeometry(.94,1.12,.86,24),a,0,Y,Z,w,w,w,0,-.11)
   peca(5,new T.CylinderGeometry(1.1,1.16,.21,24),metal,0,Y-w*.26,Z,w,w,w,0,-.11)
   peca(5,new T.CylinderGeometry(1.72,1.74,.085,32),base,0,Y-w*.39,Z,w,w,w*1.18,0,-.11)
 }
 if(n===8){
   const inicioElmo=lista.length
   // Bronze polido e aço escovado: reflexos do céu, horizonte e chão.
   function liga(osso,g,cor,x,y,z,sx=1,sy=1,sz=1,rz=0,rx=0){
     const m=peca(osso,g,cor,x,y,z,sx,sy,sz,rz,rx)
     m.material.fragmentShader=m.material.fragmentShader.replace('gl_FragColor=',`
       vec3 ref=reflect(vec3(0.,0.,-1.),n);
       float f=ref.y+.13*sin(5.*ref.x);
       float faixa=smoothstep(-.21,.02,f)-smoothstep(.02,.18,f);
       color=tinta*(.26+.68*smoothstep(.07,.82,f)+.32*l+.46*faixa)
         +vec3(.53,.64,.78)*pow(max(0.,dot(ref,normalize(vec3(-.76,.4,.56)))),16.)
         +vec3(.94,.84,.71)*pow(max(0.,dot(ref,normalize(vec3(.52,.74,.47)))),25.)
         +.19*rim;
       gl_FragColor=`)
     return m
   }
   const bronze=0xe4ae56,aco=0x8598ad,escuro=0x354151
   // Calota, viseira, aba traseira e protetores de bochecha.
   liga(5,esfera(0,Math.PI*2,0,1.69),aco,0,.159,-.018,.139,.151,.16)
   liga(5,new T.CylinderGeometry(.134,.148,.038,48,1,true),bronze,0,.159,-.017,1,1,1.15)
   liga(5,new T.CylinderGeometry(.144,.171,.077,32,1,true,1.35,3.58),escuro,0,.106,-.018,1,1,1.18)
   liga(5,new T.TorusGeometry(.138,.009,10,48),bronze,0,.139,-.016,1,1.17,1,0,Math.PI/2)
   for(const s of [-1,1]){
     const guard=liga(5,caixa(),aco,s*.098,.082,.068,.055,.14,.074,-s*.12,.22)
     guard.rotation.y=s*.55
     liga(5,esfera(),bronze,s*.124,.12,.067,.022,.026,.023)
     liga(5,esfera(),bronze,s*.068,.156,.121,.009,.009,.009)
   }
   liga(5,new T.CylinderGeometry(.016,.009,.088,6),bronze,0,.113,.14,1,1,1,0,-.12)
   // Crista vermelha em leque ao longo da linha central.
   for(let i=0;i<=27;i++){
     const a=-1.13+i*.101
     const len=.075+.035*Math.cos(a)
     peca(5,caixa(),i%3===0?0x8e1420:0xc31e31,0,.16+(.151+len*.5)*Math.cos(a),-.018+(.16+len*.5)*Math.sin(a),.053,len,.028,0,a)
   }
   liga(5,new T.TorusGeometry(.155,.026,12,40,2.85),bronze,0,.16,-.018).rotation.set(0,Math.PI/2,.41,'YXZ')
   for(const p of lista.slice(inicioElmo)){
     p.scale.multiplyScalar(.89)
     p.position.multiplyScalar(.89);p.position.y+=.018
   }
   // Placas articuladas ao úmero. Os aros acompanham o braço em qualquer pose.
   liga(7,esfera(),escuro,.025,.026,0,.225,.232,.244)
   for(let i=0;i<3;i++){
     const x=.017+i*.067,R=.249-i*.013
     liga(7,new T.CylinderGeometry(R,R-.021,.087,40,1,true),i===1?escuro:aco,x,.026,0,1,1,1,-Math.PI/2)
     liga(7,new T.TorusGeometry(R-.002,.009,8,48),bronze,x+.041,.026,0).rotation.y=Math.PI/2
     for(const phi of [-.62,0,.62])liga(7,esfera(),bronze,x+.013,.026+R*Math.sin(phi),R*Math.cos(phi),.012,.012,.012)
   }
   liga(7,esfera(),bronze,-.061,.025,.22,.063,.063,.018)
   liga(7,esfera(),escuro,-.061,.025,.23,.044,.044,.013)
   for(let i=-3;i<=3;i++){
     const phi=i*.37
     peca(0,caixa(),i%2?0x612938:base,.79*L*Math.sin(phi),-.38*L,.69*L*Math.cos(phi),.253*L,.94*L,.07*L).rotation.y=phi
     peca(0,esfera(),metal,.82*L*Math.sin(phi),-.05*L,.75*L*Math.cos(phi),.054*L,.054*L,.054*L)
   }
 }
 if(n===4||n===5||n===11){
   peca(3,new T.TorusGeometry(L*(n===4?.53:.61),L*(n===4?.096:.12),12,40),n===11?metal:base,0,D*.82,-L*.09,1,1,1,0,1.48)
   if(n===4)peca(3,esfera(),base,0,D*.59,-L*.59,L*.66,L*(n===4?.53:.61),L*.42)
   if(n===5)for(let j=0;j<3;j++)for(const s of [-1,1])
     peca(3,esfera(),metal,s*.22*L,(-.07+j*.23)*L,L*.55,L*.044,L*.044,L*.035)
   if(n===11&&!body.manto){
     const geo=new T.PlaneGeometry(1,1,24,24),v=geo.attributes.position
     for(let i=0;i<v.count;i++){
       const t=.5-v.getY(i),x=v.getX(i)
       v.setXYZ(i,x*L*(1.75+t),D*.86-J[16]*.61*t,-L*(.53+.85*t+.11*Math.cos(26*x))-.06*t*t)
     }
     peca(3,geo,0xc83748,0,0,0,1,1,1)
   }
 }
}
