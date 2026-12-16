function bytes(s){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(s)
 let b=atob(s),a=new Uint8Array(b.length);for(let i=0;i<b.length;i++)a[i]=b.charCodeAt(i);return a
}
function file(i,k){
 const node=$('media-'+i+'-'+k)
 if(!node||!node.dataset.ready)throw Error('资源尚未载入，请稍候再试')
 const parts=[],str=node.textContent
 for(let pos=0;pos<str.length;pos+=1048576)parts.push(bytes(str.slice(pos,pos+1048576)))
 return new Blob(parts,{type:'video/mp4'})
}
