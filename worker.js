// The build prepends a content-specific cache name and a list of app files.
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(cacheName).then(cache=>cache.addAll(
  files.map(url=>new Request(url,{cache:'reload'}))
 )))
})
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{
  for(const name of await caches.keys()){
   if(name.startsWith('stad-')&&name!==cacheName)await caches.delete(name)
  }
  await self.clients.claim()
 })())
})
self.addEventListener('fetch',event=>{
 const url=new URL(event.request.url)
 if(event.request.method!=='GET'||url.origin!==location.origin)return
 const path=url.pathname==='/'?'/index.html':url.pathname
 if(!files.includes(path))return
 event.respondWith(caches.open(cacheName).then(cache=>cache.match(path))
  .then(hit=>hit || fetch(event.request)))
})
