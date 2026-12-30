'use strict';
const plain50=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
function callsAI(text){
 const w=s=>' '+plain50(s).replace(/[^\p{L}0-9]+/gu,' ').trim()+' ';
 return w(text).includes(' leticia ')||w(text).includes(w(ai.name.replace(/ ai$/i,'')))
}
function offerVision(body){
 if(!ai.vision||!callsAI(body))return false;
 const selected=messages.get(replyTo);
 const im=selected||(/\b(foto|fito|ft|fot[oas]+|imagem|print|meme|nessa|isso aqui)\b/.test(plain50(body))&&Array.from(messages.values()).sort((a,b)=>b.id-a.id).slice(0,5).find(x=>x.kind==='image'&&Date.now()-x.created<600000));
 if(body.length>3500||!im||!['image','sticker'].includes(im.kind)||hiddenMessages().includes(im.id))return false;
 selectedMessage=im;const seq=epoch;
 getMedia(im).then(d=>{
  if(epoch!==seq||input.value.trim()!==body)return;
  $('visionPreview').src=d.body;$('visionText').value=body.replace(/^@?let[ií]cia( ai)?[,:]?\s*/i,'');
  $('vision').dataset.draft=body;$('vision').showModal()
 }).catch(()=>toast('Não consegui abrir a foto. Tente pelo menu da imagem.'));
 return true
}
async function clipData(file,url){
 const v=node('video');v.muted=true;v.playsInline=true;v.preload='auto';v.src=url;
 await waitFor(v,'loadedmetadata');
 if(!Number.isFinite(v.duration))throw Error('Não consegui ler a duração.');
 let start=0,length=v.duration;
 if(v.duration>10.05||v.duration>1&&await ask('Quer escolher um trecho do vídeo? Cancele para enviar inteiro.')){
  const range=await trim51(v);if(!range)throw Error('Envio cancelado.');
  [start,length]=range;
  if(start){const ready=waitFor(v,'seeked');v.currentTime=start;await ready}
 }
 if(!start&&length===v.duration&&file.size<=670000&&['video/mp4','video/webm','video/quicktime'].includes(file.type))return readBlob(file);
 const type=['video/mp4','video/webm;codecs=vp8,opus','video/webm'].find(s=>window.MediaRecorder?.isTypeSupported(s));
 const canvas=node('canvas');if(!type||!canvas.captureStream)throw Error('Neste navegador, envie um clipe de até 650 KB.');
 const scale=Math.min(1,480/Math.max(v.videoWidth,v.videoHeight));canvas.width=2*Math.round(scale*v.videoWidth/2);canvas.height=2*Math.round(scale*v.videoHeight/2);
 const g=canvas.getContext('2d'),out=canvas.captureStream(20),chunks=[];
 const ac=new AudioContext(),audioOut=ac.createMediaStreamDestination();
 let raf,rec,timer;
 try{
  await Promise.race([ac.resume(),new Promise((_,reject)=>setTimeout(()=>reject(Error('Libere a reprodução de áudio para compactar o vídeo.')),1800))]);ac.createMediaElementSource(v).connect(audioOut);v.muted=false;
  out.addTrack(audioOut.stream.getAudioTracks()[0]);
  rec=new MediaRecorder(out,{mimeType:type,videoBitsPerSecond:365000,audioBitsPerSecond:40000});
  rec.ondataavailable=e=>chunks.push(e.data);
  const done=new Promise((resolve,reject)=>{rec.onstop=resolve;rec.onerror=reject});
  function loop(){if(v.currentTime>=start+length){v.onended();return}g.drawImage(v,0,0,canvas.width,canvas.height);raf=requestAnimationFrame(loop)}
  v.onended=()=>{if(rec.state==='recording')rec.stop()};
  await v.play();rec.start();loop();timer=setTimeout(v.onended,Math.min(10000,length*1000)+150);await done;
  const b=new Blob(chunks,{type:type.split(';')[0]});if(!b.size||b.size>670000)throw Error('O clipe ficou grande. Tente um trecho menor.');
  return readBlob(b)
 }finally{clearTimeout(timer);cancelAnimationFrame(raf);v.pause();out.getTracks().forEach(t=>t.stop());ac.close()}
}
const editLegend=$('legend');
let pick=-1,selectionId=0;
function showPick(i){
 pick=i;adjustPhoto();const p=$('photopreview');p.replaceChildren();editLegend.value=pendingPhotos[i]?.caption||'';
 pendingPhotos.forEach((m,j)=>{
  const wrap=node('div',j===i?'picked':''),im=node(m.kind==='image'?'img':'video');
  im.src=m.body;im.playsInline=true;im.muted=true;im.controls=m.kind==='video'&&j===i;
  wrap.onclick=()=>{if(pick!==j)showPick(j)};
  wrap.append(im,btn('×',e=>{e.stopPropagation();pendingPhotos.splice(j,1);if(pendingPhotos.length)showPick(Math.max(0,j-1));else $('photos').close()}));p.append(wrap)
 })
}
editLegend.oninput=()=>{if(pendingPhotos[pick])pendingPhotos[pick].caption=editLegend.value};
$('file').onchange=async()=>{
 const files=Array.from($('file').files).slice(0,8);$('file').value='';if(!files.length)return;
 const seq=epoch,selection=++selectionId;pendingPhotos=[];edits.replaceChildren();pick=-1;$('photos').showModal();$('photosend').disabled=editLegend.disabled=true;
 for(const f of files){
  if(selection!==selectionId||!$('photos').open)return;const url=URL.createObjectURL(f),vid=f.type.startsWith('video/');
  $('photopreview').textContent=vid?'Preparando vídeo…':'Preparando foto…';
  try{
   const body=await (vid?clipData(f,url):photoData(f,url));
   if(seq!==epoch||selection!==selectionId||!$('photos').open)return;
   pendingPhotos.push({kind:vid?'video':'image',body,caption:''})
  }catch(e){toast(e.message)}finally{URL.revokeObjectURL(url)}
 }
 if(!pendingPhotos.length){$('photopreview').textContent='Nenhum arquivo disponível. Use uma foto ou um clipe de até 10 s.';return}
 $('photosend').disabled=editLegend.disabled=false;showPick(0)
};
$('photocancel').onclick=()=>$('photos').close();
$('photos').onclose=()=>{selectionId++;$('photopreview').replaceChildren();pendingPhotos=[]};
$('photosend').onclick=async()=>{
 const seq=epoch,batch=pendingPhotos.map(({kind,body,caption})=>({kind,body,caption}));
 for(const m of batch)if(ai.vision&&m.kind==='image'&&callsAI(m.caption)){
  m.vision=await ask('Enviar esta foto à Groq para a Letícia responder à legenda? Se cancelar, só o grupo recebe a foto.');
 }
 if(seq!==epoch)return;$('photos').close();
 for(const m of batch){if(epoch!==seq)break;await send('send',m)}
};
const zoomBox=$('zoom'),big=$('large');
let pinch,ratio=1;
function zoomTo(r){
 ratio=Math.max(1,Math.min(5,r));zoomBox.classList.toggle('large',ratio>1);big.style.width=ratio===1?'':ratio*100+'%';$('zoomButton').textContent=ratio===1?'Ampliar':'Reduzir'
}
$('zoomButton').onclick=big.ondblclick=()=>zoomTo(ratio===1?2.2:1);
$('view').addEventListener('close',()=>zoomTo(1));
const span50=([a,b])=>Math.hypot(a.clientX-b.clientX,a.clientY-b.clientY);
zoomBox.addEventListener('touchstart',e=>{if(e.touches.length===2)pinch=ratio/span50(e.touches)},{passive:true});
zoomBox.addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch){e.preventDefault();zoomTo(span50(e.touches)*pinch)}},{passive:false});

