'use strict';
let playingSound=null,stopSound;
function quiet(){clearTimeout(stopSound);if(playingSound){playingSound.pause();playingSound=null}}
function playEffect(effect){
 quiet();if(!effect?.sound)return;
 const a=playingSound=new Audio(effect.sound);a.loop=false;
 a.play().catch(()=>toast('Não consegui tocar este som.'));
 stopSound=setTimeout(quiet,Math.min(6000,effect.ms))
}
function showSticker(slot,data){
 const im=new Image();im.className='sticker';im.alt='Figurinha';im.draggable=false;
 let freeze=!flags.autoplay||flags.eco;
 const replay=()=>{im.src=data.body;if(flags.sound)playEffect(data.effect)};
 im.onclick=()=>{freeze=false;replay()};
 im.onload=()=>{
  if(!freeze)return;
  freeze=false;const c=node('canvas');c.width=c.height=144;
  c.getContext('2d').drawImage(im,0,0,144,144);im.src=c.toDataURL()
 };
 im.src=data.body;slot.append(im);
 const save=withIcon(btn('',()=>storeSticker(data),'save'),'save');save.setAttribute('aria-label','Salvar figurinha');slot.append(save);
 if(data.effect?.sound){
  const b=btn('',()=>{flags.sound=!flags.sound;safeSet(prefKey,prefs);if(flags.sound)replay();else quiet();updateSoundButtons()},'speaker');
  slot.append(b);updateSoundButtons(b)
 }
}
function updateSoundButtons(b){
 for(const el of b?[b]:document.querySelectorAll('.speaker')){
  el.innerHTML=glyph(paths[flags.sound?'sound':'mute']);el.setAttribute('aria-label',flags.sound?'Silenciar figurinha':'Ativar som da figurinha')
 }
}
const dbStickers=()=>new Promise((resolve,reject)=>{
 const req=indexedDB.open('leticiaFigurinhas',1);
 req.onupgradeneeded=()=>req.result.createObjectStore('stickers',{keyPath:'id'});
 req.onerror=()=>reject(req.error);req.onsuccess=()=>resolve(req.result)
});
async function storage(action,arg){
 const db=await dbStickers();
 return new Promise((resolve,reject)=>{
  const t=db.transaction('stickers',action==='getAll'?'readonly':'readwrite');
  const o=t.objectStore('stickers'),req=action==='getAll'?o.getAll():o[action](arg);
  t.oncomplete=()=>{resolve(req.result);db.close()};t.onabort=()=>{db.close();reject(t.error)}
 })
}
let collection=[],category='Todas',manage=false;
async function populate(){
 try{
  collection=await storage('getAll');
  if(!localStorage.getItem('leticia49import')){
   for(const body of loadJSON('leticia41stickers',[])){
    if(typeof body==='string'&&/^data:image\//.test(body)&&!collection.some(x=>x.body===body)){
     const item={id:random(),body,created:Date.now(),pack:'Antigas'};await storage('put',item);collection.push(item)
    }
   }
   localStorage.setItem('leticia49import','1')
  }
 }catch{toast('O navegador não liberou o armazenamento de figurinhas.')}
 showCollection()
}
async function storeSticker(data,pack='Salvas'){
 if(!collection.length)await populate();
 if(collection.some(x=>x.body===data.body&&x.effect?.sound===data.effect?.sound)){toast('Essa já está salva.');return true}
 try{
  const item={id:random(),body:data.body,effect:data.effect||null,pack:pack||'Salvas',created:Date.now()};
  await storage('put',item);collection.unshift(item);category='Todas';showCollection();toast('Figurinha salva');return true
 }catch{toast('Não foi possível salvar no aparelho.');return false}
}
async function saveMessageSticker(m){try{await storeSticker(await getMedia(m))}catch{toast('Figurinha indisponível.')}}
function showCollection(){
 const shelf=$('shelf'),list=$('collection');shelf.replaceChildren();list.replaceChildren();
 for(const name of new Set(['Todas','Recentes','Favoritas',...collection.map(x=>x.pack)])){
  shelf.append(btn(name,()=>{category=name;showCollection()},name===category?'chosen':''))
 }
 if(collection.length)shelf.append(btn(manage?'Pronto':'Organizar',()=>{manage=!manage;showCollection()},'accent'));
 for(const item of collection.filter(x=>category==='Todas'||category==='Favoritas'&&x.favorite||category==='Recentes'&&x.recent||category===x.pack)
  .sort((a,b)=>category==='Recentes'?b.recent-a.recent:b.created-a.created)){
  const b=btn('',async()=>{
   if(manage){stickerActions(item);return}
   $('studio').close();item.recent=Date.now();storage('put',item).catch(()=>{});
   send('send',{kind:'sticker',body:item.body,effect:item.effect})
  });
  const im=new Image();im.src=item.body;im.alt='Enviar figurinha';im.loading='lazy';b.append(im);
  if(item.favorite)b.append(node('span','starMark','★'));
  b.oncontextmenu=e=>{e.preventDefault();stickerActions(item)};list.append(b)
 }
}
function stickerActions(item){
 const actions=node('div','stickerActions'),update=async()=>{await storage('put',item);showCollection()};
 actions.append(btn(item.favorite?'Desfavoritar':'Favoritar',()=>{item.favorite=!item.favorite;update()}),
  btn('Editar cópia',()=>editExisting(item)),btn('Remover',async()=>{if(await ask('Remover esta figurinha do aparelho?')){await storage('delete',item.id);populate()}}),btn('Fechar',showCollection));
 $('shelf').replaceChildren(actions)
}
$('stickers').onclick=()=>{manage=false;$('editor').hidden=true;$('collection').hidden=$('shelf').hidden=false;$('newSticker').textContent='Criar figurinha';$('studio').showModal();populate()};
$('closeStudio').onclick=()=>$('studio').close();
$('editor').innerHTML='<canvas id="preview" width="320" height="320"></canvas><div class="fileLine"><label>Foto, GIF ou vídeo<input id="stickerfile" type="file" accept="image/*,video/*" class="sr"></label><label>Som opcional<input id="soundFile" type="file" accept="audio/*" class="sr"></label></div>'+
 '<button id="removeSound" hidden>Remover som</button><input id="caption" maxlength="40" placeholder="Texto ou emoji">'+
 '<div class="fileLine"><select id="motion" aria-label="Animação"><option>Original</option><option>Pular</option><option>Pulsar</option><option>Balançar</option><option>Girar</option></select><select id="fx" aria-label="Filtro"><option>Sem filtro</option><option>Preto e branco</option><option>Vibrante</option><option>Fundo uniforme</option><option>Círculo</option></select></div>'+
 '<label>Zoom<input id="zoomSticker" type="range" min="50" max="240" value="100"></label><label>Giro<input id="turn" type="range" min="-180" max="180" value="0"></label>'+
 '<label id="startLine" hidden>Início <output id="startTime"></output><input type="range" id="clipStart" min="0" step=".1" value="0"></label>'+
 '<label>Duração <output id="durationLabel"></output><input id="duration" type="range" min=".5" max="6" value="2" step=".1"></label>'+
 '<label><input type="checkbox" id="crop"> Preencher quadrado</label><input id="packName" maxlength="20" placeholder="Nome do pacote (opcional)">'+
 '<p id="stickerStatus" role="status">Arraste na prévia para reposicionar.</p><button id="testClip">Prévia com som</button><button id="saveSticker">Salvar figurinha</button>';
