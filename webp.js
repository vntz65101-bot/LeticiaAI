// Small WebP muxer. Prefer the platform encoder. Safari fallback writes
// 16-level RGBA literals with fixed Huffman trees (VP8L, no dependencies).
const StickerCodec=(()=>{
 const bytes=(...xs)=>new Uint8Array(xs);
 const little=(v,n=4)=>bytes(...Array.from({length:n},(_,i)=>(v>>>(i*8))&255));
 const chars=s=>bytes(...Array.from(s,c=>c.charCodeAt(0)));
 const concat=(...parts)=>{
   const a=new Uint8Array(parts.reduce((n,x)=>n+x.length,0));let off=0;
   for(const p of parts){a.set(p,off);off+=p.length}return a;
 };
 const chunk=(tag,p)=>concat(chars(tag),little(p.length),p,p.length%2?bytes(0):bytes());
 const riff=p=>concat(chars('RIFF'),little(p.length+4),chars('WEBP'),p);
 function literals(canvas){
  const {width:w,height:h}=canvas,px=canvas.getContext('2d').getImageData(0,0,w,h).data;
  const stream=new Uint8Array(w*h*2+250);let bit=0;
  function put(x,n){for(let i=0;i<n;i++,bit++)stream[bit>>3]|=((x>>i)&1)<<(bit&7)}
  put(47,8);put(w-1,14);put(h-1,14);put(1,1);put(0,3);
  put(0,3); // No transform, cache, or meta prefix.
  for(const len of [280,256,256,256]){
   put(0,1);put(3,4);
   for(const k of [17,18,0,1,2,3,4])put(+(k===0||k===4),3);
   put(0,1);for(let n=0;n<len;n++)put(+(n<256&&n%17===0),1)
  }
  put(1,1);put(0,3);
  const codes=Array.from({length:256},(_,n)=>{const i=Math.round(n/17);return (i&1)<<3|(i&2)<<1|(i&4)>>1|(i&8)>>3});
  for(let i=0;i<px.length;i+=4){
   put(codes[px[i+1]],4);put(codes[px[i]],4);put(codes[px[i+2]],4);put(codes[px[i+3]],4)
  }
  return chunk('VP8L',stream.slice(0,Math.ceil(bit/8)))
 }
 function native(canvas){return canvas.toDataURL('image/webp',.7).startsWith('data:image/webp;')}
 function encode(c,useNative,q=.68){
  if(!useNative)return literals(c);
  const raw=Uint8Array.from(atob(c.toDataURL('image/webp',q).split(',')[1]),ch=>ch.charCodeAt());
  return parts(raw,c)
 }
 function parts(raw,c){
  const parts=[];const dv=new DataView(raw.buffer);
  for(let i=12;i+8<=raw.length;){
   const tag=String.fromCharCode(...raw.slice(i,i+4)),len=dv.getUint32(i+4,true),end=i+8+len+(len%2);
   if(['VP8 ','VP8L','ALPH'].includes(tag))parts.push(raw.slice(i,end));
   i=end;
  }
  return parts.length?concat(...parts):literals(c)
 }
 function wrap(frames,size,ms){
  const wh=little(size-1,3);
  if(frames.length===1){
    const ext=String.fromCharCode(...frames[0].slice(0,4))==='ALPH'?chunk('VP8X',concat(bytes(16,0,0,0),wh,wh)):bytes();
    return riff(concat(ext,frames[0]))
  }
  return riff(concat(chunk('VP8X',concat(bytes(18,0,0,0),wh,wh)),chunk('ANIM',new Uint8Array(6)),...frames.map((f,i)=>chunk('ANMF',concat(new Uint8Array(6),wh,wh,little(Array.isArray(ms)?ms[i]:ms,3),bytes(2),f)))))
 }
 const data=(frames,size,ms)=>readBlob(new Blob([wrap(frames,size,ms)],{type:'image/webp'}));
 return {native,encode,data,parts}
})();
