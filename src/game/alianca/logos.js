// The two alliances' emblems, each drawn once, as outlines on a sheet of
// 100 by 100: for the page (svg), for a painted sheet (pinta), and for what is
// cut out in relief (formas).
const disco=(x,y,r)=>{const k=r*.5523;return `M${x} ${y-r}C${x+k} ${y-r} ${x+r} ${y-k} ${x+r} ${y}C${x+r} ${y+k} ${x+k} ${y+r} ${x} ${y+r}C${x-k} ${y+r} ${x-r} ${y+k} ${x-r} ${y}C${x-r} ${y-k} ${x-k} ${y-r} ${x} ${y-r}Z`}
const espelha=d=>d.replace(/([MLC])([^MLCZ]*)/g,(_,c,n)=>c+n.trim().split(/[\s,]+/).map((v,i)=>i%2?v:+(100-v).toFixed(2)).join(' '))
const PENAS=['M29 46C18 39 7 28 1 11C14 16 25 24 31 35Z','M29 55C17 51 5 43 0 30C12 33 23 38 31 46Z','M30 64C19 62 8 57 3 46C14 47 24 50 31 56Z','M33 73C24 73 15 69 10 60C19 61 27 62 33 66Z']
const RAIOS=Array.from({length:9},(_,i)=>{const a=(-180+22.5*i)*Math.PI/180,p=(r,w)=>`${(50+r*Math.cos(a+w)).toFixed(1)} ${(66+r*Math.sin(a+w)).toFixed(1)}`;return `M${p(26,-.11)}L${p(i%2?34:39,0)}L${p(26,.11)}Z`})
export const ALIANCAS={
  nacao:{id:'nacao',nome:'Aliança Nação Profética',curto:'Nação Profética',lema:'A luz vence a escuridão',mapa:'manhattan',onde:'Manhattan',cor:'#c21a2c',cor2:'#f2c53d',tinta:'#fff3dc',fundo:'#1b1524',hex:0xc21a2c,hex2:0xf2c53d,
    partes:[...PENAS.flatMap(d=>[['#f2c53d',d,3],['#f2c53d',espelha(d),3]]),
      ['#f2c53d','M50 6L78 15L78 52C78 73 65 87 50 96C35 87 22 73 22 52L22 15Z',2],['#c21a2c','M50 11.5L73 19L73 52C73 70 62 82 50 90C38 82 27 70 27 52L27 19Z',1.4],
      ['#fff6e4','M51 22C58 34 67 41 67 56C67 68 59.5 76 50 76C40.5 76 33 68 33 56C33 47 38 42.5 41.5 36C43 41 45 43.5 47.5 44.5C49 37 48.5 29 51 22Z',.8],['#ff8a2a','M50.5 47C54.5 53 58.5 56.5 58.5 63C58.5 69 55 72.5 50 72.5C45 72.5 41.5 69 41.5 63C41.5 57 47 54.5 50.5 47Z',0]]},
  vida:{id:'vida',nome:'Aliança Vida Nova',curto:'Vida Nova',lema:'Tudo pode florescer de novo',mapa:'shibuya',onde:'Shibuya',cor:'#0f8a5f',cor2:'#ffcf3f',tinta:'#ffffff',fundo:'#0c3b30',hex:0x0f8a5f,hex2:0xffcf3f,
    partes:[['#ffffff',disco(50,50,49),3],['#0f8a5f',disco(50,50,45),2.4],...RAIOS.map(d=>['#ffcf3f',d,1.4]),['#ffcf3f','M28 66C28 53.8 37.8 44 50 44C62.2 44 72 53.8 72 66Z',1.4],
      ['#0a5f45','M7.5 65C22 60.5 36 58.5 50 58.5C64 58.5 78 60.5 92.5 65C86.5 82.5 70 95 50 95C30 95 13.5 82.5 7.5 65Z',1],
      ['#ffffff','M47.6 86C47.6 74 47.2 64 46.4 54L53 50C52.8 62 52.6 74 52.6 86Z',.4],['#ffffff','M50 60C34 61 23 50 21 33C38 33 49 43 50 60Z',.2],['#ffffff','M50.5 53C50 37 61 24 79 22C80 40 68 52 50.5 53Z',.2],['#8fe06a','M46.5 56.5C38 54 30 47 26 38C35 41 43 47 46.5 56.5Z',0],['#8fe06a','M54 49.5C57 40 64 32 73.5 27.5C71 38 64 46 54 49.5Z',0]]}
}
export const svg=(id,mais='')=>`<svg class="brasao" viewBox="-1 0 102 100" aria-hidden="true" ${mais}>${ALIANCAS[id].partes.map(([c,d])=>`<path fill="${c}" d="${d}"/>`).join('')}</svg>`
// On a painted sheet: in the middle at (x, y), `l` wide.
export function pinta(c,id,x,y,l,so=null){c.save();c.translate(x-l/2,y-l/2);c.scale(l/100,l/100);for(const [cor,d] of ALIANCAS[id].partes){c.fillStyle=so??cor;c.fill(new Path2D(d))}c.restore()}
// Each part as a shape to be cut out: [colour, shape, how far back it lies].
export function formas(T,id){
  return ALIANCAS[id].partes.map(([cor,d,fundo])=>{
    const s=new T.Shape();let n=0,x0=0,y0=0;const q=(a,i)=>[(a[i]-50)/100,(50-a[i+1])/100]
    for(const [,c,r] of d.matchAll(/([MLCZ])([^MLCZ]*)/g)){const a=r.trim().split(/[\s,]+/).map(Number);if(c==='M'){[x0,y0]=q(a,0);s.moveTo(x0,y0)}else if(c==='L')s.lineTo(...q(a,0));else if(c==='C')for(let i=0;i<a.length;i+=6)s.bezierCurveTo(...q(a,i),...q(a,i+2),...q(a,i+4));n++}
    return [parseInt(cor.slice(1),16),s,fundo]
  })
}
