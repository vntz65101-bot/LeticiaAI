'use strict';
const api='https://leticiaia.vntz0073.workers.dev/',base=self.registration.scope;
self.addEventListener('install',e=>e.waitUntil(self.skipWaiting()));
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('push',e=>e.waitUntil((async()=>{
 let events=[];
 try{
  const sub=await self.registration.pushManager.getSubscription(),cache=await caches.open('alerts50'),device=await (await cache.match(base+'device'))?.text();
  if(sub&&device){
   const res=await fetch(api,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({action:'push_event',endpoint:sub.endpoint,device}),signal:AbortSignal.timeout(3800)});
   if(res.ok)events=(await res.json()).events||[]
  }
 }catch{}
 if(!events.length)events=[{}];
 for(const x of events){
  const tag='leticia-'+(x.room||'notice');
  await self.registration.showNotification(x.author||'Letícia AI',{body:x.body||'Nova atividade na Letícia',icon:base+'icon.png',tag,data:{room:x.room},...(x.vibrate?{vibrate:[100,70,100]}:{})})
 }
})()));
self.addEventListener('notificationclick',e=>{
 e.notification.close();const room=e.notification.data?.room;
 e.waitUntil((async()=>{
  const list=await clients.matchAll({type:'window',includeUncontrolled:true}),win=list.find(w=>w.url.startsWith(base));
  if(win){await win.focus();win.postMessage({openRoom:room});return}
  const cache=await caches.open('alerts50');if(room)await cache.put(base+'jump',new Response(JSON.stringify({room,ts:Date.now()})));
  return clients.openWindow(base)
 })())
});

