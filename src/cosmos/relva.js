// Grass, as far as one sees single blades of it: thought of by the graphics
// card at each picture, tuft by tuft, out of the number of the spot it grows
// on (ruido.js, SORTE), so that it costs no memory and is always the same. It
// takes the colour of the ground it comes out of, bends in gusts that are seen
// to run over it, and makes way for whoever walks there.
import * as T from 'three'
import {SORTE} from './ruido.js'
import {LUZ,CURVA,cor} from './tinta.js'
import {PALETA} from './esfera.js'

const V=(...a)=>new T.Vector3(...a),{ceil,floor,min,max,cos,PI,atan,tan}=Math,um=v=>({value:v}),QUEM=4,LIMPOS=12

// Near by many fine blades to a tuft; farther off a few that are plain.
export function relva({cena,u,terra,low,leve}){
  const K=terra.comum,ANEIS=leve?[{folhas:3,fino:false,passo:.70,de:0,ate:13}]:low?[{folhas:5,fino:true,passo:.62,de:0,ate:10},{folhas:3,fino:false,passo:.86,de:9,ate:25}]:[{folhas:7,fino:true,passo:.58,de:0,ate:13},{folhas:3,fino:false,passo:.80,de:12,ate:35}],RAIO=ANEIS.at(-1).ate
  const uni={...u,alturas:K.alturas,folhas:K.folhas,limpos:um(Array.from({length:LIMPOS},()=>V(0,0,-1))),foto:K.foto,grao:K.grao,pal:K.pal,lim:K.lim,escalaH:K.escalaH,tom:K.tom,ancoraP:K.ancoraP,lesteP:K.lesteP,sulP:K.sulP,raio:K.raio,temMar:K.temMar,neve:K.neve,neveC:K.neveC,
    semente:um(0),frente:um(V(0,0,1)),abre:um(-1),regra:um(new T.Vector4(.9,3,300,.8)),semRelva:um(V(0,0,0)),alto:um(new T.Vector2(.3,.62)),ponta:um(new T.Vector4(1,1,1,0)),flor:um([V(1,1,1),V(1,1,1),V(1,1,1)]),flores:um(0),quem:um(Array.from({length:QUEM},()=>new T.Vector4(0,-1e5,0,1)))}
  const aneis=ANEIS.map(({folhas,fino,passo,de,ate})=>{
    const L=2*ceil(ate/passo)+1,g=new T.InstancedBufferGeometry(),P=[],I=[],canto=um([0,0]),mio=(x,k=2)=>x.toFixed(k)
    // Each blade: x which side, y how far up, z which blade.
    for(let k=0;k<folhas;k++){const a=P.length/3;if(!fino){P.push(-1,0,k,1,0,k,0,1,k);I.push(a,a+1,a+2)}else{P.push(-1,0,k,1,0,k,-.8,.52,k,.8,.52,k,0,1,k);I.push(a,a+1,a+3,a,a+3,a+2,a+2,a+3,a+4)}}
    g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setIndex(I);g.instanceCount=L*L
    const m=new T.Mesh(g,new T.ShaderMaterial({name:'Relva',uniforms:{...uni,canto},side:T.DoubleSide,defines:{...(leve?{LEVE:1}:{SOMBRA:1}),...(fino&&{FINA:1})},
    vertexShader:/* glsl */`precision highp int;
      ${CURVA}${SORTE}${terra.CHAO}${LUZ}${PALETA}
      uniform ivec2 canto;uniform int semente;uniform vec3 semRelva,frente,limpos[${LIMPOS}],ancoraP,lesteP,sulP,neveC,flor[3];uniform float abre,raio,temMar,tom,flores;uniform vec4 regra,ponta,quem[${QUEM}];uniform vec2 alto,escalaH,neve;uniform sampler2D foto,grao;
      varying vec3 vC,vP;
      void main(){
        gl_Position=vec4(2.,2.,2.,1.);vC=vP=vec3(0.);
        ivec2 c=canto+ivec2(gl_InstanceID%${L},gl_InstanceID/${L});vec2 w=(vec2(c)+vec2(sorte(c,semente+1),sorte(c,semente+2)))*${mio(passo)},o=w-olho.xz;float d=length(o);if(d>${mio(ate)}||d<${mio(de*.86)})return;
        float f=length(frente.xz);if(f>.45&&d>3.&&dot(o,frente.xz)<abre*d*f)return;
        vec2 gr;float y=chaoEm(w,gr);if(y<regra.y||y>regra.z)return;
        float g1=textureLod(grao,w/270.,0.).r,g2=textureLod(grao,(w.yx*1.13+91.)/33.,0.).r,n=g1*.62+g2*.38-.5,s0=sorte(c,semente);
        // Where it is thick, and where there is none: by patches, less of it on slopes, by the water and high up.
        float ing=length(gr),qt=regra.x*smoothstep(-.16,.02,n+regra.x-.72)*(1.-smoothstep(regra.w*.62,regra.w,ing))*smoothstep(regra.y,regra.y+2.6,y+n*5.)*(1.-smoothstep(regra.z-70.,regra.z,y));if(neve.y>0.)qt*=1.-smoothstep(neve.x,neve.y,y+n*150.);
        for(int i=0;i<${LIMPOS};i++){vec3 k=limpos[i];if(k.z>0.)qt*=smoothstep(k.z-.6,k.z+1.2,distance(w,k.xy)+n*2.);}
        if(semRelva.z>0.)qt*=smoothstep(semRelva.z-50.,semRelva.z+10.,distance(w,semRelva.xy)+n*70.);
        if(s0>qt)return;
        // --- What colour the ground is there (relevo.js) ---
        vec3 N=normalize(vec3(-gr.x,1.,-gr.y));float D=length(w),a0=D/raio;vec3 G=D<1.?ancoraP:ancoraP*cos(a0)+(lesteP*w.x+sulP*w.y)/D*sin(a0);
        vec4 F=textureLod(foto,vec2(atan(G.x,G.z)/6.2831853+.5,.5-asin(clamp(G.y,-1.,1.))/3.14159265),0.);float tipo=F.w*1.6,h=F.z+(y-(F.z-escalaH.y)*escalaH.x)*(1./1900.);
        vec3 b=chaoDe(h,min(tipo,1.),(1.-N.y)*1.9,n*1.5);b=mix(b,pal[7],smoothstep(1.02,1.5,tipo)*.6);if(temMar>.5)b=mix(pal[0]*mix(.80,1.05,g2),b,smoothstep(2.2,9.,y+n*9.));
        // (At the bottom of the sea it has a colour of its own.)
        if(temMar>1.5)b=ponta.rgb*(.34+.34*g1);
        b*=tom*(.90+.12*smoothstep(.49,.53,g2+n*.25)+.08*smoothstep(.60,.64,g1+n*.2));
        // --- The blade ---
        int k=int(position.z+.5);float r1=sorte(c,semente+10+k),r2=sorte(c,semente+20+k),an=r1*6.2831853+float(k)*2.4,up=position.y;vec2 dir=vec2(cos(an),sin(an)),lado=vec2(-dir.y,dir.x);
        // A flower: one blade is its stalk, the next its head.
        #ifdef FINA
        bool ehFlor=flores>0.&&k<2&&sorte(c,semente+3)<flores*smoothstep(.46,.60,textureLod(grao,w/61.+.3,0.).r),cab=ehFlor&&k==1;if(ehFlor){an=sorte(c,semente+5)*6.2831853;dir=vec2(cos(an),sin(an));lado=vec2(-dir.y,dir.x);r2=.5;}
        #else
        const bool ehFlor=false,cab=false;
        #endif
        float some=(1.-smoothstep(${mio(ate*(ate===RAIO?.70:.86))},${mio(ate*.99)},d))${de?`*smoothstep(${mio(de*.86)},${mio(de)},d)`:''},A=mix(alto.x,alto.y,r2*r2*.6+.4*g2)*(.55+.45*smoothstep(0.,.5,qt-s0))*some*(ehFlor?1.45:1.);
        // Gusts: seen to go over it, light and dark.
        float v=textureLod(grao,(w+time*vec2(3.4,1.9))/46.,0.).r,t=time*2.1+w.x*.7+w.y*.5+r1*4.,so=.10+.62*smoothstep(.40,.72,v);vec2 curvado=dir*(.20+.34*r2)+vec2(.87,.49)*so*(.72+.28*sin(t))+vec2(sin(t*1.7),cos(t*1.3))*.05;
        // And whoever is in the midst of it.
        float pisa=0.;for(int i=0;i<${QUEM};i++){vec4 q=quem[i];vec2 e=w-q.xz;float l=length(e),z=(1.-smoothstep(q.w*.25,q.w,l))*(1.-smoothstep(.5,1.6,abs(q.y-y)));curvado+=e/max(l,.05)*z*1.5;pisa=max(pisa,z);}
        A*=1.-.45*pisa;float la=(cab?(up>.4&&up<.6?.060:0.):ehFlor?.018:${mio(fino?.030:.040,3)}+.022*r1)*(up>.9?0.:1.)*(1.+.055*d);if(cab)up=.90+up*.24;
        vec3 Q=vec3(w.x,y-.04,w.y);Q.xz+=dir*(ehFlor?.02:.04+.20*r2)+lado*position.x*la+curvado*A*up*up*.9;float incl=dot(curvado,curvado);Q.y+=A*up*(1.-.22*min(1.6,incl)*up);
        // (Not right before the eye.)
        Q=mix(vec3(w.x,y,w.y),Q,smoothstep(.9,3.2,distance(cameraPosition,Q)));vP=Q;gl_Position=projectionMatrix*viewMatrix*vec4(curvar(Q),1.);
        // Lit as the ground is, lighter to the tip.
        vec3 cor=mix(b*mix(.80,.98,r1),mix(b*1.22+.03,ponta.rgb*(.86+.28*r2),ponta.a),up*up*.9+.1*up);cor*=1.+.20*so*up;if(cab)cor=flor[int(sorte(c,semente+4)*2.99)]*(.70+.36*up);
        vec3 n2_=normalize(N+vec3(curvado.x,0.,curvado.y)*.18);float dl=dot(n2_,sol),s=dl>-.1?sombra(vec3(w.x,y+.1,w.y),N):1.,tl=(smoothstep(-.06,.10,dl)*.62+smoothstep(.30,.52,dl)*.38)*s;
        vec3 luz=mix(mix(luzChao,luzCeu,N.y*.5+.5)*mix(.78,1.,up),luzSol,tl);for(int i=0;i<${4};i++){vec4 q=lampada[i];if(q.w<=0.)continue;vec3 e=q.xyz-Q;float z=1.-dot(e,e)*q.w;if(z>0.)luz+=lampadaCor[i]*z*z*.8;}
        if(nevoa.w>.5&&Q.y<0.)luz+=luzSol*luzNoFundo(w+Q.y*.35)*exp(Q.y*.030)*s*(.5+.5*up);
        vC=cor*luz;
      }`,
    fragmentShader:/* glsl */`varying vec3 vC,vP;
      ${LUZ}
      void main(){gl_FragColor=vec4(max(aoLonge(vC,vP),vec3(0.)),1.);}`}))
    m.frustumCulled=false;m.name='Relva';m.visible=false;cena.add(m);return {m,L,passo,canto}})
  let on=false
  const some=()=>{for(const a of aneis)a.m.visible=false}
  return {malhas:aneis.map(a=>a.m),
    // `r`: what a world has of it (conteudo.js, relva).
    poe(mundo,r,alem=0){
      on=!!r;some();if(!r)return
      uni.semente.value=((mundo.sem??1)*17+900)|0;uni.regra.value.set(r.cobre??.95,r.de??3,(r.ate??320)+alem,r.inclina??.9);uni.alto.value.set(...(r.alto??[.30,.66]));uni.semRelva.value.set(...(r.menos??[0,0,0]));const c=r.ponta!=null?cor(r.ponta):V(1,1,1);uni.ponta.value.set(c.x,c.y,c.z,r.ponta!=null?r.mistura??.45:0);uni.flores.value=r.flores?.17:0;for(let i=0;i<3;i++)uni.flor.value[i].copy(cor(r.flores?.[i%r.flores.length]??0xffffff))
    },
    limpa(){on=false;some()},
    // `quem`: [x,y,z,r] of those it is to make way for; `limpos`: [x,z,r] where none grows.
    segue(olho,alt,camera,quem=[],limpos=[]){
      const ve=on&&alt<RAIO;for(const a of aneis){a.m.visible=ve;a.canto.value=[floor(olho.x/a.passo)-(a.L>>1),floor(olho.z/a.passo)-(a.L>>1)]}if(!ve)return
      const e=camera.matrixWorld.elements,fx=-e[8],fz=-e[10]
      uni.frente.value.set(fx,-e[9],fz);const lado=atan(tan(camera.fov*PI/360)*max(1,camera.aspect));uni.abre.value=cos(min(PI*.95,lado*1.2+.3))
      for(let i=0;i<QUEM;i++){const q=quem[i];if(q)uni.quem.value[i].set(...q);else uni.quem.value[i].set(0,-1e5,0,1)}
      for(let i=0;i<LIMPOS;i++){const q=limpos[i];if(q)uni.limpos.value[i].set(...q);else uni.limpos.value[i].set(0,0,-1)}
    }}
}
