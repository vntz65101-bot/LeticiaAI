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


const shell51=["./", "./leticia.css?v=5101", "./nova.css?v=5100", "./base.js?v=5005", "./settings.js?v=5101", "./webp.js?v=5010", "./stickers.js?v=5100", "./chat.js?v=5100", "./orbit.js?v=5100", "./media.js?v=5100", "./gallery.js?v=5005", "./layers.js?v=5010", "./player.js?v=5100", "./push.js?v=5012", "./studio.js?v=5016", "./together.js?v=5100", "./voice.js?v=5100", "./backup.js?v=5100", "./extras.js?v=5100"];

self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open('leticia51-shell');
 await Promise.allSettled(shell51.map(path=>cache.add(new Request(new URL(path,base),{cache:'reload'}))))
})()));
self.addEventListener('fetch',e=>{
 const r=e.request;
 if(r.method!=='GET'||!r.url.startsWith(base))return;
 const u=new URL(r.url),home=r.mode==='navigate'&&[base,base+'index.html'].includes(u.origin+u.pathname);
 if(!home&&!shell51.includes('./'+r.url.slice(base.length)))return;
 e.respondWith((async()=>{
  const cache=await caches.open('leticia51-shell'),key=home?base:r.url;
  if(!home){const hit=await cache.match(key);if(hit)return hit}
  try{const response=await fetch(r);if(response.ok)await cache.put(key,response.clone()).catch(()=>{});return response}
  catch{return await cache.match(key)||Response.error()}
 })())
});
