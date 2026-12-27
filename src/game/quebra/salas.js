// What is behind a wall: rooms people live and work in, each a box open to
// the hole that was made in its front. They stand floor over floor behind a
// big hole, and one after another along the way of whoever flies through.
import {Batch,rng} from '../../world/batch.js'
export const LARGO=6.4,ANDAR=3.2,FUNDO=5.2
const tinta=(c,glow=.20)=>({color:c,kind:'paint',glow}),mad=(c,glow=.20)=>({color:c,kind:'wood',glow}),pano=(c,glow=.20)=>({color:c,kind:'cloth',glow}),luz=(c,glow=1)=>({color:c,kind:'plain',glow}),ferro=(c,glow=.12)=>({color:c,kind:'iron',glow}),conc={color:0xa79c8c,kind:'stone',glow:.08},tijolo={color:0xa4553a,kind:'brick',glow:.14}

// Someone at home: hands up at whoever comes through the wall.
function gente(b,x,z,yaw,{pele=0xc98e68,camisa=0x2f7fd0,calca=0x3a3f52,cabelo=0x2a1c14,senta=0}={}){
  b.push(x,0,z,yaw);const y=senta?.46:0
  if(senta)for(const s of [-.1,.1])b.rod([s,.5,0],[s,.5,.4],.075,pano(calca),7).rod([s,.5,.4],[s,.08,.44],.065,pano(calca),7).box(s,.05,.5,.11,.09,.24,tinta(0x22222a))
  else for(const s of [-.1,.1])b.rod([s,.08,0],[s,.82,0],.075,pano(calca),7).box(s,.05,.05,.11,.09,.26,tinta(0x22222a))
  const t=senta?.50:.80;b.rod([0,t,0],[0,t+.52,0],.155,pano(camisa),9,.19).rod([0,t+.5,0],[0,t+.64,0],.055,tinta(pele),7).sphere(0,t+.80,0,.125,.155,.135,tinta(pele),10,8).sphere(0,t+.87,-.025,.135,.12,.14,tinta(cabelo),10,6)
  for(const s of [-1,1])b.rod([s*.19,t+.46,0],[s*.36,t+.62,.10],.045,pano(camisa),6).rod([s*.36,t+.62,.10],[s*.30,t+.92,.14],.038,tinta(pele),6).sphere(s*.30,t+.97,.14,.05,.06,.04,tinta(pele),6,5).sphere(s*.05,t+.83,.122,.022,.026,.012,tinta(0x16110e,0),6,5)
  b.sphere(0,t+.73,.122,.028,.036,.012,tinta(0x5a1a1a,0),7,5).pop()
}
const mesa=(b,x,z,w=1.5,p=.75,c=0xa9764a,yaw=0)=>{b.push(x,0,z,yaw).box(0,.74,0,w,.06,p,mad(c));for(const i of [-1,1])for(const j of [-1,1])b.box(i*(w/2-.06),.36,j*(p/2-.06),.06,.72,.06,mad(0x7a5234));b.pop()}
const cadeira=(b,x,z,yaw,c=0x2f6fae)=>{b.push(x,0,z,yaw).box(0,.46,0,.46,.08,.46,pano(c)).box(0,.78,-.21,.46,.56,.07,pano(c)).rod([0,0,0],[0,.45,0],.035,ferro(0x55595f),6).box(0,.04,0,.5,.05,.06,ferro(0x3a3d44)).box(0,.04,0,.06,.05,.5,ferro(0x3a3d44)).pop()}
const planta=(b,x,z)=>{b.rod([x,0,z],[x,.34,z],.16,tinta(0xc8643a),9,.20);for(let i=0;i<7;i++){const a=i*.9,l=.34+.1*(i%3);b.quad([x,.34,z],[x+Math.cos(a)*l*.5-Math.sin(a)*.10,.34+.42,z+Math.sin(a)*l*.5+Math.cos(a)*.10],[x+Math.cos(a)*l,.34+.60,z+Math.sin(a)*l],[x+Math.cos(a)*l*.5+Math.sin(a)*.10,.34+.42,z+Math.sin(a)*l*.5-Math.cos(a)*.10],{color:0x3f8f4a,kind:'leaf',glow:.2})}}
const quadro=(b,x,y,z,yaw,w,h,c,c2)=>b.push(x,y,z,yaw).box(0,0,0,w,h,.05,mad(0x5a3d28)).box(0,0,.03,w-.1,h-.1,.02,tinta(c,.4)).box(-w*.12,-h*.08,.045,w*.34,h*.42,.01,tinta(c2,.45)).pop()
const tela=(b,x,y,z,yaw,w,h,c=0x67b7ea)=>b.push(x,y,z,yaw).box(0,0,0,w,h,.06,ferro(0x17181d)).box(0,0,.034,w-.08,h-.08,.01,luz(c,.95)).box(-w*.12,-h*.1,.042,w*.4,h*.3,.004,luz(0xf6f2ea,.9)).pop()

