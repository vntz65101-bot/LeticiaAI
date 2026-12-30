// Local libwebp build distributed with Playwright. See webp_codec.LICENSE.
let lib;
async function codec(){
 const fail=()=>{throw Error('WebP')};
 const bytes=await (await fetch('./webp_codec.wasm')).arrayBuffer();
 const {instance}=await WebAssembly.instantiate(bytes,{a:{a:()=>0,b:n=>{
  try{const m=lib.f;m.grow(Math.ceil((n-m.buffer.byteLength)/65536));return 1}catch{return 0}
 },c:fail,d:()=>{},e:fail}});
 lib=instance.exports;lib.g()
}
self.onmessage=async({data:{pixels,size,quality}})=>{
 try{
  if(!lib)await codec();
  const input=lib.k(pixels.length),ptr=lib.k(4);
  let out;
  try{
   if(!input||!ptr)throw Error();
   new Uint8Array(lib.f.buffer).set(pixels,input);
   out=lib.h(input,size,size,quality,0,ptr);
   const n=new DataView(lib.f.buffer).getUint32(ptr,true);
   if(!out||!n)throw Error();
   const data=new Uint8Array(lib.f.buffer,out,n).slice();
   postMessage(data,[data.buffer])
  }finally{if(out)lib.j(out);lib.l(input);lib.l(ptr)}
 }catch{postMessage(null)}
};
