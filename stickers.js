'use strict';
let playingSound=null,soundFrame=0;
const readySounds=new Map();
function prepareSound(effect){
 let a=readySounds.get(effect);
 if(a)return a;
 a=new Audio();a.preload='auto';a.loop=false;a.src=effect.sound;
 readySounds.set(effect,a);
 if(readySounds.size>5)readySounds.delete(readySounds.keys().next().value);
 return a
}
const visibleSounds=new IntersectionObserver(entries=>{
 for(const {target,isIntersecting} of entries){
  if(isIntersecting&&target.soundEffect){prepareSound(target.soundEffect);visibleSounds.unobserve(target)}
 }
});
function quiet(){
 cancelAnimationFrame(soundFrame);
 const a=playingSound;playingSound=null;
 if(a){a.marker?.classList.remove("sounding51");a.marker=null;a.onplaying=a.onended=a.onerror=null;a.pause()}
}
function playEffect(effect,marker){
 quiet();if(!effect?.sound)return;
 const a=playingSound=prepareSound(effect);a.volume=Math.max(0,Math.min(1,(prefs.stickerVolume??100)/100));
 a.marker=marker;
 const limit=Math.min(10,(Number(effect.ms)||10000)/1000);
 if(a.currentTime||a.ended)a.currentTime=0;
 const current=()=>playingSound===a&&a.onended===finish;
 function finish(){if(current())quiet()}
 function fail(){if(current()){finish();readySounds.delete(effect);toast('Não consegui tocar este som.')}}
 function tick(){
  if(!current())return;
  if(a.currentTime>=limit)return finish();
  soundFrame=requestAnimationFrame(tick)
 }
 a.onended=finish;a.onerror=fail;
 a.onplaying=()=>{
  if(!current())return;
  cancelAnimationFrame(soundFrame);
  marker?.classList.add("sounding51");
  // Play complete tracks to their natural end. Only trim longer tracks.
  if(!Number.isFinite(a.duration)||a.duration>limit+.001)tick()
 };
 a.play().catch(fail)
}
function showSticker(slot,data){
 let freeze=!flags.autoplay||flags.eco,serial=0,blob;
 const picture=()=>{
  const image=new Image();image.className='sticker';image.alt='Figurinha';image.draggable=false;
  image.onclick=replay;return image
 };
 let im=picture();
 function replay(){
  freeze=false;
  if(flags.sound&&data.effect?.sound)playEffect(data.effect,slot.querySelector('.speaker'));
  // Keep the previous frame visible while the new animation decodes.
  const id=++serial,next=picture();
  if(!blob){
   const comma=data.body.indexOf(','),raw=atob(data.body.slice(comma+1)),bytes=new Uint8Array(raw.length);
   for(let i=0;i<bytes.length;i++)bytes[i]=raw.charCodeAt(i);
   blob=new Blob([bytes],{type:data.body.slice(5,data.body.indexOf(';'))})
  }
  const url=URL.createObjectURL(blob);
  next.onload=()=>{
   URL.revokeObjectURL(url);
   if(id!==serial||im.parentNode!==slot)return;
   im.replaceWith(next);im=next
  };
  next.onerror=()=>URL.revokeObjectURL(url);
  next.src=url
 }
 im.onload=()=>{
  if(!freeze)return;
  freeze=false;const c=node('canvas');c.width=c.height=144;
  c.getContext('2d').drawImage(im,0,0,144,144);im.src=c.toDataURL()
 };
 im.src=data.body;slot.append(im);
 const save=withIcon(btn('',()=>storeSticker(data),'save'),'save');save.setAttribute('aria-label','Salvar figurinha');slot.append(save);
 if(data.effect?.sound){
  const b=btn('',()=>{flags.sound=!flags.sound;if(flags.sound)replay();else quiet();updateSoundButtons();safeSet(prefKey,prefs)},'speaker');
  b.soundEffect=data.effect;slot.append(b);updateSoundButtons(b);visibleSounds.observe(b)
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
let collection=[],category='Em alta',manage=false;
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
  const item={id:random(),body:data.body,project:data.project,effect:data.effect||null,pack:pack||'Salvas',created:Date.now()};
  await storage('put',item);collection.unshift(item);category='Minhas';showCollection();toast('Figurinha salva');return true
 }catch{toast('Não foi possível salvar no aparelho.');return false}
}
async function saveMessageSticker(m){try{await storeSticker(await getMedia(m))}catch{toast('Figurinha indisponível.')}}
$('stickers').onclick=()=>{manage=false;chosen50.clear();search50.value='';$('editor').hidden=true;$('collection').hidden=$('shelf').hidden=false;$('newSticker').textContent='Criar figurinha';$('studio').showModal();populate()};
$('closeStudio').onclick=()=>$('studio').close();
$('editor').innerHTML='<canvas id="preview" width="320" height="320"></canvas><div class="fileLine"><label>Foto, GIF ou vídeo<input id="stickerfile" type="file" accept="image/*,video/*" class="sr"></label><label>Som opcional<input id="soundFile" type="file" accept="audio/*" class="sr"></label></div>'+
 '<button id="removeSound" hidden>Remover som</button><input id="caption" maxlength="40" placeholder="Texto ou emoji">'+
 '<div class="fileLine"><select id="motion" aria-label="Animação"><option>Original</option><option>Pular</option><option>Pulsar</option><option>Balançar</option><option>Girar</option></select><select id="fx" aria-label="Filtro"><option>Sem filtro</option><option>Preto e branco</option><option>Vibrante</option><option>Fundo uniforme</option><option>Círculo</option></select></div>'+
 '<label>Zoom<input id="zoomSticker" type="range" min="50" max="400" value="100"></label><label>Giro<input id="turn" type="range" min="-180" max="180" value="0"></label>'+
 '<label id="startLine" hidden>Início <output id="startTime"></output><input type="range" id="clipStart" min="0" step=".1" value="0"></label>'+
 '<label>Duração <output id="durationLabel"></output><input id="duration" type="range" min=".5" max="10" value="2" step=".1"></label>'+
 '<label><input type="checkbox" id="crop"> Preencher quadrado</label><input id="packName" maxlength="20" placeholder="Nome do pacote (opcional)">'+
 '<p id="stickerStatus" role="status">Arraste na prévia para reposicionar.</p><button id="testClip">Testar prévia</button><button id="saveSticker">Salvar figurinha</button>';
