// The saved world of the family: who plays, what each one has, and the clans.
// Only the rules are here. The server around them is servidor.js; what things
// cost and what a mission pays come from outside, in the table the game itself
// is built with (src/mundo/tabela.js). Nobody gives a name, an e-mail or an
// age: an account is a nick, and a code its owner keeps.
//
// `sql(text,...values)` gives rows, `junto(f)` runs f whole or not at all, and
// `agora()` is the time. What is secret arrives here already as a digest.

const DIA=864e5,HORA=36e5
// The day turns at midnight in Brasília.
export const dia=t=>Math.floor((t-3*HORA)/DIA)
export class Nao extends Error{constructor(erro,mais){super(erro);this.erro=erro;this.mais=mais}}
const nao=(erro,mais)=>{throw new Nao(erro,mais)}
export const resumo=async t=>[...new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)))].map(b=>b.toString(16).padStart(2,'0')).join('')
const LETRAS='abcdefghjkmnpqrstuvwxyz23456789'
const sorteia=n=>[...crypto.getRandomValues(new Uint8Array(n))].map(b=>LETRAS[b%31]).join('')
const nome=(s,min,max)=>{const n=[...String(s??'').normalize('NFC').replace(/[^\p{L}\p{M}\p{N}\p{Extended_Pictographic}\u200d\ufe0f _.-]+/gu,'').replace(/\s+/g,' ').trim()].slice(0,max).join('').trim();return [...n].length>=min?n:nao('nome')}
const hex=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s)?s:nao('pedido')
const ID=/^[a-z0-9][a-z0-9:_-]{0,39}$/,id=s=>typeof s==='string'&&ID.test(s)?s:nao('pedido')
const texto=(o,max)=>{const s=JSON.stringify(o??null);return s.length<=max?s:nao('grande')}
const inteiro=(n,a,b)=>Number.isInteger(n)&&n>=a&&n<=b?n:nao('pedido')
const COR=/^#[0-9a-f]{6}$/

export const ESQUEMA=[
  'CREATE TABLE IF NOT EXISTS conta(id TEXT PRIMARY KEY,nick TEXT NOT NULL,codigo TEXT NOT NULL UNIQUE,dono INTEGER NOT NULL DEFAULT 0,g INTEGER NOT NULL DEFAULT 0,m INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL DEFAULT 0,escolheu INTEGER NOT NULL DEFAULT 0,cla TEXT,entrou INTEGER,criada INTEGER NOT NULL,vista INTEGER NOT NULL)',
  'CREATE INDEX IF NOT EXISTS conta_cla ON conta(cla)',
  'CREATE TABLE IF NOT EXISTS aparelho(ficha TEXT PRIMARY KEY,conta TEXT NOT NULL,criado INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE INDEX IF NOT EXISTS aparelho_conta ON aparelho(conta)',
  'CREATE TABLE IF NOT EXISTS item(conta TEXT NOT NULL,tipo TEXT NOT NULL,id TEXT NOT NULL,nivel INTEGER NOT NULL DEFAULT 1,dados TEXT,PRIMARY KEY(conta,tipo,id)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS feito(conta TEXT NOT NULL,ev TEXT NOT NULL,vezes INTEGER NOT NULL,dia INTEGER NOT NULL,hoje INTEGER NOT NULL,PRIMARY KEY(conta,ev)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS recibo(conta TEXT NOT NULL,id TEXT NOT NULL,dia INTEGER NOT NULL,PRIMARY KEY(conta,id)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS mochila(conta TEXT NOT NULL,k TEXT NOT NULL,v TEXT NOT NULL,PRIMARY KEY(conta,k)) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS cla(id TEXT PRIMARY KEY,nome TEXT NOT NULL,chave TEXT NOT NULL UNIQUE,alianca TEXT NOT NULL,bandeira TEXT NOT NULL,chefe TEXT NOT NULL,vice TEXT,g INTEGER NOT NULL DEFAULT 0,c INTEGER NOT NULL DEFAULT 0,criado INTEGER NOT NULL,visto INTEGER NOT NULL)',
  'CREATE TABLE IF NOT EXISTS convite(codigo TEXT PRIMARY KEY,cla TEXT NOT NULL,de TEXT NOT NULL,ate INTEGER NOT NULL,usos INTEGER NOT NULL) WITHOUT ROWID',
  'CREATE TABLE IF NOT EXISTS diario(n INTEGER PRIMARY KEY AUTOINCREMENT,cla TEXT NOT NULL,quando INTEGER NOT NULL,quem TEXT NOT NULL,oque TEXT NOT NULL)',
  'CREATE INDEX IF NOT EXISTS diario_cla ON diario(cla,n)',
  'CREATE TABLE IF NOT EXISTS meta(k TEXT PRIMARY KEY,v TEXT NOT NULL) WITHOUT ROWID'
]
// What changes in tables that are already there, each change once and in this
// order: how many have been made is kept in `meta`. Never take one out.
const MUDANCAS=[
  // Everything open and at its most, without being the owner of the game.
  'ALTER TABLE conta ADD COLUMN tudo INTEGER NOT NULL DEFAULT 0'
]
// The tables as they must be, on a database new or old. To be called once, before anything else.
export function prepara(sql,junto){
  for(const q of ESQUEMA)sql(q)
  junto(()=>{
    let n=Number(sql("SELECT v FROM meta WHERE k='esquema'")[0]?.v)||0
    // (A change found made already, by a start that did not get as far as counting it, is counted now.)
    for(;n<MUDANCAS.length;n++)try{sql(MUDANCAS[n])}catch(e){if(!/duplicate column/i.test(String(e?.message??e)))throw e}
    sql("INSERT INTO meta(k,v) VALUES('esquema',?) ON CONFLICT(k) DO UPDATE SET v=excluded.v",String(n))
  })
}
export const MEMBROS=12,APARELHOS=8,CONVITE=7*DIA

