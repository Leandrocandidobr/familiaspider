// Goiânia's lettering and its kerbs: the painted fronts of the shops, the
// blue plates of the streets, and the concrete posts with their crossarms,
// their lamps and all their wires. The shops are made up, as any on those
// avenues might be; three of them are the family's.
import * as T from 'three'

// name, line under it, ground, letters, second colour, manner
const SHOPS=[
  ['Pamonharia da Vovó','pamonha de sal e de doce','#f4c21f','#1f5a2c','#1f7a3a','faixa'],
  ['Pit Dog do Zé','aberto até de madrugada','#c4201f','#ffe14d','#ffb81f','raio'],
  ['Empadão Goiano da Nena','feito na hora','#fff1d0','#9c2a16','#d9641f','xadrez'],
  ['Casa do Pequi','conserva · polpa · licor','#1f7a3a','#ffd93b','#f4b81f','faixa'],
  ['Açaí do Cerrado','na tigela e no copo','#4b1a63','#ffffff','#8fd14a','bola'],
  ['Drogaria Santo Antônio','entrega grátis','#ffffff','#c4201f','#1f5aa8','faixa'],
  ['Sorveteria Ipê Roxo','sabores do cerrado','#c65aa8','#ffffff','#ffe3f4','bola'],
  ['Padaria Pão da Praça','pão quentinho toda hora','#7a3f1c','#ffe6b0','#e0a040','liso'],
  ['Ótica Serra Dourada','exame de vista','#12355e','#ffffff','#f2b820','bola'],
  ['Boteco da Rua 8','espetinho e cerveja gelada','#1d1b1a','#ffcf3f','#c4201f','xadrez'],
  ['Churrascaria Boi na Brasa','rodízio','#8e1b14','#ffffff','#ffb81f','raio'],
  ['Espetinho do Tião','jantinha completa','#e2571c','#ffffff','#1d1b1a','faixa'],
  ['Jeans da 44','atacado e varejo','#1c3f7a','#ffffff','#e8b23a','liso'],
  ['Moda Feira Hippie','peças a partir de R$ 20','#e23a7a','#ffffff','#ffd93b','faixa'],
  ['Lotérica Trevo','faça aqui o seu jogo','#1f8a4a','#ffffff','#ffe14d','bola'],
  ['Auto Escola Araguaia','carro e moto','#ffd21f','#1d1b1a','#1d1b1a','xadrez'],
  ['Papelaria Anhanguera','material escolar','#1f6fc4','#ffffff','#ffd21f','faixa'],
  ['Móveis Campininha','em 10x sem juros','#d42a1c','#ffffff','#ffd21f','raio'],
  ['Calçados Tocantins','conforto pra família','#f2f0ea','#12355e','#d42a1c','faixa'],
  ['Salão da Cida','corte · escova · unha','#f3b7cf','#8a1f52','#ffffff','letra'],
  ['Barbearia do Leandro','barba, cabelo e bigode','#17171a','#ffffff','#c4201f','barbeiro'],
  ['Ateliê da Bruna','moda e costura','#fbe3ec','#c23a78','#e88ab0','letra'],
  ['Big José Brinquedos','diversão de verdade','#1f6fe0','#ffffff','#e23a2c','bola'],
  ['Caldo de Cana Goiás','com pastel é melhor','#3f9a3a','#ffffff','#e6f29a','faixa'],
  ['Pastelaria Central','20 sabores','#ffcf1f','#b01f14','#b01f14','raio'],
  ['Chaveiro 24 Horas','carimbos · controles','#f28a1c','#1d1b1a','#ffffff','liso'],
  ['SOS Celular','conserto na hora','#101c3a','#3fe0d0','#3fe0d0','liso'],
  ['Tudo por R$ 10','utilidades e presentes','#ffe11f','#d4141c','#d4141c','raio'],
  ['Mercadinho Boa Vizinhança','hortifruti fresquinho','#e8412c','#ffffff','#3f9a3a','faixa'],
  ['Clínica Sorriso','dentista','#e8f6fa','#1f7fa8','#4fc0d8','bola'],
  ['Pet Shop Au Au','banho e tosa','#4fb8d8','#ffffff','#ffd21f','bola'],
  ['Academia Cerrado','1ª aula grátis','#1d1b1a','#a8f01f','#a8f01f','liso'],
  ['Botina & Chapéu','moda country','#5a3216','#ffe0a8','#c98a3f','letra'],
  ['Selaria Goiana','arreios e selas','#8a5a2c','#fff1d0','#3a1f10','letra'],
  ['Hotel Araguaia','ar-condicionado · garagem','#1f5a4a','#fff1d0','#e8b23a','liso'],
  ['Restaurante Fogão a Lenha','comida caseira por quilo','#a83a1c','#fff1d0','#ffcf3f','xadrez'],
  ['Galinhada da Tia Lurdes','almoço todo dia','#ffb81f','#7a1f10','#7a1f10','faixa'],
  ['Lanchonete Trem Bão','salgado + suco','#2a7a4a','#fff1d0','#ffcf3f','xadrez'],
  ['Casa de Carnes Nelore','cortes especiais','#ffffff','#b01f14','#b01f14','faixa'],
  ['Floricultura Ipê Amarelo','arranjos e coroas','#2f6a34','#ffe14d','#ffe14d','letra'],
  ['Copiadora do Estudante','xerox · impressão','#ffffff','#1f3f8a','#1fa8d8','liso'],
  ['Bicicletaria do Baiano','peças e consertos','#f2521c','#ffffff','#1d1b1a','faixa'],
  ['Discos & Violas','música sertaneja de raiz','#3a1f4a','#ffd98a','#e8783a','letra'],
  ['Farmácia Cerrado','genéricos','#1f9a5a','#ffffff','#ffffff','bola'],
  ['Tecidos Goyaz','cama, mesa e banho','#7a1f4a','#ffffff','#f2b8c8','liso'],
  ['Eletrônica Bandeirante','peças · conserto de TV','#e8e4d8','#1f3f7a','#d42a1c','faixa'],
  ['Material de Construção Goiá','cimento · tinta · piso','#f2a01c','#1f2a5a','#1f2a5a','liso'],
  ['Doces da Cidade de Goiás','cristalizados e alfenim','#fff1d0','#7a3a1c','#c4682c','letra'],
  ['Ferragista União','tem de tudo','#1f4f8a','#ffe14d','#d42a1c','faixa'],
  ['Estacionamento','rotativo · mensalista','#ffd21f','#1d1b1a','#1d1b1a','bola'],
  ['Aluga-se','tratar aqui','#ffffff','#d4141c','#d4141c','liso'],
  ['Peixaria Rio Araguaia','pintado · tucunaré','#1f7fa8','#ffffff','#9fe0f0','faixa'],
  ['Cafezinho da Praça','pão de queijo na hora','#4a2a1a','#ffe6c0','#c98a4a','letra'],
  ['Banca do Goiás','revistas · figurinhas','#1f6f4a','#ffffff','#ffd21f','faixa'],
  ['Jantinha da Praça','espetinho, feijão e mandioca','#7a1f10','#ffe6b0','#ffb81f','xadrez'],
  ['Frango Assado do Nivaldo','sábado e domingo','#ffd21f','#b01f14','#b01f14','raio'],
  ['Pequi de Ouro','restaurante de comida goiana','#2f6a34','#ffd93b','#f4b81f','letra'],
  ['Sucos do Mercado','laranja · cana · abacaxi','#ff9a1f','#ffffff','#3f9a3a','bola'],
  ['Chopp do Bandeirante','música ao vivo','#1d1b1a','#ffcf3f','#ffcf3f','raio'],
  ['Moda da 44','atacado','#111318','#ff5aa8','#ff5aa8','liso'],
  ['Flor do Cerrado','vestidos de festa','#f6dfe8','#8a1f52','#c65aa8','letra'],
  ['Boné & Cia','bordado na hora','#1f4fa8','#ffffff','#ffd21f','faixa'],
  ['Calça Boa','jeans direto da fábrica','#23406e','#ffe6b0','#d9641f','xadrez'],
  ['Brilho Meu','bijuterias','#8a4fb0','#ffffff','#ffe3f4','bola'],
  ['Malhas Vitória','camisetas no atacado','#ffffff','#1f7a3a','#1f7a3a','faixa'],
  ['Casa do Fazendeiro','ração · semente · ferramenta','#1f5a2c','#ffffff','#ffd21f','faixa'],
  ['Agropecuária Boi Bravo','sal · arame · vacina','#c4201f','#ffffff','#1d1b1a','raio'],
  ['Tintas Arco-Íris','a cor da sua casa','#1fa8d8','#ffffff','#ffe14d','bola'],
  ['Vidraçaria Cristal','box · espelho · fachada','#d7ecf2','#1f5a7a','#1f7fa8','liso'],
  ['Elétrica Faísca','fios · lâmpadas · chuveiro','#ffe11f','#1d1b1a','#1d1b1a','raio'],
  ['Auto Peças Tocantins','nacionais e importadas','#1f3f8a','#ffffff','#d42a1c','faixa'],
  ['Borracharia do Cabeça','24 horas','#2b2d31','#ffd21f','#ffd21f','liso'],
  ['Moto Peças Relâmpago','entrega rápida','#d4141c','#ffffff','#ffe11f','raio'],
  ['Som do Jadir','alarme · som · insulfilm','#17171a','#3fe0d0','#e23a7a','faixa'],
  ['Colchões Soneca','durma bem','#2a4f9a','#ffffff','#9fd0f0','bola'],
  ['Casa das Panelas','alumínio batido','#e2571c','#ffffff','#ffe14d','faixa'],
  ['Embalagens União','festas e descartáveis','#1f8a7a','#ffffff','#ffe14d','liso'],
  ['Festa Pronta','balões · doces · temas','#ff6fa8','#ffffff','#ffe14d','bola'],
  ['Brechó da Vovó','roupa boa e barata','#d9c39a','#5a2a16','#a8482a','letra'],
  ['Relojoaria Pontual','consertos em geral','#12355e','#f2d98a','#f2d98a','letra'],
  ['Perfumaria Cheirosa','importados','#f3e3ee','#7a2f6a','#c65aa8','bola'],
  ['Cabelo & Cia','escova · corte · cor','#1d1b1a','#ffffff','#e23a7a','liso'],
  ['Unha Feita','esmalteria','#ffd9e4','#c2185b','#c2185b','letra'],
  ['Tatu do Bem','tatuagem e piercing','#111318','#f2efe6','#d4141c','xadrez'],
  ['Viola Caipira','escola de música','#6a3a1a','#ffe6b0','#ffcf3f','letra'],
  ['Hello Uai','curso de inglês','#1f4fa8','#ffffff','#d4141c','faixa'],
  ['Bit & Byte','notebook · impressora','#0f2a3a','#5ae0a0','#5ae0a0','liso'],
  ['Games do José','videogame e figurinhas','#d8322a','#ffffff','#1f6fe0','raio'],
  ['Gráfica Rápida','convite · banner · cartão','#ffffff','#d4141c','#1f6fc4','faixa'],
  ['Cartório do Bairro','firma e autenticação','#e8e4d8','#23303a','#6a5a3a','liso'],
  ['Advocacia Justa','causas em geral','#1f2a3a','#e0c27a','#e0c27a','letra'],
  ['Contabilidade Certa','abra a sua empresa','#f4f4f0','#1f5a4a','#1f8a6a','faixa'],
  ['Lar Doce Lar','imobiliária · vende e aluga','#1f7a5a','#ffffff','#ffd21f','bola'],
  ['Laboratório Vida','exames','#ffffff','#1f7fa8','#7ac943','bola'],
  ['Óticas Visão Clara','armações e lentes','#e23a2c','#ffffff','#ffffff','liso'],
  ['Posto Ipê','gasolina · etanol · troca de óleo','#f2c21f','#1f5a2c','#1f7a3a','faixa'],
  ['Super Cerrado','todo dia barato','#1f7a3a','#ffe14d','#d4141c','raio'],
  ['Galeria da 44','moda no atacado e no varejo','#e2571c','#ffffff','#ffe14d','faixa'],
  ['Mercadão do Bairro','frutas · queijos · doces','#d42a1c','#ffffff','#ffd21f','faixa'],
  ['Hotel Bandeirante','diárias e pernoites','#23303a','#f2d98a','#f2d98a','liso'],
  ['Hotel Flor de Goiás','café da manhã incluso','#7a1f4a','#ffffff','#f2b8c8','letra'],
  ['Pensão da Dona Zefa','quartos e marmita','#f0c98a','#5a2a16','#a8482a','xadrez'],
  ['Casa do Queijo','minas · trança · requeijão','#fff1b8','#8a4a1c','#e0a040','letra'],
  ['Rapadura & Mel','da roça pra cidade','#a8641f','#fff1d0','#ffd93b','faixa'],
  ['Rede de Pesca Araguaia','varas · iscas · barracas','#1f6a7a','#ffffff','#ffd21f','liso'],
  ['Sapataria do Tonho','conserto e engraxate','#4a2a1a','#ffe0a8','#c98a3f','faixa']]