let durationChosen=false,lastSound=null;
let source=null,sourceUrl='',movingClip=false,video=false,audioFile=null,effect=null,shift=[0,0],offset=null,frameJob,work=0,building=false,original=null,mime='';
const preview=$('preview'),duration=()=>Math.min(+$('duration').value,video&&source?Math.max(.1,source.duration-+$('clipStart').value):10);
function resetEditor(){
 work++;lastSound=null;durationChosen=false;quiet();resetLayers();cancelAnimationFrame(frameJob);if(video)source?.pause();
 if(sourceUrl)URL.revokeObjectURL(sourceUrl);sourceUrl='';source=null;video=movingClip=building=false;audioFile=effect=original=null;shift=[0,0];
 for(const id of ['stickerfile','soundFile','caption','packName'])$(id).value='';
 $('turn').value=$('clipStart').value=0;$('zoomSticker').value=100;$('duration').value=2;
 $('fx').selectedIndex=$('motion').selectedIndex=0;$('crop').checked=false;
 $('startLine').hidden=$('removeSound').hidden=true;$('saveSticker').disabled=false;
 $('stickerStatus').textContent='Arraste na prévia para reposicionar.'
}
function toggleEditor(show){
 resetEditor();tools50.hidden=show;$('editor').hidden=!show;$('shelf').hidden=$('collection').hidden=show;
 $('newSticker').textContent=show?'Voltar às figurinhas':'Criar figurinha';
 studio.classList.toggle('editing',show);if(show){studio.scrollTop=0;switchPanel(0);previewLoop()}else showCollection()
}
$('newSticker').onclick=()=>toggleEditor($('editor').hidden);
$('studio').onclose=()=>{studio.classList.remove('editing');resetEditor()};
async function editExisting(data){
 if(!$('studio').open)$('studio').showModal();toggleEditor(true);
 effect=data.effect||null;$('removeSound').hidden=!effect;if(data.project){await restoreProject(data.project);durationChosen=true;}else {await openSource(data.body);if(effect)$("duration").value=effect.ms/1000}
}
function waitFor(el,type){
 return new Promise((resolve,reject)=>{
  const timeout=setTimeout(fail,10000);
  function clear(){clearTimeout(timeout);el.removeEventListener(type,ok);el.removeEventListener('error',fail)}
  function fail(){clear();reject(Error('Não consegui abrir esse formato.'))}
  function ok(){clear();resolve()}
  el.addEventListener(type,ok);el.addEventListener('error',fail)
 })
}
async function openSource(src){
 const seq=++work;if(video)source?.pause();if(sourceUrl)URL.revokeObjectURL(sourceUrl);
 source=null;durationChosen=false;shift=[0,0];original=src;
 const isFile=typeof src!=='string';mime=isFile?src.type:src.slice(5,src.indexOf(';'));
 const u=isFile?(sourceUrl=URL.createObjectURL(src)):src;
 video=mime.startsWith('video/');movingClip=false;
 const im=video?node('video'):new Image();
 if(video){
  im.muted=true;im.playsInline=true;im.preload='auto';im.src=u;await waitFor(im,'loadedmetadata');
  if(!Number.isFinite(im.duration)||im.duration<.1)throw Error('Não consegui ler a duração.');
  $('clipStart').max=Math.max(0,im.duration-.5);$('clipStart').value=0;$('duration').value=Math.min(10,Math.ceil(im.duration*10)/10);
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
 if(movingClip&&(!isFile||src.size<=12000000)){const ms=animateTime(isFile?await readBlob(src):src);if(seq!==work)return;if(ms>0)$('duration').value=Math.min(10,Math.ceil(ms/100)/10)}
 source=im;$('crop').checked=video;$('useTrack').hidden=!video;$('startLine').hidden=!video;
 $('stickerStatus').textContent=video?'Ajuste o início e a duração do trecho.':movingClip?'Sem alterações, a animação original é preservada.':'Arraste na prévia para reposicionar.'
}
$('stickerfile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;e.target.value='';$('removeSound').click();
 try{await openSource(file)}catch(err){video=false;toast(err.message)}
};
$('soundFile').onchange=e=>{audioFile=e.target.files[0];if(audioFile){
 quiet();
 if(!durationChosen&&!video&&!movingClip){
  const file=audioFile,probe=new Audio(),url=URL.createObjectURL(file);
  $('duration').value=10;
  probe.preload='metadata';
  probe.onloadedmetadata=probe.onerror=()=>{
   if(file===audioFile&&!durationChosen&&Number.isFinite(probe.duration)&&probe.duration>0)$('duration').value=Math.min(10,Math.ceil(probe.duration*10)/10);
   URL.revokeObjectURL(url)
  };probe.src=url
 }
 $('useTrack').checked=false;effect=null;$('removeSound').hidden=false}};
$('removeSound').onclick=()=>{audioFile=effect=null;$('useTrack').checked=false;$('soundFile').value='';$('removeSound').hidden=true;quiet()};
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
 g.restore();paintLetters(g,size,t)
}
let motionStart=0,previewStart=0;
function previewLoop(time=0){
 if(!building&&(!video||source?.readyState>=2)&&time-previewStart>38){
  previewStart=time;
  const seconds=duration();
  $('durationLabel').textContent=seconds.toFixed(1)+'s';$('startTime').textContent=(+$('clipStart').value).toFixed(1)+'s';
  if(video&&(source.currentTime<+$('clipStart').value||source.currentTime>=+$('clipStart').value+seconds||source.ended)){
    source.currentTime=+$('clipStart').value;source.play().catch(()=>{})
  }
  draw(preview,((time-motionStart)/1000%seconds)/seconds)
 }
 frameJob=requestAnimationFrame(previewLoop)
}
// Filter before conversion so high frequencies don't fold into the voice band.
function stickerPCM(track,skip,ms){
 const src=track.sampleRate,from=Math.round(skip*src),seconds=Math.min(ms/1000,(track.length-from)/src);
 if(!(seconds>0))throw Error('Sem som no trecho.');
 const channels=track.numberOfChannels>1&&seconds<=5?2:1;
 const rate=Math.min(src,seconds*channels<=6.8?48000:32000);
 const count=Math.floor(seconds*rate),size=count*channels*2;
 const bytes=new ArrayBuffer(44+size),v=new DataView(bytes);
 const word=(i,s)=>[...s].forEach((x,j)=>v.setUint8(i+j,x.charCodeAt()));
 word(0,'RIFF');v.setUint32(4,36+size,true);word(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,channels,true);
 v.setUint32(24,rate,true);v.setUint32(28,2*channels*rate,true);v.setUint16(32,2*channels,true);v.setUint16(34,16,true);word(36,'data');v.setUint32(40,size,true);
 const left=track.getChannelData(0),right=track.numberOfChannels>1?track.getChannelData(1):left;
 const filters=[],end=from+Math.floor(seconds*src),cut=.91*rate/src;
 function kernel(phase){
  const taps=new Float64Array(48);let sum=0;
  for(let j=0;j<48;j++){
   const x=j-23-phase/256,w=Math.PI*x/24;
   sum+=taps[j]=(x===0?cut:Math.sin(Math.PI*x*cut)/(Math.PI*x))*(.42+.5*Math.cos(w)+.08*Math.cos(2*w))
  }
  return taps.map(t=>t/sum)
 }
 const output=new Float32Array(count*channels);let peak=0;
 for(let i=0;i<count;i++){
  const pos=i*src/rate,at=Math.floor(pos)+from;
  let l=left[at],r=right[at];
  if(rate!==src){
   const phase=Math.round((pos-Math.floor(pos))*256),taps=filters[phase]??=kernel(phase);
   l=r=0;
   for(let j=0;j<48;j++){
    const idx=at+j-23;if(idx<from||idx>=end)continue;
    l+=left[idx]*taps[j];r+=right[idx]*taps[j]
   }
  }
  const fade=Math.min(1,i/(rate*.002),(count-1-i)/(rate*.009));
  if(channels===2){output[2*i]=l*fade;output[2*i+1]=r*fade;peak=Math.max(peak,Math.abs(l),Math.abs(r))}
  else{output[i]=.5*(l+r)*fade;peak=Math.max(peak,Math.abs(output[i]))}
 }
 const gain=.97/Math.max(.97,peak);
 for(let i=0;i<output.length;i++)v.setInt16(44+i*2,Math.round(output[i]*gain*32767),true);
 return bytes
}
async function soundFor(ms){
 if(!audioFile)return effect?{sound:effect.sound,ms:Math.min(ms,effect.ms)}:null;
 const file=audioFile,offset=file===original?+$('clipStart').value:0;
 if(lastSound?.file===file&&lastSound.ms===ms&&lastSound.offset===offset)return lastSound.result;
 const ctx=new AudioContext();
 try{
  ctx.resume().catch(()=>{});const [track,skip]=await prepareTrack(ctx,file,offset,ms/1000);
  const bytes=stickerPCM(track,skip,ms);
  const result={sound:await readBlob(new Blob([bytes],{type:'audio/wav'})),ms};
  if(audioFile===file)lastSound={file,offset,ms,result};
  return result
 }finally{ctx.close()}
}
$('testClip').onclick=async()=>{
 try{
  const seq=work;quiet();$('testClip').disabled=$('saveSticker').disabled=true;const sound=await soundFor(Math.round(duration()*1000));if(seq!==work)return;
  $('stickerStatus').textContent=sound?'Prévia com áudio':'Prévia sem áudio';
  if(video){source.currentTime=+$('clipStart').value;await source.play().catch(()=>{})}
  motionStart=performance.now();if(sound)playEffect(sound);else toast('Prévia sem som')
 }catch(e){toast(e.message||'Não consegui abrir esse som.')}finally{$('testClip').disabled=$('saveSticker').disabled=false}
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
 if(video&&!source)throw Error("Aguarde o vídeo carregar.");
 if(!source&&!letters.some(l=>l.text.trim()))throw Error('Escolha uma imagem ou escreva um texto.');
 const prepared=await trySound(Math.round(duration()*1000),seq);if(seq!==work)throw Error('Cancelada');
 const still=$('motion').value==='Original'&&!letters.some(x=>x.text&&x.fx!=='Parado');
 const unedited=still&&!letters.some(l=>l.text)&&!$('crop').checked&&+$('turn').value===0&&+$('zoomSticker').value===100&&$('fx').selectedIndex===0&&!shift.some(Boolean);
 if(movingClip&&unedited){
  const body=typeof original==='string'?original:await readBlob(original);
  if(body.length<=900000&&animateTime(body)<=10000){
   const ms=Math.max(100,Math.min(10000,animateTime(body)||Math.round(duration()*1000)));
   return {body,effect:prepared?{...prepared,ms:Math.min(prepared.ms,ms)}:null}
  }
 }
 const seconds=duration(),animated=video||!still||movingClip;
 const c=node('canvas'),native=StickerCodec.native(c);
 const count=animated?Math.max(2,Math.round(seconds*15)):1;
 const delay=seconds*1000/count,sizes=animated?(seconds>6?[256,208,176,144,120]:[320,272,224,176,144,120]):[512,384];
 const timing=Array.from({length:count},(_,i)=>Math.round((i+1)*delay)-Math.round(i*delay));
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
    const quality=size>=300?72:size>=224?60:size>=170?48:36;
    const frame=native?StickerCodec.encode(c,true,quality/100):await portableFrame(c,quality);length+=frame.length+24;if(length>672000)break;
    frames.push(frame);if(i%3===0)await new Promise(r=>setTimeout(r,10))
   }
   if(frames.length!==count)continue;
   const body=await StickerCodec.data(frames,size,timing);
   if(body.length>900000)continue;
   const check=new Image();check.src=body;await check.decode();
   return {body,effect:prepared}
  }
  throw Error('O trecho ficou pesado. Reduza a duração.')
 }finally{decoder?.close();if(video&&source&&work===seq)source.play().catch(()=>{})}
}
$('saveSticker').onclick=async()=>{
 if(building)return;const seq=work;building=true;quiet();$('newSticker').disabled=true;
 for(const e of $('editor').querySelectorAll('input,button,select'))e.disabled=true;
 try{
  const data=await exportSticker(seq);
  if(work!==seq)return;data.project=saveProject();if(await storeSticker(data,$('packName').value.trim()||'Criadas'))toggleEditor(false)
 }catch(e){if(work===seq)$('stickerStatus').textContent=e.message}
 finally{localEncoder?.terminate();localEncoder=null;$('newSticker').disabled=false;building=false;for(const e of $('editor').querySelectorAll('input,button,select'))e.disabled=false}
};
