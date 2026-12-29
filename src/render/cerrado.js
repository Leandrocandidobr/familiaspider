// The sky over Goiânia: a wide dry one, deep blue at noon with great white
// clouds that drift and pile up along the horizon, all orange and violet when
// the sun goes, and at night full of stars, with the city's own glow under it.
// It goes by the same clock as everything else: night (u.dusk), and u.mist
// for how much day (z) and rain (w) there is.
import {alturas} from './alturas.js'
import * as T from 'three'
import {leve} from '../leve.js'
import {ceuLeve} from './ceu-leve.js'

// Clouds, printed once: tiling noise of many sizes, two different ones.
function vapour(size=256){
  const data=new Uint8Array(size*size*4),rand=(()=>{let s=917;return ()=>(s=(s*16807)%2147483647)/2147483647})()
  const field=first=>{
    const out=new Float32Array(size*size)
    for(let o=0,cells=first,k=.5;o<6&&cells<=size;o++,cells*=2,k*=.52){
      const g=Float32Array.from({length:cells*cells},rand)
      for(let y=0;y<size;y++){
        const v=y/size*cells,j=Math.floor(v),b=v-j,q=b*b*(3-2*b),r0=j%cells*cells,r1=(j+1)%cells*cells
        for(let x=0;x<size;x++){const u=x/size*cells,i=Math.floor(u),a=u-i,p=a*a*(3-2*a),i0=i%cells,i1=(i+1)%cells
          out[y*size+x]+=k*((g[r0+i0]*(1-p)+g[r0+i1]*p)*(1-q)+(g[r1+i0]*(1-p)+g[r1+i1]*p)*q)}
      }
    }
    let lo=1e9,hi=-1e9;for(const v of out){lo=Math.min(lo,v);hi=Math.max(hi,v)}
    return out.map(v=>(v-lo)/(hi-lo))
  }
  const a=field(4),b=field(8)
  for(let i=0;i<a.length;i++){data[4*i]=a[i]*255;data[4*i+1]=b[i]*255;data[4*i+3]=255}
  const t=new T.DataTexture(data,size,size);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true
  return t
}