export const PIT=1,NEWS=53,POSTO=54+41,QUANTAS=SHOPS.length
const COLS=8,ROWS=14

// All of them on one sheet, 8 by 14.
export async function sheet(ctx){
  const W=ctx.low?192:384,H=W/4,c=document.createElement('canvas');c.width=W*COLS;c.height=H*ROWS
  const g=c.getContext('2d'),face="'Barlow Condensed',sans-serif"
  await Promise.race([Promise.all([document.fonts?.load('800 60px '+face),document.fonts?.load('italic 800 60px '+face)]).catch(()=>{}),new Promise(go=>setTimeout(go,2500))])
  const write=(text,font,size,x,y,w,colour)=>{
    g.fillStyle=colour;g.font=font.replace('$',size);const m=g.measureText(text).width
    if(m>w){g.save();g.translate(x,y);const k=Math.max(.72,w/m),s=Math.min(1,w/m/k);g.scale(k*s,s);g.fillText(text,0,0);g.restore()}else g.fillText(text,x,y)
  }
  g.textAlign='center';g.textBaseline='middle'
  const cell=i=>[i%COLS*W,Math.floor(i/COLS)*H],u=H/128
  SHOPS.forEach(([name,sub,ground,ink,second,how],i)=>{
    const [x,y]=cell(i);g.save();g.beginPath();g.rect(x,y,W,H);g.clip();g.translate(x,y);g.scale(u,u)
    g.fillStyle=ground;g.fillRect(0,0,512,128)
    let at=256,wide=478
    if(how==='faixa'){g.fillStyle=second;g.fillRect(0,100,512,28)}
    if(how==='raio'){g.globalAlpha=.2;g.fillStyle=second;for(let k=0;k<18;k++){const a=k*Math.PI/9;g.beginPath();g.moveTo(256,70);g.lineTo(256+500*Math.cos(a),70+500*Math.sin(a));g.lineTo(256+500*Math.cos(a+.17),70+500*Math.sin(a+.17));g.fill()}g.globalAlpha=1}
    if(how==='xadrez')for(let k=0;k<43;k++)for(const [yy,o] of [[0,0],[6,1],[116,0],[122,1]])if((k+o)%2){g.fillStyle=second;g.fillRect(k*12,yy,12,6)}
    if(how==='bola'){g.fillStyle=second;g.beginPath();g.arc(62,64,44,0,7);g.fill();write(name.replace(/^(Drogaria|Farmácia|Clínica) .*/,'+')[0],'800 $px '+face,72,62,68,80,ground);at=306;wide=380}
    if(how==='barbeiro')for(const x0 of [0,484])for(let k=-2;k<8;k++){g.fillStyle=['#c4201f','#ffffff','#1f4fa8'][(k+3)%3];g.beginPath();g.moveTo(x0,k*20);g.lineTo(x0+28,k*20-16);g.lineTo(x0+28,k*20+4);g.lineTo(x0,k*20+20);g.fill()}
    if(how==='barbeiro')wide=430
    if(how==='letra'){g.strokeStyle=second;g.lineWidth=4;g.strokeRect(9,9,494,110)}
    const font=how==='letra'?"italic 700 $px Georgia,'Noto Serif',serif":how==='raio'||how==='bola'?'italic 800 $px '+face:'800 $px '+face
    if(how==='raio'){g.lineWidth=8;g.lineJoin='round'}
    write(how==='letra'?name:name.toUpperCase(),font,how==='letra'?50:64,at,how==='faixa'?52:54,wide,ink)
    write(sub,'600 $px '+face,27,at,how==='faixa'?115:how==='xadrez'?98:100,wide-30,how==='faixa'?(parseInt(second.slice(1,3),16)+parseInt(second.slice(3,5),16)>330?'#1d1b1a':'#ffffff'):ink)
    g.restore()
  })
  {const [x,y]=cell(COLS*ROWS-2);g.save();g.translate(x,y);g.scale(u,u);g.fillStyle='#1d3f78';g.fillRect(0,0,512,128);g.fillStyle='#f2c21f';g.fillRect(0,0,512,10);g.fillRect(0,118,512,10);write('BIG JOSÉ STUDIO','italic 800 $px '+face,66,256,54,470,'#ffffff');write('aqui nascem os jogos','600 $px '+face,28,256,98,440,'#f2c21f');g.restore()}
  {const [x,y]=cell(COLS*ROWS-3);g.save();g.translate(x,y);g.scale(u,u);g.fillStyle='#1d3f78';g.fillRect(0,0,512,128);g.fillStyle='#f2c21f';g.fillRect(0,0,512,8);g.fillRect(0,120,512,8);write('BASE DA FAMÍLIA','800 $px '+face,64,256,54,470,'#ffffff');write('entrada só para heróis','600 $px '+face,28,256,99,430,'#f2c21f');g.restore()}
  // The family's building, in the last cell.
  {const [x,y]=cell(COLS*ROWS-1);g.save();g.translate(x,y);g.scale(u,u);g.fillStyle='#1d3f78';g.fillRect(0,0,512,128);g.fillStyle='#f2c21f';g.fillRect(0,112,512,16);write('EDIFÍCIO BIG JOSÉ','800 $px '+face,62,256,60,470,'#ffffff');g.restore()}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=ctx.low?2:4
  return t
}
// A sign's face, `w` wide about (x, y, z), looking along yaw (0: +z), with
// its edges when it stands out by `deep`.
export function sign(b,i,x,y,z,yaw,w,deep=0,h=w/4){
  if(i==='edificio')i=COLS*ROWS-1
  if(i==='estudio')i=COLS*ROWS-2
  if(i==='base')i=COLS*ROWS-3
  const e=.006,u0=(i%COLS+e)/COLS,u1=(i%COLS+1-e)/COLS,v1=1-(Math.floor(i/COLS)+e*3)/ROWS,v0=1-(Math.floor(i/COLS)+1-e*3)/ROWS
  const ink={color:0xffffff,kind:'paint',glow:.14},a=w/2,c=h/2,um=u0+.004,vm=v1-.002
  b.push(x,y,z,yaw)
  b.quad([-a,-c,0],[a,-c,0],[a,c,0],[-a,c,0],ink,[[u0,v0],[u1,v0],[u1,v1],[u0,v1]])
  if(deep){
    const edge=[[um,vm],[um,vm],[um,vm],[um,vm]]
    b.quad([a,-c,0],[a,-c,-deep],[a,c,-deep],[a,c,0],ink,edge).quad([-a,-c,-deep],[-a,-c,0],[-a,c,0],[-a,c,-deep],ink,edge)
      .quad([-a,c,0],[a,c,0],[a,c,-deep],[-a,c,-deep],ink,edge).quad([-a,-c,-deep],[a,-c,-deep],[a,-c,0],[-a,-c,0],ink,edge)
  }
  b.pop()
}
const tone=c=>parseInt(c.slice(1),16)

