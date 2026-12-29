// Makes the two published copies of the game from the source: docs/ (GitHub
// Pages and the apps) and site/ (Cloudflare), and gives docs/ the number and
// the list the Android app brings itself up to date by (versao.mjs). Then
// commit and push main: the site, the apps and every phone follow from there.
//   npm run publicar             builds both
//   npm run publicar -- pronto   takes out/pages and out/edge as they are
import {execFileSync} from 'node:child_process'
import {cpSync,existsSync,readdirSync,rmSync} from 'node:fs'
import {join} from 'node:path'
import {versao} from './versao.mjs'

// What only the published copies hold.
const FICA=new Set(['LICENSE.txt','versao.txt','versoes'])
function copia(de,para){
  if(!existsSync(join(de,'index.html')))throw Error('Falta a montagem em '+de)
  for(const nome of readdirSync(para))if(!FICA.has(nome))rmSync(join(para,nome),{recursive:true,force:true})
  cpSync(de,para,{recursive:true})
}
if(!process.argv.includes('pronto'))for(const mode of ['pages','edge'])
  execFileSync(process.execPath,['node_modules/vite/bin/vite.js','build','--mode',mode],{stdio:'inherit'})
copia('out/pages','docs');copia('out/edge','site')
const v=versao('docs')
console.log(`${v.mudou?'Versão nova':'Nada mudou: versão'} ${v.numero}, ${v.arquivos} arquivos, ${(v.bytes/1e6).toFixed(1)} MB. Falta gravar no git e mandar para a main.`)