export function mundo({sql,junto,agora=()=>Date.now(),tabela}){
  const um=(q,...a)=>sql(q,...a)[0]??null
  const meta={le:k=>um('SELECT v FROM meta WHERE k=?',k)?.v??null,poe(k,v){sql('INSERT INTO meta(k,v) VALUES(?,?) ON CONFLICT(k) DO UPDATE SET v=excluded.v',k,String(v))}}
  const conta=c=>um('SELECT * FROM conta WHERE id=?',c)
  const dela=ficha=>um('SELECT conta.* FROM aparelho JOIN conta ON conta.id=aparelho.conta WHERE aparelho.ficha=?',hex(ficha))??nao('ficha')
  const T=()=>tabela()??nao('tabela')
  const item=(c,tipo,i)=>um('SELECT nivel,dados FROM item WHERE conta=? AND tipo=? AND id=?',c.id,tipo,i)
  // Whoever pays for nothing and has everything: the owner of the game, and whoever the owner says.
  const solto=c=>!!c.dono||!!c.tudo
  const tem=(c,tipo,i)=>solto(c)||!!item(c,tipo,i)
  // The world begins again now and then (`recomeca`): which time this is. A phone that
  // still speaks of the one before is told so, and nothing it brings from there is taken.
  const era=()=>Number(meta.le('era'))||0
  const da=(c,tipo,i,nivel=1)=>sql('INSERT INTO item(conta,tipo,id,nivel) VALUES(?,?,?,?) ON CONFLICT DO NOTHING',c.id,tipo,i,nivel)
  const anota=(cla,quem,oque)=>{sql('INSERT INTO diario(cla,quando,quem,oque) VALUES(?,?,?,?)',cla,agora(),quem,oque);sql('DELETE FROM diario WHERE cla=?1 AND n<=(SELECT n FROM diario WHERE cla=?1 ORDER BY n DESC LIMIT 1 OFFSET 40)',cla)}

  // --- What is told of an account, and of its clan ------------------------------------------
  function verCla(c){
    const q=c.cla&&um('SELECT * FROM cla WHERE id=?',c.cla);if(!q)return null
    return {id:q.id,nome:q.nome,alianca:q.alianca,bandeira:JSON.parse(q.bandeira),chefe:q.chefe,vice:q.vice,g:q.g,c:q.c,criado:q.criado,
      gente:sql('SELECT id,nick,vista,entrou FROM conta WHERE cla=? ORDER BY entrou',q.id),diario:sql('SELECT quando,quem,oque FROM diario WHERE cla=? ORDER BY n DESC LIMIT 12',q.id)}
  }
  function ver(c){
    c=conta(c.id);const itens={};for(const r of sql('SELECT tipo,id,nivel,dados FROM item WHERE conta=?',c.id))(itens[r.tipo]??={})[r.id]=r.dados?[r.nivel,JSON.parse(r.dados)]:[r.nivel]
    // `cod`: the beginning of the digest of the code, by which a phone knows the code it keeps is still the one.
    return {id:c.id,nick:c.nick,dono:!!c.dono,tudo:!!c.tudo,g:c.g,m:c.m,c:c.c,escolheu:!!c.escolheu,itens,cla:verCla(c),hora:agora(),era:era(),cod:c.codigo.slice(0,8)}
  }
  // They have come in: their clan has been looked after today.
  function chegou(c){const t=agora();if(t-c.vista<6e5)return;sql('UPDATE conta SET vista=? WHERE id=?',t,c.id);if(c.cla)sql('UPDATE cla SET visto=? WHERE id=?',t,c.cla)}

  // Whether a request with a number of its own is told for the first time.
  function vale(c,r){id(r);if(um('SELECT 1 x FROM recibo WHERE conta=? AND id=?',c.id,r))return false;sql('INSERT INTO recibo(conta,id,dia) VALUES(?,?,?)',c.id,r,dia(agora()));return true}

  // --- Money ---------------------------------------------------------------------------------
  const soma=(c,g=0,m=0,cr=0)=>sql('UPDATE conta SET g=min(g+?,99999999),m=min(m+?,999999),c=min(c+?,9999999) WHERE id=?',g,m,cr,c.id)
  function cobra(c,p={}){
    if(solto(c))return
    const {g,m,c:cr}=conta(c.id);if((p.g??0)>g)nao('semGrana');if((p.m??0)>m)nao('semMedalha');if((p.c??0)>cr)nao('semCristal')
    sql('UPDATE conta SET g=g-?,m=m-?,c=c-? WHERE id=?',p.g??0,p.m??0,p.c??0,c.id)
  }
  // What a deed pays: its own line in the table, or that of its kind (a:b:c, a:b, a).
  const premio=ev=>{const P=T().premios;for(let e=ev;e;e=e.includes(':')?e.slice(0,e.lastIndexOf(':')):'')if(Object.hasOwn(P,e))return P[e];return null}

  const FAZ={
    eu:c=>c,
    nick(c,p){sql('UPDATE conta SET nick=? WHERE id=?',nome(p.nick,2,14),c.id)},
    // The first choice, made once: so many of these, so many of those.
    escolhe(c,p){
      if(c.escolheu)return
      for(const [tipo,[quantos,quais]] of Object.entries(T().inicio.escolhe)){
        const l=[...new Set(Array.isArray(p[tipo])?p[tipo]:[])];if(l.length!==quantos||l.some(x=>!quais.includes(x)))nao('escolha')
        for(const x of l)da(c,tipo,x)
      }
      sql('UPDATE conta SET escolheu=1 WHERE id=?',c.id)
    },
    // Deeds done, each told with a number of its own, so that one told twice pays once.
    feitos(c,p){
      const hoje=dia(agora()),deu=[];if(!Array.isArray(p.lista)||p.lista.length>60)nao('pedido')
      for(const f of p.lista){
        // One that makes no sense is left out: it must not hold back the rest.
        const r=f?.id,ev=f?.ev;if(!ID.test(r??'')||!ID.test(ev??''))continue
        const q=premio(ev),vezes=q?.n?Math.max(1,Math.min(q.n,Math.floor(f.n)||1)):1;if(!vale(c,r)||!q)continue
        const a=um('SELECT vezes,dia,hoje FROM feito WHERE conta=? AND ev=?',c.id,ev),ja=a?.dia===hoje?a.hoje:0
        if(q.uma&&a||ja>=(q.dia??30))continue
        sql('INSERT INTO feito(conta,ev,vezes,dia,hoje) VALUES(?,?,1,?,1) ON CONFLICT(conta,ev) DO UPDATE SET vezes=vezes+1,dia=excluded.dia,hoje=?',c.id,ev,hoje,ja+1)
        soma(c,(q.g??0)*vezes,(q.m??0)*vezes,(q.c??0)*vezes);for(const [tipo,i] of q.da??[])da(c,tipo,i);deu.push(r)
      }
      sql('DELETE FROM recibo WHERE conta=? AND dia<?',c.id,hoje-40);return {deu}
    },
    // To buy, or to raise what is already theirs. `de` is the level the phone saw: asked twice, it is paid once.
    compra(c,p){
      const tipo=id(p.tipo),i=id(p.id),L=T().loja[tipo]??nao('pedido'),o=L.itens?.[i]??(L.qualquer&&new RegExp(L.qualquer).test(i)?{}:nao('pedido')),ja=item(c,tipo,i)
      // What gets used up is counted, and each time it is bought has a number of its own.
      if(L.conta){if(!vale(c,p.r))return;const n=(ja?.nivel??0)+(o.n??1);if(n>(o.max??L.conta))nao('cheio');cobra(c,o.preco??L.preco);da(c,tipo,i,0);sql('UPDATE item SET nivel=? WHERE conta=? AND tipo=? AND id=?',n,c.id,tipo,i);return}
      if(!ja){
        if(p.de)return
        for(const [t,x] of o.pede??[])if(!tem(c,t,x))nao('falta')
        if(L.vagas){const l=sql('SELECT id FROM item WHERE conta=? AND tipo=?',c.id,tipo);if(l.length>=L.vagas+(item(c,'vaga',tipo)?.nivel??0))nao('semVaga');const q=L.classes?.[o.classe];if(q&&l.filter(x=>L.itens[x.id]?.classe===o.classe).length>=q)nao('semVagaClasse')}
        cobra(c,o.preco??L.preco);da(c,tipo,i);return
      }
      const N=o.nivel??L.nivel;if(!N||p.de!==ja.nivel||ja.nivel>=N.max)return
      cobra(c,N.precos?.[ja.nivel-1]??N.preco);sql('UPDATE item SET nivel=nivel+1 WHERE conta=? AND tipo=? AND id=?',c.id,tipo,i)
    },
    usa(c,p){const tipo=id(p.tipo),i=id(p.id),n=inteiro(p.n??1,1,999),ja=item(c,tipo,i);if(!T().loja[tipo]?.conta)nao('pedido');if(solto(c)||!vale(c,p.r))return;if((ja?.nivel??0)<n)nao('falta');sql('UPDATE item SET nivel=nivel-? WHERE conta=? AND tipo=? AND id=?',n,c.id,tipo,i)},
    // One kind of money into another, where the table says so: cristal sold for grana.
    troca(c,p){const q=T().troca?.[p.de]??nao('pedido'),n=inteiro(p.n,1,99999);if(!vale(c,p.r))return;cobra(c,{[p.de]:n});if(!solto(c))soma(c,(q.g??0)*n,0,(q.c??0)*n)},
    // Back to the shop for half of what it cost.
    vende(c,p){
      const tipo=id(p.tipo),i=id(p.id),L=T().loja[tipo]??nao('pedido'),ja=item(c,tipo,i);if(!L.vende||!ja)return
      const q=L.itens?.[i]?.preco??L.preco??{};sql('DELETE FROM item WHERE conta=? AND tipo=? AND id=?',c.id,tipo,i);if(!solto(c))soma(c,Math.floor((q.g??0)*L.vende),0,Math.floor((q.c??0)*L.vende))
    },
    // How something of theirs is fitted out: colours, parts.
    arruma(c,p){
      const tipo=id(p.tipo),i=id(p.id),dados=texto(p.dados,1200);if(!T().loja[tipo])nao('pedido');if(solto(c))da(c,tipo,i,T().loja[tipo].nivel?.max??1);else if(!item(c,tipo,i))nao('falta')
      sql('UPDATE item SET dados=? WHERE conta=? AND tipo=? AND id=?',dados,c.id,tipo,i)
    },
    // How far they have got, as the phone keeps it: given back to a phone that has nothing.
    mochila(c,p){
      const pode=T().mochila;for(const [k,v] of Object.entries(p.poe??{}).slice(0,24))if(pode.includes(k)&&typeof v==='string'&&v.length<=24e3)
        sql('INSERT INTO mochila(conta,k,v) VALUES(?,?,?) ON CONFLICT(conta,k) DO UPDATE SET v=excluded.v WHERE v<>excluded.v',c.id,k,v)
      return p.traz?{mochila:Object.fromEntries(sql('SELECT k,v FROM mochila WHERE conta=?',c.id).map(r=>[r.k,r.v]))}:null
    },
    // A new code in place of the one that was lost; the old one opens nothing any more.
    codigo(c,p){sql('UPDATE conta SET codigo=? WHERE id=?',hex(p.codigo),c.id)},
    // This phone goes out of the account, or all the others do.
    esquece(c,p){if(p.outros)sql('DELETE FROM aparelho WHERE conta=? AND ficha<>?',c.id,hex(p.ficha));else sql('DELETE FROM aparelho WHERE ficha=?',hex(p.ficha));if(!p.outros)return {saiu:true}},
    apaga(c){larga(c);for(const t of ['aparelho','item','feito','recibo','mochila'])sql(`DELETE FROM ${t} WHERE conta=?`,c.id);sql('DELETE FROM conta WHERE id=?',c.id);return {saiu:true}},

    // --- The clan -----------------------------------------------------------------------------
    funda(c,p){
      if(c.cla)nao('jaTemCla');const n=nome(p.nome,3,20),k=n.toLowerCase().normalize('NFD').replace(/[^\p{L}\p{N}]+/gu,'');if(!k)nao('nome');if(um('SELECT 1 x FROM cla WHERE chave=?',k))nao('nomeUsado')
      const a=['nacao','vida'].includes(p.alianca)?p.alianca:nao('pedido'),q=sorteia(8),t=agora();sql('INSERT INTO cla(id,nome,chave,alianca,bandeira,chefe,criado,visto) VALUES(?,?,?,?,?,?,?,?)',q,n,k,a,bandeira(p.bandeira),c.id,t,t)
      sql('UPDATE conta SET cla=?,entrou=? WHERE id=?',q,t,c.id);anota(q,c.nick,'fundou')
    },
    bandeira(c,p){const q=manda(c);sql('UPDATE cla SET bandeira=? WHERE id=?',bandeira(p.bandeira),q.id);anota(q.id,c.nick,'bandeira')},
    convida(c){
      const q=c.cla?um('SELECT id FROM cla WHERE id=?',c.cla):nao('semCla'),t=agora();sql('DELETE FROM convite WHERE ate<? OR usos<1',t)
      const v=um('SELECT codigo FROM convite WHERE cla=? AND de=? AND ate>?',q.id,c.id,t+DIA);if(v)return {convite:v.codigo}
      const s=sorteia(8);sql('INSERT INTO convite(codigo,cla,de,ate,usos) VALUES(?,?,?,?,?)',s,q.id,c.id,t+CONVITE,MEMBROS);return {convite:s}
    },
    aceita(c,p){entra(c,convite(p.convite))},
    sai(c){if(c.cla)larga(c)},
    tira(c,p){const q=manda(c),o=conta(id(p.quem));if(o?.cla!==q.id||o.id===q.chefe||o.id===c.id)nao('naoPode');if(o.id===q.vice&&c.id!==q.chefe)nao('naoPode');larga(o,'saiu')},
    vice(c,p){const q=manda(c,true),o=p.quem?conta(id(p.quem)):null;if(o&&(o.cla!==q.id||o.id===c.id))nao('naoPode');sql('UPDATE cla SET vice=? WHERE id=?',o?.id??null,q.id);if(o)anota(q.id,o.nick,'vice')},
    passa(c,p){const q=manda(c,true),o=conta(id(p.quem));if(o?.cla!==q.id||o.id===c.id)nao('naoPode');sql('UPDATE cla SET chefe=?,vice=? WHERE id=?',o.id,c.id,q.id);anota(q.id,o.nick,'chefe')},
    // Into the clan's chest, for what is everybody's.
    doa(c,p){if(!c.cla)nao('semCla');const g=inteiro(p.g??0,0,9999999),cr=inteiro(p.c??0,0,999999);if(!g&&!cr)return;cobra(c,{g,c:cr});sql('UPDATE cla SET g=min(g+?,99999999),c=min(c+?,9999999) WHERE id=?',g,cr,c.cla);if(g)anota(c.cla,c.nick,'doou:'+g)},
    // Somebody lost their code: the chief, the second or the owner of the game has a new one made for them.
    socorre(c,p){const o=conta(id(p.quem))??nao('naoPode');if(!c.dono){const q=manda(c);if(o.cla!==q.id||o.dono||o.id===q.chefe&&c.id!==q.vice)nao('naoPode')}sql('UPDATE conta SET codigo=? WHERE id=?',hex(p.codigo),o.id)},

    // --- The owner of the game -------------------------------------------------------------------
    turma(c){if(!c.dono)nao('naoPode');return {turma:sql('SELECT conta.id,conta.nick,conta.dono,conta.tudo,conta.g,conta.m,conta.vista,cla.nome cla FROM conta LEFT JOIN cla ON cla.id=conta.cla ORDER BY conta.vista DESC LIMIT 100')}},
    // Everything open and at its most for somebody, as for the owner, but with none of the owner's tools.
    // Taken back, they keep what was theirs; one who never chose a team chooses it then.
    libera(c,p){
      if(!c.dono)nao('naoPode');const o=conta(id(p.quem))??nao('naoPode')
      if(p.sim)sql('UPDATE conta SET tudo=1,escolheu=1 WHERE id=?',o.id)
      else sql("UPDATE conta SET tudo=0,escolheu=(SELECT count(*)>0 FROM item WHERE conta=?1 AND tipo='heroi') WHERE id=?1",o.id)
    },
    // From nothing, and now it counts: everybody's money, team, powers, clothes and deeds go, and
    // how far each had got. Who they are stays: the nick, the code, the phones, the clan and its
    // flag, and who has everything open. Whatever else comes to be kept here is to be undone here too.
    recomeca(c,p){
      if(!c.dono)nao('naoPode');if(p.certeza!=='recomecar')nao('pedido')
      const i=T().inicio;sql('UPDATE conta SET g=?,m=?,c=?,escolheu=CASE WHEN dono<>0 OR tudo<>0 THEN 1 ELSE 0 END',i.g??0,i.m??0,i.c??0)
      for(const t of ['item','feito','recibo','mochila'])sql('DELETE FROM '+t)
      sql('UPDATE cla SET g=0,c=0');for(const q of sql('SELECT id FROM cla'))anota(q.id,c.nick,'recomecou')
      meta.poe('era',era()+1);return {recomecou:true}
    },
    presente(c,p){if(!c.dono)nao('naoPode');const o=conta(id(p.quem))??nao('naoPode');soma(o,inteiro(p.g??0,0,1e6),inteiro(p.m??0,0,1e4),inteiro(p.c??0,0,1e5))},
    expulsa(c,p){if(!c.dono)nao('naoPode');const o=conta(id(p.quem));if(!o||o.dono)nao('naoPode');FAZ.apaga(o);return null}
  }
  // What a flag may be: the drawing is the alliance's; these are the clan's own choices.
  function bandeira(b){const n=k=>inteiro(b?.[k]??0,0,63);for(const k of ['a','b','c'])if(b?.[k]!=null&&!COR.test(b[k]))nao('pedido');return texto({f:n('f'),s:n('s'),a:b?.a,b:b?.b,c:b?.c},200)}
  // The clan somebody may give orders in; `so`: only its chief.
  function manda(c,so=false){const q=c.cla?um('SELECT * FROM cla WHERE id=?',c.cla):null;if(!q)nao('semCla');if(c.id!==q.chefe&&(so||c.id!==q.vice))nao('naoPode');return q}
  function convite(s){const v=um('SELECT * FROM convite WHERE codigo=?',String(s??'').toLowerCase().slice(0,12));if(!v||v.ate<agora()||v.usos<1)nao('convite');return v}
  function entra(c,v){
    if(c.cla===v.cla)return;if(c.cla)nao('jaTemCla');if(um('SELECT count(*) n FROM conta WHERE cla=?',v.cla).n>=MEMBROS)nao('claCheio')
    const t=agora();sql('UPDATE convite SET usos=usos-1 WHERE codigo=?',v.codigo);sql('UPDATE conta SET cla=?,entrou=? WHERE id=?',v.cla,t,c.id);sql('UPDATE cla SET visto=? WHERE id=?',t,v.cla);anota(v.cla,c.nick,'entrou')
  }
  // Out of the clan: its chief leaves it to the second, or to whoever has been there longest; the last one out closes it.
  function larga(c,como='saiu'){
    const q=c.cla&&um('SELECT * FROM cla WHERE id=?',c.cla);sql('UPDATE conta SET cla=NULL,entrou=NULL WHERE id=?',c.id);if(!q)return
    const resta=sql('SELECT id,nick FROM conta WHERE cla=? ORDER BY entrou',q.id);sql('DELETE FROM convite WHERE cla=? AND de=?',q.id,c.id)
    if(!resta.length){for(const t of ['convite','diario'])sql(`DELETE FROM ${t} WHERE cla=?`,q.id);sql('DELETE FROM cla WHERE id=?',q.id);return}
    anota(q.id,c.nick,como);if(q.vice===c.id)sql('UPDATE cla SET vice=NULL WHERE id=?',q.id)
    if(q.chefe===c.id){const n=resta.find(o=>o.id===q.vice)??resta[0];sql('UPDATE cla SET chefe=?,vice=NULL WHERE id=?',n.id,q.id);anota(q.id,n.nick,'chefe')}
  }

  return {
    meta,
    // Who an invitation is from, for whoever has it in hand.
    espia:s=>junto(()=>{const v=convite(s),q=um('SELECT nome,alianca,bandeira FROM cla WHERE id=?',v.cla);return {cla:{nome:q.nome,alianca:q.alianca,bandeira:JSON.parse(q.bandeira)}}}),
    // A new account, through the door (`porta`) or with an invitation. The phone chose its own
    // key and code; asked again with the same key, it is the same account.
    abre:p=>junto(()=>{
      const f=hex(p.ficha),ja=um('SELECT conta FROM aparelho WHERE ficha=?',f);if(ja)return ver({id:ja.conta})
      // Whoever has the family's word gets in even if the invitation is no good any more.
      const tenta=f=>{try{return f()}catch(e){if(!p.porta)throw e;return null}},v=p.convite?tenta(()=>convite(p.convite)):null;if(!p.porta&&!v)nao('porta')
      const n=nome(p.nick,2,14),k=hex(p.codigo),q=sorteia(10),t=agora(),i=T().inicio;if(um('SELECT 1 x FROM conta WHERE codigo=?',k))nao('codigo')
      sql('INSERT INTO conta(id,nick,codigo,g,m,c,criada,vista) VALUES(?,?,?,?,?,?,?,?)',q,n,k,i.g??0,i.m??0,i.c??0,t,t);sql('INSERT INTO aparelho(ficha,conta,criado) VALUES(?,?,?)',f,q,t);if(v)tenta(()=>entra(conta(q),v));return ver({id:q})
    }),
    // The same account, on another phone.
    volta:p=>junto(()=>{
      const c=um('SELECT * FROM conta WHERE codigo=?',hex(p.codigo))??nao('codigo'),f=hex(p.ficha),t=agora();sql('INSERT INTO aparelho(ficha,conta,criado) VALUES(?,?,?) ON CONFLICT(ficha) DO UPDATE SET conta=excluded.conta',f,c.id,t)
      sql('DELETE FROM aparelho WHERE conta=?1 AND ficha IN (SELECT ficha FROM aparelho WHERE conta=?1 ORDER BY criado DESC LIMIT 50 OFFSET ?2)',c.id,APARELHOS);chegou(c);return ver(c)
    }),
    dono:p=>junto(()=>{const c=dela(p.ficha);sql('UPDATE conta SET dono=1,escolheu=1 WHERE id=?',c.id);return ver(c)}),
    faz:p=>junto(()=>{
      const c=dela(p.ficha),f=Object.hasOwn(FAZ,p.faz)?FAZ[p.faz]:nao('pedido'),e=era()
      // Only what it is, `eu`, is told to a phone that speaks of a world that has begun again since.
      if(p.faz!=='eu'&&(Number(p.era)||0)!==e)nao('era',{era:e})
      chegou(c);const r=f(c,p);if(r?.saiu)return r
      return {...ver(c),...(r&&r!==c?r:{})}
    })
  }
}
