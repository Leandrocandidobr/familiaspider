import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync,readdirSync} from 'node:fs'
import {mundo,ALTO,impulso} from '../src/ps/fisica.js'
import {caminhos} from '../src/ps/caminhos.js'

const pasta=new URL('../art/ps/',import.meta.url),mapas=readdirSync(pasta).filter(f=>f.endsWith('-luz.webp')).map(f=>f.slice(0,-9))
export function le(id){
  const f=readFileSync(new URL(id+'.bin',pasta)),b=f.buffer.slice(f.byteOffset,f.byteOffset+f.length),n=new Int32Array(b,0,1)[0],c=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,n))),[,at,q]=c.partes.solidos
  return {...c,solidos:new Float32Array(b,4+n+at,q)}
}
for(const id of mapas){
  const m=le(id),M=mundo(m),K=caminhos(M,m)
  test(id+': everyone begins on a floor, with room to stand',()=>{
    for(const l of ['ataque','defesa']){assert.ok(m.nasce[l].length>=5,l);for(const [x,z] of m.nasce[l]){const y=M.chao(x,z,2).y;assert.ok(M.cabe(x,y+.01,z,ALTO,.32),l+' '+x+','+z)}}
  })
  test(id+': from where each side begins there is a way to both places for the bomb, and back',()=>{
    for(const l of ['ataque','defesa'])for(const q of ['A','B']){
      const [x,z]=m.nasce[l][0],b=m.bombas[q],a={x,y:0,z},c={x:(b.x0+b.x1)/2,y:b.y,z:(b.z0+b.z1)/2},r=K.rota(a,c);assert.ok(r&&r.length>1,l+' '+q)
      const d=r.slice(1).reduce((s,p,i)=>s+Math.hypot(p.x-r[i].x,p.z-r[i].z),0);assert.ok(d<95,l+' '+q+' '+d);assert.ok(K.rota(c,a),'back')
    }
  })
  test(id+': a body that walks the way gets there, and never goes through a wall',()=>{
    for(const l of ['ataque','defesa'])for(const q of ['A','B']){
      const [x,z]=m.nasce[l][1],b=m.bombas[q],r=K.rota({x,y:0,z},{x:(b.x0+b.x1)/2,y:b.y,z:(b.z0+b.z1)/2}),c={x,y:M.chao(x,z,2).y+.01,z,vx:0,vy:0,vz:0,h:ALTO,solo:true};let i=1,t=0,parado=0
      while(i<r.length&&t<60){const p=r[i],dx=p.x-c.x,dz=p.z-c.z,d=Math.hypot(dx,dz);if(d<.35){i++;parado=0;continue}
        impulso(c,{x:dx/d,z:dz/d},4.6,1/60);if(c.solo&&(p.pula||p.y-c.y>.55&&d<1.3||parado>.5)){c.vy=6.9;c.solo=false;parado=0}
        const ax=c.x,az=c.z;M.anda(c,1/60);parado=Math.hypot(c.x-ax,c.z-az)<.01?parado+1/60:0;t+=1/60;assert.ok(M.cabe(c.x,c.y+.02,c.z,ALTO,.30),`inside something at ${c.x},${c.y},${c.z}`)}
      assert.ok(i>=r.length,`${l} to ${q}: stuck at ${c.x.toFixed(1)},${c.y.toFixed(1)},${c.z.toFixed(1)} before ${JSON.stringify(r[i])}`)
    }
  })
  test(id+': nobody sees one beginning from the other, and shots stop at walls',()=>{
    const vistos=[];for(const a of m.nasce.ataque)for(const d of m.nasce.defesa)if(M.ve(a[0],1.6,a[1],d[0],1.6,d[1]))vistos.push([a.slice(0,2),d.slice(0,2)])
    assert.deepEqual(vistos,[])
    const [x,z]=m.nasce.ataque[0];for(let i=0;i<16;i++){const a=i*Math.PI/8,h=M.raio(x,1.4,z,Math.sin(a),0,Math.cos(a),200);assert.ok(h&&h.t<80,'open at '+i)}
  })
}
