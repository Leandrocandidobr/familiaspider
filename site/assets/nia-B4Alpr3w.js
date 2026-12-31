import{V as k,f as O,k as H,b as y,P as C,d as K,e as D,c as E,m as z,s as i,r as we,T as $,M as re}from"./atelier-DSwi1_Pu.js";import{s as Ae,e as de}from"./scalp-8uwNyIMv.js";import{b as qe,h as ze}from"./drape-BrwG5peD.js";import"./three-core-CWWrnlfP.js";const Se=`
float lineAA(float dist,float radius,float aa){
  return ss(radius+aa,radius-aa,abs(dist))*sat(radius/aa*1.4);
}
float spot(vec2 p,vec2 centre,vec2 size){
  return ss(1.,.18,length((p-centre)/size));
}
float flick(vec2 p,vec2 a,vec2 b,float w,float aa){
  vec2 ab=b-a;
  float u=sat(dot(p-a,ab)/dot(ab,ab));
  return lineAA(length(p-a-ab*u),w*(1.-.85*u),aa);
}
vec3 portrait(vec3 c,vec2 p,float lamp,float sky){
  float x=abs(p.x), y=p.y, s=sign(p.x);
  float expression=.65*look.w+.12*sin(time*.83)-.51*ss(1.56,3.1,motion.w);
  float ease=recognition.x*(s<0.?1.:.68);
  float smile=recognition.y*(s<0.?1.:.49);
  float setBrow=recognition.z;
  vec2 a=vec2(x,y);
  float aa=clamp(.45*max(fwidth(p.x),fwidth(p.y)),.075,5.);
  float light=sat(lamp*1.15+.12*sky+(1.-paint)*.7);
  vec3 ink=vec3(.04,.016,.05);
  vec3 blush=vec3(.07,.006,.012);
  vec3 sunFleck=vec3(1.,.70,.47)*(.48+.53*light)*(1.-.55*night);
  vec3 coldFleck=vec3(.43,.43,.72)*(.43+.39*sky)*(1.-.24*night);
  c*=1.-.24*ss(1645.,1690.,y);
  c+=.6*blush*spot(a,vec2(44.,1584.),vec2(30.,16.));
  c+=.21*smile*blush*spot(a,vec2(36.,1593.),vec2(20.,11.));
  // Light along the cheekbones and the bridge, warm on the near side.
  c+=.16*sunFleck*spot(a,vec2(47.,1597.),vec2(19.,6.));
  c+=.2*coldFleck*spot(a,vec2(40.,1600.),vec2(17.,5.));
  c+=.2*coldFleck*spot(a,vec2(6.,1525.),vec2(17.,7.));
  c*=1.-.2*spot(a,vec2(27.,1621.),vec2(27.,17.));
  c*=1.-.24*spot(a,vec2(6.,1533.),vec2(20.,6.));
  c*=1.-.12*spot(a,vec2(27.,1551.),vec2(6.,4.));

  // Fine, high arched brows that taper to a point, with a few loose hairs.
  if(y>1591.&&y<1662.){
    float blink=look.z;
    float q=sat((x-11.1)/38.);
    float arch=4.*q*(1.-q);
    float tilt=look.w*(s<0.?3.6:5.4)+s*1.1-1.26*blink;
    tilt+=2.4*ease-1.53*setBrow;
    float by=y-1634.6-tilt*(1.-.67*q);
    float eyebrow=2.3-.6*q+2.4*arch+2.6*ss(.3,.7,q)-7.*ss(.68,1.1,q)-25.*max(0.,(x-50.)/40.);
    eyebrow-=.75*ease*arch;
    float weight=(2.35-1.45*q)*ss(-.018,.081,(x-10.)/40.)*ss(56.,41.,x);
    weight+=.24*ss(30.,14.,x)*ss(9.,16.,x);
    float brow=lineAA(by-eyebrow,weight,aa)*ss(10.-aa,10.+aa,x)*ss(55.+aa,54.,x);
    float loose=flick(vec2(x,by),vec2(13.,.6),vec2(11.6,4.6),.55,aa);
    loose=max(loose,flick(vec2(x,by),vec2(16.,1.2),vec2(15.,5.4),.5,aa));
    loose=max(loose,flick(vec2(x,by),vec2(37.,9.6),vec2(47.,8.2),.42,aa));
    c=mix(c,ink,max(brow,loose)*(.95-.09*light));
    // Upper lid with its crease, lifted at the outer corner. The two
    // contours meet along a single crescent at full closure.
    float baseline=1610.3+6.8*q+s*.25;
    float aperture=1.-blink;
    float lid=baseline+arch*(8.2+.4*q+1.7*look.y+s*.21+.77*expression)+.5*sin(q*3.141593)*cos(6.28318*q);
    float lower=baseline-arch*(5.3+1.4*q-.54*look.y-.69*expression);
    lid-=arch*(.51*ease+.35*setBrow);
    lower+=arch*(.86*ease+.65*smile)*(.67+.64*q);
    float shut=baseline-arch*3.9;
    float top=mix(shut,lid,aperture), bottom=mix(shut,lower,aperture);
    float start=ss(11.6-aa,11.6+aa,x), end=ss(50.+aa,50.-aa,x);
    float opening=start*end*ss(bottom-aa,bottom+aa,y)*ss(top+aa,top-aa,y)*ss(.0,.19,aperture);
    float fold=top+2.6+arch*(3.+2.75*blink);
    c=mix(c,ink,.5*lineAA(y-fold,.55,aa)*ss(.06,.25,q)*ss(1.,.7,q));
    c=mix(c,vec3(.5,.27,.25)+sunFleck*.25,
      .4*lineAA(y-fold+1.5,.9,aa)*ss(.12,.32,q)*ss(.95,.5,q));

    float irisX=s*29.4+look.x*7.15;
    vec2 r=p-vec2(irisX,1614.6+4.75*look.y+s*.2);
    float dist=length(r*vec2(1.,.975));
    float pearly=ss(0.,5.,top-y)*ss(0.,.3,arch);
    vec3 white=mix(vec3(.2,.12,.15),vec3(.6,.53,.55),pearly);
    white+=vec3(.2,.2,.23)*light;
    vec3 iris=mix(vec3(.05,.02,.025),vec3(.33,.15,.05),ss(-1.,-7.5,r.y));
    iris+=vec3(.13,.07,.022)*ss(.0,1.,light);
    float amber=.5+.5*sin(atan(r.x,r.y)*27.+dist*.6);
    iris+=vec3(.07,.035,.01)*amber*ss(4.5,7.5,dist)*ss(0.,-6.,r.y);
    iris=mix(iris,ink,lineAA(dist-9.3,1.2,aa));
    float pupil=5.6+1.2*night;
    iris=mix(iris,ink,ss(pupil+aa,pupil-aa,dist));
    iris+=vec3(.053,.04,.1)*ss(2.,5.,r.y);
    vec3 eyeball=mix(white,iris,ss(10.1+aa,10.1-aa,dist));
    eyeball*=mix(vec3(1.),vec3(.55,.59,.86),night*paint);
    float glint=lineAA(length((r-vec2(3.,3.4))*vec2(.9,1.2)),1.35,aa);
    glint=max(glint,lineAA(length(r-vec2(-3.6,-3.9)),.55,aa));
    eyeball+=mix(vec3(1.,.88,.68),vec3(.53,.68,.93),night)*glint*(.7+.38*light+.18*ease);
    eyeball+=.6*ease*sunFleck*flick(r,vec2(5.,-2.),vec2(3.4,-4.4),.85,aa);
    c=mix(c,eyeball,opening);
    c=mix(c,ink,.7*lineAA(y-bottom,.3+.45*q,aa)*start*end*aperture);
    c+=coldFleck*.2*flick(a,vec2(14.,1610.-2.*blink),vec2(17.,1608.4-1.8*blink),.6,aa);
    c=mix(c,ink,lineAA(y-top,.85+1.6*q,aa)*start*end);
    // A fan of three short lashes instead of a wing.
    float lash=flick(a,vec2(44.5,top-1.9*blink+.2),vec2(49.5,top+3.6),1.15,aa);
    lash=max(lash,flick(a,vec2(47.6,1616.6+s*.3),vec2(54.,1620.5+s*.3),1.2,aa));
    lash=max(lash,flick(a,vec2(49.,1615.3+s*.3),vec2(55.6,1617.4+s*.3),1.05,aa));
    c=mix(c,ink,lash*aperture+lash*.6*blink);
    c=mix(c,ink,.4*lineAA(y-bottom+2.6,.38,aa)*ss(.35,.6,q)*ss(1.,.7,q));
    c+=coldFleck*.45*lineAA(y-bottom+1.2,.7,aa)*ss(.05,.31,q)*ss(.68,.4,q);
  }

  // A broad, soft nose: round wings, a short bridge line and a warm tip.
  float ridge=7.4+3.4*sq((y-1595.)*.05)+1.5*ss(1608.,1624.,y);
  c=mix(c,ink,.42*lineAA(x-ridge,.36,aa)*ss(1592.,1605.,y)*ss(1624.,1615.,y));
  c+=coldFleck*.28*spot(p,vec2(-3.,1596.),vec2(5.5,22.));
  c+=sunFleck*.32*spot(p,vec2(2.,1583.),vec2(8.,5.));
  c+=coldFleck*.34*flick(p,vec2(-4.5,1585.),vec2(-4.5,1589.),.8,aa);
  float wing=length((a-vec2(14.,1578.6))*vec2(1.,.86));
  c=mix(c,ink,.6*lineAA(wing-7.4,.5,aa)*ss(12.5,20.,x)*ss(1588.,1580.,y));
  c=mix(c,ink,.32*lineAA(wing-7.4,.4,aa)*ss(17.,21.,x)*ss(1576.,1579.,y)*ss(1572.,1575.,y));
  float nostril=1573.6+.26*(x-12.)-.034*sq(x-12.);
  c=mix(c,ink,.66*lineAA(y-nostril,1.05,aa)*ss(5.,10.,x)*ss(17.5,13.,x));
  c*=1.-.32*spot(a,vec2(5.,1573.5),vec2(17.,7.));

  // Full lips: a deep upper lip with a sharp bow, a round lower lip with a
  // soft highlight, and a quiet line at each corner.
  float width=26.6+1.1*expression+1.1*smile;
  float b=x/width;
  float lift=s<0. ? 1.2+expression*2.4 : .4+expression*1.5;
  lift+=3.02*smile-.57*setBrow;
  float seam=1550.3+(1.2+lift)*b*b+.5*ss(.09,.49,b)-1.*ss(.29,.79,b);
  float part=ss(.77,.03,b)*(.94-.93*expression)*(1.-.47*recognition.y-.14*setBrow);
  float bow=1.-.17*ss(.16,.0,b)+.06*ss(.06,.22,b)*ss(.42,.24,b);
  float high=seam+bow*9.4*ss(1.1,.28,b);
  float low=seam-(11.2+part)*(1.-b*b);
  vec3 red=mix(c,vec3(.15,.035,.05),.62)+lamp*vec3(.15,.05,.045);
  vec3 rose=mix(c,vec3(.4,.12,.15)*mix(vec3(1.),vec3(.66,.68,1.),night),.5)+lamp*vec3(.2,.1,.03);
  c=mix(c,red,ss(high+aa,high-aa,y)*ss(seam-aa,seam+aa,y)*ss(1.04,.97,b));
  c=mix(c,rose,ss(low-aa-.85,low+aa+.45,y)*ss(seam+aa,seam-aa,y)*ss(1.04,.96,b));
  c=mix(c,ink,.55*lineAA(y-high,.32,aa)*ss(.98,.6,b)*ss(.0,.2,b));
  c=mix(c,ink,.91*lineAA(y-seam,.45+.4*b+part,aa)*ss(1.095,.92,b));
  c=mix(c,ink,.42*flick(a,vec2(width-1.8,1551.+lift),vec2(width+1.8,1549.6+lift),.8,aa));
  c=mix(c,ink,.38*smile*flick(a,vec2(width+.9,1551.4+lift),vec2(width+3.1,1553.3+lift),.68,aa));
  c+=vec3(.4,.3,.3)*lineAA(y-seam+.13,.4*part,aa)*ss(13.,3.,abs(p.x-4.));
  c+=sunFleck*.34*spot(p,vec2(5.,1543.5),vec2(9.,2.6));
  c+=coldFleck*.2*flick(p,vec2(-8.,1556.),vec2(-2.,1557.),.6,aa);
  c=mix(c,ink,.36*flick(a,vec2(4.,1536.5),vec2(13.,1538.),.44,aa));
  return c;
}
`,J=722439,Y=1182218,te=1773581,fe=2495759,he=3350549,Ve=2889747,Fe=4860447,pe=7162428,Me=3947093,Be=14263361,Te=9067036,me=10111518,xe=14188590,ce=4857354,Ce=15902816,ue=1874492,Ie=809506,be=10940028,ve=(t,f,b)=>[16,8,0].reduce((v,a)=>v|Math.round(z(t>>a&255,f>>a&255,b))<<a,0);function ke(t,f,b){t.z-=9*i(1455,1495,t.y);const{x:v,y:a,z:I}=t,h=i(1500,1555,a),T=50+1.15*D(0,a-1505);t.x=D(-T,K(T,v)),t.x*=z(.9,1.04,i(1512,1605,a)),t.y+=.05*(a-1512)*h,t.z=D(I,-44-31*i(1510,1635,a))*(1+.04*h);const x=O(v)-29,u=a-1615,w=i(22,10,O(u))*i(25,15,O(x))*i(74,92,I),W=104.4-.18*x-.016*x*x-.025*u*u;t.z=z(t.z,W*1.063,w),f.lerp(k(Math.sign(v)*(.18+.032*x),.043*u,1).normalize(),w).normalize(),w>.3&&(b.length=0,b.push("head",1));const S=i(1506,1488,a);t.z=z(t.z,K(t.z,10+.2*(t.z-10)),S),t.x*=1-.2*S;const L=i(1492,1465,a);t.x*=1-.14*L,t.z=z(t.z,-8+.8*(t.z+8),L)}function Le(t){const f=k(0,0,1),b=[];return{...t,vertex:v=>{const a=t.vertex(v);return ke(a,f,b),a}}}const Z=(t,f)=>k(y(t)*E(f),y(f),E(t)*E(f));function ge(t,f,b){const v=Math.acos(D(-1,K(1,t.dot(f))));return v<1e-4?t.clone():t.clone().multiplyScalar(y((1-b)*v)/y(v)).addScaledVector(f,y(b*v)/y(v))}function Oe(t){const{put:f,panel:b,cord:v}=t,a=we(90417),I=Le(t),h=Ae(I,k(0,1632,-4)),T=s=>s[Math.floor(a()*s.length)],x=[te,Y,te,fe,he],u=C/180,w=s=>{const e=O(s);return(35-6*i(0,.55,e)-15*i(.45,1.05,e)-18*i(1,1.15,e)*i(1.42,1.3,e)-54*i(1.85,2.55,e))*u};b(64,18,(s,e)=>{const n=(s-.5)*2*C,d=z(w(n)-1.5*u,89*u,e);return f(h.surface(Z(n,d),1.6),"head",e<.2&&O(n)<1.7?Fe:Ve,H,[7*s,e],[0,.1+.1*e])},{closed:!0});for(let s=0;s<40;s++){const e=(a()-.5)*2.3,n=w(e)-(.5+1.5*a())*u,d=3+4*a(),o=(a()-.5)*1.4+Math.sign(e)*.5,g=[0,.33,.66,1].map(m=>h.surface(Z(e+o*m*d/95,n-m*d/95),1.2+.3*m));v(g,[.5,.42,.3,.1],"head",a()<.7?J:Y,H,{n:3,flat:.3,extra:[0,.2]})}function W(s,e,n,d,{flat:o=.82,rounded:g=[!0,!0],seed:m=a()*$,bind:V="head"}={}){const p=s.length,q=s.map((r,l)=>{const c=l/(p-1),F=(g[0]?Math.sqrt(i(0,.06,c)):1)*(g[1]?Math.sqrt(i(1,.92,c)):1);return e*(1+.13*y(m+c*p*1.7))*D(.35,F)});return v(s,q,V,typeof n=="function"?(r,l)=>n(l):n,H,{n:5,flat:o,extra:(r,l)=>d(l)}),q}function S(s,e,n,d,{side:o=1,dashes:g=0,dash:m=()=>J,bind:V=()=>"head"}={}){const p=s.length,q=r=>{const l=s[K(p-1,r+1)].clone().sub(s[D(0,r-1)]).normalize(),c=s[r].clone().sub(h.centre);return c.addScaledVector(l,-c.dot(l)).normalize(),{t:l,n:c,s:l.clone().cross(c).normalize()}};b(1,p-1,(r,l,c,F)=>{const{n:M,s:B}=q(F),U=e[F],X=s[F].clone().addScaledVector(B,o*U*.8).addScaledVector(M,U*.58+.35).addScaledVector(B,(2*r-1)*.45*Math.pow(y(l*C),.6));return f(X,V(X,l),typeof n=="function"?n(l):n,H,[r,l],d(l),M)});for(let r=0;r<g;r++){const l=2+Math.floor(a()*(p-4)),c=l/(p-1),{t:F,n:M,s:B}=q(l),U=e[l],X=s[l].clone().addScaledVector(M,U*.86+.3);b(1,2,(j,G)=>{const ie=X.clone().addScaledVector(B,(G-.5)*1.5*U).addScaledVector(M,-U*(G-.5)**2).addScaledVector(F,(2*j-1)*.4*y(G*C)+.8*(G-.5));return f(ie,V(ie,c),m(c),H,[j,G],d(c),M)})}}const L=qe(t),ee=Z(C,57*u),se=h.surface(ee,12),oe=ee.clone(),ne=64;for(let s=0;s<ne;s++){const e=((s+.5*a())/ne-.5)*2*C,n=Z(e,w(e)+(1.6*(a()-.5)-2)*u),d=ge(oe,n,.1).normalize(),o=i(1.6,.6,O(e)),g=z(.6+1.4*a(),.2+.5*a(),o),m=.1*(a()-.5),V=z(4+1.1*a(),3+.6*a(),o),p=[];for(let r=0;r<=30;r++){const l=r/30,c=ge(d,n,l);c.addScaledVector(c.clone().cross(oe).normalize(),m*y(C*l)).normalize(),p.push(h.surface(c,z(9,z(4.4,2.5,o)+g,i(0,.35,l))-(6+g)*i(.92,1,l)))}const q=W(p,V,T(o>.5?[te,fe,he]:x),r=>[0,.16+(.24+.2*o)*y(C*r)],{rounded:[!1,!1],flat:z(.82,.6,o)});S(p,q,a()<.7?J:Y,()=>[0,.3],{side:a()<.5?1:-1,dashes:2+Math.floor(3*a())}),a()<.45+.4*o&&S(p.slice(6),q.slice(6),pe,r=>[0,.5+.3*y(C*r)],{side:a()<.5?.3:-.3})}const le=ee.clone(),P=[],N=[se.clone(),se.clone().addScaledVector(le,8).add(k(0,36,-4)),se.clone().addScaledVector(le,30).add(k(0,40,-40)),k(0,1520,-206),k(0,1420,-252),k(0,1340,-222)];for(let s=0;s<N.length-1;s++)for(let e=0;e<8;e++)P.push(N[s].clone().lerp(N[s+1],e/8));P.push(N.at(-1));for(let s=0;s<8;s++)for(let e=1;e<P.length-1;e++)P[e]=P[e-1].clone().add(P[e+1]).multiplyScalar(.5).lerp(P[e],.4);const A=de(P,48).map(({p:s})=>s),Q=s=>ze(s);for(let s=0;s<52;s++){const e=a()*$,n=Math.sqrt(a()),d=1300+70*a(),o=[];for(let c=0;c<A.length;c++){const F=c/(A.length-1),M=A[K(A.length-1,c+1)].clone().sub(A[D(0,c-1)]).normalize(),B=k(1,0,0).addScaledVector(M,-M.x).normalize(),U=M.clone().cross(B),X=z(10,34,i(.08,.35,F))+20*i(.55,1,F),j=A[c].clone().addScaledVector(B,n*X*E(e)).addScaledVector(U,n*X*y(e)*.7);if(j.y<d)break;o.push(L.clear(h.clear(j,4),8))}if(o.length<6)continue;const g=de(o,36).map(({p:c})=>c),m=c=>[z(.1,1.2,i(.05,.9,c)),.22+.32*y(C*c)],V=T(x),p=.4+.08*a(),q=(c,F,M)=>B=>B<p?c:B<p+.2?ve(c,F,i(p,p+.2,B)):ve(F,M,i(p+.2,.97,B)),r=W(g,4.2+1.2*a(),q(V,me,xe),m,{rounded:[!1,!0],bind:Q}),l=a()<.7?J:Y;S(g,r,q(l,ce,me),m,{side:a()<.5?1:-1,dashes:4+Math.floor(4*a()),dash:q(J,ce,ce),bind:Q}),a()<.5&&S(g.slice(4),r.slice(4),q(a()<.6?pe:Me,xe,Ce),c=>[m(c)[0],.6],{side:a()<.5?.3:-.3,bind:Q})}const _=[0];for(let s=1;s<A.length;s++)_.push(_[s-1]+A[s].distanceTo(A[s-1]));const ae=s=>{let e=1;for(;e<A.length-1&&_[e]<s;)e++;const n=(s-_[e-1])/(_[e]-_[e-1]);return{p:A[e-1].clone().lerp(A[e],n),t:A[e].clone().sub(A[e-1]).normalize()}},R=ae(0).t,ye=k(1,0,0).addScaledVector(R,-R.x).normalize();b(20,14,(s,e)=>{const n=s*$,d=z(-6,84,e),{p:o,t:g}=d<0?{p:A[0].clone().addScaledVector(R,d),t:R}:ae(d),m=k(1,0,0).addScaledVector(g,-g.x).normalize(),V=g.clone().cross(m),p=24+9*i(0,.4,e)-3*i(.75,1,e)+1.8*y(C*e)+.7*y(3*n+14*e),q=o.addScaledVector(m,p*E(n)).addScaledVector(V,p*y(n)*.85),r=e<.07||e>.93?Ie:O(e-.4)<.05||O(e-.62)<.03?be:ue;return f(q,"head",r,0,[3*s,e],[0,0])},{closed:!0});for(const s of[-1,1]){const e=ae(24).p.addScaledVector(ye,s*28),n=[];for(let d=0;d<=8;d++){const o=d/8;n.push(L.clear(h.clear(e.clone().add(k(s*14*o,-44*o-16*o*o,-26*o)),5),8))}b(1,8,(d,o,g,m)=>{const V=n[m].clone().add(k(0,0,(2*d-1)*z(8,11,o)));return f(V,m<3?"head":Q(V),m%3?ue:be,0,[d,o],[.8*o*o,0])})}Pe(t,I)}function Pe({cord:t},f){const{skinIndex:b,skinWeight:v}=f.source.geometry.attributes,a=f.index.head,I={};for(let h=0;h<b.count;h++){let T=0;for(let w=0;w<4;w++)b.getComponent(h,w)===a&&(T+=v.getComponent(h,w));if(T<.5)continue;const x=f.vertex(h);if(O(x.x)<74||x.y>1610||x.z<-15||x.z>35)continue;const u=Math.sign(x.x);(!I[u]||x.y<I[u].y)&&(I[u]=x)}for(const h of[-1,1]){const T=I[h];if(!T)continue;const x=T.clone().add(k(h*1.2,3.2,1.5)),u=8.2,w=[];for(let S=0;S<=24;S++){const L=S/24*$;w.push(x.clone().add(k(h*1.5*(1-E(L)),-u*(1-E(L)),u*y(L)*.96)))}t(w,1.05,"head",Be,re,{n:6});const W=x.clone().add(k(h*1.5,-u,0));t(w.map(S=>S.clone().add(k(h*.25,.3,0)).lerp(W,.09)),.45,"head",Te,re,{n:4})}}const We={face:ke,hair:Oe,skin:6961188,portrait:Se,height:1.035};export{We as look};