// The front a shop paints round its door: posts, a panel over it, and now
// and then a striped awning. (x, z) is the middle of its strip of wall.
export function front(b,i,x,Y,z,yaw,w,out,awning){
  const [,,ground,,second]=SHOPS[i],own={color:tone(ground),kind:'paint'},other={color:tone(second)===0xffffff?0xe9e4d8:tone(second),kind:'paint'}
  b.push(x,Y,z,yaw)
  for(const s of [-1,1])b.box(s*(w/2-.16),1.45,out/2,.3,2.9,out,own)
  b.box(0,3.05+w*.119,out/2-.02,w-.04,w*.25+.34,out,own).box(0,2.82,out/2+.03,w-.04,.12,out+.1,other)
  if(awning){
    const n=Math.round(w/.62),step=(w-.5)/n,white={color:0xf4f0e6,kind:'cloth'},dyed={color:tone(ground)>0xe8e8e0?tone(second):tone(ground),kind:'cloth'}
    for(let k=0;k<n;k++){const x0=-w/2+.25+k*step,x1=x0+step,c=k%2?white:dyed;b.quad([x0,2.36,out+1.45],[x1,2.36,out+1.45],[x1,2.84,out],[x0,2.84,out],c).quad([x0,2.14,out+1.46],[x1,2.14,out+1.46],[x1,2.36,out+1.46],[x0,2.36,out+1.46],c)}
  }
  b.pop()
}
// What a shop puts out on the pavement.
export function wares(b,kind,x,Y,z,yaw,r){
  b.push(x,Y,z,yaw)
  if(kind===0){
    // Fruit, in crates on a stepped stand.
    const wood={color:0xa8783f,kind:'wood'},fruit=[0xe8791c,0xd8321f,0xf2c21f,0x5f9a2f,0x8a2f5a,0xf0a03a]
    for(let k=0;k<4;k++)for(let j=0;j<2;j++){const X=-1.2+.8*k,Z=.25+.55*j,H=.85-.3*j;b.box(X,H/2,Z,.76,H,.5,wood);const c={color:fruit[Math.floor(r()*6)],kind:'plain'};for(let n=0;n<6;n++)b.sphere(X-.24+.24*(n%3),H+.07,Z-.1+.2*Math.floor(n/3),.11,.1,.11,c,7,5)}
  }else if(kind===1){
    // Two plastic tables, as every bar has them.
    const c={color:[0xf2c21f,0xd8302a,0xf4f1e8][Math.floor(r()*3)],kind:'paint'}
    for(const X of [-1.3,1.3]){b.rod([X,0,.9],[X,.7,.9],.05,c,6).box(X,.72,.9,.74,.05,.74,c);for(const d of [-.66,.66])b.box(X+d,.42,.9,.4,.05,.4,c).box(X+d*1.28,.7,.9,.05,.5,.4,c).box(X+d,.2,.9,.32,.4,.32,c)}
  }else if(kind===2){
    // Box and palm in round pots.
    for(const X of [-1.6,1.6]){b.rod([X,0,.45],[X,.55,.45],.3,{color:0xd9d2c3,kind:'stone'},10,.4).sphere(X,.95,.45,.48,.46,.48,{color:0x4f7f35,kind:'leaf'},9,7)}
  }else{
    // Clothes on a rail.
    const steel={color:0x9aa0a4,kind:'zinc'};for(const X of [-1.1,1.1])b.rod([X,0,.6],[X,1.55,.6],.03,steel,5);b.rod([-1.1,1.55,.6],[1.1,1.55,.6],.03,steel,5)
    for(let k=0;k<11;k++)b.box(-1+.2*k,1.1,.6,.07,.8,.42,{color:[0xe23a7a,0x1f6fc4,0xf2c21f,0x2f8f55,0xf4f1e8,0xe2571c,0x6a3f8a][Math.floor(r()*7)],kind:'cloth'})
  }
  b.pop()
}
// A shelter at a bus stop, its back to the shops.
export function shelter(ctx,b,signs,i,x,Y,z,yaw,solido=true){
  const steel={color:0x3f6f4a,kind:'iron'},glass={color:0xa9c4c6,kind:'zinc'}
  b.push(x,Y,z,yaw)
  for(const s of [-1,1])for(const Z of [-.6,.5])b.rod([s*2.1,0,Z],[s*2.1,2.5,Z],.05,steel,6)
  b.box(0,2.58,.1,4.8,.12,1.9,steel).box(-.7,1.35,-.62,2.7,1.5,.04,glass).box(-.6,.48,-.3,2.6,.07,.42,{color:0xb88a56,kind:'wood'});for(const X of [-1.6,.4])b.box(X,.23,-.3,.08,.46,.36,steel)
  b.box(1.5,1.3,-.62,1.3,1.9,.12,{color:0x2b2d31,kind:'iron'})
  b.pop()
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(X,Z)=>[x+X*c+Z*s,z-X*s+Z*c]
  const [ax,az]=at(1.5,-.55);sign(signs,i,ax,Y+1.75,az,yaw,1.2,0,.42);const [bx,bz]=at(1.5,-.55);sign(signs,(i*7+3)%QUANTAS,bx,Y+1.05,bz,yaw,1.2,0,.42)
  const [tx,tz]=at(0,1.06);sign(signs,(i*5+11)%QUANTAS,tx,Y+2.58,tz,yaw,1.6,0,.3)
  if(!solido)return
  ctx.solid(...[x-s*.6,Y+1.3,z-c*.6],4.4,2.6,.2,{yaw,tag:'prop',grip:false});ctx.solid(x,Y+2.6,z,4.8,.14,1.9,{yaw,tag:'prop',grip:false})
}

