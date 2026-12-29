// What each kind of surface adds to its light in "Baixa" (leve.js), in place
// of the full finishes: the windows and who lives behind them
// (world/uptown/glazing.js), the roof's felt, the shop panes
// (world/uptown/market/glass.js), the wet road (world/street/rain.js), the
// flags of the pavement and the lawns (island/look). They read the surface
// shader's own names (render/wash.frag), take no picture of their own, and
// keep what tells one surface from another a street away.

// Windows: bays and storeys, dark panes that take the sky as the eye rises,
// and the lit rooms, more of them after dark. The same declarations.
export const vidroLeve=/* glsl */`
{
  int style=int(round(vHouse.x));
  vec2 wallUV=vCard*vHouse.zw;
  lit*=.76+.24*smoothstep(0.,2.4,min(wallUV.y,vHouse.w-wallUV.y));
  if(style>=0){
    vec2 grid=vCard*vBay.xy,cell=floor(grid),loc=grid-cell-.5;
    vec2 line=clamp(fwidth(grid)*.7,.0004,.52),edge=abs(loc)-vBay.zw*.5,a=1.-smoothstep(-line,line,edge);
    vec3 t=apartment(cell);
    float acesa=step(mix(.80,.56,night),t.r*.62+apartment(vec2(floor(cell.x*.38),cell.y+131.)).r*.38);
    vec3 ceu=mix(mix(vec3(.10,.10,.21),vec3(.50,.47,.72),clamp(.42+.6*reflect(-eye,N).y,0.,1.)),vec3(.035,.055,.15),night);
    ceu=mix(ceu,ceu*vec3(.86,1.12,1.10),mist.z);
    vec3 sala=mix(vec3(1.08,.72,.40),vec3(.92,.88,.80),step(.62,t.g))*(.45+.45*t.b);
    vec3 vidro=mix(ceu*(.82+.36*t.b),sala,acesa*mix(.34,.92,night));
    if(style==3||style==4)vidro*=vCoat.rgb;
    lit*=1.-.22*(1.-smoothstep(.0,.05+line.y,abs(loc.y+vBay.w*.5+.05)))*step(edge.x,.05);
    lit=mix(lit,vidro,a.x*a.y);
  }
}
`
export const lonaLeve=/* glsl */`
{
  vec2 tira=fract(p.xz*vec2(.37,.19));
  float beirada=min(min(vCard.x,vCard.y),min(1.-vCard.x,1.-vCard.y));
  lit*=(.61+.39*smoothstep(.001,.044,beirada))*(.94+.16*(w.g-.5))*(1.-.14*step(min(tira.x,1.-tira.x),.02));
}
`
export const vitrineLeve=/* glsl */`
  if(k==8)lit*=1.-.12*step(.94,fract(vCard.x*6.));
`
export const asfaltoLeve=/* glsl */`
  alpha=coverage;
  {
    float poca=smoothstep(.32,.62,1.-mark.a);
    vec3 ceu=mix(mix(vec3(.30,.36,.56),vec3(.60,.70,.82),mist.z),vec3(.09,.16,.34),night);
    lit=mix(lit,ceu,(.05+.42*poca+.25*mist.w)*(.35+.65*edge)*.6);
  }
`
// kind: the number of the pavement's stone and of the lawn's leaf.
export const calcadaLeve=(pedra,sol=.9)=>/* glsl */`
  if(k==${pedra} && N.y>.9 && p.y>-19.16 && p.y<-18.9){
    lit-=${sol.toFixed(3)}*(direct+glints)*grip;
    vec2 laje=floor(p.xz*.5),f=abs(fract(p.xz*.5)-.5);
    lit*=vec3(.78,.88,1.03)*(.95+.10*fract(dot(laje,vec2(.379,.617))))*(1.-.22*step(.485,max(f.x,f.y))*(1.-smoothstep(24.,48.,dist)));
  }
`
export const gramadoLeve=(folha,sol=.85)=>/* glsl */`
  if(k==${folha} && N.y>.9 && p.y<-18.){
    lit-=${sol.toFixed(3)}*(direct+glints)*grip;
    lit*=mix(vec3(.80,.93,1.04),vec3(1.05,1.02,.9),w.r);
  }
`
