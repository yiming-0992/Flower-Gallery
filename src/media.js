// Classic local scripts work on file:// without a web server. Discard them
// immediately after decoding and keep only the active video's Blob URL.
function readPart(path) {
 return new Promise((resolve,reject)=>{
  const script=document.createElement('script')
  script.src=path
  script.onload=()=>{
   const encoded=script.clip
   script.remove()
   if(!encoded){reject(new Error('媒体分片无效，请检查 '+path));return}
   try{resolve(bytes(encoded))}catch{reject(new Error('媒体内容损坏，请检查 '+path))}
  }
  script.onerror=()=>{
   script.remove()
   reject(new Error('找不到 '+path+'，请完整解压文件夹'))
  }
  document.head.appendChild(script)
 })
}
async function file(i,k){
 const parts=await Promise.all(items[i].parts[k].map(readPart))
 return new Blob(parts,{type:'video/mp4'})
}