// After dark each lamp lights the road under it, and has a halo.
export function lamplight(ctx,lit,Y){
  const g=new T.PlaneGeometry(2,2),mat=new T.ShaderMaterial({name:'Luz dos postes',transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{night:ctx.u.night},
    vertexShader:'attribute float halo;uniform float night;varying vec2 q;varying float h;void main(){q=position.xy;h=halo;vec3 c=vec3(instanceMatrix[3]);vec4 p;if(halo>.5){p=viewMatrix*vec4(c,1.);p.xy+=q*1.5;}else p=viewMatrix*vec4(c+vec3(q.x*11.,0.,-q.y*11.),1.);gl_Position=night<.02?vec4(2.,2.,2.,1.):projectionMatrix*p;}',
    fragmentShader:'uniform float night;varying vec2 q;varying float h;void main(){float r=dot(q,q);if(r>1.)discard;float a=h>.5?pow(1.-sqrt(r),3.)*.8:(1.-r)*(1.-r)*.34;gl_FragColor=vec4(vec3(1.,.72,.38)*a*night,1.);}'})
  const mesh=new T.InstancedMesh(g,mat,2*lit.length),halo=new Float32Array(2*lit.length),m=new T.Matrix4()
  lit.forEach(([x,y,z],i)=>{mesh.setMatrixAt(2*i,m.makeTranslation(x,Y+.12,z));mesh.setMatrixAt(2*i+1,m.makeTranslation(x,y,z));halo[2*i+1]=1})
  g.setAttribute('halo',new T.InstancedBufferAttribute(halo,1));mesh.name='Luz dos postes';mesh.frustumCulled=false;mesh.castShadow=false;mesh.renderOrder=3;ctx.scene.add(mesh)
}
// A pit dog, Goiânia's own: a painted trailer selling sandwiches, its awning
// up and its plastic tables out in front.
export function pitdog(ctx,b,signs,x,Y,z,yaw,id=PIT,colour=0xd8302a){
  const red={color:colour,kind:'paint'},white={color:0xf4f1e8,kind:'paint'},grey={color:0x34363c,kind:'iron'}
  b.push(x,Y,z,yaw)
  b.box(0,1.45,0,4.6,2.2,2.2,red).box(0,.62,0,4.66,.3,2.26,white).box(0,2.62,0,4.8,.14,2.4,white)
  b.box(0,1.75,1.08,3.6,1.05,.1,{color:0x2b2320,kind:'plain'}).box(0,1.75,1.1,3.4,.9,.06,{color:0xffd98a,kind:'paint',glow:.35}).box(0,1.16,1.32,3.8,.08,.5,{color:0xc9ccd0,kind:'zinc'})
  for(let i=0;i<8;i++)b.push(-1.75+.5*i,2.42,1.62).box(0,0,0,.5,.05,1.15,i%2?white:red).pop()
  for(const X of [-1.5,1.5])b.rod([X-.12,.32,1.0],[X+.12,.32,1.0],.32,grey,10)
  if(id!==NEWS)for(const [X,Z] of [[-1.7,4],[1.5,4.4]]){
    const p={color:0xf2c21f,kind:'paint'};b.rod([X,0,Z],[X,.7,Z],.05,p,6).box(X,.72,Z,.8,.05,.8,p)
    for(const [dx,dz] of [[.75,0],[-.75,0],[0,.75]]){b.box(X+dx,.42,Z+dz,.42,.05,.42,p).box(X+dx*1.26,.68,Z+dz*1.26,dx?.05:.42,.5,dx?.42:.05,p);for(const [i,j] of [[-1,-1],[1,-1],[-1,1],[1,1]])b.box(X+dx+i*.18,.2,Z+dz+j*.18,.04,.4,.04,p)}
  }
  b.pop()
  const c=Math.cos(yaw),s=Math.sin(yaw),at=(X,Z)=>[x+X*c+Z*s,z-X*s+Z*c]
  let [sx,sz]=at(0,1.24);sign(signs,id,sx,Y+3.22,sz,yaw,4.4,.12);[sx,sz]=at(0,1.1);sign(signs,id,sx,Y+3.22,sz,yaw+Math.PI,4.4)
  ctx.solid(x,Y+1.4,z,4.7,2.7,2.3,{yaw,tag:'prop',grip:false})
}
// An orelhão: the blue egg over a public telephone.
export function orelhao(ctx,b,x,Y,z,yaw,solido=true){
  b.push(x,Y,z,yaw).rod([0,0,-.2],[0,1.6,-.2],.05,{color:0x8d9296,kind:'zinc'},6).sphere(0,1.75,0,.48,.56,.42,{color:0x1f6fd0,kind:'paint'},12,8).box(0,1.55,.3,.5,.62,.3,{color:0x15181d,kind:'plain'}).box(0,1.52,.36,.26,.36,.22,{color:0xc9ccd0,kind:'zinc'}).pop()
  if(solido)ctx.solid(x,Y+1.1,z,.8,2.2,.8,{r:.4,tag:'prop',grip:false,roof:false,camera:false})
}

