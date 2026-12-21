;(()=>{
  sessionStorage.removeItem('reader-retry')
  let timer
  async function check(){
    clearTimeout(timer)
    const entry=await session().catch(()=>null)
    if(!entry){
      document.documentElement.style.visibility='hidden'
      location.reload()
      return
    }
    document.documentElement.style.visibility=''
    timer=setTimeout(check,Math.max(10,entry.start+ttl-Date.now()))
  }
  addEventListener('pagehide',()=>{document.documentElement.style.visibility='hidden'})
  addEventListener('pageshow',check)
  document.addEventListener('visibilitychange',()=>{if(!document.hidden) check()})
  check()
})()
