// A real city's file (scripts/cidades): a page of words, then lists of
// numbers, all of it packed small. Lengths are kept in fractions of a metre
// and come out in metres.
const TIPO={u1:Uint8Array,i1:Int8Array,u2:Uint16Array,i2:Int16Array}
export async function abre(url){
  const r=await fetch(url);if(!r.ok)throw Error('Cidade '+r.status)
  const file=await new Response(r.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  const n=new DataView(file).getUint32(0,true),d=JSON.parse(new TextDecoder().decode(new Uint8Array(file,4,n)));let at=4+n
  for(const [nome,tipo,conta] of d.listas){const a=new TIPO[tipo](file,at,conta);d[nome]=a;at+=Math.ceil(a.byteLength/4)*4}
  return d
}