// The blue plates with the streets' names, and the names cut over the doors
// of the city's own buildings: another sheet, 4 to a row.
export function nomes(ctx,ruas,casas){
  const N=ruas.length+casas.length,LIN=Math.ceil(N/4),W=ctx.low?144:256,H=W/4,c=document.createElement('canvas');c.width=W*4;c.height=H*LIN
  const g=c.getContext('2d'),face="'Barlow Condensed',sans-serif",u=W/256;g.textAlign='center';g.textBaseline='middle'
  const escreve=(t,font,y,w,cor)=>{g.fillStyle=cor;g.font=font;const m=g.measureText(t).width;g.save();g.translate(128,y);if(m>w)g.scale(w/m,Math.max(w/m,.8));g.fillText(t,0,0);g.restore()}
  const pinta=()=>[...ruas,...casas].forEach((t,i)=>{
    g.save();g.translate(i%4*W,Math.floor(i/4)*H);g.scale(u,u);g.beginPath();g.rect(0,0,256,64);g.clip()
    if(i<ruas.length){g.fillStyle='#f4f4f0';g.fillRect(0,0,256,64);g.fillStyle='#17489a';g.fillRect(3,3,250,58);escreve(t,'800 34px '+face,27,234,'#ffffff');escreve('Goiânia','600 13px '+face,51,150,'#cfe0ff')}
    else{g.fillStyle='#efe8d6';g.fillRect(0,0,256,64);escreve(t,'800 40px '+face,34,240,'#4a4034')}
    g.restore()
  })
  pinta();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.generateMipmaps=true;t.minFilter=T.LinearMipmapLinearFilter;t.anisotropy=ctx.low?2:4
  // The face may come later than the city.
  document.fonts?.load('800 60px '+face).then(()=>{pinta();t.needsUpdate=true}).catch(()=>{})
  const placa=(b,i,x,y,z,yaw,w,h=w/4)=>{const e=.01,u0=(i%4+e)/4,u1=(i%4+1-e)/4,l=Math.floor(i/4),v1=1-(l+e*3)/LIN,v0=1-(l+1-e*3)/LIN;b.push(x,y,z,yaw).quad([-w/2,-h/2,0],[w/2,-h/2,0],[w/2,h/2,0],[-w/2,h/2,0],{color:0xffffff,kind:'paint',glow:.14},[[u0,v0],[u1,v0],[u1,v1],[u0,v1]]).pop()}
  return {textura:t,placa,casa:k=>ruas.length+k,estacao:n=>{const k=casas.indexOf(n?.toUpperCase());return k<0?-1:ruas.length+k}}
}
