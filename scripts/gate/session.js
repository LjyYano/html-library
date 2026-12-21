const ttl = 86400000
function access(mode, action) {
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open('yano-reader-v1',1)
    req.onupgradeneeded=()=>req.result.createObjectStore('gate')
    req.onerror=()=>reject(req.error)
    req.onsuccess=()=>{
      const db=req.result
      const tx=db.transaction('gate',mode)
      tx.onabort=()=>{db.close();reject(tx.error)}
      const op=action(tx.objectStore('gate'))
      tx.oncomplete=()=>{db.close();resolve(op.result)}
    }
  })
}
async function session(){
  const entry=await access('readonly',s=>s.get('session'))
  if(!entry) return null
  const age=Date.now()-entry.start
  if(age>=0 && age<ttl) return entry
  await access('readwrite',s=>s.delete('session'))
  return null
}
