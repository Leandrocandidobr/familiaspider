// The walls of a real city: every face of every building as it was measured,
// with the windows, balconies and shop fronts drawn on it by the metre.
//
// place: (manner, seed, top of the wall, height of a storey). Manners: 0 tiled,
// with windows two by two; 1 flats behind balconies; 2 glass; 3 windows in
// ribbons; 4 one shop on every floor; 5 a house; 6 a big store, almost
// blind; 7 bare. 8 more: its street floor is shops. 16: a roof. 18 art déco,
// and 19 with shops. 20 to 34 are the ground's and the roofs' own.
import * as T from 'three'

// The street floor of a shop in Goiânia: a painted board over it, and under
// that the shop itself, open to the pavement, or its steel shutter down.
const LOJA_BR=`
       float u=q.x*.5;id=floor(u)+floor(seed*97.);f.x=fract(u);float wx=min(.3,fwidth(q.x)*.5),wy=min(.4,fwidth(q.y)),m=q.y,r1=dice(vec2(id,seed*77.)),r2=dice(vec2(id,3.+seed*9.)),r3=dice(vec2(id,9.+seed*5.));
       vec3 marca=mix(hue(r2)*.62+.12,vec3(.93,.92,.87),step(.74,r3)),dentro;float vao=band(f.x,.05,.95,wx)*band(m,-1.,2.72,wy),luzes=0.;
       if(r1<.50){
         vec2 g=vec2(q.x*7.4,m*3.1);float pil=dice(floor(g)+seed*7.),item=step(.14,fract(g.x))*step(fract(g.y),.32+.5*pil)*step(m,2.1)*step(.22,pil);
         dentro=mix(vec3(.13,.11,.10),vec3(.60,.52,.42),smoothstep(.2,2.7,m)*(.45+.55*band(f.x,.18,.82,.2)));dentro=mix(dentro,mix(hue(dice(floor(g)*1.3+seed)),vec3(.8,.72,.6),.45)*.44+.12,item*.72*(1.-far));dentro*=1.-.35*step(.93,fract(g.y))*step(m,2.1);
         dentro=mix(dentro,marca*.82,band(m,-1.,.95,wy)*band(f.x,.52,.90,wx));dentro=mix(dentro,vec3(1.,.94,.80),band(m,2.42,2.54,wy)*.8);luzes=1.;
       }else if(r1<.84){
         vec3 aco=r3<.40?vec3(.60,.62,.64):r3<.62?vec3(.20,.35,.56):r3<.80?vec3(.24,.44,.34):vec3(.70,.24,.19);
         dentro=aco*(.84+.16*step(.5,fract(m*8.))*(1.-far));dentro*=1.-.22*band(m,-1.,.25,.1);dentro*=.94+.12*dice(floor(q*3.));
       }else{dentro=mix(vec3(.10,.14,.17),vec3(.40,.47,.50),f.y);dentro=mix(dentro,vec3(.75,.77,.78),(band(f.x,.485,.515,wx)+band(m,2.05,2.13,wy))*.8);luzes=.6;pane=vao*.8;}
       base=mix(base*.94,dentro,vao);
       float placa=band(f.x,.02,.98,wx)*band(m,2.92,3.74,wy),letras=step(.24,fract(q.x*4.6))*band(m,3.14,3.52,wy)*band(f.x,.14,.86,wx)*step(.16,dice(vec2(floor(q.x*4.6),seed)));
       vec3 tinta=dot(marca,vec3(.27,.61,.12))>.55?marca*.22:vec3(.97);base=mix(base,mix(marca,tinta,mix(letras*.9,.30,far)),placa);
       vitrine=max(vao*luzes,placa*.55);brilho=mix(vec3(1.05,.88,.66),marca*.6+.5,placa*.6);
`
// Its pavements, each stretch laid by whoever lives there; the yards; tiles
// and sheets on the roofs; and the paint on the road, one strip to a line.
const CHAO_BR=`
     if(k>34.5){
       // 35 white, 36 white in dashes, 37 yellow, double, 38 yellow in dashes, 39 a crossing, 40 the line to stop at. q: along, across.
       vec2 c=vPoint.xz,a=max(vec2(.002),fwidth(q));float r0=dice(floor(c*vec2(.13,.21))),m=1.;vec3 tinta=k>36.5&&k<38.5?vec3(.86,.50,.05):vec3(.83,.82,.77);base*=.94+.13*r0;base*=1.-.20*step(.86,r0)*step(.5,dice(floor(c*.7)));
       if(k>35.5&&k<36.5||k>37.5&&k<38.5){float p=k<37.?8.:6.,x=q.x/p;m=mix(band(fract(x),.0,.45,min(.3,a.x/p)),.42,clamp(a.x/p*1.6-.2,0.,1.));}
       else if(k>36.5&&k<37.5)m=1.-band(q.y,.14,.28,a.y);
       else if(k>38.5&&k<39.5){float x=q.x/.92;m=mix(band(fract(x),.24,.76,min(.3,a.x/.92)),.52,clamp(a.x/.92*1.6-.2,0.,1.));}
       m*=.80+.20*dice(floor(c*5.));base=mix(base,tinta,m);
     }else if(k>33.5){
       float r0=dice(floor(q*.11)),r1=dice(floor(q*.45));base=mix(base,vec3(.34,.42,.17),step(.66,r0)*.75);base=mix(base,vec3(.46,.33,.24),step(.44,r0)*step(r0,.58)*.7);base*=.90+.16*r1;
     }else if(k>32.5){
       vec2 b=q/1.2,g=fract(b);float junta=1.-min(smoothstep(.0,.02+w.x,min(g.x,1.-g.x)),smoothstep(.0,.02+w.y,min(g.y,1.-g.y)));base*=1.-.16*junta*perto;base*=mix(1.,.94+.10*dice(floor(b)),perto);
       base=mix(base,vec3(.44,.20,.15),step(.93,fract(q.x/9.6+.5))*.55+step(.93,fract(q.y/9.6))*.55);
     }else if(k>31.5){float x=fract(q.x/.44);base*=1.-.16*band(x,.0,.18,.05)*perto;base*=.90+.14*dice(floor(q*vec2(1.1,.16)+seed*7.));base=mix(base,vec3(.30,.13,.06),.30*step(.80,dice(floor(q*vec2(1.1,.4)+seed*3.))));}
     else if(k>30.5){
       vec2 t=q/vec2(.24,.40);float onda=abs(sin(t.x*3.14159)),z=1.-smoothstep(.02,.14,max(w.x,w.y));base*=mix(1.,.72+.36*onda,z);base*=1.-.20*step(.84,fract(t.y))*z;base*=.88+.20*dice(floor(t)+seed*5.);base*=.93+.12*dice(floor(q*.7));
     }else if(k>29.5){
       vec2 lote=floor(q/8.4);float r0=dice(lote),r1=dice(lote+5.);base*=.86+.20*r1;base=mix(base,base*vec3(1.06,.93,.84),step(.72,r1));
       vec2 b=r0<.45?q/.45:r0<.7?q/vec2(1.5,1.5):q/.25,g=fract(b),j=w/(r0<.45?.45:r0<.7?1.5:.25);float junta=1.-min(smoothstep(.0,.05+j.x,min(g.x,1.-g.x)),smoothstep(.0,.05+j.y,min(g.y,1.-g.y)));
       float z=1.-smoothstep(.15,.6,max(j.x,j.y));base*=1.-.20*junta*z;base*=mix(1.,.92+.15*dice(floor(b)),z);if(r0>.88)base=mix(base,base*.55,step(.5,fract(dot(floor(b),vec2(.5))))*z*.6);
     }else `
