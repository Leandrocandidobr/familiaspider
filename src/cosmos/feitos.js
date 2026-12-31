// Things of our own making, out of plain shapes: crystals, arches, bones,
// mushrooms. Asked for as the parcel 'feitos' (coisas.js). A shine of 13, 36
// or 41 takes the colour of the world: dull, like glass, or lit.
import * as T from 'three'
import {registra} from './coisas.js'
import {em,junta,forma,tora,bola,argola,caixa} from './feitio.js'
import {dado} from './ruido.js'

const {sin,cos,PI,max,hypot}=Math
const agulha=(r,h,b=36,l=6)=>{const a=new T.CylinderGeometry(r*.62,r,h*.74,l,1).toNonIndexed().translate(0,h*.37,0),c=new T.ConeGeometry(r*.62,h*.26,l,1).toNonIndexed().translate(0,h*.87,0);return junta([[forma(a,0xffffff,b),em()],[forma(c,0xffffff,b),em()]])}
function moita(n,r,h,b,s){const x=dado(s),l=[];for(let i=0;i<n;i++){const w=x()*6.283,q=i?.35+.65*x():0,k=(i?.35+.5*x():1);l.push([agulha(r*k*(.8+.4*x()),h*k,b),em(cos(w)*q*r*2.6,-.1*h*k,sin(w)*q*r*2.6,w,1,i?.42*q*(.6+x()):.05,0)])}return junta(l)}
function arco(L,H,g,s){const x=dado(s),l=[];const n=11;for(let i=0;i<n;i++){const t=i/(n-1)*PI,r=g*(1.35-.55*sin(t))*(.85+.3*x());const b=new T.DodecahedronGeometry(r,0);l.push([forma(b.toNonIndexed?b:b,i%3?0xe4e4e4:0xffffff,13),em(-cos(t)*L,sin(t)*H,(x()-.5)*g*.7,x()*6,[1.25,1,1.1],x()*3,x()*3)])}return junta(l)}
function osso(){const l=[];for(let i=0;i<7;i++){const k=1-abs_(i-3)*.12;l.push([forma(new T.TorusGeometry(2.2*k,.17,6,14,PI*1.05),0xf3ead6),em(0,.1,i*1.15,PI/2,1,0,0)])}l.push([tora(.24,.24,8.6,0xeadfc6),em(0,2.25,-.6,0,1,PI/2)]);l.push([forma(new T.SphereGeometry(1,10,8).scale(1,.8,1.5),0xf3ead6),em(0,1.3,-2.4)]);for(const s of [-1,1])l.push([bola(.27,0x2a2230),em(s*.55,1.55,-3.3)],[forma(new T.ConeGeometry(.16,1.2,6),0xfff6e0),em(s*.5,.7,-3.6,0,1,PI)]);return junta(l)}
const abs_=Math.abs
function cogumelo(h,r,s,pontos=true){const x=dado(s),l=[],c=new T.SphereGeometry(r,16,8,0,PI*2,0,PI*.52);c.scale(1,.72,1);l.push([tora(h*.13,h*.08,h,0xf4e6d0,0,9),em()],[forma(c,0xffffff,13),em(0,h*.86,0)],[forma(new T.CylinderGeometry(r*.98,r*.3,r*.18,16,1),0xf0dcc0),em(0,h*.86-.04*r,0)]);if(pontos)for(let i=0;i<9;i++){const w=x()*6.283,t=.25+x()*.95;l.push([bola(r*(.09+.07*x()),0xfff4d8,0,8),em(cos(w)*sin(t)*r,h*.86+cos(t)*r*.72,sin(w)*sin(t)*r)])}return junta(l)}
function palmeira(s){const x=dado(s),l=[];let px=0,pz=0,py=0;const n=7,w0=x()*6;for(let i=0;i<n;i++){l.push([tora(.23-.016*i,.21-.016*i,.95,i%2?0xa67c4e:0x96703f,0,8),em(px,py,pz,0,1,.05*i*sin(w0),.05*i*cos(w0))]);py+=.86;px-=.045*i*cos(w0);pz+=.045*i*sin(w0)}
  for(let i=0;i<9;i++){const w=i*2.399,g=new T.ConeGeometry(.40,2.9,4,3);g.scale(1,1,.16);const p=g.attributes.position;for(let k=0;k<p.count;k++){const y=p.getY(k)+1.45;p.setXYZ(k,p.getX(k),y*.72-.0,p.getZ(k)-y*y*.0);const c=y/2.9;p.setY(k,sin(c*1.9)*1.15);p.setZ(k,c*2.7)}g.computeVertexNormals();l.push([forma(g,i%2?0x3f9a4c:0x57b657),em(px,py,pz,w,1,.0)])}
  for(let i=0;i<3;i++)l.push([bola(.17,0x7a4f2a,0,8),em(px+cos(i*2.1)*.25,py-.12,pz+sin(i*2.1)*.25)]);return junta(l)}
function cacto(s){const x=dado(s),l=[[tora(.34,.30,3.1,0x4f9a58,0,10),em()],[bola(.31,0x5aa863,0,10),em(0,3.1,0)]];for(const q of [-1,1]){const y=1+x()*.9,h=.8+x();l.push([tora(.2,.2,.75,0x4f9a58,0,8),em(q*.2,y,0,0,1,0,-q*PI/2)],[tora(.2,.18,h,0x5aa863,0,8),em(q*.92,y,0)],[bola(.19,0x5aa863,0,8),em(q*.92,y+h,0)],[bola(.13,0xff7ab0,0,8),em(q*.92,y+h+.17,0)])}return junta(l)}
registra('feitos',()=>{
  const M={
    cristal:agulha(.42,2.6),cristais:moita(7,.42,2.9,36,3),cristaisB:moita(9,.36,2.1,36,8),brasas:moita(6,.34,1.7,41,5),
    arco:arco(9,8,2.3,4),arcoB:arco(6,11,1.9,9),ossada:osso(),cogumelo:cogumelo(3.4,1.5,1),cogumelao:cogumelo(8,3.6,2),palmeira:palmeira(3),palmeiraB:palmeira(8),cacto:cacto(1),cactoB:cacto(5)
  },o={};for(const k in M){const b=M[k].boundingBox;o[k]={nome:k,geo:M[k],tam:b.getSize(new T.Vector3())}}return o})
export {agulha}
