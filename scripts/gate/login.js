const keys=/*KEYS*/
const bytes=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0))
async function unlock(password){
  const subtle=crypto.subtle
  const material=await subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey'])
  const key=await subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:600000,salt:bytes(keys.salt)},material,{name:'AES-GCM',length:256},false,['decrypt'])
  const der=await subtle.decrypt({name:'AES-GCM',iv:bytes(keys.iv)},key,bytes(keys.wrapped))
  return subtle.importKey('pkcs8',der,{name:'RSA-OAEP',hash:'SHA-256'},false,['decrypt'])
}
const $=s=>document.querySelector(s)
const msg=$('#status'),button=$('button'),input=$('input')
const fail=()=>{msg.textContent='请允许本站存储数据，使用支持服务工作线程的浏览器并刷新。'}
async function enter(){
  const reg=await navigator.serviceWorker.register('/reader-sw.js',{scope:'/',updateViaCache:'none'})
  await navigator.serviceWorker.ready
  const pending=reg.installing||reg.waiting
  if(pending && pending.state!=='activated' && pending.state!=='redundant'){
    await new Promise(resolve=>pending.addEventListener('statechange',()=>{
      if(pending.state==='activated'||pending.state==='redundant') resolve()
    }))
  }
  if(!navigator.serviceWorker.controller){
    await new Promise(resolve=>{
      navigator.serviceWorker.addEventListener('controllerchange',resolve,{once:true})
      if(navigator.serviceWorker.controller) resolve()
    })
  }
  if(sessionStorage.getItem('reader-retry')===location.href){
    sessionStorage.removeItem('reader-retry')
    msg.textContent='此地址不存在或页面已更新，请返回书架。'
    const a=document.createElement('a');a.href='/';a.textContent='返回书架';msg.append(a)
    return
  }
  sessionStorage.setItem('reader-retry',location.href)
  location.reload()
}
$('form').onsubmit=async e=>{
  e.preventDefault()
  button.disabled=true
  msg.textContent='正在验证…'
  let key
  try{key=await unlock(input.value)}
  catch{msg.textContent='密码不正确，请重试。';button.disabled=false;input.select();return}
  input.value=''
  try{
    await access('readwrite',s=>s.put({key,start:Date.now()},'session'))
    await enter()
  }catch{fail()}
}
session().then(entry=>{
  if(!navigator.serviceWorker||!crypto.subtle) return fail()
  if(entry) return enter()
  button.disabled=false
  input.focus()
}).catch(fail)
