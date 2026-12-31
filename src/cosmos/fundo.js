// What is behind it all: the dust and the light of far away, painted once on
// a sheet and laid round the view; the stars; and the sun.
import * as T from 'three'

const V=(...a)=>new T.Vector3(...a)
export const SOL=V(-.45,.35,.82).normalize()

export function fundo(renderer,{low,leve}){
  const cena=new T.Scene(),W=leve?512:1024,alvo=new T.WebGLRenderTarget(W,W/2,{depthBuffer:false,generateMipmaps:false,wrapS:T.RepeatWrapping})
  const u={time:{value:0},px:{value:1},quanto:{value:1},risco:{value:new T.Vector4(0,0,-1,0)}}
  // --- The dust ---------------------------------------------------------------
  {
    const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,vertexShader:'varying vec2 q;void main(){q=uv;gl_Position=vec4(position.xy,0.,1.);}',fragmentShader:`varying vec2 q;
      float h(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}
      float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
      float f5(vec3 p){float a=.5,r=0.;for(int i=0;i<6;i++){r+=a*n(p);p=p*2.07+3.1;a*=.5;}return r;}
      void main(){
        float lo=(q.x-.5)*6.2831853,la=(q.y-.5)*3.14159265;vec3 D=vec3(cos(la)*sin(lo),sin(la),cos(la)*cos(lo)),E=normalize(vec3(.35,.86,.36));
        vec3 w=D+.45*vec3(f5(D*2.1),f5(D*2.1+9.),f5(D*2.1+19.));float faixa=exp(-pow((dot(D,E)+.16*(f5(D*3.)-.5))*3.0,2.)),a=f5(w*3.2),b=f5(w*5.7+4.),t=f5(w*2.1+30.);
        vec3 c=mix(vec3(.010,.009,.036),vec3(.040,.024,.100),.5+.5*D.y);
        c+=faixa*(vec3(.26,.11,.44)*smoothstep(.36,.80,a)+vec3(.05,.17,.34)*smoothstep(.40,.86,b));
        c+=vec3(.50,.16,.34)*pow(faixa,2.)*smoothstep(.50,.84,a)*smoothstep(.35,.7,t);
        c+=vec3(.95,.62,.40)*pow(faixa,5.)*smoothstep(.55,.90,b)*.42;
        // Dark lanes across it.
        c*=1.-.72*faixa*smoothstep(.52,.70,f5(w*4.4+50.));
        c+=vec3(.05,.20,.26)*smoothstep(.56,.86,f5(D*1.7+70.))*.55;
        float g=dot(D,normalize(vec3(-.62,.30,-.72)));c+=vec3(.16,.30,.52)*exp(-(1.-g)*60.)*(.4+.9*a);
        gl_FragColor=vec4(c,1.);}`}),s=new T.Scene(),o=new T.Mesh(new T.PlaneGeometry(2,2),m);o.frustumCulled=false;s.add(o)
    const era=renderer.getRenderTarget();renderer.setRenderTarget(alvo);renderer.render(s,new T.OrthographicCamera(-1,1,1,-1,0,1));renderer.setRenderTarget(era);m.dispose();o.geometry.dispose()
  }
  const ceu=new T.Mesh(new T.SphereGeometry(10,32,18),new T.ShaderMaterial({name:'Fundo',side:T.BackSide,depthTest:false,depthWrite:false,uniforms:{...u,f:{value:alvo.texture}},vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);}',
    fragmentShader:'uniform sampler2D f;uniform float quanto;varying vec3 d;void main(){vec3 D=normalize(d);vec2 v=vec2(atan(D.x,D.z)/6.2831853+.5,asin(clamp(D.y,-1.,1.))/3.14159265+.5);gl_FragColor=vec4(textureLod(f,v,0.).rgb*quanto,1.);}'}))
  ceu.frustumCulled=false;ceu.renderOrder=-10;cena.add(ceu)
  // --- The stars -----------------------------------------------------------------
  // Each is a streak when the ship tears past them (risco: which way, how much).
  {
    const n=leve?800:low?1500:2600,q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));q.setIndex([0,1,2,0,2,3])
    const p=new Float32Array(3*n),k=new Float32Array(4*n),d=V(),E=V(.35,.86,.36).normalize();let s=7;const r=()=>{s=(s*16807)%2147483647;return s/2147483647}
    for(let i=0;i<n;i++){d.set(r()*2-1,r()*2-1,r()*2-1).normalize();if(i%3===0)d.addScaledVector(E,-d.dot(E)*.86).normalize();p.set([d.x,d.y,d.z],3*i);const c=[[1,1,1],[.72,.85,1],[1,.88,.64],[1,.72,.76]][Math.floor(r()**1.6*4)];k.set([...c,1+3.2*r()**5],4*i)}
    q.setAttribute('onde',new T.InstancedBufferAttribute(p,3));q.setAttribute('k',new T.InstancedBufferAttribute(k,4));q.instanceCount=n
    const m=new T.Mesh(q,new T.ShaderMaterial({name:'Estrelas',side:T.DoubleSide,transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:u,
      vertexShader:`attribute vec3 onde;attribute vec4 k;uniform float time,px,quanto;uniform vec4 risco;varying vec3 c;varying vec2 q;varying float g;
        void main(){vec4 a=projectionMatrix*vec4(mat3(viewMatrix)*onde*50.,1.);vec3 e=normalize(onde-risco.xyz*risco.w*(1.-.6*abs(dot(onde,risco.xyz))));vec4 b=projectionMatrix*vec4(mat3(viewMatrix)*e*50.,1.);
          g=k.w;c=k.rgb*quanto*(1.+risco.w*.8);q=position.xy;float t=k.w*(1.5+.35*sin(time*(1.+k.w)+onde.x*40.));
          vec2 A=a.xy/a.w,B=b.w>.01?b.xy/b.w:A,dir=(B-A)*vec2(projectionMatrix[1][1]/projectionMatrix[0][0],1.);float L=length(dir);dir=L>1e-4?dir/L:vec2(0.,1.);vec2 N=vec2(-dir.y,dir.x);
          vec2 o=(N*position.x*t+dir*position.y*t)*px;o.x*=projectionMatrix[0][0]/projectionMatrix[1][1];
          vec2 P=mix(A,B,L>.004?max(0.,position.y):0.);gl_Position=a.w<.01?vec4(2.,2.,2.,1.):vec4(P+o,0.,1.);}`,
      fragmentShader:'varying vec3 c;varying vec2 q;varying float g;uniform vec4 risco;void main(){float r=length(vec2(q.x,q.y*mix(1.,.6,min(1.,risco.w*20.)))),s=max(1.-r,0.);s*=s;float x=max(0.,1.-abs(q.x*q.y)*22.)*max(0.,1.-r)*smoothstep(2.4,3.4,g);gl_FragColor=vec4(c*(s*1.35+x*.7),1.);}'}))
    m.frustumCulled=false;m.renderOrder=-9;cena.add(m)
  }
  // --- The sun ---------------------------------------------------------------------
  const sol=new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({name:'Sol',transparent:true,depthTest:false,depthWrite:false,blending:T.AdditiveBlending,uniforms:{...u,forca:{value:1}},
    vertexShader:'varying vec2 q;void main(){q=position.xy;vec4 p=viewMatrix*vec4(0.,0.,0.,1.);vec3 c=mat3(viewMatrix)*normalize(modelMatrix[3].xyz)*50.;gl_Position=projectionMatrix*vec4(c+vec3(position.xy*26.,0.),1.);}',
    fragmentShader:'varying vec2 q;uniform float forca,time;void main(){float r=length(q),a=atan(q.y,q.x),d=smoothstep(.062,.050,r),h=exp(-r*7.)*.75+exp(-r*20.)*1.1;float raio=.5+.5*sin(a*6.+.3)*sin(a*10.+1.3);h+=exp(-r*4.2)*raio*.16;float x=exp(-abs(q.y)*70.)*exp(-abs(q.x)*3.4)*.42;gl_FragColor=vec4((vec3(1.,.98,.90)*d*2.2+vec3(1.,.80,.50)*h+vec3(1.,.72,.55)*x)*forca*smoothstep(1.,.55,r),1.);}'}))
  sol.position.copy(SOL);sol.frustumCulled=false;sol.renderOrder=-8;cena.add(sol)
  return {cena,u,sol}
}
