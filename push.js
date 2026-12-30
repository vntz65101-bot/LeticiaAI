'use strict';
const notifications=node('dialog','sheet');notifications.id='alerts';document.body.append(notifications);
const notifyOut=node('p'),notifyList=node('div','grp');
notifications.innerHTML='<div class="sh"><span></span><h3>Notificações</h3><button class="lk">Fechar</button></div>';
notifications.querySelector('button').onclick=()=>notifications.close();notifications.append(notifyList,notifyOut);
const pushAvailable=()=>('serviceWorker' in navigator&&'PushManager' in window&&'Notification' in window);
async function pushReg(){
 if(!pushAvailable())throw Error('No iPhone, use Compartilhar → Adicionar à Tela de Início e abra pelo ícone. No Android, abra no Chrome.');
 await navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'});return navigator.serviceWorker.ready
}
async function subFor(id,enable){
 const reg=await pushReg();let sub=await reg.pushManager.getSubscription();
 if(!enable)return sub;
 const {key}=await call('push_key',{room:id});
 const bytes=decodeKey(key),old=sub?.options?.applicationServerKey;
 if(old&&String(new Uint8Array(old))!==String(bytes)){await sub.unsubscribe();sub=null}
 if(!sub)sub=await reg.pushManager.subscribe({userVisibleOnly:true,applicationServerKey:bytes});
 const cache=await caches.open('alerts50'),device=localStorage.leticiaDevice||(localStorage.leticiaDevice=random());
 await cache.put(reg.scope+'device',new Response(device));
 const r=rooms[id];if(!r)return;
 await call('push_add',{room:id,endpoint:sub.endpoint,device,preview:!!r.previewPush,vibrate:r.vibrate!==false});return sub
}
async function muteRoom(id){
 const sub=await subFor(id,false);if(sub)await call('push_remove',{room:id,endpoint:sub.endpoint})
}
function pushFailure(d){
 const code=d.diagnostics?.[0];
 if(d.attempted===0)return 'Este aparelho não foi encontrado na conversa. Ative novamente.';
 if([404,410].includes(code))return 'Inscrição expirada ('+code+'). Toque em Renovar inscrição.';
 if([401,403].includes(code)||code==='assinatura')return 'Falha na assinatura do servidor ('+code+'). Confira as chaves VAPID no Worker.';
 if(code===429)return 'Muitos testes. Aguarde alguns minutos.';
 if(code==='tempo')return 'O serviço de entrega demorou mais de 10 segundos. Tente de novo em instantes.';
 if(code==='rede')return 'O Worker não conseguiu conectar ao serviço de entrega. Tente de novo em instantes.';
 return code?'O serviço recusou o envio (HTTP '+code+').':'Sem confirmação do servidor. Tente novamente.';
}
function alertPage(id){
 if(!id||!rooms[id])return toast('Entre numa conversa primeiro.');
 const r=rooms[id];notifyList.replaceChildren();notifyOut.textContent='As prévias ficam ocultas por padrão. No iPhone, abra pela Tela de Início.';
 const update=fn=>async()=>{
  try{notifyOut.textContent='Conferindo…';await fn()}catch(e){notifyOut.textContent=e.name==='NotAllowedError'?'Permita notificações nos ajustes do aparelho.':e.message}
 };
 const title=node('b','row',r.title),activate=btn(r.push?'Silenciar conversa':'Ativar nesta conversa',update(async()=>{
  if(!r.push){
   if(!pushAvailable())return pushReg();
   if(await Notification.requestPermission()!=='granted')throw Error('Permissão não concedida.');
   await subFor(id,true)
  }else await muteRoom(id);
  r.push=!r.push;persistRooms();alertPage(id);notifyOut.textContent=r.push?'Ativadas neste aparelho.':'Silenciada.'
 }),'row accent');
 notifyList.append(title,activate);
 for(const [key,label,def] of [['previewPush','Mostrar remetente e texto',false],['vibrate','Vibrar se compatível',true]]){
  const sw=toggle(r[key]??def,v=>update(async()=>{r[key]=v;persistRooms();if(r.push)await subFor(id,true);notifyOut.textContent='Preferências salvas.'})());notifyList.append(row(label,sw))
 }
 notifyList.append(btn('Testar neste aparelho',update(async()=>{
  if(!r.push)throw Error('Ative as notificações primeiro.');
  const sub=await subFor(id,true),d=await call('push_test',{room:id,endpoint:sub.endpoint});
  notifyOut.textContent=d.accepted?'O serviço aceitou o teste. Confira a central de notificações.':pushFailure(d);
  renew.hidden=![404,410].includes(d.diagnostics?.[0])
 }),'row'));
 const renew=btn('Renovar inscrição',update(async()=>{
  const old=await subFor(id,false);
  if(old)await old.unsubscribe();
  await subFor(id,true);
  for(const [other,saved] of Object.entries(rooms))if(other!==id&&saved.push)await subFor(other,true);
  renew.hidden=true;notifyOut.textContent='Inscrição renovada. Teste novamente.'
 }),'row accent');
 renew.hidden=true;notifyList.append(renew);
 notifyList.append(btn('Testar só a exibição local',update(async()=>{
  const reg=await pushReg();
  if(Notification.permission!=='granted')throw Error('Permita notificações nos ajustes do aparelho.');
  await reg.showNotification('Letícia AI',{body:'Teste local de notificação',tag:'leticia-local',icon:'./icon.png'});
  notifyOut.textContent='Teste local solicitado. Confira a central de notificações. Este teste não verifica a entrega pelo servidor.'
 }),'row'));
 if(!notifications.open)notifications.showModal()
}
bell.onclick=()=>alertPage(room);
$('testPush48').textContent='Notificações e teste';$('testPush48').onclick=()=>alertPage(room||localStorage.leticia4room||Object.keys(rooms)[0]);
function jump50(id){
 if(!id||!rooms[id]||room===id)return;
 if(room)showRooms();if(page.open)page.close();$('code').value=id;start(false)
}
async function launchPush(){
 if(!('serviceWorker' in navigator))return;
 navigator.serviceWorker.addEventListener('message',e=>jump50(e.data?.openRoom));
 try{
  const reg=await pushReg(),cache=await caches.open('alerts50'),target=await (await cache.match(reg.scope+'jump'))?.json();
  if(target){await cache.delete(reg.scope+'jump');if(Date.now()-target.ts<60000)jump50(target.room)}
  if(Notification.permission!=='granted')return;
  for(const [id,r] of Object.entries(rooms))if(r.push)await subFor(id,true)
 }catch{}
}

