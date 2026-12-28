const name='familia-04183c7958-original1'
addEventListener('install',()=>skipWaiting())
addEventListener('activate',e=>e.waitUntil(caches.keys().then(all=>Promise.all(all.filter(k=>k!==name).map(k=>caches.delete(k)))).then(()=>clients.claim())))
addEventListener('fetch',e=>{
  const url=new URL(e.request.url)
  if(e.request.method!=='GET'||url.origin!==location.origin)return
  const fixed=/\/(assets|scene|island)\//.test(url.pathname)&&!url.pathname.endsWith('.json')
  const keep=async r=>{if(r.status===200)(await caches.open(name)).put(e.request,r.clone());return r}
  e.respondWith(fixed?caches.match(e.request).then(hit=>hit||fetch(e.request,{cache:"reload"}).then(keep))
    :fetch(e.request).then(keep).catch(()=>caches.match(e.request,{ignoreSearch:true})))
})
