// Abre o jogo no navegador. Uso: node jogar.mjs
import {serve} from './scripts/servidor.mjs'
import {spawn} from 'node:child_process'
let server, port = 4173
for (; !server && port < 4190; port++) {
  try { server = await serve('build', port) } catch (e) { if (e.code !== 'EADDRINUSE') throw e }
}
const url = `http://localhost:${server.address().port}/`
console.log(`\n  Jogo no ar: ${url}\n  Deixe esta janela aberta enquanto joga. Para sair: Ctrl+C\n`)
if (process.platform === 'darwin' && !process.env.SEM_NAVEGADOR) spawn('open', [url])
