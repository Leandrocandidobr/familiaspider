const h={natal:"Vença o Papai Noel gigante na Arena",ouro:"Complete a missão O resgate dos presentes",mar:"Mande o Maremoto de volta pro portal, em Manhattan",resgate:"Ajude 5 pessoas nos chamados da cidade",nacao:"Entre pra Aliança Nação Profética, em Manhattan",vida:"Entre pra Aliança Vida Nova, em Shibuya"},i=[{id:"segunda",name:"Herói",corpo:"heroi"},{id:"original",name:"Casual",corpo:"casual"},{id:"noite",name:"Noturna",corpo:"heroi",tons:"noite"},{id:"natal",name:"Natal",corpo:"heroi",tons:"natal",gorro:!0,premio:"natal"},{id:"ouro",name:"Dourada",corpo:"heroi",tons:"ouro",premio:"ouro"},{id:"mar",name:"Do Mar",corpo:"heroi",tons:"mar",premio:"mar"},{id:"resgate",name:"Do Resgate",corpo:"heroi",tons:"resgate",premio:"resgate"},{id:"nacao",name:"Nação Profética",corpo:"heroi",tons:"nacao",premio:"nacao"},{id:"vida",name:"Vida Nova",corpo:"heroi",tons:"vida",premio:"vida"}];i.splice(3,0,...[
  {"id":"skin1","name":"Original Clássico","corpo":"heroi","visual":1,"poder":"corda"},
  {"id":"skin2","name":"Original Simbionte","corpo":"heroi","visual":2,"poder":"corda"},
  {"id":"skin3","name":"Miles","corpo":"heroi","visual":3,"poder":"corda"},
  {"id":"skin4","name":"Original Scarlate","corpo":"heroi","visual":4,"poder":"corda"},
  {"id":"skin5","name":"Original Noir","corpo":"heroi","visual":5,"poder":"corda"},
  {"id":"skin6","name":"Abissal","corpo":"heroi","visual":6,"poder":"covid"},
  {"id":"skin7","name":"Jade","corpo":"heroi","visual":7,"poder":"forte"},
  {"id":"skin8","name":"Coliseu","corpo":"heroi","visual":8,"poder":"forte"},
  {"id":"skin9","name":"Faísca","corpo":"heroi","visual":9,"poder":"veloz"},
  {"id":"skin10","name":"Cromo","corpo":"heroi","visual":10,"poder":"veloz"},
  {"id":"skin11","name":"Aurora","corpo":"heroi","visual":11,"poder":"voador"},
  {"id":"skin12","name":"Original Fantasma","corpo":"heroi","visual":12,"poder":"corda"}
]);const comuns=i.filter(a=>a.visual!==12),s=a=>a==="bruna"?i:comuns,m=a=>{try{return JSON.parse(localStorage.getItem(a)??"{}")??{}}catch{return{}}},c=(a,o)=>{try{localStorage.setItem(a,JSON.stringify(o))}catch{}};let t=m("familia-roupas"),n=m("familia-premios");const u=a=>!!n[a];function f(a){const o=!n[a];return n={...n,[a]:1},c("familia-premios",n),o}const p=a=>!a.premio||u(a.premio);function d(a){const o=s(a),e=o.find(r=>r.id===t[a]);return e&&p(e)?e:o[0]}function g(a,o){const e=s(a).find(r=>r.id===o);return!e||!p(e)?null:(t={...t,[a]:o},c("familia-roupas",t),e)}function v(a,o,e=null){const r=a.quem;if(!r||!a.veste)return a.form?.(o);a.veste(e?s(r).find(l=>l.id===e)??i[0]:d(r),o)}export{h as P,s as a,p as b,g as e,u as g,f as p,d as r,v};
