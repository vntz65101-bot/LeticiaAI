'use strict';
const lettering=node('div','lettering'),cap=$('caption');
lettering.innerHTML='<div class="toolstrip"><select id="layer" aria-label="Camada"></select><button id="addText">+ Texto</button><button id="dropText">Apagar</button></div><div class="toolstrip"><select id="family" aria-label="Fonte"><option>sans-serif</option><option>serif</option><option>monospace</option><option>cursive</option></select><input id="ink" type="color" aria-label="Cor do texto"><input id="outline" type="color" aria-label="Contorno"><label><input type="checkbox" id="shade"> Sombra</label></div><div class="toolstrip"><select id="letterFx" aria-label="Animação do texto"><option>Parado</option><option>Pulsar</option><option>Flutuar</option><option>Tremer</option></select><button id="undo50">Desfazer</button><button id="redo50">Refazer</button></div><label>Tamanho<input id="letterSize" type="range" min="6" max="50"></label><label>Inclinação<input id="letterAngle" type="range" min="-180" max="180"></label>';
cap.after(lettering);
const trackToggle=node('label');trackToggle.innerHTML='<input type="checkbox" id="useTrack"> Usar áudio do vídeo';$('removeSound').before(trackToggle);
$('useTrack').onchange=e=>{audioFile=e.target.checked?original:null;effect=null;$('soundFile').value='';$('removeSound').hidden=!audioFile};
const map50={caption:'text',ink:'color',family:'font',outline:'border',shade:'shadow',letterSize:'size',letterAngle:'angle',letterFx:'fx'};
let letters=[],which=0,undo=[],redo=[],active50=null,points=new Map();
const newLayer=(i=0)=>({x:.5,y:i===0?.78:.26+.11*i,text:'',font:'sans-serif',border:'#1f1628',color:'#ffffff',angle:0,size:15,shadow:true,fx:'Parado'});
function setLayer(i){
 which=i;$('layer').replaceChildren(...letters.map((l,j)=>new Option('Texto '+(j+1),j)));$('layer').value=i;
 for(const [id,k] of Object.entries(map50))$(id)[k==='shadow'?'checked':'value']=letters[i][k];
 $('undo50').disabled=!undo.length;$('redo50').disabled=!redo.length
}
function resetLayers(){
 points.clear();active50=null;letters=[newLayer()];undo=[];redo=[];setLayer(0);$('useTrack').checked=false;$('useTrack').hidden=true
}
resetLayers();
function snapshot(){return JSON.stringify({letters,which,shift})}
function remember(){const state=snapshot();if(undo.at(-1)!==state)undo.push(state);if(undo.length>45)undo.shift();redo=[];$('undo50').disabled=false;$('redo50').disabled=true}
function recall(from,to){if(!from.length)return;to.push(snapshot());const s=JSON.parse(from.pop());letters=s.letters;shift=s.shift;setLayer(s.which)}
$('undo50').onclick=()=>recall(undo,redo);$('redo50').onclick=()=>recall(redo,undo);
$('layer').onchange=e=>setLayer(+e.target.value);
$('addText').onclick=()=>{if(letters.length>=6)return toast('Até seis textos.');remember();letters.push(newLayer(letters.length));setLayer(letters.length-1);cap.focus()};
$('dropText').onclick=()=>{remember();letters.splice(which,1);if(!letters.length)letters.push(newLayer());setLayer(0)};
for(const [id,k] of Object.entries(map50)){
 $(id).oninput=e=>{remember();letters[which][k]=k==='shadow'?e.target.checked:['size','angle'].includes(k)?+e.target.value:e.target.value}
}
function paintLetters(g,size,t){
 letters.forEach(l=>{
  if(!l.text)return;
  const f=Math.sin(2*Math.PI*t),px=l.size*size/100;
  g.save();g.translate(l.x*size,(l.y+(l.fx==='Flutuar'?f*.06:0))*size);
  g.rotate(l.angle*Math.PI/180+(l.fx==='Tremer'?Math.sin(18*Math.PI*t)*.07:0));
  if(l.fx==='Pulsar')g.scale(1+f*.14,1+f*.14);
  g.font='900 '+px+'px '+l.font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round';
  g.lineWidth=px*.17;g.strokeStyle=l.border;g.fillStyle=l.color;
  if(l.shadow){g.shadowColor='#0009';g.shadowBlur=size*.022;g.shadowOffsetY=size*.016}
  g.strokeText(l.text,0,0,size*.94);g.shadowColor='transparent';g.fillText(l.text,0,0,size*.94);g.restore()
 })
}
function pos50(e){const r=preview.getBoundingClientRect();return [(e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height]}
function pair50(){const [[a,b],[x,y]]=points.values();return [Math.hypot(a-x,b-y),Math.atan2(y-b,x-a)]}
let lastTap=0;
preview.onpointerdown=e=>{
 if(building)return;
 const [x,y]=pos50(e);preview.setPointerCapture(e.pointerId);points.set(e.pointerId,[x,y]);
 if(points.size===2){const l=letters[which];active50={zoom:+$('zoomSticker').value,pair:pair50(),size:l.size,angle:l.angle};return}
 remember();const i=sectionIndex!==1?-1:letters.findLastIndex(l=>l.text&&Math.abs(l.x-x)<Math.min(.48,l.size*l.text.length*.0036+.06)&&Math.abs(l.y-y)<l.size*.006+.035);
 if(i>=0){setLayer(i);if(Date.now()-lastTap<320){cap.focus();cap.select()}lastTap=Date.now()}
 const l=letters[which];active50={x,y,i,bx:i<0?shift[0]:l.x,by:i<0?shift[1]:l.y}
};
const clamp50=(x,min,max)=>Math.max(min,Math.min(x,max));
preview.onpointermove=e=>{
 const a=active50;if(!a||!points.has(e.pointerId)||building)return;
 const [x,y]=pos50(e);points.set(e.pointerId,[x,y]);const l=letters[which];
 if(a.pair&&points.size===2){
  const [d,r]=pair50();if(sectionIndex!==1){$('zoomSticker').value=clamp50(a.zoom*d/Math.max(.001,a.pair[0]),50,400);return}l.size=clamp50(a.size*d/Math.max(.001,a.pair[0]),6,50);l.angle=clamp50(a.angle+(r-a.pair[1])*180/Math.PI,-180,180);
  $('letterSize').value=l.size;$('letterAngle').value=l.angle
 }else if(!a.pair){if(a.i<0)shift=[a.bx+x-a.x,a.by+y-a.y];else{l.x=clamp50(a.bx+x-a.x,.03,.97);l.y=clamp50(a.by+y-a.y,.03,.97)}}
};
preview.onpointerup=preview.onpointercancel=e=>{points.delete(e.pointerId);active50=null};
function saveProject(){
 if(original?.size>12500000)return null;
 return {letters,shift,original,opts:Object.fromEntries(['turn','zoomSticker','motion','fx','clipStart','duration'].map(k=>[k,$(k).value])),crop:$('crop').checked}
}
async function restoreProject(p){
 if(p.original)await openSource(p.original);
 letters=structuredClone(p.letters);shift=[...p.shift];setLayer(0);
 for(const [k,v] of Object.entries(p.opts))$(k).value=v;
 $('crop').checked=p.crop
}
async function trySound(ms,seq){
 try{return await soundFor(ms)}catch(e){
  if(work!==seq)throw e;
  if(await ask((e.message||'Não consegui abrir a faixa.')+' Salvar sem som?'))return null;
  throw Error('Escolha outra faixa ou remova o som.')
 }
}