// The things in it, kept to the sides: the middle is where the hero goes.
const MOVEIS=[
  // An office.
  b=>{for(const [x,z,s] of [[-2.2,1.5,1],[2.2,1.6,-1],[-2.2,3.6,1],[2.2,3.7,-1]]){mesa(b,x,z,.78,1.5,0xd9cbb0);tela(b,x-s*.18,1.12,z,s*Math.PI/2,.72,.46);b.box(x+s*.16,.79,z,.18,.02,.46,ferro(0x33363d)).box(x,.80,z+.55,.24,.06,.30,tinta(0xfaf6ea,.4));cadeira(b,x+s*.78,z,-s*Math.PI/2,s>0?0x2f6fae:0xd8322a)}
    gente(b,-1.42,1.5,-Math.PI/2+.9,{senta:1,camisa:0xf2c21f});planta(b,2.75,4.8);b.box(0,2.98,2.6,2.2,.05,.7,luz(0xfff6e2,1)).box(-3.05,1.55,2.6,.04,.95,1.6,tinta(0xfafafa,.45));[0xf2c21f,0x2f8f55,0xe2571c,0x6fc7e0].forEach((c,i)=>b.box(-3.01,1.75-.32*(i>1),2.2+.5*(i%2),.02,.22,.22,luz(c,.6)))},
  // A sitting room.
  b=>{b.box(-2.55,.30,2.6,.95,.36,2.3,pano(0xc8402c)).box(-2.95,.68,2.6,.22,.62,2.3,pano(0xb03626)).box(-2.5,.52,1.5,.95,.24,.2,pano(0xb03626)).box(-2.5,.52,3.7,.95,.24,.2,pano(0xb03626)).box(-2.6,.56,2.0,.4,.30,.42,pano(0xf2c21f)).box(-2.6,.56,3.2,.4,.30,.42,pano(0x3f8fc0))
    b.box(2.85,.30,2.6,.42,.55,1.9,mad(0x7a5234));tela(b,2.95,1.25,2.6,-Math.PI/2,1.6,.92,0x54c06a);b.box(0,.02,2.6,3.0,.03,2.4,pano(0x7a4f8a)).box(0,.035,2.6,2.5,.01,1.9,pano(0xe9c98a));quadro(b,-3.12,1.85,2.6,Math.PI/2,1.0,.72,0xf6f2ea,0xd8322a);planta(b,2.7,4.7)
    b.rod([-2.7,0,4.6],[-2.7,1.45,4.6],.03,ferro(0x55595f),6).rod([-2.7,1.40,4.6],[-2.7,1.78,4.6],.26,luz(0xffe2a8,1),10,.15);gente(b,-2.2,2.6,Math.PI/2,{senta:1,camisa:0x3fae62,pele:0x8a5a3c});b.box(0,2.98,2.6,.5,.10,.5,luz(0xfff2d2,1))},
  // A child's bedroom.
  b=>{for(const y of [.42,1.62])b.box(-2.65,y,3.5,1.0,.12,2.2,mad(0x4f86c0)).box(-2.65,y+.14,3.5,.92,.18,2.1,pano(y<1?0xf2c21f:0xf6f2ea)).box(-2.65,y+.28,4.3,.62,.12,.36,pano(0xffffff,.35)).box(-2.65,y+.25,3.2,.94,.06,1.4,pano(y<1?0xd8322a:0x2f6fd0));for(const i of [-3.1,-2.2])for(const z of [2.42,4.56])b.box(i,1.1,z,.08,2.2,.08,mad(0x3f6fa6))
    ;[0xd8322a,0xf2c21f,0x2f8f55,0x2f6fd0,0xe2571c].forEach((c,i)=>b.box(1.5+.35*(i%3),.13+.26*Math.floor(i/3),1.3+.1*i,.26,.26,.26,tinta(c,.3),.4*i));b.sphere(-1.9,.2,1.2,.2,.2,.2,tinta(0xd8322a,.3),10,8).box(2.8,.5,3.6,.6,1.0,1.5,mad(0xe9c98a)).box(2.48,.5,3.6,.02,.8,1.3,mad(0xc9a262))
    quadro(b,3.12,1.95,2.2,-Math.PI/2,.9,1.1,0xffd23f,0xd8322a);quadro(b,-3.12,1.9,1.4,Math.PI/2,.8,.9,0x3f8fc0,0xf2c21f);gente(b,2.0,4.2,Math.PI,{camisa:0xd8322a,calca:0x2f57b8,cabelo:0x4a2c18});b.box(0,.02,2.6,2.8,.03,2.2,pano(0x8fd0c8)).sphere(0,2.86,2.6,.26,.22,.26,luz(0xfff2d2,1),12,8)},
  // A kitchen.
  b=>{b.box(-2.85,.46,2.9,.62,.92,3.4,tinta(0xf0ece2,.25)).box(-2.83,.95,2.9,.68,.06,3.45,{color:0x4a4a52,kind:'stone',glow:.15}).box(-2.95,2.05,3.2,.42,.72,2.7,tinta(0xe2571c,.25));for(let i=0;i<4;i++)b.box(-2.72,2.05,2.1+.66*i,.02,.62,.60,tinta(0xf0733a,.3)).box(-2.52,.46,1.6+.82*i,.02,.78,.74,tinta(0xdcd6c8,.3))
    b.box(-2.83,1.0,2.2,.5,.04,.62,ferro(0x1d1e22)).rod([-2.8,1.03,2.05],[-2.8,1.24,2.05],.14,ferro(0xb0b4b8),10).box(-2.8,.99,3.6,.46,.02,.6,ferro(0x8f979c)).box(2.85,.95,4.2,.70,1.9,.75,tinta(0xe9edf0,.35)).box(2.48,1.3,4.2,.03,.03,.6,ferro(0x9aa0a4)).box(2.48,.95,3.95,.04,.5,.04,ferro(0x9aa0a4))
    mesa(b,2.1,2.0,1.2,1.2,0xc99a62);for(const [x,z,y] of [[2.1,1.1,0],[2.1,2.9,Math.PI]])cadeira(b,x,z,y,0xf2c21f);b.sphere(2.1,.86,2.0,.22,.09,.22,tinta(0xf6f2ea,.4),10,6);[0xd8322a,0xf2a01c,0x6aa84a].forEach((c,i)=>b.sphere(2.02+.1*i,.95,1.95+.07*(i%2),.065,.065,.065,tinta(c,.4),7,5))
    gente(b,-2.0,3.5,Math.PI/2+.4,{camisa:0xf6f2ea,calca:0x2b2d36,pele:0xe0a988,cabelo:0x7a4a22});b.box(0,2.98,2.6,1.6,.05,.4,luz(0xfff6e2,1)).box(0,.015,2.6,5.6,.02,4.6,tinta(0xe7dfcf,.2))},
  // A gym, or a school's hall.
  b=>{for(const z of [1.4,3.4]){b.box(2.4,.16,z,.8,.16,1.7,ferro(0x2b2d33)).box(2.4,.26,z,.62,.04,1.55,ferro(0x17181c)).rod([2.05,.2,z+.75],[2.05,1.25,z+.85],.035,ferro(0x9aa0a4),6).rod([2.75,.2,z+.75],[2.75,1.25,z+.85],.035,ferro(0x9aa0a4),6);tela(b,2.4,1.32,z+.86,Math.PI,.7,.34,0xf2a01c)}
    b.box(-2.6,.40,2.2,.5,.10,1.5,pano(0xd8322a)).rod([-3.05,1.0,1.7],[-1.9,1.0,1.7],.03,ferro(0xc9cdd2),6);for(const x of [-3.02,-1.95])b.rod([x-.06,1.0,1.7],[x+.06,1.0,1.7],.24,ferro(0x1d1e22),12);for(let i=0;i<5;i++)b.sphere(-3.0,.18+.0*i,3.4+.3*i,.13,.13,.13,tinta([0xd8322a,0x2f6fd0,0xf2c21f,0x2f8f55,0xe2571c][i],.25),8,6)
    b.box(-3.12,1.6,2.8,.03,1.9,3.0,{color:0xbfd8e6,kind:'zinc',glow:.35});gente(b,1.55,2.5,-Math.PI/2+.5,{camisa:0xe2571c,calca:0x17181c,pele:0x6d432a});b.box(0,2.98,2.6,3.0,.05,.30,luz(0xf4fbff,1)).box(0,.015,2.6,5.8,.02,4.8,tinta(0x4a5a6b,.2))}
]
const PAREDES=[[0xdfe7ea,0xc9d6dc,0x9aa7ad],[0xf0dcb8,0xe6c99a,0xb98f5f],[0xbfe0ee,0xa4d0e4,0xc98a5a],[0xf6efdc,0xe9dfc4,0xd9cfb8],[0xe9e4da,0xd6cfc2,0x6d7a86]]
// The box of a room. `furada`: its far wall has been burst through already.
function caixa(b,k,furada){
  const [p,p2,chao]=PAREDES[k],X=LARGO/2,H=ANDAR,D=FUNDO
  b.box(0,-.15,D/2,LARGO,.30,D,conc).box(0,.012,D/2,LARGO-.1,.02,D-.05,mad(chao,.16)).box(0,H-.02,D/2,LARGO,.06,D,tinta(0xf4f1e8,.30))
  for(const s of [-1,1])b.box(s*(X-.05),H/2,D/2,.10,H,D,tinta(s>0?p2:p,.22)).box(s*(X-.11),.09,D/2,.03,.16,D,tinta(0xf6f2ea,.25))
  if(!furada){
    // The far wall, a door ajar in it and the corridor lit beyond.
    b.box(-1.95,H/2,D-.06,LARGO/2-.7,H,.12,tinta(p,.20)).box(1.95,H/2,D-.06,LARGO/2-.7,H,.12,tinta(p,.20)).box(0,H-.52,D-.06,1.4,1.04,.12,tinta(p,.20)).box(0,1.08,D-.02,1.3,2.16,.03,luz(0xffe9bd,.75)).box(-.72,1.08,D-.10,.10,2.2,.12,mad(0x7a5234)).box(.72,1.08,D-.10,.10,2.2,.12,mad(0x7a5234)).push(-.62,0,D-.12,-.9).box(.45,1.05,0,.9,2.1,.05,mad(0xa9764a)).pop()
  }else{
    const n=16,r=rng(31+k),R=Array.from({length:n},()=>1.35+.42*r()),at=i=>{const t=i/n*6.283;return [R[i%n]*Math.cos(t),1.45+R[i%n]*.93*Math.sin(t)]},to=i=>{const t=i/n*6.283,x=Math.cos(t),y=Math.sin(t),q=Math.min((X-.08)/Math.max(.001,Math.abs(x)),(y>0?H-1.5:1.42)/Math.max(.001,Math.abs(y)));return [x*q,1.45+y*q]}
    for(let i=0;i<n;i++){const A=at(i),B=at(i+1),C=to(i+1),E=to(i);for(const z of [D-.14,D-.02])b.quad([A[0],A[1],z],[B[0],B[1],z],[C[0],C[1],z],[E[0],E[1],z],tinta(p,.20));b.quad([A[0],A[1],D-.14],[A[0],A[1],D-.02],[B[0],B[1],D-.02],[B[0],B[1],D-.14],tijolo)}
  }
}
export const TIPOS=MOVEIS.length
export function sala(k,furada=false){const b=new Batch();caixa(b,k,furada);MOVEIS[k](b);return b.geometry(true)}
// Loose things that fly about when a front comes in: paper, and what it was on.
export function solta(){
  const b=new Batch();b.quad([-.105,0,-.148],[.105,0,-.148],[.105,0,.148],[-.105,0,.148],{color:0xfffdf4,kind:'paint',glow:.45});for(let i=0;i<4;i++)b.quad([-.075,.002,-.10+i*.055],[.06-.03*(i%2),.002,-.10+i*.055],[.06-.03*(i%2),.002,-.085+i*.055],[-.075,.002,-.085+i*.055],{color:0x6a7486,kind:'paint',glow:.3});return b.geometry(true)
}
