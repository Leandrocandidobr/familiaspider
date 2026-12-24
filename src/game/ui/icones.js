// The game's own icons, drawn once for the buttons, the menu, the guide and
// the compass: a child who cannot read yet plays by them. `f` is filled, `s`
// is a line; each on a 24 by 24 square.
const o=(x,y,r)=>`M${x-r} ${y}a${r} ${r} 0 1 0 ${2*r} 0a${r} ${r} 0 1 0 ${-2*r} 0z`
const bar=(x,y,w,h,r)=>`M${x+r} ${y}h${w-2*r}a${r} ${r} 0 0 1 ${r} ${r}v${h-2*r}a${r} ${r} 0 0 1 ${-r} ${r}h${-(w-2*r)}a${r} ${r} 0 0 1 ${-r} ${-r}v${-(h-2*r)}a${r} ${r} 0 0 1 ${r} ${-r}z`
const star=(x,y,R,k=.46)=>'M'+Array.from({length:10},(_,i)=>{const r=i%2?R*k:R,a=i*Math.PI/5;return (x+r*Math.sin(a)).toFixed(2)+' '+(y-r*Math.cos(a)).toFixed(2)}).join('L')+'z'
const ray=(n,a,b,x=12,y=12,turn=0)=>Array.from({length:n},(_,i)=>{const t=turn+i*2*Math.PI/n;return `M${(x+a*Math.sin(t)).toFixed(2)} ${(y-a*Math.cos(t)).toFixed(2)}L${(x+b*Math.sin(t)).toFixed(2)} ${(y-b*Math.cos(t)).toFixed(2)}`}).join('')
const web=r=>'M'+Array.from({length:8},(_,i)=>{const a=i*Math.PI/4,b=a+Math.PI/8,p=(q,t)=>(12+q*Math.sin(t)).toFixed(2)+' '+(12-q*Math.cos(t)).toFixed(2);return (i?'':p(r,a))+`Q${p(r*.74,b)} ${p(r,a+Math.PI/4)}`}).join('')