let source=null,sourceUrl='',movingClip=false,video=false,audioFile=null,effect=null,shift=[0,0],offset=null,frameJob,work=0,building=false,original=null,mime='';
const preview=$('preview'),duration=()=>Math.min(+$('duration').value,video?Math.max(.1,source.duration-+$('clipStart').value):6);
function resetEditor(){
 work++;quiet();cancelAnimationFrame(frameJob);if(video)source?.pause();
 if(sourceUrl)URL.revokeObjectURL(sourceUrl);sourceUrl='';source=null;video=movingClip=building=false;audioFile=effect=original=null;shift=[0,0];
 for(const id of ['stickerfile','soundFile','caption','packName'])$(id).value='';
 $('turn').value=$('clipStart').value=0;$('zoomSticker').value=100;$('duration').value=2;
 $('fx').selectedIndex=$('motion').selectedIndex=0;$('crop').checked=false;
 $('startLine').hidden=$('removeSound').hidden=true;$('saveSticker').disabled=false;
 $('stickerStatus').textContent='Arraste na prévia para reposicionar.'
}
function toggleEditor(show){
 resetEditor();$('editor').hidden=!show;$('shelf').hidden=$('collection').hidden=show;
 $('newSticker').textContent=show?'Voltar às figurinhas':'Criar figurinha';
 if(show)previewLoop();else showCollection()
}
$('newSticker').onclick=()=>toggleEditor($('editor').hidden);
$('studio').onclose=resetEditor;
async function editExisting(data){
 if(!$('studio').open)$('studio').showModal();toggleEditor(true);
 effect=data.effect||null;$('removeSound').hidden=!effect;await openSource(data.body)
}
function waitFor(el,type){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(fail,6000);
  function clear(){clearTimeout(timeout);el.removeEventListener(type,ok);el.removeEventListener('error',fail)}
  function fail(){clear();reject(Error('Não consegui abrir esse formato.'))}
  function ok(){clear();resolve()}
  el.addEventListener(type,ok);el.addEventListener('error',fail)
 })
}
async function openSource(src){
 const seq=++work;if(video)source.pause();if(sourceUrl)URL.revokeObjectURL(sourceUrl);
 source=null;shift=[0,0];original=src;
 const isFile=typeof src!=='string';mime=isFile?src.type:src.slice(5,src.indexOf(';'));
 const u=isFile?(sourceUrl=URL.createObjectURL(src)):src;
 video=mime.startsWith('video/');movingClip=false;
 const im=video?node('video'):new Image();
 if(video){
  im.muted=true;im.playsInline=true;im.preload='auto';im.src=u;await waitFor(im,'loadedmetadata');
  if(!Number.isFinite(im.duration)||im.duration<.1)throw Error('Não consegui ler a duração.');
  $('clipStart').max=Math.max(0,im.duration-.5);$('clipStart').value=0;$('duration').value=Math.min(3,im.duration);
  im.play().catch(()=>{});
 }else{
  im.src=u;await im.decode();
  if(mime==='image/gif')movingClip=true;
  if(mime==='image/webp'){
   const head=isFile?new Uint8Array(await src.slice(0,30).arrayBuffer()):Uint8Array.from(atob(src.split(',')[1].slice(0,40)),c=>c.charCodeAt());
   movingClip=!!(head[20]&2)&&head[15]===88
  }
 }
 if(seq!==work){im.pause?.();return}
 source=im;$('startLine').hidden=!video;
 $('stickerStatus').textContent=video?'Ajuste o início e a duração do trecho.':movingClip?'Sem alterações, a animação original é preservada.':'Arraste na prévia para reposicionar.'
}
$('stickerfile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{await openSource(file)}catch(err){video=false;toast(err.message)}
};
$('soundFile').onchange=e=>{audioFile=e.target.files[0];if(audioFile){effect=null;$('removeSound').hidden=false}};
$('removeSound').onclick=()=>{audioFile=effect=null;$('soundFile').value='';$('removeSound').hidden=true;quiet()};
preview.onpointerdown=e=>{offset=[e.clientX,e.clientY,...shift];preview.setPointerCapture(e.pointerId)};
preview.onpointermove=e=>{if(offset)shift=[offset[2]+(e.clientX-offset[0])/preview.clientWidth,offset[3]+(e.clientY-offset[1])/preview.clientHeight]};
preview.onpointerup=preview.onpointercancel=()=>offset=null;
function draw(c,t,src=source){
 const size=c.width,g=c.getContext('2d',{willReadFrequently:true});
 const swing=Math.sin(2*Math.PI*t),motion=$('motion').value,fx=$('fx').value;
 g.clearRect(0,0,size,size);g.save();g.scale(size,size);
 if(fx==='Círculo'){g.beginPath();g.arc(.5,.5,.5,0,Math.PI*2);g.clip()}
 g.translate(.5,.5+(motion==='Pular'?.105*swing:0));
 const scale=motion==='Pulsar'?.91+.09*swing:1;g.scale(scale,scale);
 g.rotate(motion==='Girar'?2*Math.PI*t:motion==='Balançar'?swing*.24:0);
 if(src){
  const w=src.videoWidth||src.displayWidth||src.naturalWidth,h=src.videoHeight||src.displayHeight||src.naturalHeight;
  const s=+$('zoomSticker').value/100/($('crop').checked?Math.min:Math.max)(w,h);
  g.save();g.translate(...shift);g.rotate(+$('turn').value*Math.PI/180);
  if(w&&h)g.drawImage(src,-w*s/2,-h*s/2,w*s,h*s);g.restore();
  if(['Vibrante','Preto e branco','Fundo uniforme'].includes(fx)){
   const pic=g.getImageData(0,0,size,size),p=pic.data;let k=0;while(k<p.length&&p[k+3]<100)k+=4;
   for(let i=0;i<p.length;i+=4){
    if(fx==='Fundo uniforme'){
      if(Math.abs(p[i]-p[k])+Math.abs(p[i+1]-p[k+1])+Math.abs(p[i+2]-p[k+2])<80)p[i+3]=0;
    }else{const avg=.3*p[i]+.6*p[i+1]+.1*p[i+2],sat=fx==='Vibrante'?1.8:0;
      for(let j=0;j<3;j++)p[i+j]=avg+(p[i+j]-avg)*sat}
   }
   g.putImageData(pic,0,0)
  }
 }
 const caption=$('caption').value.trim()||(src?'':'✨');
 if(caption){
  g.scale(1/size,1/size);g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';g.lineWidth=size*.027;
  g.font='900 '+Math.round(size*(src?.14:caption.length<4?.46:.23))+'px system-ui';
  g.strokeStyle='#191324';g.fillStyle='white';const y=src?size*.33:0;g.strokeText(caption,0,y,.95*size);g.fillText(caption,0,y,.95*size)
 }
 g.restore()
}
let previewStart=0;
function previewLoop(time=0){
 if(!building&&(!video||source?.readyState>=2)&&time-previewStart>65){
  previewStart=time;
  const seconds=duration();
  $('durationLabel').textContent=seconds.toFixed(1)+'s';$('startTime').textContent=(+$('clipStart').value).toFixed(1)+'s';
  if(video&&(source.currentTime<+$('clipStart').value||source.currentTime>=+$('clipStart').value+seconds||source.ended)){
    source.currentTime=+$('clipStart').value;source.play().catch(()=>{})
  }
  draw(preview,(time/1000%seconds)/seconds)
 }
 frameJob=requestAnimationFrame(previewLoop)
}
async function soundFor(ms){
 if(!audioFile)return effect?{sound:effect.sound,ms:Math.min(ms,effect.ms)}:null;
 if(audioFile.size>12000000)throw Error('Use um arquivo de som de até 12 MB.');
 const ctx=new AudioContext();
 try{
  const track=await ctx.decodeAudioData(await audioFile.arrayBuffer()),samples=track.getChannelData(0);
  const rate=10500,count=Math.floor(rate*Math.min(ms/1000,track.duration));
  const bytes=new ArrayBuffer(44+count*2),v=new DataView(bytes);
  const word=(i,s)=>[...s].forEach((x,j)=>v.setUint8(i+j,x.charCodeAt()));
  word(0,'RIFF');v.setUint32(4,36+2*count,true);word(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);
  v.setUint32(24,rate,true);v.setUint32(28,2*rate,true);v.setUint16(32,2,true);v.setUint16(34,16,true);word(36,'data');v.setUint32(40,count*2,true);
  for(let i=0;i<count;i++)v.setInt16(44+2*i,32767*Math.max(-1,Math.min(1,samples[Math.floor(i*track.sampleRate/rate)]))*Math.min(1,(count-i)/110),true);
  return {sound:await readBlob(new Blob([bytes],{type:'audio/wav'})),ms}
 }finally{ctx.close()}
}
$('testClip').onclick=async()=>{
 try{
  const sound=await soundFor(Math.round(duration()*1000));
  if(video){source.currentTime=+$('clipStart').value;source.play().catch(()=>{})}
  if(sound)playEffect(sound);else toast('Escolha um arquivo de som para ouvir a prévia.')
 }catch(e){toast('Não consegui abrir esse som.')}
};
function animateTime(body){
 const data=atob(body.split(',')[1]);let total=0;
 if(body.startsWith('data:image/webp')){
  for(let p=12;p+8<data.length;){
   const num=(at,n)=>{let v=0;for(let j=0;j<n;j++)v+=data.charCodeAt(at+j)*256**j;return v};
   if(data.slice(p,p+4)==='ANMF')total+=num(p+20,3);
   const length=num(p+4,4);p+=8+length+(length%2);
  }
 }else for(const hit of data.matchAll(/\x21\xf9\x04.(..)/gs))total+=10*(hit[1].charCodeAt(0)+256*hit[1].charCodeAt(1));
 return total
}
async function exportSticker(seq){
 if(!source&&!$('caption').value.trim())throw Error('Escolha uma imagem ou escreva um texto.');
 const still=$('motion').value==='Original';
 const unedited=still&&!$('caption').value&&!$('crop').checked&&+$('turn').value===0&&+$('zoomSticker').value===100&&$('fx').selectedIndex===0&&!shift.some(Boolean);
 if(movingClip&&unedited){
  const body=typeof original==='string'?original:await readBlob(original);
  if(body.length<=900000){
   const ms=Math.max(100,Math.min(6000,animateTime(body)||Math.round(duration()*1000)));
   return {body,effect:await soundFor(ms)}
  }
 }
 const seconds=duration(),animated=video||!still||movingClip;
 const c=node('canvas'),native=StickerCodec.native(c);
 const count=animated?Math.max(4,Math.round(seconds*(native?10:7))):1;
 const delay=Math.round(seconds*1000/count),sizes=native?(animated?[320,240,160,112]:[512,384]):[Math.min(512,Math.floor(Math.sqrt(317000/count)/2)*2)];
 let decoder,framesByTime=[];
 if(movingClip){
  if(!window.ImageDecoder)throw Error('Para manter a animação neste navegador, salve o GIF ou WebP sem editar ou use um vídeo.');
  const data=typeof original==='string'?Uint8Array.from(atob(original.split(',')[1]),s=>s.charCodeAt(0)):await original.arrayBuffer();
  decoder=new ImageDecoder({type:mime,data});await decoder.tracks.ready;
  const lastFrame=Math.min(100,decoder.tracks.selectedTrack.frameCount);
  let end=0;
  for(let i=0;i<lastFrame&&end<seconds*1000;i++){
   const {image}=await decoder.decode({frameIndex:i});end+=(image.duration||100000)/1000;image.close();framesByTime.push(end)
  }
 }
 if(video)source.pause();
 try{
  for(const size of sizes){
   c.width=c.height=size;const frames=[];let length=0;
   for(let i=0;i<count;i++){
    if(work!==seq)throw Error('Cancelada');
    $('stickerStatus').textContent='Criando WebP · '+size+' px · '+(i+1)+'/'+count;
    if(video){
     const t=+$('clipStart').value+seconds*i/count;
     if(Math.abs(source.currentTime-t)>.001||!source.readyState){const ready=waitFor(source,'seeked');source.currentTime=t;await ready}
    }
    if(decoder){
     const t=i*delay%framesByTime.at(-1),idx=framesByTime.findIndex(end=>end>t);
     const {image}=await decoder.decode({frameIndex:Math.max(idx,0)});draw(c,i/count,image);image.close()
    }else draw(c,i/count);
    const frame=StickerCodec.encode(c,native);length+=frame.length+24;if(length>672000)break;
    frames.push(frame);if(i%3===0)await new Promise(r=>setTimeout(r,10))
   }
   if(frames.length!==count)continue;
   const body=await StickerCodec.data(frames,size,delay);
   if(body.length>900000)continue;
   const check=new Image();check.src=body;await check.decode();
   return {body,effect:await soundFor(Math.min(6000,count*delay))}
  }
  throw Error('O trecho ficou pesado. Reduza a duração.')
 }finally{decoder?.close();if(video&&source)source.play().catch(()=>{})}
}
$('saveSticker').onclick=async()=>{
 if(building)return;const seq=work;building=true;
 for(const e of $('editor').querySelectorAll('input,button,select'))e.disabled=true;
 try{
  const data=await exportSticker(seq);
  if(work===seq&&await storeSticker(data,$('packName').value.trim()||'Criadas'))toggleEditor(false)
 }catch(e){if(work===seq)$('stickerStatus').textContent=e.message}
 finally{building=false;for(const e of $('editor').querySelectorAll('input,button,select'))e.disabled=false}
};
