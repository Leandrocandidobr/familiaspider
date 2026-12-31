// The server of the saved world: one small Worker, and one object that keeps
// everything (regras.js) in its own SQLite. The game talks to it with plain
// POSTs, from its page on GitHub and from inside the app. What it is given to
// know who is who (the phone's key, the account's code, the family's word)
// is kept as a digest only, never as it came.
import {DurableObject} from 'cloudflare:workers'
import {mundo,resumo,Nao,prepara} from './regras.js'

const SITE='https://leandrocandidobr.github.io/familiaspider/'
const H={'Access-Control-Allow-Origin':'*','Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}
const diz=(o,status=200)=>Response.json(o,{status,headers:H})
const curto=(s,n=200)=>typeof s==='string'?s.slice(0,n):''

export class Mundo extends DurableObject{
  constructor(ctx,env){
    super(ctx,env);const S=ctx.storage.sql;this.T=null;this.visto=0;this.freio=new Map()
    const sql=(q,...a)=>S.exec(q,...a).toArray(),junto=f=>ctx.storage.transactionSync(f)
    this.m=mundo({sql,junto,tabela:()=>this.T})
    ctx.blockConcurrencyWhile(async()=>{prepara(sql,junto);const t=this.m.meta.le('tabela');if(t)this.T=JSON.parse(t)})
  }
  // What things cost: the table the game was published with, looked at again now and then.
  async tabela(){
    const t=Date.now();if(this.T&&t-this.visto<3e5)return;this.visto=t
    try{const r=await fetch((this.env.SITE??SITE)+'mundo.json',{cf:{cacheTtl:60}}),s=r.ok?await r.text():'';if(!s||s.length>2e5)return;const n=JSON.parse(s);if(!n?.premios||!n.loja)return;if(JSON.stringify(this.T)!==s)this.m.meta.poe('tabela',s);this.T=n}catch(e){console.error(JSON.stringify({erro:'tabela',por:String(e)}))}
  }
  // So many tries of a kind, from one place and from all of them, in an hour.
  devagar(oque,de,n,todos){
    const t=Date.now();if(this.freio.size>4000)this.freio.clear()
    for(const [k,max] of [[oque+' '+de,n],[oque,todos]]){let f=this.freio.get(k);if(!f||t>f.ate)this.freio.set(k,f={n:0,ate:t+36e5});if(++f.n>max)throw new Nao('devagar')}
  }
  // The family's door: what the word turns into on the phone opens the family's
  // picture, which only that word opens. Once it has, its digest is enough.
  async porta(p){
    if(!/^[0-9a-f]{64}$/.test(p??''))return false
    // (On a developer's own machine: a word that is no word.)
    if(this.env.LIVRE&&p==='0'.repeat(64)){if(!this.m.meta.le('sala'))this.m.meta.poe('sala',await resumo('sala:'+p));return true}
    const d=await resumo('porta:'+p);if(d===this.m.meta.le('porta'))return true
    try{
      if(!this.T?.foto)return false
      const r=await fetch(new URL(this.T.foto,this.env.SITE??SITE)),b=r.ok?await r.arrayBuffer():null;if(!b||b.byteLength>4e6)return false
      const k=await crypto.subtle.importKey('raw',Uint8Array.from(p.match(/../g),x=>parseInt(x,16)),'AES-GCM',false,['decrypt']);await crypto.subtle.decrypt({name:'AES-GCM',iv:b.slice(0,12)},k,b.slice(12))
    }catch{return false}
    this.m.meta.poe('porta',d);this.m.meta.poe('sala',await resumo('sala:'+p));return true
  }
  async pede(p,de){
    try{
      await this.tabela();this.devagar('tudo',de,3000,20000)
      const ficha=await resumo('ficha:'+curto(p.ficha)),codigo=p.codigo&&await resumo('codigo:'+curto(p.codigo));let r
      // Whether it is up: the prices read, and the family's door learnt.
      if(p.faz==='oi')return {ok:true,tabela:!!this.T,porta:!!this.m.meta.le('porta'),era:Number(this.m.meta.le('era'))||0}
      if(p.faz==='espia'){this.devagar('convite',de,40,400);r=this.m.espia(curto(p.convite))}
      else if(p.faz==='abre'){this.devagar('abre',de,20,120);const porta=await this.porta(p.porta);r=this.m.abre({ficha,codigo,nick:p.nick,porta,convite:curto(p.convite)});if(!porta)r.sala=this.m.meta.le('sala')}
      else if(p.faz==='volta'){this.devagar('volta',de,10,40);const porta=await this.porta(p.porta);if(!porta&&!p.convidado)throw new Nao('porta');r=this.m.volta({ficha,codigo});if(!porta)r.sala=this.m.meta.le('sala')}
      else if(p.faz==='dono'){this.devagar('dono',de,8,40);if(!this.env.DONO||await resumo('dono:'+curto(p.senha))!==this.env.DONO)throw new Nao('senha');r=this.m.dono({ficha})}
      else r=this.m.faz({...p,ficha,codigo})
      return {ok:true,...r}
    }catch(e){
      if(e instanceof Nao||e?.erro)return {ok:false,erro:e.erro,...(e.mais??{})}
      console.error(JSON.stringify({erro:'pede',faz:curto(p?.faz,20),por:String(e?.stack??e).slice(0,600)}));return {ok:false,erro:'servidor'}
    }
  }
}

export default {async fetch(q,env){
  if(q.method==='OPTIONS')return new Response(null,{status:204,headers:{...H,'Access-Control-Allow-Methods':'POST','Access-Control-Allow-Headers':'content-type','Access-Control-Max-Age':'86400'}})
  if(q.method!=='POST')return diz({ok:true,nome:'Família Spider'})
  const n=Number(q.headers.get('content-length'));if(!(n>1&&n<=3e5))return diz({ok:false,erro:'grande'},413)
  let p;try{p=JSON.parse(await q.text())}catch{return diz({ok:false,erro:'pedido'},400)}
  if(typeof p?.faz!=='string'||typeof p.ficha!=='string'&&!['espia','oi'].includes(p.faz))return diz({ok:false,erro:'pedido'},400)
  try{return diz(await env.MUNDO.getByName('familia').pede(p,q.headers.get('cf-connecting-ip')??''))}
  catch(e){console.error(JSON.stringify({erro:'fora',por:String(e)}));return diz({ok:false,erro:'servidor'},503)}
}}
