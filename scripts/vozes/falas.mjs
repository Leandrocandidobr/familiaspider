// Tudo o que se ouve em voz gravada: quem fala, com que voz pronta do
// ElevenLabs, e cada frase. `de`: a frase como aparece no jogo, quando não é
// igual (o nome do herói muda, a gravação não).
//   node scripts/vozes/falas.mjs            quantas letras ao todo
//   node scripts/vozes/falas.mjs molusco    o texto para colar lá
// [assim] é o jeito de falar; some do que se lê.
import {PRESIDENTES as PR,LOCUTOR,limpa} from '../../src/ps/roteiro.js'
export {limpa}
export const PRESIDENTES=Object.fromEntries(Object.entries(PR).map(([k,falas])=>[k,{falas}]))
export const OUTROS={
  locutor:{falas:LOCUTOR},
  therezinha:{falas:{l:[
    '[calorosa] Aqui é a TherezinhaX, líder da Aliança Nação Profética!',
    ['[séria] Ei, herói! A cidade precisa de você! Tenho uma missão...',', a cidade precisa de você! Tenho uma missão...'],
    '[firme] Ele desligou tudo! Mas a nossa chama não apagou. A luz vence a escuridão!',
    '[decidida] São 3 antenas nos telhados. Quebre as 3 e a luz volta!',
    '[animada] Isso! Só falta uma antena!',
    '[urgente] Ele está vindo pra cá! Volte pro QG, rápido!',
    '[emocionada] Vocês conseguiram! A luz voltou pra cidade inteira!',
    '[carinhosa] Obrigada por estar sempre com a gente!',
    ['[orgulhosa] Eu tenho orgulho de você. Quero te fazer uma pergunta...',', eu tenho orgulho de você. Quero te fazer uma pergunta...'],
    '[feliz] Agora você é da Nação Profética! Seja sempre luz por onde passar!',
    '[gentil] Tudo bem! A porta está sempre aberta pra você.',
    ['[calorosa] Que bom que você veio! Eu sou a TherezinhaX. A cidade precisa de você!',/^Que bom que você veio, .*! Eu sou a TherezinhaX/],
    ['[feliz] Que bom te ver! O que vamos fazer hoje?',/^Que bom te ver, /],
    '[brincalhona] E aí, já pensou no meu convite?',
    '[séria, divertida] Os presidentes do mundo estão brigando de novo. Só que agora, com tinta!',
    '[divertida] Escolha o seu lado, pegue a sua arma de tinta e resolva essa bagunça!'].map(x=>x)}},
  bruna:{falas:{l:['[animada] Boa! Olha a luz voltando! Faltam 2!','[feliz] Foi lindo de ver!','[amiga] Oi! Senta um pouco, toma um suco. Depois a gente treina!','[orgulhosa] Viu a chama lá fora? Ela nunca apaga!','[brincalhona] Aquele jato é meu. Tá bom... pode sentar nele!']}},
  higinex:{falas:{l:['[animada] Oi! Aqui é a Higinex, da Aliança Vida Nova!',['[alegre] A gente cuida das sementes de luz. Elas fazem a cidade florescer.',', a gente cuida das sementes de luz. Elas fazem a cidade florescer.'],'[assustada] Ah, não! Ache as 4 sementes de luz e traga pro jardim!','[empolgada] Achou uma! Olha como ela brilha! Faltam 3!','[animada] Só falta uma! Siga a luz!','[urgente] A Rainha Vespa está no nosso jardim! Corre pra cá!','[aliviada] Ela foi embora! Agora plante as 4 sementes nos vasos de ouro!','[encantada] Olha que lindo! Tudo pode florescer de novo!','[feliz] Volte sempre pra ver as árvores crescerem!',['[carinhosa] Posso te fazer uma pergunta?',', posso te fazer uma pergunta?'],'[feliz] Agora você é da Vida Nova! Vamos fazer tudo florescer!','[gentil] Tudo bem! A porta está sempre aberta pra você.','[preocupada] Que bom que você veio! O Rafael, nosso outro líder, foi preso. Ajuda ele?',['[feliz] Que bom ver você no jardim! Eu sou a Higinex.',/^Bem-vind[oa] ao jardim, /],['[feliz] Que bom te ver! O que vamos fazer hoje?',/^Que bom te ver, /],'[brincalhona] E aí, já pensou no meu convite?','[divertida] Os presidentes do mundo estão brigando de novo. Só que agora, com tinta!','[divertida] Escolha o seu lado, pegue a sua arma de tinta e resolva essa bagunça!']}},
  rafael:{falas:{l:[['[amigo] E aí! A gente cuida das sementes de luz. Elas fazem a cidade florescer.',/^E aí, .*! A gente cuida das sementes/],'[empolgado] Metade já foi! Você é fera!','[feliz] E foi você que plantou!','[amigo] Fala! Já deitou na rede? É a melhor da cidade!','[orgulhoso] Fui eu que plantei aquela árvore. Era uma sementinha!','[confiante] Se a Rainha Vespa voltar, me chama!']}},
  apagao:{falas:{l:['[gargalhada maligna] Que missão? Eu sou o Apagão! Vou apagar a cidade TODA!','[furioso] Grrr! Parem de acender a luz!','[furioso, gritando] MINHAS ANTENAS! Agora vou apagar o seu QG!','[ameaçador] Vou apagar a cidade toda!'].map((x,i)=>i?x:[x,'HAHAHA! Que missão? Eu sou o Apagão! Vou apagar a cidade TODA!'])}},
  vespa:{falas:{l:['[debochada, zumbindo] Bzzzz! Cuidavam! Agora as 4 sementes são MINHAS!','[furiosa, zumbindo] Bzzzz! Devolve as MINHAS sementes!','[maligna, zumbindo] Bzzzz! A cidade agora é minha!'].map((x,i)=>[x,['BZZZ! Cuidavam! Agora as 4 sementes são MINHAS!','BZZZ! Devolve as MINHAS sementes!','Bzzz! A cidade agora é minha!'][i]])}},
  lagarto:{falas:{l:['[rugindo] RÓÓÓAR! Que cheirinho bom... cadê o LÁMEN dessa cidade?','[faminto] Vou comer tudo! O prato, a mesa e o poste!','[envergonhado] Ufa... eu só estava com fome. Ninguém me avisou que tinha que pagar.','[arrependido] Desculpa a bagunça! Vou lavar os pratos e depois dormir no mar.']}},
  sucata:{falas:{l:['[furioso] Quem mandou vocês mexerem com os MEUS robôs?','[gargalhada de cientista maluco] Olha só o que eu fiz com os carros dessa cidade! Quero ver derrubar isso!','[gritando] QUEBRA TUDO!','[desesperado] Nããão! Meu robozão levou três anos pra ficar pronto!','[resmungando] Tá bom, tá bom... vou consertar todos os carros. Mas eu volto!']}},
  pequi:{falas:{l:['[rugindo] RRRÁÁ! Ninguém mais vai me comer com arroz!','[ameaçador] Cuidado com os meus espinhos!','[chorando] Ai, ai, ai... eu só estava bravo porque ninguém sabe roer direito.','[mais calmo] Vou voltar pro meu pé. Podem me visitar!']}},
  fantasma:{falas:{l:['[assombrado, brincalhão] Buuu! Adivinha qual sou eu?','[rindo] Errou!']}},
  noel:{falas:{l:['[rindo] Ho ho ho! Muito obrigado, heróis!','[aliviado] Aquele vírus tinha pegado em mim e nos meus ajudantes. Agora estou curado!','[feliz] Feliz Natal pra toda a família! Trouxe um presente pra vocês.','[maligno] Ho ho ho! Venham, ajudantes!']}},
  lucia:{falas:{l:['[aliviada] Ainda bem que vocês chegaram!','[assustada] Vocês de novo! Aqueles robôs voltaram!','[aflita] Os robôs roubaram os 5 presentes de Natal das crianças!','[pedindo] Sigam a estrela e as luzes no céu. Tragam os presentes de volta!','[emocionada] Os presentes! Vocês conseguiram!','[feliz] As crianças vão ter um Natal lindo. Muito obrigada, heróis!']}},
  radio:{falas:{l:['[locutor de rádio, urgente] ALERTA! Tem uma coisa ENORME saindo do rio!','[locutor de rádio, comemorando] O gigante foi embora! A cidade toda está gritando o nome de vocês!','[locutor de rádio, agradecido] Os prédios já estão sendo consertados. Obrigado, família!']}}
}
export const TODOS={...PRESIDENTES,...OUTROS}
// As frases de alguém, na ordem em que são gravadas: {id, diz, texto, de}
export const lista=q=>Object.entries(TODOS[q].falas).flatMap(([k,L])=>L.map((x,i)=>{const [diz,de]=Array.isArray(x)?x:[x];return {id:k==='l'?String(i):L.length>1?k+i:k,diz,texto:limpa(diz),de}}))
// O que se cola: tudo numa linha, com um silêncio comprido entre as frases.
export const texto=q=>lista(q).map(l=>l.diz).join(' [pausa longa] ')
if(process.argv[1]?.endsWith('falas.mjs')){const q=process.argv[2];if(q)console.log(texto(q));else{let t=0;for(const k in TODOS){const n=texto(k).length;t+=n;console.log(k.padEnd(12),lista(k).length,n)}console.log('total',t)}}
