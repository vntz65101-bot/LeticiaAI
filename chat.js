'use strict';
const chat=$('chat'),messages=new Map(),bubbles=new Map(),pending=new Map(),loaded=new Map(),input=$('msg');
const labels={file:'Arquivo',video:'Vídeo',sticker:'Figurinha',image:'Foto',audio:'Áudio',deleted:'Mensagem apagada',poll:'Enquete'};
const excerpt=m=>labels[m.kind]||(/^YT_VIDEO:/.test(m.body)?'Vídeo':m.body||'');
const itemKey=(k,r=room)=>'leticia49_'+k+'_'+r;
const hour=t=>new Date(t).toLocaleTimeString('pt-BR',{hour:'2-digit',minute:'2-digit'});
let stamp51=null,offline51=0,latency51=0,skips51=0;
let epoch=0,again=false,canPage=false,paging=false,atEnd=true,first=true,pin,unread=0,waitingAI=false,participants=[];
let maxRead=0,acked='',ackTimer,bottomUnread=0,historySeq=0;
function day(t){
 const d=new Date(t),y=new Date();y.setDate(y.getDate()-1);
 return d.toDateString()===new Date().toDateString()?'Hoje':d.toDateString()===y.toDateString()?'Ontem':d.toLocaleDateString('pt-BR')
}
function decorateRoom(b,r,id){
 const preview=b.querySelector('small'),draft=flags.saveDrafts&&loadJSON(itemKey('draft',id),'');
 if(draft){preview.textContent='Rascunho · '+draft;preview.classList.add('accent')}
 b.append(node('div','roomMeta',day(r.updated)==='Hoje'?hour(r.updated):day(r.updated)))
}
function emptyRooms(list,q){
 const empty=$('emptyRooms');empty.hidden=!!list.childElementCount;
 $('roomSearch').hidden=!Object.keys(rooms).length;$('addRoom').hidden=!!list.childElementCount;
 const mark=node('div','emptyArt');mark.innerHTML='<i></i><i></i>'+glyph(paths.chats)+glyph(paths.star);
 empty.replaceChildren(mark,node('h2','',q?'Nenhuma conversa encontrada':'Quem vem pro papo?'),node('p','',q?'Tente buscar por outro nome.':'Crie uma sala e compartilhe o convite ou entre com o link que recebeu.'))
}
function saveDraft(){
 if(!room)return;
 if(flags.saveDrafts&&input.value)safeSet(itemKey('draft'),input.value);
 else localStorage.removeItem(itemKey('draft'))
}
let lastTyping50=0;
input.addEventListener('input',()=>{
 const now=Date.now(),began=now-lastTyping50>4700;lastTyping50=now;if(flags.writing&&room&&(began||!input.value))sync();
 saveDraft();$('mentions')?.remove();
 const match=input.value.match(/(?:^|\s)@([^@\s]{0,15})$/u);if(!match)return;
 const strip=s=>s.normalize('NFD').replace(/\p{M}/gu,'').toLowerCase();
 const users=[...new Set([ai.name,...participants.filter(x=>!x.mine).map(x=>x.name)])].filter(s=>strip(s).startsWith(strip(match[1])));
 if(!users.length)return;
 const box=node('div','segments');box.id='mentions';
 for(const nick of users.slice(0,4))box.append(btn('@'+nick,()=>{input.value=input.value.slice(0,input.value.lastIndexOf('@'))+'@'+nick+' ';box.remove();saveDraft();input.focus()}));
 $('form').before(box)
});
function onPref(k){
 saveDraft();
 if(['all','autoplay','eco','sound'].includes(k)){quiet();for(const a of bubbles.values())if(a.querySelector('.media.sticker')){a.querySelector('.media.sticker').replaceChildren();a.signature='';};last='';repaint()}
 acked='';sync();ack()
}
async function call(action='sync',extra={}){
 const controller=new AbortController(),stop=setTimeout(()=>controller.abort(),24000);
 try{
  const r=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},cache:'no-store',signal:controller.signal,
   body:JSON.stringify({room,token,name,action,v:49,ui:50,typing:flags.writing&&Date.now()-lastTyping50<4700&&!!input.value&&document.activeElement===input&&!document.hidden,presence:flags.presence&&!document.hidden,...extra})});
  const d=await r.json();if(!r.ok)throw Object.assign(Error(d.erro||'Erro ao sincronizar'),{code:r.status});return d
 }finally{clearTimeout(stop)}
}
function enterChat(){
 stamp51=null;offline51=0;epoch++;busy=again=canPage=paging=false;participants=[];ai={...aiDefaults};manager=false;revision=0;
 $('aiOpen').disabled=true;maxRead=0;acked='';first=atEnd=true;unread=0;waitingAI=false;pin=null;
 input.value=flags.saveDrafts?loadJSON(itemKey('draft'),''):'';
 $('status').textContent='Conectando…';chat.innerHTML='<div class="loading"><i></i><i></i><i></i></div>';
 startOrbit();sync();schedule();
}
function leaveChat(){
 stopVoice();closeWatch();cancelDrag?.();endOrbit(true);saveDraft();epoch++;clearTimeout(timer);clearTimeout(ackTimer);maxRead=0;input.value='';$('mentions')?.remove();
 $('pinBar').hidden=$('jump').hidden=$('activeAI').hidden=true;
 document.querySelector('#shorts48 [data-a="close"]')?.click();quiet();visibleSounds.disconnect();readySounds.clear();if(recorder?.state==='paused')stopRecord(true);
 chat.querySelectorAll('audio,video').forEach(a=>a.pause());bubbles.clear();messages.clear();loaded.clear();lastTyping50=0;bottomUnread=0;mediaObserver.disconnect();visibility.disconnect();
 clearReply();for(const d of document.querySelectorAll('dialog[open]'))d.close();
}
function schedule(){
 clearTimeout(timer);
 if(room&&!document.hidden)timer=setTimeout(()=>{sync();schedule()},offline51?Math.min(30000,2000*2**offline51):waitingAI?850:following?1400:flags.eco?6500:3000)
}
function disconnected(){offline51=Math.min(5,offline51+1);endOrbit(true);
 $('status').classList.add('off');$('status').textContent='Sem conexão · tentando de novo';
 if(chat.querySelector('.loading'))chat.replaceChildren(btn('Tentar conectar',()=>sync(),'center'));
}
async function sync(){
 if(!room||document.hidden)return;
 if(busy){again=true;return}
 const current=epoch;busy=true;
 try{
  const start=Date.now(),d=await call('sync',{live:51,stamp:first?null:stamp51});
  if(epoch!==current)return;
  if(![4.9,5].includes(d.version))throw Error('Servidor em atualização');
  if(!first&&atEnd&&!near())atEnd=false;
  offline51=0;latency51=Date.now()-start;receiveWatch(d,start);
  ai=d.config;manager=d.manager;revision=d.revision;participants=d.people;$('aiOpen').disabled=false;
  $('status').classList.remove('off');presence(participants);
  if(!participants.length)$('status').textContent='Conectado';
  pin=d.pin;$('pinBar').hidden=!pin;
  if(pin){$('pinBar').textContent='Fixada · '+excerpt(pin);$('pinBar').onclick=()=>goTo(pin.id)}
  waitingAI=d.working;if(!d.working)$('activeAI').replaceChildren();$('activeAI').hidden=!d.working;
  if(d.working&&(!$('activeAI').querySelector('.singularity,.dots')||$('activeAI').dataset.stop!==String(d.canStop))){
    $('activeAI').dataset.stop=String(d.canStop);$('activeAI').replaceChildren(orbIcon(),node('span','aiStatus51',ai.name+' está respondendo…'));
    if(d.canStop)$('activeAI').append(btn('Parar',()=>send('stop_ai',{})))
  }
  if(d.working){
   const status51=$('activeAI').querySelector('.aiStatus51');
   status51.textContent=d.draft?ai.name+' · '+d.draft.slice(-120):ai.name+' está respondendo…';
   status51.scrollLeft=0
  }
  if(!first&&d.messages===null&&stamp51&&d.stamp===stamp51){skips51++;ack();return}
  if(first){canPage=d.more;messages.clear()}
  const hidden=hiddenMessages(),filtered=d.messages.filter(x=>!hidden.includes(x.id));
  updateRoom(filtered);
  if(!filtered.length&&rooms[room]?.preview){rooms[room].preview='';persistRooms()}
  const read=loadJSON(itemKey('seen'),0);
  if(first&&read)unread=filtered.find(m=>!m.mine&&m.id>read)?.id||0;
  const oldMax=lastId();
  for(const m of d.messages){
   if(m.kind==='deleted')loaded.delete(m.id);
   if(m.client_id)pending.delete(m.client_id);
   if(!first&&!m.mine&&m.id>oldMax&&(!atEnd||!flags.scroll)&&!hidden.includes(m.id))bottomUnread++;
   if(flags.readAloud&&!first&&m.ai&&m.kind==='text'&&m.id>oldMax&&m.my_question&&!document.hidden)say51(m.body);
   messages.set(m.id,m)
  }
  repaint();if(first)endOrbit(false);first=false;stamp51=d.stamp||null;cacheRoom(d.messages);rememberOffline(d.messages);ack()
 }catch(e){if(epoch===current)disconnected()}
 finally{if(epoch===current){busy=false;if(again){again=false;sync()}}}
}
function lastId(){let id=0;for(const n of messages.keys())id=Math.max(id,n);return id}
function ack(){
 clearTimeout(ackTimer);const current=epoch;
 ackTimer=setTimeout(async()=>{
  const delivered=lastId(),viewed=flags.read?maxRead:0;
  if(!room||!delivered||epoch!==current||acked===delivered+':'+viewed)return;
  acked=delivered+':'+viewed;
  try{await call('ack',{delivered,viewed})}catch{if(current===epoch)acked=''}
 },180)
}
function mark(id){
 if(!sky&&!first&&!document.hidden&&id>maxRead&&room&&!document.querySelector('dialog[open]')){
  maxRead=id;if(id>loadJSON(itemKey('seen'),0))safeSet(itemKey('seen'),id);ack()
 }
}
const visibility=new IntersectionObserver(entries=>{
 for(const e of entries)if(e.isIntersecting&&e.intersectionRect.height>=Math.min(20,e.boundingClientRect.height*.55)&&e.target.isConnected)mark(+e.target.dataset.mid)
},{root:chat,threshold:[0,.25,.65]});
function visibleNow(){
 if(!room||document.hidden)return;
 const r=chat.getBoundingClientRect();
 for(const a of chat.querySelectorAll('article[data-mid]')){
  const rect=a.getBoundingClientRect();
  if(Math.min(r.bottom,rect.bottom)-Math.max(r.top,rect.top)>16)mark(+a.dataset.mid)
 }
}
document.addEventListener('visibilitychange',()=>{if(!document.hidden){sync();visibleNow()}else quiet();schedule()});
document.addEventListener('close',()=>requestAnimationFrame(visibleNow),true);
addEventListener('online',()=>sync());addEventListener('offline',()=>{if(room)disconnected()});
async function send(action,extra={}){
 if(!room)return;
 if(action!=='send'){
   const current=epoch;
   try{await call(action,extra);if(epoch===current)sync()}catch(e){if(epoch===current)toast(e.message)}
   return
 }
 const data={...extra,client_id:random(),reply_to:extra.reply_to??replyTo};
 clearReply();$('mentions')?.remove();
 const m={...data,room,name,author:name,mine:1,created:Date.now(),status:'pending',id:data.client_id,data};
 chime51();pending.set(m.id,m);atEnd=true;repaint();return submitPending(m);
}
async function submitPending(m){
 if(m.sending||m.room!==room)return;
 m.sending=true;m.status='pending';repaint();
 try{
  const result=await call('send',m.data);
  if(!result.id)throw Error('Confirmação indisponível');
  if(!pending.has(m.id))return;
  pending.delete(m.id);
  if(room===m.room){
   const sent={...m,id:result.id,receipt:1,status:null,client_id:m.id};
   if(['sticker','audio','image','video','file'].includes(m.kind))loaded.set(result.id,{body:m.body,effect:m.effect});
   if(m.kind==='poll')sent.body=JSON.stringify(m.poll);
   if(!messages.has(sent.id))messages.set(sent.id,sent);
   if(result.waiting){waitingAI=true;schedule()}
   if(result.busyAI)toast('A IA ainda está respondendo. Chame de novo em instantes.');
   repaint();sync()
  }
 }catch(e){
   m.status='failed';
   if(room===m.room){toast(e.code?e.message:'Falha no envio. Toque no aviso para tentar de novo.');repaint()}
 }finally{m.sending=false}
}
function tick(m){
 const t=node('span','tick'),state=m.status==='pending'?0:m.receipt||1;
 t.setAttribute('aria-label',['Enviando','Enviada','Entregue','Lida'][state]);
 t.classList.toggle('blue',state===3);
 if(prefs.receipt==='Órbitas'){t.classList.add('planet','p'+state);return t}
 t.innerHTML=glyph(['M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM12 6v6l4 2','m4 12 5 5L20 6','m1 12 5 5L16 6m-6 9 2 2L23 6','m1 12 5 5L16 6m-6 9 2 2L23 6'][state]);
 return t
}
function near(){return chat.scrollHeight-chat.scrollTop-chat.clientHeight<=2}
function toEnd(){atEnd=true;chat.scrollTop=chat.scrollHeight;bottomUnread=0;$('jump').hidden=true}
function keepEnd(){if(room&&atEnd&&flags.scroll)toEnd()}
$('jump').onclick=toEnd;
let scrolling;
chat.addEventListener('scroll',()=>{
 atEnd=near();$('jump').hidden=atEnd;
 if(atEnd){bottomUnread=0;$('jump').dataset.count=''}
 clearTimeout(scrolling);scrolling=setTimeout(visibleNow,90)
},{passive:true});
new ResizeObserver(keepEnd).observe(chat);
chat.addEventListener('load',keepEnd,true);
input.addEventListener('pointerdown',()=>atEnd=near());
input.addEventListener('focus',()=>[0,90,320,560].forEach(t=>setTimeout(keepEnd,t)));
const chatFrame=document.querySelector('main');
let viewportTick=0;
function viewport(){
 const vv=window.visualViewport;
 if(!vv||vv.height<1||vv.scale>1.01)return;
 const typing=/INPUT|TEXTAREA/.test(document.activeElement?.tagName);
 root.classList.toggle('kb',typing&&innerHeight-vv.height>90);
 root.style.setProperty('--visible-height',vv.height+'px');
 chatFrame.style.top=Math.max(0,vv.offsetTop)+'px';
 if(input===document.activeElement||room&&!document.querySelector('dialog[open]')){
  if(window.scrollY)window.scrollTo(0,0);
  if(chatFrame.scrollTop)chatFrame.scrollTop=0;
 }
 requestAnimationFrame(keepEnd)
}
function queueViewport51(){
 if(!viewportTick)viewportTick=requestAnimationFrame(()=>{viewportTick=0;viewport()})
}
function settleViewport51(){
 queueViewport51();
 for(const ms of [120,360,650])setTimeout(queueViewport51,ms)
}
if(window.visualViewport){
 for(const target of [window,window.visualViewport]){
  target.addEventListener('resize',queueViewport51);
  target.addEventListener('scroll',queueViewport51,{passive:true})
 }
 for(const type of ['focusin','focusout','visibilitychange'])document.addEventListener(type,settleViewport51);
 window.addEventListener('pageshow',settleViewport51);
 chatFrame.addEventListener('scroll',queueViewport51,{passive:true});
 viewport()
}
async function older(){
 if(!canPage||paging||!room)return;const current=epoch;paging=true;
 try{
  const d=await call('sync',{before:Math.min(...messages.keys())});
  if(epoch!==current)return;canPage=d.more;for(const m of d.messages)messages.set(m.id,m);repaint(true);
 }catch(e){toast('Não consegui abrir o histórico.')}finally{paging=false}
}
async function goTo(id){
 if(hiddenMessages().includes(id))return toast('Mensagem apagada para você.');
 const current=epoch;
 for(let i=0;!messages.has(id)&&canPage&&i<8&&!paging&&current===epoch;i++)await older();
 if(current!==epoch)return;
 const target=bubbles.get(id);
 if(!target)return openArchive('Mensagem original',id);
 target.scrollIntoView({block:'center',behavior:moves()?'smooth':'instant'});target.classList.add('flash48');
 setTimeout(()=>target.classList.remove('flash48'),1000)
}
function repaint(prepend=false){
 if(!room||cancelDrag)return;
 const oldHeight=chat.scrollHeight,oldTop=chat.scrollTop;
 const hidden=new Set(hiddenMessages());
 const rows=[...Array.from(messages.values()).sort((a,b)=>a.id-b.id).filter(m=>!hidden.has(m.id)),...[...pending.values()].filter(m=>m.room===room)];
 const key=JSON.stringify(rows.map(m=>[m.id,m.kind,m.edited,m.reply_body,m.receipt,m.reactions,m.votes,m.status,hidden.has(m.reply_to)]))+canPage;
 if(key===last)return;last=key;
 const edge55=chat.getBoundingClientRect().top;
 const anchor55=(!atEnd||prepend||!flags.scroll)&&!first?Array.from(chat.querySelectorAll('article[data-mid]')).find(a=>a.getBoundingClientRect().bottom>edge55):null;
 const y55=anchor55?.getBoundingClientRect().top;
 const entries=[],used=new Set(),arrivals56=[];
 if(canPage)entries.push(btn('Carregar anteriores',older,'older'));
 if(!rows.length){
  const el=node('div','intro');el.innerHTML=glyph(paths.star);el.append(node('b','','A sala é de vocês'),node('p','','Mande uma mensagem ou chame '+ai.name+' pelo nome.'),btn('Copiar convite',()=>$('invite').click()));entries.push(el)
 }
 let prev,previousDay='';
 for(const m of rows){
  const date=day(m.created);
  if(date!==previousDay){entries.push(node('div','day',date));previousDay=date;prev=null}
  if(unread===m.id)entries.push(node('div','day accent','Novas mensagens'));
  const grouped=!!prev&&prev.author===m.author&&prev.mine===m.mine&&prev.ai===m.ai&&m.created-prev.created<120000;
  prev=m;let a=bubbles.get(m.id);
  const sig=JSON.stringify([m.kind,m.edited,m.reply_body,m.receipt,m.reactions,m.votes,m.status,grouped,hidden.has(m.reply_to)]);
  if(!a||a.signature!==sig){
   const old=a; a=bubble(m,grouped,old);a.signature=sig;
   if(old){visibility.unobserve(old);mediaObserver.unobserve(old);old.replaceWith(a)}
   else if(!first&&!prepend&&!document.hidden&&moves()&&m.kind!=='deleted'){
    if(m.mine){if(m.status==='pending')a.classList.add('new')}
    else arrivals56.push(a)
   }
   bubbles.set(m.id,a);
  }
  used.add(m.id);entries.push(a);
 }
 for(const [id,a] of bubbles)if(!used.has(id)){visibility.unobserve(a);mediaObserver.unobserve(a);a.remove();bubbles.delete(id)}
 for(const el of [...chat.children])if(el.tagName!=='ARTICLE')el.remove();
 let cursor=chat.firstChild;
 for(const el of entries){
  if(cursor===el)cursor=cursor.nextSibling;else chat.insertBefore(el,cursor);
  if(el.dataset.mid)visibility.observe(el)
 }
 if(!prepend&&(first||atEnd&&(flags.scroll||rows.at(-1)?.mine)))toEnd();
 else {
  const target55=anchor55&&(bubbles.get(Number(anchor55.dataset.mid))||bubbles.get(anchor55.dataset.mid));
  const dest55=target55?chat.scrollTop+target55.getBoundingClientRect().top-y55:oldTop+(prepend?chat.scrollHeight-oldHeight:0);
  if(Math.abs(chat.scrollTop-dest55)>0.5)chat.scrollTop=dest55;
  atEnd=near();$('jump').hidden=atEnd;
  if(atEnd)bottomUnread=0;
 }
 $('jump').dataset.count=bottomUnread?String(bottomUnread):'';
 if(arrivals56.length&&typeof chat.animate==='function'){
  if(!atEnd){
   if(bottomUnread)$('jump').animate([{scale:'1'},{scale:'1.09',offset:.38},{scale:'1'}],{duration:300,easing:'ease-out'});
  }else{
   const edge=chat.getBoundingClientRect().top;
   const visible=arrivals56.slice(-8).filter(el=>el.getBoundingClientRect().bottom>edge);
   visible.forEach((el,i)=>el.animate([
    {opacity:.15,scale:el.classList.contains('stk')?'.91':'.975',transformOrigin:'left bottom'},
    {opacity:1,scale:'1',transformOrigin:'left bottom'}
   ],{duration:prefs.anim==='Suaves'?360:255,delay:Math.min(420,i*105),fill:'backwards',easing:'cubic-bezier(.19,.78,.26,1)'}))
  }
 }
 requestAnimationFrame(visibleNow)
}
function format(a,body){
 const pattern=/(https?:\/\/[^\s<>"\x60]+|\*\*[^*]+\*\*|\x60[^\x60]+\x60|@[\p{L}\d_]+)/giu;
 const text=node('span','messageBody');
 let card=null;
 for(let part of body.split(pattern)){
  if(/^https?:\/\//i.test(part)){
    const clean=part.replace(/[.,;!?)\]]+$/,'');
    try{
     const u=new URL(clean);
     const link=node('a','',clean);link.href=u.href;link.target='_blank';link.rel='noopener noreferrer';text.append(link,part.slice(clean.length));
     const video=youtubeLink48(clean);
     if(!card){
      card=node('a','linkCard');card.href=u.href;card.rel=link.rel;card.target=link.target;
      card.append(node('b','',video?(video.vertical?'YouTube Shorts':'YouTube'):u.hostname),node('small','',video?'Assistir aqui':u.pathname.slice(0,65)));
     }
    }catch{text.append(part)}
  }else if(part.startsWith('**'))text.append(node('strong','',part.slice(2,-2)));
  else if(part.startsWith('\x60'))text.append(node('code','',part.slice(1,-1)));
  else if(part.startsWith('@'))text.append(node('b','accent',part));
  else text.append(part)
 }
 a.append(text);if(card)a.append(card)
}
function pollBubble(a,m){
 const p=m.poll||JSON.parse(m.body),v=JSON.parse(m.votes||'[]');
 const box=node('div','poll');box.append(node('b','',p.question));
 p.options.forEach((choice,i)=>{
  const votes=v.filter(x=>x.choice===i),b=btn(choice,()=>send('vote',{id:m.id,choice:i}));
  b.disabled=!!m.status;b.setAttribute('aria-pressed',String(votes.some(v=>v.mine)));
  b.style.setProperty('--fraction',(100*votes.length/Math.max(1,v.length))+'%');b.append(node('small','',String(votes.length)));box.append(b);
 });
 box.append(node('small','',v.length===1?'1 voto':v.length+' votos'));a.append(box)
}
function bubble(m,grouped,old){
 const a=node('article');if(!m.status)a.dataset.mid=m.id;
 if(m.mine)a.classList.add('mine');if(grouped)a.classList.add('grouped');
 if(m.ai)a.classList.add('bot');
 const av=node('span','miniAvatar',m.author[0]?.toUpperCase()||'?');
 if(m.ai)av.innerHTML=glyph(paths.star);
 a.append(av,node('small','',m.author+(m.ai&&!/ AI$/.test(m.author)?' · IA':'')));
 if(m.reply_to){
  const q=node('div','quote'),parent=messages.get(m.reply_to);
  const deleted=hiddenMessages().includes(m.reply_to)||m.reply_kind==='deleted';
  q.append(node('b','',deleted?'Mensagem apagada':m.reply_author||parent?.author||'Resposta'),
   node('span','',deleted?'':(m.reply_body!==m.reply_kind&&m.reply_body)||labels[m.reply_kind]||m.reply_body||(parent?excerpt(parent):'')));
  q.onclick=()=>goTo(m.reply_to);a.append(q)
 }
 if(m.kind==='text'){
  if(/^YT_VIDEO:[\w-]{11}$/.test(m.body))a.append(btn('▶ Assistir aqui',()=>openYT(m.body.slice(9)),'video'));
  else format(a,m.body)
 }else if(m.kind==='deleted'){a.append(node('em','','Mensagem apagada'));old?.querySelector('audio,video')?.pause()}
 else if(m.kind==='poll')pollBubble(a,m);
 else{
  if(m.kind==='sticker')a.classList.add('stk');
  const slot=old?.querySelector('.media')||node('div','media '+m.kind);
  a.append(slot);if(m.caption)format(a,m.caption);
  if(!slot.childElementCount){
   if(m.body)paintMedia(slot,m,m);
   else if(loaded.has(m.id))paintMedia(slot,m,loaded.get(m.id));
   else mediaObserver.observe(a)
  }
 }
 if(m.kind!=='deleted'){
  const rx=JSON.parse(m.reactions||'[]');
  const line=node('div','rx');
  for(const emoji of new Set(rx.map(x=>x.emoji))){
   const list=rx.filter(x=>x.emoji===emoji),own=list.some(x=>x.mine);
   line.append(btn(emoji+(list.length>1?' '+list.length:''),()=>react(m,emoji),own?'chosen':''))
  }
  if(line.childElementCount)a.append(line);
 }
 const actions=node('div','actions');
 if(!m.status&&m.kind!=='deleted'){
  const rep=withIcon(btn('',()=>chooseReply(m)),'reply');rep.setAttribute('aria-label','Responder');actions.append(rep)
 }
 if(m.edited&&m.kind!=='deleted')actions.append(node('span','edited','editada'));
 actions.append(node('span','time',hour(m.created)));
 if(m.status==='failed'){
  actions.append(btn('Falhou · reenviar',()=>submitPending(m),'retry'),btn('×',()=>{pending.delete(m.id);repaint()},'retry'))
 }else if(m.mine&&m.kind!=='deleted')actions.append(tick(m));
 a.append(actions);
 if(!m.status)gesture(a,m);
 return a
}
function react(m,emoji){
 buzz();send('react',{id:m.id,emoji:JSON.parse(m.reactions||'[]').some(r=>r.emoji===emoji&&r.mine)?'':emoji})
}
function messageOptions(m){
 if($('messageMenu').open)return;
 selectedMessage=m;configureMenu(m);
 const close=()=>$('messageMenu').close(),tools=$('contextTools'),bar=$('reactionBar');
 tools.replaceChildren();bar.replaceChildren();bar.hidden=m.kind==='deleted';
 const option=(label,fn,key)=>tools.append(withIcon(btn(label,()=>{close();fn()}),key));
 if(m.kind!=='deleted'){
  for(const emo of ['❤️','😂','😮','😢','🔥','👍'])bar.append(btn(emo,()=>{close();react(m,emo)}));
  if(['image','sticker'].includes(m.kind)){
   if(ai.vision)option('Perguntar à Letícia',async()=>{
    try{
     const {body}=await getMedia(m);
     
     $('visionPreview').src=body;$('visionText').value='';$('vision').showModal()
    }catch{toast('Imagem indisponível.')}
   },'star');
   option('Criar figurinha com esta imagem',async()=>{try{editExisting(await getMedia(m))}catch{toast('Imagem indisponível.')}},'media')
  }
  if(m.kind==='audio')option('Transcrever áudio',()=>transcribe51(m.id),'sound');
  if(m.kind==='text'&&m.ai)option(speaking51?'Parar leitura':'Ouvir resposta',()=>say51(m.body),'sound');
  if(m.caption)option('Copiar legenda',()=>navigator.clipboard.writeText(m.caption),'chats');
  if(m.ai&&m.my_question&&m.kind==='text')option('Pedir outra resposta',async()=>{
    const photo=m.reply_kind==='image';
    if(photo&&!await ask('Reenviar a imagem para a Groq responder de novo?'))return;
    send('retry_ai',{id:m.id,vision:photo})
  },'star');
  const fav=loadJSON(itemKey('favorites'),[]),has=fav.includes(m.id);
  option(has?'Remover dos favoritos':'Favoritar',()=>{safeSet(itemKey('favorites'),has?fav.filter(id=>id!==m.id):[m.id,...fav]);toast(has?'Removida dos favoritos':'Salva nos favoritos')},'save');
  option(pin?.id===m.id?'Desafixar':'Fixar na sala',()=>send('pin',{id:m.id,remove:pin?.id===m.id}),'pin')
 }
 $('messageMenu').showModal()
}
$('askImage').onclick=async()=>{
 const im=$('visionPreview'),seq=epoch,mid=selectedMessage.id;
 $('askImage').disabled=true;
 try{
  await im.decode();
  if(seq!==epoch||!$('vision').open)return;
  const canvas=node('canvas'),scale=Math.min(1200/Math.max(im.naturalWidth,im.naturalHeight),2);
  canvas.width=Math.max(1,Math.round(im.naturalWidth*scale));canvas.height=Math.max(1,Math.round(im.naturalHeight*scale));
  const g=canvas.getContext('2d');g.fillStyle='white';g.fillRect(0,0,canvas.width,canvas.height);
  g.drawImage(im,0,0,canvas.width,canvas.height);
  let frame=canvas.toDataURL('image/jpeg',.87);if(frame.length>890000)frame=canvas.toDataURL('image/jpeg',.58);
  if(frame.length>900000||frame==='data:,')throw Error();
  if($('vision').dataset.draft===input.value.trim()){input.value='';saveDraft()}$('vision').close();
  send('send',{kind:'text',vision:true,frame,reply_to:mid,body:'@'+ai.name+' '+($('visionText').value.trim()||'O que tem nessa foto?')})
 }catch{toast('Não consegui preparar a imagem. Tente outra foto.')}finally{$('askImage').disabled=false}
};
$('vision').onclose=()=>{delete $('vision').dataset.draft;$('visionPreview').removeAttribute('src')};
$('moreOpen').onclick=()=>$('more').showModal();
for(const [label,key,fn] of [
 ['Pesquisar mensagens','search',()=>openArchive('Pesquisar')],
 ['Favoritos','save',()=>openArchive('Favoritos')],
 ['Mídias da sala','media',()=>openArchive('Mídias')],
 ['Criar enquete','poll',openPoll],
 ['Nome, foto e papel de parede','layout',()=>heading.click()],
 ['Configurar Letícia','star',()=>$('aiOpen').click()],
 ['Minhas preferências','tune',()=>$('navYou').click()]
])$('moreTools').append(withIcon(btn(label,()=>{$('more').close();fn()},'row'),key));
for(const [id,title] of [['invite','Convidar pessoas'],['notify','Notificações']]){
 const b=$(id);b.className='row';b.append(title);b.addEventListener('click',()=>$('more').close(),true)
}
function openPoll(){
 $('question').value='';$('choices').replaceChildren();addOption();addOption();$('pollSheet').showModal()
}
function addOption(){
 const count=$('choices').children.length;if(count>=6)return;
 const opt=node('input');opt.maxLength=80;opt.placeholder='Opção '+(count+1);$('choices').append(opt);$('addOption').hidden=count>=5
}
$('addOption').onclick=addOption;
$('pollSend').onclick=()=>{
 const question=$('question').value.trim(),options=[...$('choices').children].map(x=>x.value.trim()).filter(Boolean);
 if(!question||options.length<2||new Set(options).size!==options.length)return toast('Preencha a pergunta e pelo menos duas opções diferentes.');
 $('pollSheet').close();send('send',{kind:'poll',poll:{question,options}})
};
function openArchive(mode,id){
 const box=$('hits'),fav=loadJSON(itemKey('favorites'),[]),s=$('searchText'),more=$('loadHits');
 let delay,offset=0,before;
 $('archiveTitle').textContent=mode;s.value='';s.hidden=mode!=='Pesquisar';$('archive').showModal();
 async function fill(reset){
  const seq=++historySeq,current=epoch;
  if(reset){box.replaceChildren();before=undefined;offset=0}
  more.hidden=true;
  if(!s.hidden&&!s.value.trim()){box.textContent='Digite um trecho da conversa.';return}
  try{
   const favorites=mode==='Favoritos';
   const d=favorites?{messages:(await Promise.all(fav.slice(offset,offset+8).map(id=>call('sync',{id})))).flatMap(r=>r.messages),more:offset+8<fav.length}:await call('sync',{gallery:mode==='Mídias',search:s.value,id,before});
   if(seq!==historySeq||epoch!==current)return;
   offset+=8;before=d.messages[0]?.id;more.hidden=!d.more;
   for(const m of (favorites?d.messages:d.messages.reverse())){
    if(hiddenMessages().includes(m.id)||m.kind==='deleted')continue;
    const a=node('div','hit');
    a.append(node('small','',m.author+' · '+day(m.created)+' '+hour(m.created)));
    if(['audio','sticker','image','video','file'].includes(m.kind)){
     const slot=node('div','media '+m.kind);a.append(slot);if(m.caption)format(a,m.caption);if(m.caption)a.append(node('div','',m.caption));archiveObserver.observe(slot);slot.message=m
    }else a.append(node('div','',excerpt(m).slice(0,400)));
    if(!id)a.append(btn('Ir à mensagem',()=>{$('archive').close();goTo(m.id)}));
    box.append(a)
   }
   if(!box.childElementCount)box.textContent='Nada por aqui ainda.'
  }catch{toast('Não consegui abrir a busca.')}
 }
 s.oninput=()=>{clearTimeout(delay);delay=setTimeout(()=>fill(true),340)};more.onclick=()=>fill(false);
 $('archive').onclose=()=>{historySeq++;clearTimeout(delay);archiveObserver.disconnect();box.replaceChildren()};fill(true)
}
const archiveObserver=new IntersectionObserver(list=>list.forEach(e=>{if(e.isIntersecting){archiveObserver.unobserve(e.target);loadMedia(e.target,e.target.message)}}));
const mediaObserver=new IntersectionObserver(list=>list.forEach(e=>{
 if(!e.isIntersecting)return;mediaObserver.unobserve(e.target);
 const m=messages.get(+e.target.dataset.mid),slot=e.target.querySelector('.media');
 if(m&&slot)loadMedia(slot,m)
}),{root:chat,rootMargin:'250px'});
async function getMedia(m){
 if(loaded.has(m.id))return loaded.get(m.id);
 if(m.ai&&Number.isInteger(m.art50)&&m.art50>=0&&m.art50<100){try{return await designData(m.art50)}catch{}}
 const current=epoch,result=await call('media',{id:m.id});
 if(epoch!==current||messages.get(m.id)?.kind==='deleted')throw Error();
 if(result.effect)result.effect=JSON.parse(result.effect);
 loaded.set(m.id,result);if(loaded.size>36)loaded.delete(loaded.keys().next().value);return result
}
async function loadMedia(el,m){
 try{paintMedia(el,m,await getMedia(m))}catch{el.replaceChildren(btn('Carregar de novo',()=>loadMedia(el,m)))}
}
function paintMedia(el,m,data){
 el.replaceChildren();
 if(m.kind==='file')return download51(el,m,data.body);
 if(m.kind==='sticker')return showSticker(el,data);
 if(m.kind==='audio'){const au=new Audio();au.src=data.body;el.append(audioPlayer(au));return}
 if(m.kind==='video'){const v=node('video');v.onplay=()=>document.querySelectorAll('article video,article audio').forEach(el=>{if(el!==v)el.pause()});v.controls=v.playsInline=true;v.preload='metadata';v.src=data.body;el.append(v);return}
 const im=new Image();im.alt='Foto';im.src=data.body;im.onclick=()=>{$('large').src=im.src;$('view').showModal()};el.append(im)
}
function speedControl(el,au){
 const speed=btn('1×',()=>{au.playbackRate=au.playbackRate===1?1.5:au.playbackRate===1.5?2:1;speed.textContent=au.playbackRate+'×'},'speed');
 el.append(speed)
}
$('zoomButton').onclick=()=>{$('zoomButton').textContent=$('zoom').classList.toggle('large')?'Reduzir':'Ampliar'};
$('large').ondblclick=$('zoomButton').onclick;
$('view').onclose=()=>{$('large').removeAttribute('src');$('zoom').classList.remove('large');$('zoomButton').textContent='Ampliar'};
async function photoData(file,url){
 if(prefs.quality==='Original'&&file.size<664000&&/image\/(jpeg|png|webp|gif)/.test(file.type))return readBlob(file);
 if(prefs.quality==='Original')toast('A foto excede o limite ou o formato aceito. Vou ajustar antes da prévia.');
 const im=new Image();im.src=url;await im.decode();
 const max=flags.eco||prefs.quality==='Econômica'?720:prefs.quality==='Automática'?1280:2048;
 const c=node('canvas');let scale=Math.min(1,max/Math.max(im.width,im.height));
 for(const quality of [.85,.72,.58,.5]){
  c.width=Math.max(1,Math.floor(im.width*scale));c.height=Math.max(1,Math.floor(im.height*scale));
  c.getContext('2d').drawImage(im,0,0,c.width,c.height);
  const data=c.toDataURL('image/jpeg',quality);if(data.length<900000)return data;scale*=.84
 }
 throw Error('Foto grande demais.')
}