export function cerrado(ctx){
  if(leve)return ceuLeve(ctx,{vapour:vapour()})
  const mat=new T.ShaderMaterial({name:'Céu do Cerrado',uniforms:{...ctx.u,night:ctx.u.dusk,mist:ctx.u.mist,vapour:{value:vapour()}},side:T.BackSide,depthWrite:false,
    vertexShader:`varying vec3 direction;
      void main(){
        direction=position;
        vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
        gl_Position=p.xyww;
        #ifdef USE_REVERSED_DEPTH_BUFFER
        gl_Position.z=0.;
        #endif
      }`,
    fragmentShader:`uniform float time,night;uniform vec3 sun;uniform vec4 mist;uniform sampler2D vapour;varying vec3 direction;
      float seed(vec3 p){p=fract(p*vec3(.1142,.1031,.1227));p+=dot(p,p.yzx+29.17);return fract((p.x+p.y)*p.z);}
      // How much cloud there is overhead at a point of the high plane.
      ${alturas}
      float bank(vec2 q){return texture2D(vapour,q).r*.62+texture2D(vapour,q*2.7+.31).g*.38;}
      void main(){
        vec3 ray=normalize(direction);
        float h=ray.y,up=max(h,0.),day=mist.z,dusk=(1.-day)*(1.-night),rain=mist.w;
        vec3 sol=normalize(vec3(sun.x,mix(.10,.62,day),sun.z));
        float near=max(0.,dot(ray,sol)),side=clamp(dot(ray.xz,sol.xz)/max(1e-4,length(ray.xz)*length(sol.xz))*.5+.5,0.,1.);
        // The bare air, from the horizon up.
        float a=1.-exp(-up*5.2),b=smoothstep(.18,.95,up);
        vec3 noon=mix(mix(vec3(.72,.87,.98),vec3(.28,.58,.93),a),vec3(.07,.27,.70),b);
        vec3 low=mix(vec3(.62,.44,.60),vec3(1.04,.52,.22),pow(side,1.6));
        vec3 eve=mix(mix(low,mix(vec3(.42,.34,.62),vec3(.80,.38,.42),side),smoothstep(0.,.24,up)),vec3(.13,.15,.40),smoothstep(.16,.72,up));
        vec3 dark=mix(vec3(.055,.075,.17),vec3(.010,.018,.065),smoothstep(0.,.5,up))+vec3(.24,.13,.07)*exp(-up*11.);
        vec3 air=noon*day+eve*dusk+dark*night;
        // Stars, and the moon across from where the sun went down.
        if(night>.01&&h>0.){
          vec3 f=ray*150.,c=floor(f);float s=seed(c),pin=1.-smoothstep(.03,.13,length(fract(f)-.5));
          float twinkle=.75+.25*sin(time*(2.+4.*fract(s*37.))+s*90.);
          float river=smoothstep(.30,.0,abs(dot(ray,normalize(vec3(.55,.35,-.75)))))*texture2D(vapour,ray.xz*1.3).g;
          air+=night*(vec3(.80,.88,1.)*pin*smoothstep(.93-.05*river,.998,s)*1.5*twinkle*smoothstep(.02,.25,h)+vec3(.05,.06,.11)*river);
          vec3 lua=normalize(vec3(-sun.x,.55,-sun.z)),dl=ray-lua;float r=length(dl);
          float craters=texture2D(vapour,dl.xy*9.+.4).r;
          air+=night*(vec3(.95,.93,.86)*(1.-smoothstep(.040,.0425,r))*(.72+.45*craters)+vec3(.16,.20,.34)*exp(-r*7.));
        }
        // The sun and its glare.
        float disc=smoothstep(.99915,.99945,dot(ray,sol));
        air+=(1.-night)*(vec3(1.2,1.05,.8)*disc*1.6+mix(vec3(.80,.32,.10),vec3(.42,.38,.28),day)*pow(near,38.)+mix(vec3(.46,.20,.08),vec3(.10,.10,.09),day)*pow(near,6.));
        // Clouds on the high plane, lit from the sun's side.
        if(h>.012){
          vec2 q=ray.xz/(h+.10)*.105+vec2(time*.0011,time*.0004),to=normalize(sol.xz)*.017;
          float n=bank(q),cover=mix(.60+.10*night,.30,rain),d=smoothstep(cover,cover+.17,n)*smoothstep(.012,.14,h);
          float edge=clamp((n-bank(q+to))*7.+.55,0.,1.),thick=smoothstep(cover+.02,cover+.34,n);
          vec3 lit=vec3(1.12,1.10,1.06)*day+mix(vec3(.86,.44,.46),vec3(1.30,.70,.36),side)*dusk+vec3(.16,.18,.28)*night;
          vec3 shade=vec3(.60,.70,.84)*day+vec3(.40,.25,.42)*dusk+vec3(.035,.045,.10)*night;
          vec3 cloud=mix(lit,shade,clamp(thick*.62+.52*(1.-edge)-.10,0.,1.));
          cloud+=(1.-night)*vec3(.9,.7,.4)*pow(near,14.)*(1.-thick)*.55;
          air=mix(air,cloud,d*.94);
        }
        // The great heaps along the horizon: round tops, flat feet.
        {
          float az=atan(ray.x,ray.z)*.159155,lift=(h-.018)/.17;
          vec2 q=vec2(az,h*.1592);
          float n0=texture2D(vapour,q*11.+time*.0004,1.6).r,n1=texture2D(vapour,q*31.+time*.0007,1.7).g,n2=texture2D(vapour,q*83.,2.).r,body=n0*.46+n1*.36+n2*.10;
          float heap=texture2D(vapour,vec2(az*4.+time*.0003,.37)).r;
          float top=smoothstep(.34,.90,heap+.16*(n0-.5)),d=smoothstep(.0,.17,body-.45+(top*1.15-lift)*.62)*smoothstep(-.08,.12,lift)*smoothstep(.0,.35,top);
          float relief=clamp((n1-texture2D(vapour,q*31.+time*.0007+vec2(.030,-.040),1.7).g)*3.4+(n2-.5)*.5+.46+.40*(lift-.3),0.,1.);
          vec3 lit=vec3(1.10,1.09,1.07)*day+mix(vec3(.80,.46,.52),vec3(1.24,.66,.38),side)*dusk+vec3(.13,.15,.24)*night;
          vec3 shade=vec3(.62,.74,.88)*day+vec3(.46,.29,.44)*dusk+vec3(.045,.05,.11)*night;
          air=mix(air,mix(shade,lit,relief),d*(.90-.35*rain));
        }
        // Rain: a low grey ceiling.
        vec3 roof=mix(vec3(.50,.54,.60),vec3(.30,.34,.42),a)*(.80+.40*texture2D(vapour,ray.xz/(abs(h)+.16)*.16+time*.002).r)*(1.-.74*night);
        air=mix(air,roof,.90*rain);
        // Below the horizon, the haze that the city stands in.
        vec3 haze=vec3(.68,.81,.92)*day+mix(vec3(.55,.42,.56),vec3(.88,.50,.30),side)*dusk+vec3(.10,.09,.15)*night;
        air=mix(air,mix(haze,roof,.8*rain),1.-smoothstep(-.10,.012,h));
        air=alturas(air,ray,sol,night,day,time);
        gl_FragColor=vec4(air,1.);
      }`})
  const shell=new T.Mesh(new T.SphereGeometry(10,40,22),mat)
  shell.name='Evening sky';shell.frustumCulled=false;shell.renderOrder=1000
  ctx.scene.add(shell)
}
