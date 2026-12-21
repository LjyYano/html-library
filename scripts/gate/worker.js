self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
async function openFile(key,file,buf){
  const subtle=crypto.subtle
  const raw=await subtle.decrypt('RSA-OAEP',key,buf.slice(0,384))
  const aes=await subtle.importKey('raw',raw,'AES-GCM',false,['decrypt'])
  return subtle.decrypt({name:'AES-GCM',iv:buf.slice(384,396),additionalData:new TextEncoder().encode(file)},aes,buf.slice(396))
}
async function serve(request,pathname){
  const entry=await session().catch(()=>null)
  if(!entry) return fetch(request,{cache:'no-store'})
  const [id,mime]=routes[pathname]
  const res=await fetch('/sealed/'+id+'.bin',{cache:'no-cache'})
  if(!res.ok) {
    await self.registration.update().catch(()=>{})
    return new Response('页面已更新，请刷新重试。',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8','Refresh':'2'}})
  }
  const data=await openFile(entry.key,pathname.slice(1),await res.arrayBuffer())
  const headers={'Content-Type':mime,'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'}
  return new Response(data,{headers})
}
self.addEventListener('fetch',event=>{
  const url=new URL(event.request.url)
  if(url.origin!==self.location.origin||event.request.method!=='GET') return
  let p
  try{p=decodeURIComponent(url.pathname)}catch{return}
  if(!p.endsWith('/') && Object.hasOwn(routes,p+'/index.html')){
    url.pathname+='/'
    event.respondWith(Response.redirect(url.href,302))
    return
  }
  if(p.endsWith('/')) p+='index.html'
  if(Object.hasOwn(routes,p)) event.respondWith(serve(event.request,p))
})