// `brasil`: Goiânia's shops, party walls and pavements.
export function fachadas(ctx,{brasil=false}={}){
  const m=ctx.material({name:'Fachadas',side:T.DoubleSide,bendDecl:'attribute vec4 place;flat out vec4 vFace;',bend:'vFace=place;'})
  const change=(a,b)=>{if(!m.fragmentShader.includes(a))throw Error('The wash changed: '+a);m.fragmentShader=m.fragmentShader.replace(a,b)}
  m.fragmentShader=`flat in vec4 vFace;
float dice(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
float band(float x,float a,float b,float w){return smoothstep(a-w,a+w,x)*(1.-smoothstep(b-w,b+w,x));}
vec3 hue(float h){return clamp(abs(fract(h+vec3(0.,.667,.333))*6.-3.)-1.,0.,1.);}
`+m.fragmentShader
  change('vec3 base=vTint;',`vec3 base=vTint,brilho=vec3(1.,.86,.62);float pane=0.,lamp=0.,vitrine=0.;
  {vec2 q=vCard;float modo=vFace.x,deco=0.;if(modo>17.5&&modo<19.5){deco=1.;modo=modo>18.5?8.:0.;}
   float rua=step(7.5,modo)*step(modo,15.5),style=modo-8.*rua,seed=vFace.y,top=vFace.z,H=max(2.4,vFace.w);
   if(modo>16.5){
     // The ground, by its layers (predios.js, CAMADA), and pale stone trim.
     vec2 w=max(vec2(.002),fwidth(q));float perto=1.-smoothstep(.03,.20,max(w.x,w.y)),k=modo;
     ${brasil?CHAO_BR:''}if(k>28.5)base*=.93+.12*dice(floor(q*.09))+.05*dice(floor(q*.5));
     else if(k>19.5&&k<20.5){
       // Asphalt, mended in strips; a round lid here and there.
       float r=dice(floor(q*vec2(.13,.21)));base*=.94+.13*r;base*=1.-.20*step(.86,r)*step(.5,dice(floor(q*.7)));
       vec2 c=floor(q/11.),o=(c+.2+.6*vec2(dice(c),dice(c+7.)))*11.;float l=length(q-o),tampa=step(.55,dice(c*3.))*(1.-smoothstep(.36,.38,l));base=mix(base,vec3(.17,.17,.18)*(.8+.4*step(.5,fract(q.x*7.+q.y*7.))),tampa*perto);
     }else if(k>20.5&&k<22.5){
       vec2 b=q*vec2(3.33,1.667);b.x+=.5*floor(mod(b.y,2.));vec2 f=fract(b),j=w*vec2(3.33,1.667);float junta=1.-min(smoothstep(.0,.05+j.x,min(f.x,1.-f.x)),smoothstep(.0,.03+j.y,min(f.y,1.-f.y)));
       base*=1.-.20*junta*perto;base*=mix(1.,.90+.18*dice(floor(b)),perto);base*=.96+.08*dice(floor(q*.22));
     }else if(k>25.5&&k<26.5){vec2 f=fract(q*8.)-.5;base*=1.-.30*(1.-smoothstep(.06,.20,length(f)))*(1.-smoothstep(.01,.05,max(w.x,w.y)));}
     else if(k>26.5&&k<28.5)base*=.90+.14*dice(floor(q*3.1));
   }else if(modo>15.5){
     // A roof: sheets laid side by side, patched here and there.
     vec2 w=max(vec2(.002),fwidth(q));float perto=1.-smoothstep(.02,.16,max(w.x,w.y));
     vec2 f=fract(q*vec2(.55,.22)+seed*7.);float linha=1.-min(1.,min(min(f.x,1.-f.x)/.02,min(f.y,1.-f.y)/.012));
     base*=1.-.13*linha*perto;base*=.95+.10*dice(floor(q*vec2(.55,.22)+seed*7.));base*=1.-.12*smoothstep(.62,.8,dice(floor(q*.16+seed*3.)));
   }else{
   float G=style<.5?3.9:style<1.5?3.2:style<2.5?5.2:style<3.5?4.2:style<4.5?3.9:style<5.5?2.9:5.4;
   if(q.y<G){
     vec2 f=vec2(fract(q.x),q.y/G),w=max(vec2(.002),fwidth(vec2(q.x,q.y/G)));float far=clamp(max(w.x,w.y)*1.6-.25,0.,1.);w=min(w,vec2(.3));
     float id=floor(q.x*.5+seed*3.),rnd=dice(vec2(id,seed*77.));
     if(rua>.5){
${brasil?LOJA_BR:`       // Shop windows: shelves of goods under a strip of light; a shutter
       // down; posters on the glass; a tiled front with its sliding door.
       float open=band(f.x,.03,.97,w.x)*band(f.y,.05,.70,w.y),d2=dice(vec2(id,3.)),m=q.y;vec2 u=vec2(q.x*2.1,m);
       vec3 quente=mix(vec3(.95,.80,.58),vec3(.86,.92,.98),step(.55,d2)),dentro=quente*(.20+.50*smoothstep(.0,2.7,m)),c=vec3(.0);
       if(rnd<.52){
         float prat=1.-smoothstep(.03,.05,abs(fract(m/.46)-.06)*.46),alt=.10+.22*dice(vec2(floor(u.x*3.4),floor(m/.46))+seed*9.),item=step(fract(m/.46)*.46,alt)*step(.16,fract(u.x*3.4))*step(m,2.2);
         c=hue(dice(vec2(floor(u.x*3.4),floor(m/.46)*3.)+seed*5.))*.42+.28;dentro=mix(dentro,c*(.45+.35*smoothstep(0.,2.4,m)),item*(1.-far)*.8);dentro=mix(dentro,quente*.55,prat*(1.-far)*step(m,2.3));
         dentro=mix(dentro,quente*1.05,band(m,2.45,2.56,.02));
       }else if(rnd<.66)dentro=mix(vec3(.58,.59,.60),vec3(.47,.48,.50),step(.5,fract(m*7.)));
       else if(rnd<.86){
         vec2 k=fract(vec2(u.x*1.05,m*.78+.1)),o=floor(vec2(u.x*1.05,m*.78+.1));float cartaz=band(k.x,.10,.90,.02)*band(k.y,.10,.86,.02)*step(.35,dice(o+seed*3.))*step(m,2.5);
         c=mix(hue(dice(o*1.3+seed))*.62+.24,vec3(.93,.91,.86),step(.62,dice(o*2.1+seed)));c=mix(c,vec3(.12),band(k.x,.22,.78,.02)*band(k.y,.58,.68,.02)*.8);c=mix(c,vec3(.95,.93,.88),band(k.x,.22,.62,.02)*band(k.y,.24,.40,.02)*.7);
         dentro=mix(dentro*.8,c*.82,cartaz*(1.-far));
       }else{dentro=base*(.72+.10*step(.5,fract(q.x*9.+floor(m*8.)*.5)));dentro=mix(dentro,quente*.62,band(f.x,.22,.78,w.x)*step(m,2.2));}
       base=mix(base*.86,dentro,open);pane=open*step(.66,rnd)*.5+open*step(rnd,.52);vitrine=open*(1.-step(.52,rnd)*step(rnd,.66));brilho=mix(quente*1.12,hue(rnd*3.)*.5+.6,.25*step(.7,d2));
       base=mix(base,vec3(.20,.20,.22),band(f.y,.70,.755,w.y)*.8);`}
     }else{
       float open=band(f.x,.28,.72,w.x)*band(f.y,.30,.68,w.y)*step(.5,dice(vec2(floor(q.x),seed*13.)))${brasil?'*step(style,6.5)':''};
       base*=1.-.10*band(f.y,-.1,.10,w.y);base=mix(base,vec3(.12,.17,.21),open*.9);pane=open;lamp=open*step(.62,rnd);
     }
   }else{
     float y=(q.y-G)/H;vec2 id=vec2(floor(q.x),floor(y)),f=vec2(fract(q.x),fract(y)),w=max(vec2(.002),fwidth(vec2(q.x,y)));
     float far=clamp(max(w.x,w.y)*1.6-.25,0.,1.);w=min(w,vec2(.3));
     float rnd=dice(id+seed*91.),andar=dice(vec2(id.y,seed*57.)),open=0.;vec3 glass=mix(vec3(.06,.11,.16),vec3(.22,.33,.40),dice(id*1.7+seed*13.)*.7+.3*f.y);
     float teto=step(q.y,top-.55);
     if(deco>.5){
       // Tall windows by threes under a brow, and bands in colour near the top.
       float grupo=step(.5,mod(q.x,4.));vec3 cor=hue(seed*3.7)*.28+.42;
       open=band(f.x,.24,.76,w.x)*band(f.y,.20,.78,w.y)*mix(.0,1.,max(grupo,step(.25,fract(q.x*.25))));glass*=1.-.5*band(abs(f.x-.5),-.1,.03,w.x)*(1.-far);
       base=mix(base,base*1.12+.04,band(f.y,.82,.93,w.y));base*=1.-.10*band(f.y,.78,.82,w.y)*(1.-far);
       base=mix(base,cor,.85*(band(q.y,top-1.30,top-1.05,.03)+band(q.y,top-.80,top-.62,.03)+band(q.y,G-.30,G-.02,.03)));
     }else if(style<.5){
       open=band(f.x,.20,.80,w.x)*band(f.y,.27,.78,w.y);glass*=1.-.5*band(abs(f.x-.5),-.1,.02,w.x)*(1.-far);
       // Tiles, near enough to count them.
       vec2 az=fract(q*vec2(3.*2.2,4.4)),aw=max(vec2(.01),fwidth(q*vec2(6.6,4.4)));base*=1.-.10*(1.-smoothstep(.10,.5,max(aw.x,aw.y)))*max(step(az.x,.07),step(az.y,.11));
       base*=1.-.14*band(f.y,.20,.27,w.y)*(1.-far);
     }else if(style<1.5){
       float grade=band(f.y,-.1,.37,w.y),fundo=band(f.y,.37,.93,w.y),vidro=step(.55,seed);
       vec3 dentro=base*.52;open=band(f.x,.16,.84,w.x)*band(f.y,.37,.84,w.y);dentro=mix(dentro,glass,open*.92);
       dentro=mix(dentro,base*.8,band(f.x,-.1,.035,w.x)+band(f.x,.965,1.1,w.x));
       // Washing on the line.
       float roupa=step(${brasil?'.95':'.72'},rnd)*band(f.y,.50,.74,.02)*band(f.x,.22,.78,.02)*step(.35,fract(f.x*7.3))*(1.-far);dentro=mix(dentro,hue(dice(vec2(floor(f.x*7.3),rnd)))*.35+.55,roupa);open*=1.-roupa;
       vec3 murinho=mix(base*1.05,mix(vec3(.42,.55,.60),base,.25),vidro)*(1.-.10*step(.92,fract(f.x*9.))*(1.-far));
       base=mix(mix(base*.92,dentro,fundo),murinho,grade);open*=fundo*(1.-grade);
     }else if(style<2.5){
       open=band(f.x,.035,.965,w.x)*band(f.y,.0,.985,w.y);float chapa=1.-smoothstep(.20-w.y,.20+w.y,f.y);
       glass=mix(base*vec3(.34,.42,.48),base*vec3(.56,.66,.72),dice(id*2.3+seed*5.)*.55+.45*f.y);glass=mix(glass,glass*.72,chapa);base=mix(vec3(.62,.66,.69),base,.35);teto=1.;
     }else if(style<3.5){
       open=band(f.y,.30,.80,w.y)*(1.-.75*band(abs(f.x-.5),.475,.6,w.x));base*=1.+.05*band(f.y,.80,.9,w.y);
     }else if(style<4.5){
       // One shop to a floor, behind glass from wall to wall.
       open=band(f.x,.05,.95,w.x)*band(f.y,.12,.84,w.y);glass=mix(glass,hue(andar)*.45+.22,mix(.13,.45,night)*step(.35,andar));
       float faixa=step(.60,dice(vec2(id.y,seed*19.)))*band(f.y,.12,.30,w.y);glass=mix(glass,mix(hue(andar+.4)*.45+.25,vec3(.90,.89,.85),step(.45,andar)),faixa*.7);
       base=mix(base,vec3(.20,.21,.23),band(f.y,.84,.90,w.y)*.6);brilho=mix(vec3(1.,.93,.80),hue(andar)*.8+.35,.62);
     }else if(style<5.5){
       open=band(f.x,.26,.74,w.x)*band(f.y,.34,.76,w.y)*step(.40,rnd);base*=1.-.07*step(.88,fract(q.y*5.))*(1.-smoothstep(.02,.07,fwidth(q.y)));
       base=mix(base,base*1.12+.03,(band(f.x,.22,.78,w.x)*band(f.y,.30,.80,w.y)-open)*step(.40,rnd));
     }else if(style<6.5){
       base*=1.-.12*max(1.-smoothstep(.012,.012+w.x,abs(f.x-.0)),1.-smoothstep(.015,.015+w.y,f.y))*(1.-far);base*=.97+.05*dice(id+seed);
       float alto=step(top-H*2.2,q.y)*step(.35,seed);open=alto*band(f.x,.04,.96,w.x)*band(f.y,.12,.86,w.y);
     }else{${brasil?`base*=.93+.10*dice(floor(q*vec2(.31,.23)+seed*9.));float cai=dice(vec2(floor(q.x*2.3+seed*31.),7.));base*=1.-.16*step(.70,cai)*smoothstep(3.2*cai+1.2,0.,top-q.y)*(1.-far);`:`base*=1.-.10*step(.6,fract(q.y*2.2))*(1.-smoothstep(.06,.25,fwidth(q.y)));`}teto=1.;}
     open*=teto;
     // From far off, the average of wall and window.
     float media=style<.5?.30:style<1.5?.26:style<2.5?.88:style<3.5?.46:style<4.5?.60:style<5.5?.12:style<6.5?.02:0.;
     open=mix(open,media*teto,far);if(style>1.5||style<.5)base=mix(base,glass,open*.94);
     if(style<.5||style>2.5&&style<3.5)base=mix(base,mix(base,vec3(.62,.63,.62),.7)*(.84+.16*step(.5,fract(f.y*50.))),band(f.x,.30,.66,w.x)*band(f.y,.06,.20,w.y)*step(.78,dice(id*3.1+seed*7.))*(1.-far)*teto);
     pane=open*(style>1.5&&style<2.5?1.3:1.);
     float acesa=style>3.5&&style<4.5?.24:style>1.5&&style<3.5?.46:.56;lamp=open*step(acesa,mix(rnd,.7,far*.5));
     if(style>1.5&&style<3.6)brilho=mix(vec3(.86,.95,1.05),vec3(1.,.88,.68),step(.72,andar));
     else if(style<1.6||style>4.5)brilho=mix(vec3(1.,.76,.44),vec3(.86,.94,1.05),step(.80,rnd));
     lamp*=mix(.72,1.,dice(id*5.1+seed));
   }
   // The coping, a pale line along the top; damp from the ground.
   base=mix(base,base*1.10+.05,smoothstep(top-.42,top-.36,q.y));base*=1.-.10*smoothstep(1.4,.0,q.y);
  }}`)
  change('float glow=vSurface.y;','float glow=max(vSurface.y,lamp*night*.92);glow=max(glow,vitrine*night*.90);base=mix(mix(base,brilho*(.62+.38*clamp(gray(base)*1.6,0.,1.)),lamp*night*.86),base*1.75*mix(vec3(1.),brilho,.4)+.03,vitrine*night);')
  change('float glass=k==8?1.:0.;','float glass=max(k==8?1.:0.,min(.8,pane*.44));')
  return m
}
