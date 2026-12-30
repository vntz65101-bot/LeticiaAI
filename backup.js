'use strict';
const backupId=/^[a-f0-9]{64}$/;
function localVault(mode,id,value){
 return new Promise((ok,no)=>{
  const req=indexedDB.open('leticiaHistory51',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('texts');
  req.onerror=()=>no(req.error);
  req.onsuccess=()=>{
   const db=req.result,t=db.transaction('texts',mode==='get'?'readonly':'readwrite'),s=t.objectStore('texts');
   const r=mode==='put'?s.put(value,id):mode==='clear'?s.clear():s[mode](id);
   t.oncomplete=()=>{db.close();ok(r.result)};t.onabort=()=>{db.close();no(t.error)}
  }
 })
}
function archiveRow(m){
 return {id:m.id,author:m.author,created:m.created,text:m.kind==='deleted'?'Mensagem apagada':m.kind==='text'?m.body:[labels[m.kind]||'Anexo',m.caption].filter(Boolean).join(' · ')}
}
function rememberOffline(ms){
 if(!flags.offline51)return;
 const omit=new Set(hiddenMessages());
 localVault('put',room,ms.filter(m=>!omit.has(m.id)).map(archiveRow)).catch(()=>{})
}
async function collectHistory(id,status){
 const list=[],omit=new Set(hidden[id]||[]);let before;
 for(;;){
  const d=await call('sync',{room:id,before,presence:false,snapshot:true});
  if(!d.messages.length)break;
  const next=d.messages[0].id;if(before&&next>=before)throw Error('Histórico interrompido.');
  before=next;
  for(const m of d.messages.slice().reverse())if(!omit.has(m.id))list.push(archiveRow(m));
  status.textContent=rooms[id].title+' · '+list.length+' mensagens';
  if(!d.more)break
 }
 return list.reverse()
}
const vaultBytes=new TextEncoder();
async function backupKey(pass,salt){
 const material=await crypto.subtle.importKey('raw',vaultBytes.encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},material,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])
}
async function makeBackup(pass,status){
 if(pass.length<10)throw Error('Escolha uma senha com 10 ou mais caracteres.');
 const records=[];
 for(const id of Object.keys(rooms)){
  const r=rooms[id];
  const history=await collectHistory(id,status);
  records.push({id,title:r.title,updated:r.updated,wall:r.wall,photo:r.photo,history,favorites:loadJSON(itemKey('favorites',id),[]),hidden:hidden[id]||[]})
 }
 status.textContent='Protegendo as figurinhas e conversas…';
 const stickers=(await storage('getAll')).map(({id,body,created,effect,pack})=>({id,body,created,effect,pack}));
 const size=stickers.reduce((t,x)=>t+x.body.length+(x.effect?.sound?.length||0),0);
 if(size>64000000)throw Error('A coleção passa de 64 MB. O backup foi cancelado para proteger a memória do aparelho.');
 const salt=crypto.getRandomValues(new Uint8Array(16)),iv=crypto.getRandomValues(new Uint8Array(12));
 const key=await backupKey(pass,salt);
 const raw=vaultBytes.encode(JSON.stringify({v:1,records,stickers,name:$('name').value,token}));
 const data=await crypto.subtle.encrypt({name:'AES-GCM',iv},key,raw);
 return new Blob(['LTA1',salt,iv,data],{type:'application/octet-stream'})
}
async function openBackup(file,pass){
 if(!file||file.size>96000000)throw Error('Escolha um backup da Letícia de até 96 MB.');
 const raw=new Uint8Array(await file.arrayBuffer());
 if(new TextDecoder().decode(raw.slice(0,4))!=='LTA1')throw Error('Arquivo de backup inválido.');
 const key=await backupKey(pass,raw.slice(4,20));
 let data;
 try{data=JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:raw.slice(20,32)},key,raw.subarray(32))))}
 catch{throw Error('Senha incorreta ou arquivo danificado.')}
 const image=x=>typeof x==='string'&&x.length<=900000&&/^data:image\/(jpeg|png|webp|gif);base64,[a-zA-Z0-9+/]+=*$/.test(x);
 if(data.v!==1||!backupId.test(data.token)||typeof data.name!=='string'||!Array.isArray(data.stickers)||!Array.isArray(data.records))throw Error('Backup incompatível.');
 for(const r of data.records){
  if(!backupId.test(r.id)||typeof r.title!=='string'||!Array.isArray(r.history)||!Array.isArray(r.hidden)||!Array.isArray(r.favorites)||r.wall&&!image(r.wall)||r.photo&&!image(r.photo))throw Error('Conversa inválida.')
 }
 for(const x of data.stickers)if(!image(x.body)||x.effect&&(!/^data:audio\/(wav|mp4|webm|ogg|mpeg);base64,[a-zA-Z0-9+/]+=*$/.test(x.effect.sound)||x.effect.sound.length>875000||!(x.effect.ms>0&&x.effect.ms<=10000)))throw Error('Figurinha inválida.');
 return data
}
async function mergeBackup(data){
 const empty=!Object.keys(rooms).length,added=[],dest={...rooms},hide={...hidden};
 for(const r of data.records){
  if(dest[r.id])continue;
  dest[r.id]={title:r.title.slice(0,80),updated:Number(r.updated)||Date.now(),photo:r.photo,wall:r.wall,push:false};
  hide[r.id]=r.hidden.filter(Number.isSafeInteger);added.push(r)
 }
 const old=await storage('getAll'),items=[];
 for(const s of data.stickers){
  if(old.some(x=>x.body===s.body&&x.effect?.sound===s.effect?.sound))continue;
  const x={body:s.body,effect:s.effect?{sound:s.effect.sound,ms:Number(s.effect.ms)}:null,id:random(),pack:String(s.pack||'Restauradas').slice(0,40),created:Number(s.created)||Date.now()};
  old.push(x);items.push(x)
 }
 if(items.length){
  const db=await dbStickers();
  try{await new Promise((ok,no)=>{
   const t=db.transaction('stickers','readwrite');t.oncomplete=ok;t.onabort=()=>no(t.error);
   for(const item of items)t.objectStore('stickers').add(item)
  })}finally{db.close()}
 }
 const patch={leticia48rooms:JSON.stringify(dest),leticia48hidden:JSON.stringify(hide)};
 if(empty&&added.length){patch.leticia4token=data.token;patch.leticia4name=data.name.slice(0,30)}
 for(const r of added)patch[itemKey('favorites',r.id)]=JSON.stringify(r.favorites.filter(Number.isSafeInteger));
 const saved=Object.keys(patch).map(k=>[k,localStorage.getItem(k)]);
 try{for(const [k,v] of Object.entries(patch))localStorage.setItem(k,v)}
 catch{for(const [k,v] of saved.reverse())v==null?localStorage.removeItem(k):localStorage.setItem(k,v);throw Error('Sem espaço para conversas. As figurinhas importadas foram mantidas.')}
 rooms=dest;hidden=hide;collection=old;
 if(empty&&added.length){token=data.token;$('name').value=patch.leticia4name}
 renderRooms();
 return added.length+' conversa(s) e '+items.length+' figurinha(s) adicionadas.'
}
function showTexts(list){
 const modal=node('dialog','sheet history51'),cap=node('div','sh'),search=node('input'),byRoom=node('select'),rows=node('div');
 cap.append(node('span'),node('h3','','Histórico'),btn('Fechar',()=>modal.close(),'lk'));
 byRoom.setAttribute('aria-label','Conversa');search.placeholder='Buscar no histórico';search.type='search';
 list.forEach((r,i)=>byRoom.add(new Option(r.title,i)));
 let count;
 function display(reset=true){
  if(reset)count=80;
  const q=search.value.toLowerCase(),all=(list[+byRoom.value]?.history||[]).filter(x=>(x.author+' '+x.text).toLowerCase().includes(q));
  rows.replaceChildren();
  if(all.length>count)rows.append(btn('Mostrar anteriores',()=>{count+=80;display(false)},'wide'));
  if(!all.length)rows.append(node('p','','Nenhuma mensagem.'));
  for(const m of all.slice(-count)){const line=node('p');line.append(node('b','',m.author+' · '+new Date(m.created).toLocaleString('pt-BR')),node('span','',m.text));rows.append(line)}
 }
 byRoom.onchange=search.oninput=()=>display();modal.append(cap,byRoom,search,rows);document.body.append(modal);modal.onclose=()=>modal.remove();display();modal.showModal()
}
function backupPanel(box){
 const d=node('details'),g=node('div','grp vault51'),status=node('p'),pass=node('input'),file=node('input'),link=node('a','wide','Salvar arquivo'),show=btn('Ler histórico do arquivo',()=>showTexts(opened.records),'row');
 let opened,url;
 const manage=fn=>async()=>{
  for(const x of g.querySelectorAll('button,input'))x.disabled=true;
  status.textContent='Preparando…';
  try{await fn()}catch(e){status.textContent=e.message||'Não foi possível concluir.'}
  finally{for(const x of g.querySelectorAll('button,input'))x.disabled=false}
 };
 pass.type='password';pass.autocomplete='new-password';pass.placeholder='Senha do backup · mínimo 10 caracteres';pass.setAttribute('aria-label','Senha do backup');
 file.type='file';file.className='sr';file.id='backupFile';link.hidden=show.hidden=true;
 const restore=btn('Adicionar ao aparelho',manage(async()=>{
  if(!await ask('Importar somente salas e figurinhas que faltam? O histórico salvo fica no arquivo. Num aparelho sem conversas, sua identidade também será restaurada.')){status.textContent='Importação cancelada.';return}
  status.textContent=await mergeBackup(opened)
 }),'row');restore.hidden=true;
 const pick=btn('Abrir arquivo protegido',()=>file.click(),'row');
 file.onchange=manage(async()=>{
  opened=null;restore.hidden=show.hidden=true;
  const f=file.files[0];file.value='';opened=await openBackup(f,pass.value);pass.value='';
  status.textContent=opened.records.length+' conversas · '+opened.stickers.length+' figurinhas. As salas atuais mantêm sua identidade.';
  restore.hidden=show.hidden=false
 });
 const make=btn('Criar backup',manage(async()=>{
  link.hidden=true;if(url)URL.revokeObjectURL(url);
  const blob=await makeBackup(pass.value,status);pass.value='';url=URL.createObjectURL(blob);link.href=url;
  link.download='Leticia-'+new Date().toISOString().slice(0,10)+'.leticia';link.hidden=false;status.textContent='Pronto. Salve o arquivo e guarde a senha separadamente.'
 }),'row');
 page.addEventListener('close',()=>{if(url)URL.revokeObjectURL(url);pass.value='';opened=null},{once:true});
 status.setAttribute('role','status');
 const history=btn('Ler conversas offline',manage(async()=>{
  const list=[];for(const [id,r] of Object.entries(rooms)){const data=await localVault('get',id);if(data?.length)list.push({title:r.title,history:data.filter(m=>!hidden[id]?.includes(m.id))})}
  if(list.length)showTexts(list);status.textContent=list.length?'Histórico local disponível.':'Ative a opção e abra uma conversa com internet.'
 }),'row');
 const clean=btn('Limpar cache de conversas',manage(async()=>{
  await localVault('clear');for(const id of Object.keys(rooms))sessionStorage.removeItem(itemKey('cache',id));
  lastCache='';status.textContent='Cache limpo. Figurinhas e conversas preservadas.'
 }),'row');
 const off=toggle(!!flags.offline51,v=>{flags.offline51=v;safeSet(prefKey,prefs);if(!v)localVault('clear').catch(()=>{})});
 d.append(withIcon(node('summary','','Backup e armazenamento'),'shield'),g);box.append(d);
 g.append(node('h4','','Backup com senha'),node('p','','Inclui acesso às salas, histórico em texto, favoritos e figurinhas com som. Não inclui os demais anexos ou projetos editáveis. Guarde o arquivo em local privado. A senha não pode ser recuperada.'),pass,make,link,pick,file,show,restore,status,node('h4','','Neste aparelho'),row('Guardar as últimas 40 mensagens por sala',off),history,clean,btn('Diagnóstico',()=>{status.textContent='Última sincronização em '+latency51+' ms · '+skips51+' transferências repetidas evitadas · '+loaded.size+' mídias em memória.';status.scrollIntoView({block:'center'})},'row'))
}
