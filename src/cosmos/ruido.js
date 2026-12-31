// The chance that all the worlds are made of: the same number for the same
// place, on every phone, so that a hill is where it was yesterday and where
// a friend sees it.
const {floor,imul,sqrt,abs,min,max}=Math
const K=1/4294967296

// A place on a grid, and a seed, to 0..1.
export function sorte(x,y,s=0){let h=imul(x|0,374761393)+imul(y|0,668265263)+imul(s|0,1274126177)|0;h=imul(h^h>>>13,1274126177);h=imul(h^h>>>15,-2048144789);return ((h^h>>>13)>>>0)*K}
export function sorte3(x,y,z,s=0){let h=imul(x|0,374761393)+imul(y|0,668265263)+imul(z|0,1440662683)+imul(s|0,1274126177)|0;h=imul(h^h>>>13,1274126177);h=imul(h^h>>>15,-2048144789);return ((h^h>>>13)>>>0)*K}
// Numbers one after another, from a seed.
export function dado(s){let a=s>>>0;return ()=>{a=a+0x6D2B79F5|0;let t=imul(a^a>>>15,1|a);t=t+imul(t^t>>>7,61|t)^t;return ((t^t>>>14)>>>0)*K}}
export const semente=t=>{let h=2166136261;for(let i=0;i<t.length;i++)h=imul(h^t.charCodeAt(i),16777619);return h>>>0}

// Smooth chance between the corners of a grid, -1..1.
export function n2(x,y,s){
  const i=floor(x),j=floor(y);let u=x-i,v=y-j;u=u*u*u*(u*(u*6-15)+10);v=v*v*v*(v*(v*6-15)+10)
  const a=sorte(i,j,s),b=sorte(i+1,j,s),c=sorte(i,j+1,s),d=sorte(i+1,j+1,s);return 2*(a+(b-a)*u+(c-a)*v+(a-b-c+d)*u*v)-1
}
export function n3(x,y,z,s){
  const i=floor(x),j=floor(y),k=floor(z);let u=x-i,v=y-j,w=z-k;u=u*u*(3-2*u);v=v*v*(3-2*v);w=w*w*(3-2*w)
  const L=(p,q,t)=>p+(q-p)*t
  return 2*L(L(L(sorte3(i,j,k,s),sorte3(i+1,j,k,s),u),L(sorte3(i,j+1,k,s),sorte3(i+1,j+1,k,s),u),v),L(L(sorte3(i,j,k+1,s),sorte3(i+1,j,k+1,s),u),L(sorte3(i,j+1,k+1,s),sorte3(i+1,j+1,k+1,s),u),v),w)-1
}
// Several sizes of it, one over the other; `crista`: with sharp ridges.
export function fbm2(x,y,s,n,g=.5){let a=1,r=0,t=0;for(let i=0;i<n;i++){r+=a*n2(x,y,s+i);t+=a;a*=g;const q=x*1.6-y*1.2;y=x*1.2+y*1.6;x=q}return r/t}
export function fbm3(x,y,z,s,n,g=.5){let a=1,r=0,t=0;for(let i=0;i<n;i++){r+=a*n3(x,y,z,s+i);t+=a;a*=g;const q=x*1.62-y*1.17;y=x*1.17+y*1.62;x=q;z=z*2.01+3.1}return r/t}
export function crista2(x,y,s,n,g=.5){let a=1,r=0,t=0,w=1;for(let i=0;i<n;i++){let q=1-abs(n2(x,y,s+i));q*=q*w;w=min(1,max(0,q*1.6));r+=a*q;t+=a;a*=g;const o=x*1.6-y*1.2;y=x*1.2+y*1.6;x=o}return r/t}
export function crista3(x,y,z,s,n,g=.5){let a=1,r=0,t=0,w=1;for(let i=0;i<n;i++){let q=1-abs(n3(x,y,z,s+i));q*=q*w;w=min(1,max(0,q*1.6));r+=a*q;t+=a;a*=g;const o=x*1.62-y*1.17;y=x*1.17+y*1.62;x=o;z=z*2.01+3.1}return r/t}

// A bowl with a rim, r from its middle in its own radii: how high.
export const cratera=r=>r>1.9?0:r<1?(r*r-1)*.62+.30*r*r*r*r:.30*max(0,1-(r-1)/.9)**2.4
// Small ones, one to a square of the ground at most.
export function crateras2(x,y,s,densidade=.7){
  const i0=floor(x-.5),j0=floor(y-.5);let r=0
  for(let j=j0;j<j0+2;j++)for(let i=i0;i<i0+2;i++){
    const q=sorte(i,j,s);if(q>densidade)continue
    const R=.10+.17*sorte(i,j,s+1)**2,dx=x-i-.30-.40*sorte(i,j,s+2),dy=y-j-.30-.40*sorte(i,j,s+3),d=sqrt(dx*dx+dy*dy)/R
    if(d<1.9)r+=cratera(d)*R
  }
  return r
}

// The same for the graphics card, for what is only seen.
export const RUIDO=/* glsl */`
float h1(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float rn3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h1(i),h1(i+vec3(1,0,0)),f.x),mix(h1(i+vec3(0,1,0)),h1(i+vec3(1,1,0)),f.x),f.y),mix(mix(h1(i+vec3(0,0,1)),h1(i+vec3(1,0,1)),f.x),mix(h1(i+vec3(0,1,1)),h1(i+vec3(1,1,1)),f.x),f.y),f.z);}
float rf3(vec3 p){return rn3(p)*.5+rn3(p*2.03+7.1)*.27+rn3(p*4.1+3.3)*.15+rn3(p*8.3+1.7)*.08;}
`
// And the very same numbers as `sorte` and `n2` give here (whole numbers, not
// broken ones): so that a tree the card thinks of is where the game knows it to be.
export const SORTE=/* glsl */`
float sorte(ivec2 p,int s){uint h=uint(p.x)*374761393u+uint(p.y)*668265263u+uint(s)*1274126177u;h=(h^(h>>13u))*1274126177u;h=(h^(h>>15u))*2246822507u;return float(h^(h>>13u))*(1./4294967296.);}
float n2(vec2 p,int s){vec2 f=floor(p);ivec2 i=ivec2(f);vec2 q=p-f;q=q*q*q*(q*(q*6.-15.)+10.);float a=sorte(i,s),b=sorte(i+ivec2(1,0),s),c=sorte(i+ivec2(0,1),s),d=sorte(i+ivec2(1,1),s);return 2.*(a+(b-a)*q.x+(c-a)*q.y+(a-b-c+d)*q.x*q.y)-1.;}
`
