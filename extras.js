'use strict';
const attachment=node('input','sr');attachment.type='file';attachment.accept='.pdf,.zip,.txt,application/pdf,application/zip,text/plain';attachment.id='attachment51';attachment.style.display='none';document.body.append(attachment);
$('moreTools').append(withIcon(btn('Enviar arquivo',()=>{$('more').close();attachment.click()},'row'),'plus'));
attachment.onchange=async()=>{
 const f=attachment.files[0],seq=epoch;attachment.value='';if(!f)return;
 const ext=f.name.split('.').pop().toLowerCase();
 if(!['zip','pdf','txt'].includes(ext)||!f.size||f.size>665000)return toast('Use um PDF, ZIP ou TXT de até 650 KB.');
 if(!await ask('Enviar “'+f.name+'” para esta sala?')||seq!==epoch)return;
 try{
  const raw=await readBlob(f);
  if(seq===epoch)send('send',{kind:'file',body:'data:application/octet-stream;base64,'+raw.split(',')[1],caption:f.name.slice(-120)})
 }catch{toast('Não consegui abrir o arquivo.')}
};
function download51(el,m,body){
 const a=node('a','file51','↓  Baixar · '+Math.round(body.length*.75/1024)+' KB');
 if(!/^data:application\/octet-stream;base64,[a-zA-Z0-9+/]+=*$/.test(body))return;
 a.download=(m.caption||'arquivo').replace(/[^a-zA-Z0-9_. -]/g,'_');a.href=body;el.append(a)
}
const edits=node('div','edit51');
$('photopreview').after(edits);
function adjustPhoto(){
 edits.replaceChildren();const x=pendingPhotos[pick];if(!x||x.kind!=='image')return;
 const seq=selectionId;
 const adjust=async mode=>{
  if(mode==='reset'){if(x.clean)x.body=x.clean;showPick(pick);return}
  const im=new Image();im.src=x.body;await im.decode();if(seq!==selectionId||x!==pendingPhotos[pick])return;
  const canvas=node('canvas'),s=Math.min(im.width,im.height),rotate=mode==='rotate';
  canvas.width=rotate?im.height:s;canvas.height=rotate?im.width:s;
  const g=canvas.getContext('2d');
  if(rotate){g.translate(canvas.width,0);g.rotate(Math.PI/2);g.drawImage(im,0,0)}
  else g.drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,s,s);
  let body=canvas.toDataURL('image/jpeg',.86);if(body.length>900000)body=canvas.toDataURL('image/jpeg',.63);
  if(body.length>900000||body==='data:,')return toast('A foto ficou muito grande.');
  x.clean??=x.body;x.body=body;showPick(pick)
 };
 for(const [label,id] of [['Girar','rotate'],['Quadrado','square'],['Original','reset']])edits.append(btn(label,()=>adjust(id).catch(()=>toast('Foto indisponível.'))))
}
function trim51(v){
 return new Promise(resolve=>{
  const dialog=node('dialog','sheet trim51'),s=node('input'),len=node('input'),out=node('p');
  s.type=len.type='range';s.min=0;s.max=Math.max(0,v.duration-.5);s.value=0;s.step=.1;len.min=.5;len.max=Math.min(v.duration,10);len.value=len.max;len.step=.1;
  let chosen=null;
  const update=()=>{v.pause();v.currentTime=+s.value;const duration=Math.min(+len.value,v.duration-Number(s.value));out.textContent='Início '+(+s.value).toFixed(1)+' s · Duração '+duration.toFixed(1)+' s'};
  s.oninput=len.oninput=update;v.controls=true;
  dialog.append(node('h3','','Recortar vídeo'),v,row('Início',s),row('Duração',len),out,btn('Usar trecho',()=>{chosen=[+s.value,Math.min(+len.value,v.duration-Number(s.value))];dialog.close()},'wide'),btn('Cancelar',()=>dialog.close(),'row'));
  dialog.onclose=()=>{v.pause();dialog.remove();resolve(chosen)};document.body.append(dialog);dialog.showModal();update()
 })
}
const volume51=node('input');volume51.type='range';volume51.min=0;volume51.max=100;volume51.value=prefs.stickerVolume??100;
const level51=row('Volume das figurinhas',volume51);$('removeSound').after(level51);
volume51.oninput=()=>{prefs.stickerVolume=+volume51.value;if(playingSound)playingSound.volume=prefs.stickerVolume/100;safeSet(prefKey,prefs)};
let toneCtx;
function chime51(){
 if(!prefs.tone51||prefs.tone51==='Desligado'||flags.eco)return;
 try{
  const ac=toneCtx??=new AudioContext();ac.resume().catch(()=>{});
  const osc=ac.createOscillator(),gain=ac.createGain(),t=ac.currentTime;
  osc.frequency.setValueAtTime(prefs.tone51==='Gota'?440:660,t);osc.frequency.exponentialRampToValueAtTime(prefs.tone51==='Gota'?980:440,t+.09);
  gain.gain.setValueAtTime(.025,t);gain.gain.exponentialRampToValueAtTime(.0001,t+.14);
  osc.connect(gain).connect(ac.destination);osc.start(t);osc.stop(t+.15)
 }catch{}
}
if('serviceWorker' in navigator&&!pushAvailable())navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
