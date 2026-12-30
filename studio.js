'use strict';
const editBox=$('editor'),studio=$('studio'),panes=node('div','panes'),tabs=node('div','editTabs'),buttons50=node('div','editActions');
const pickFile=$('stickerfile').parentElement,addAudio=$('soundFile').parentElement;
const sourceBar=node('div','fileLine'),resetView=btn('Centralizar',()=>{shift=[0,0];$('turn').value=0;$('zoomSticker').value=100});
sourceBar.append(pickFile,resetView);
const sections=[
 ['Recorte',sourceBar,$('crop').parentElement,$('zoomSticker').parentElement,$('turn').parentElement,$('startLine'),$('duration').parentElement],
 ['Texto',cap,lettering],
 ['Áudio',trackToggle,addAudio,$('removeSound'),node('p','','O som acompanha o recorte, até 10 segundos. Ajuste a duração em Recorte.')],
 ['Efeitos',$('motion').parentElement,$('packName'),node('p','','A duração da animação fica em Recorte.')]
];
let sectionIndex=0;
function switchPanel(i){
 sectionIndex=i;panes.scrollTop=0;
 [...panes.children].forEach((el,j)=>{el.hidden=i!==j;tabs.children[j].setAttribute('aria-pressed',String(i===j))});
 $('stickerStatus').textContent=['Arraste a mídia ou use dois dedos para ampliar.','Arraste o texto ou toque duas vezes para editar.','Escolha a faixa original ou outro arquivo.','Escolha movimento e filtro.'][i]
}
sections.forEach(([title,...fields],i)=>{
 const section=node('section');section.append(...fields);panes.append(section);
 tabs.append(btn(title,()=>switchPanel(i)))
});
buttons50.append($('testClip'),$('saveSticker'));
editBox.replaceChildren(preview,tabs,panes,$('stickerStatus'),buttons50);
$('newSticker').addEventListener('click',()=>{studio.scrollTop=0});
$('clipStart').oninput=()=>{if(video&&source)source.currentTime=+$('clipStart').value;quiet()};
$('duration').oninput=()=>{durationChosen=true;quiet()};
function portableFrame(c,quality){
 const pixels=c.getContext('2d').getImageData(0,0,c.width,c.height).data;
 return new Promise((ok,fail)=>{
  const worker=localEncoder??=new Worker('./encoder.js?v=5010');
  const t=setTimeout(()=>finish(null),12000);
  function finish(raw){
   clearTimeout(t);worker.onmessage=worker.onerror=null;
   if(!raw)return fail(Error('O codificador não abriu. Confira a conexão e tente de novo.'));
   ok(StickerCodec.parts(raw,c))
  }
  worker.onmessage=e=>finish(e.data);worker.onerror=()=>finish(null);
  worker.postMessage({size:c.width,quality,pixels},[pixels.buffer])
 })
}
let localEncoder=null;
async function extractTrack(ctx,file,skip,seconds){
 const tag=node(file.type.startsWith('video/')?'video':'audio'),url=URL.createObjectURL(file);
 tag.playsInline=true;tag.preload='auto';tag.src=url;
 const input=ctx.createMediaElementSource(tag),proc=ctx.createScriptProcessor(2048,2,1);
 const result=ctx.createBuffer(2,Math.ceil(seconds*ctx.sampleRate),ctx.sampleRate),samples=result.getChannelData(0);
 let timer,at=0,nonzero=false;
 try{
  if(!tag.readyState)await waitFor(tag,'loadedmetadata');
  if(skip){const ready=waitFor(tag,'seeked');tag.currentTime=skip;await ready}
  input.connect(proc);proc.connect(ctx.destination);
  await new Promise((done,reject)=>{
   timer=setTimeout(()=>reject(Error('O áudio não iniciou.')),seconds*1000+4500);
   tag.onended=done;tag.onerror=()=>reject(Error('Formato incompatível.'));
   proc.onaudioprocess=e=>{
    if(tag.paused||tag.seeking)return;
    const data=e.inputBuffer.getChannelData(0).subarray(0,samples.length-at);
    if(!nonzero)nonzero=data.some(v=>Math.abs(v)>.00001);
    const right=e.inputBuffer.getChannelData(1).subarray(0,data.length);
    if(!nonzero)nonzero=right.some(v=>Math.abs(v)>.00001);
    samples.set(data,at);result.getChannelData(1).set(right,at);at+=data.length;
    if(at>=samples.length||tag.currentTime>=skip+seconds+.05)done()
   };
   tag.play().catch(reject)
  });
  if(!nonzero)throw Error('Não encontrei áudio audível neste trecho.');
  return result
 }finally{clearTimeout(timer);tag.pause();proc.onaudioprocess=null;input.disconnect();proc.disconnect();tag.removeAttribute('src');tag.load();URL.revokeObjectURL(url)}
}
async function prepareTrack(ctx,file,skip,seconds){
 if(file.size<=12000000||(file===original&&video&&source?.duration<=30&&file.size<=48000000)){
  try{return [await ctx.decodeAudioData(await file.arrayBuffer()),skip]}catch{}
 }
 $('stickerStatus').textContent='Lendo o trecho de áudio…';
 return [await extractTrack(ctx,file,skip,seconds),0]
}

