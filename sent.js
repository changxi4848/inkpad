function keepSent(png){
 return new Promise((resolve,reject)=>{
  const req=indexedDB.open('inkpad-outbox',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('sent',{autoIncrement:true})
  req.onerror=req.onblocked=()=>reject(Error('unavailable'))
  req.onsuccess=()=>{
   const database=req.result
   try{
    const tx=writeTransaction(database,'sent')
    tx.oncomplete=()=>{database.close();resolve()}
    tx.onabort=()=>{database.close();reject(tx.error)}
    const table=tx.objectStore('sent')
    table.add({png,at:Date.now()})
    const keys=table.getAllKeys()
    keys.onsuccess=()=>{for(const id of keys.result.slice(0,-10))table.delete(id)}
   }catch(e){database.close();reject(e)}
  }
 })
}