export const icons={
  soco:{f:bar(3.4,4.4,3.9,8.8,1.9)+bar(7.8,3.2,3.9,10,1.9)+bar(12.2,3.2,3.9,10,1.9)+bar(16.6,4.4,3.9,8.8,1.9)+'M3.4 14.4h17.1v1.8a5.8 5.8 0 0 1-5.8 5.8H9.2a5.8 5.8 0 0 1-5.8-5.8zM5.4 16.9v1.6h8.800v-1.600z',e:1},
  teia:{s:ray(8,0,10.6)+web(4.2)+web(8.8),w:1.35},
  balanco:{f:o(18.4,4,2.3)+o(8.6,12.2,2.5),s:'M17 5.6L9.8 16.4M8.4 15.4L6.4 18.4L2.6 18M7 17.4L8.6 20.6L5.6 22.4'},
  pegar:{f:bar(5.4,5.4,2.9,9,1.45)+bar(9,2.4,2.9,12,1.45)+bar(12.6,2.8,2.9,12,1.45)+bar(16.2,5,2.9,10,1.45)+'M5.4 12.6h13.7v3.2c0 4-2.8 6.6-6.6 6.6-3 0-4.700-1.300-6-3.600L2.200 13.400c-1-1.900 1.400-3.300 2.700-1.600l.5.800z'},
  gosma:{f:'M12 1.800c3.600 4.800 6.600 8.300 6.600 12.400a6.600 6.600 0 0 1-13.200 0C5.400 10.100 8.400 6.600 12 1.800z'+o(3.200,19.600,1.700)+o(20.600,20.200,1.500)},
  giro:{s:'M4.200 13.600a8 8 0 0 1 13.400-6.700M19.800 10.400a8 8 0 0 1-13.400 6.700',f:'M20.400 3.400v6.600h-6.600zM3.600 20.600v-6.600h6.600z'},
  pulo:{f:'M12 2.200l7.600 8.600h-4.400v5.400H8.800v-5.400H4.400z'+bar(5.600,18.800,12.800,2.900,1.450)},
  mergulho:{f:'M12 17.600l7.600-8.600h-4.400V2.400H8.800V9H4.400z',s:'M3 21q2.250-2.400 4.500 0t4.500 0 4.500 0 4.500 0'},
  peso:{f:bar(5,8.600,3,6.800,1)+bar(16,8.600,3,6.800,1)+bar(1.600,9.800,2.700,4.400,1)+bar(19.700,9.800,2.700,4.400,1)+'M8 10.900h8v2.200H8z'},
  raio:{f:'M14.200 1.600L4.400 13.600h6l-1.600 8.800 10.400-12.600h-6.400z'},
  virus:{f:o(12,12,5.600)+Array.from({length:8},(_,i)=>o(+(12+9.300*Math.sin(i*Math.PI/4)).toFixed(2),+(12-9.300*Math.cos(i*Math.PI/4)).toFixed(2),1.600)).join(''),s:ray(8,5,9)},
  robo:{f:'M6.200 7.400h11.600a2.600 2.600 0 0 1 2.600 2.600v7.400a2.600 2.600 0 0 1-2.600 2.600H6.200a2.600 2.600 0 0 1-2.600-2.600V10a2.600 2.600 0 0 1 2.600-2.600zM7 11.200v3h3.600v-3zM13.400 11.200v3H17v-3zM8.200 16.400v1.500h7.600v-1.500z'+o(12,3.200,1.700),s:'M12 4.600v3',e:1},
  voador:{f:'M12 7.400a6.200 6.200 0 1 0 0 12.400 6.200 6.200 0 0 0 0-12.400zM12 10.600a3 3 0 1 1 0 6 3 3 0 0 1 0-6z'+o(12,13.600,1.300)+bar(.8,3.600,8.400,2.200,1.100)+bar(14.800,3.600,8.400,2.200,1.100),s:'M5 5l2.600 5M19 5l-2.600 5',e:1},
  escudo:{f:'M12 1.800l8.800 3v6.400c0 5.600-3.600 9.300-8.800 11.200-5.200-1.900-8.800-5.600-8.800-11.200V4.800zM12 5v14.200c3.500-1.500 5.800-4.200 5.800-8V6.900z',e:1},
  chefe:{f:'M2.600 5.400l5 4.200L12 2.600l4.400 7 5-4.200-1.800 11.200H4.400z'+bar(4.200,18,15.600,3.400,1.200)},
  portal:{s:'M12 12a1.600 1.600 0 0 1 3.200.200c0 2.200-1.700 3.800-3.900 3.800-2.900 0-4.700-2.100-4.700-4.700C6.600 8 9.100 5.900 12.200 5.900c3.700 0 6.300 2.700 6.300 6.300 0 4.100-3.100 7-7.200 7C6.600 19.200 3 15.900 3 11.400 3 6.400 6.900 2.800 12 2.800'},
  missao:{f:star(12,12.600,10.600)},
  estrela:{f:star(12,12.600,10.600)},
  amigo:{f:o(12,7,4.400)+'M3.600 21.600c.4-5.400 3.700-8.400 8.400-8.400s8 3 8.400 8.400z'},
  dois:{f:o(8,7.400,3.600)+o(16.800,8.200,3)+'M1 20.600c.3-4.700 3.100-7.400 7-7.400s6.700 2.700 7 7.400zM16.600 20.600c-.1-2.700-.9-4.900-2.300-6.500.8-.4 1.600-.6 2.500-.6 3.300 0 5.800 2.300 6.200 7.100z'},
  mapa:{f:'M2.200 5.800L8 3.200v15.400l-5.800 2.600zM9.200 3.200l5.600 2.400V21l-5.600-2.400zM16 5.600l5.800-2.600v15.400L16 21z'},
  musica:{f:o(6,18,3.300)+o(16.800,16,3.300),s:'M9 18V5.600L19.800 3.400V16'},
  nota:{f:o(5.200,18.400,2.900)+bar(15,14.300,7.600,2.500,1.200)+bar(17.550,11.750,2.500,7.600,1.200),s:'M7.800 18.400V5.200L16 3.400'},
  som:{f:'M2.400 8.800h4L12.200 4v16l-5.800-4.800h-4z',s:'M15.400 8.800q3 3.200 0 6.400M18.200 6q5.400 6 0 12'},
  mudo:{f:'M2.400 8.800h4L12.200 4v16l-5.800-4.800h-4z',s:'M15.600 9.200l6 5.800M21.600 9.200l-6 5.800'},
  sol:{f:o(12,12,4.900),s:ray(8,7.600,10.400)},
  lua:{f:'M20.400 14.800A9.200 9.200 0 0 1 9.200 3.600a9.300 9.300 0 1 0 11.200 11.200z'},
  chuva:{f:'M6.600 14.400a4.600 4.600 0 0 1-.2-9.200A6.200 6.200 0 0 1 18 6.600a4 4 0 0 1-.6 7.800z',s:'M8 17.200l-1.200 3.600M12.600 17.200l-1.200 3.600M17.200 17.200L16 20.800'},
  roupa:{f:'M8.200 2.600L2 6.200l2.200 5L6.800 10v11.400h10.400V10l2.600 1.200 2.200-5-6.200-3.600a3.900 3.900 0 0 1-7.600 0z'},
  ajuda:{s:'M8 8.600a4.100 4.100 0 1 1 6 3.600c-1.400.8-2 1.600-2 3.200',f:o(12,19.600,1.600)},
  ajustes:{s:ray(8,7,10.200),f:'M12 4.800a7.200 7.200 0 1 0 0 14.400 7.200 7.200 0 0 0 0-14.400zM12 9a3 3 0 1 1 0 6 3 3 0 0 1 0-6z',e:1},
  pontos:{f:o(12,4.800,2.300)+o(12,12,2.300)+o(12,19.200,2.300)},
  fechar:{s:'M5.400 5.400l13.200 13.200M18.600 5.400L5.400 18.600'},
  voltar:{s:'M20 12H5M11 5.400L4.400 12l6.600 6.600'},
  cadeado:{f:bar(4.400,10.400,15.200,11.200,2.200),s:'M7.800 10.400V7.200a4.200 4.200 0 0 1 8.400 0v3.200'},
  ir:{s:'M4 12h15M13 5.400l6.600 6.600-6.600 6.600'}
}
export const icone=(name,size)=>{
  const i=icons[name]
  return `<svg class="ic" aria-hidden="true" viewBox="0 0 24 24"${size?` width="${size}" height="${size}"`:''}>${i.f?`<path d="${i.f}" fill="currentColor"${i.e?' fill-rule="evenodd"':''}/>`:''}${i.s?`<path d="${i.s}" fill="none" stroke="currentColor" stroke-width="${i.w??2.2}" stroke-linecap="round" stroke-linejoin="round"/>`:''}</svg>`
}
const cut=new Map()
// Onto a canvas, `size` across, its middle at x, y.
export function pinta(c,name,x,y,size,colour){
  if(!cut.has(name)){const i=icons[name];cut.set(name,{f:i.f&&new Path2D(i.f),s:i.s&&new Path2D(i.s),e:i.e,w:i.w})}
  const p=cut.get(name),k=size/24
  c.save();c.translate(x-size/2,y-size/2);c.scale(k,k);c.fillStyle=c.strokeStyle=colour;c.lineWidth=p.w??2.2;c.lineCap=c.lineJoin='round'
  if(p.f)c.fill(p.f,p.e?'evenodd':'nonzero');if(p.s)c.stroke(p.s);c.restore()
}
// What each suit is and does, in icons.
export const poderes={corda:['teia','teia','Teia'],forte:['peso','pegar','Pegar'],veloz:['raio','giro','Giro'],covid:['virus','gosma','Gosma']}
// Colours that go with what a mark stands for, wherever it is seen.
export const cores={portal:'#7fe08a',arena:'#ff7ac0',missao:'#ffcf4a',robo:'#ff8a5c',chefe:'#ff4b4b',amigo:'#6cc4ff'}
