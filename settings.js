'use strict';
const appVersion=document.title.split(' ').pop();document.querySelector('main>header').dataset.version=appVersion;
const node=(tag,cls='',txt='')=>{const n=document.createElement(tag);n.className=cls;n.textContent=txt;return n};
const btn=(title,fn,cls='')=>{const b=node('button',cls,title);b.type='button';b.onclick=fn;return b};
const glyph=d=>'<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+d+'"/></svg>';
const paths={
  star:'M10 3q1.5 7.5 8 9-6.5 1.5-8 9-1.5-7.5-8-9 6.5-1.5 8-9zM19 3v5m-2.5-2.5h5M19 16v4m-2-2h4',
  more:'M5 12h.1M12 12h.1M19 12h.1',down:'m6 9 6 6 6-6',plus:'M12 5v14M5 12h14',
  search:'M18 10a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0zm-2 6 5 5',
  save:'M6 4h12v17l-6-4-6 4z',pin:'m14 3 7 7-4 1-4 4-1 4-7-7 4-1 4-4zM9 15l-6 6',
  reply:'M10 6 4 12l6 6m-5-6h10q5 0 5 6',
  chats:'M21 11.5a9 8.5 0 0 1-13 7.7L3 21l1.1-5a9 8.5 0 1 1 16.9-4.5ZM8 10h8m-8 4h5',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21c0-8 16-8 16 0',
  poll:'M5 20V9m7 11V4m7 16v-7',layout:'M4 4h16v16H4zM4 10h16M10 10v10',
  sound:'M4 10h4l5-5v14l-5-5H4zm13-2q4 4 0 8',mute:'M4 10h4l5-5v14l-5-5H4zm12 0 5 5m0-5-5 5',
  shield:'M12 3 4 6v5q0 7 8 10 8-3 8-10V6zM9 12l2 2 4-5',speed:'M3 17a10 10 0 1 1 18 0zm9-4 5-5',
  media:'M4 5h16v15H4zm0 12 5-6 4 4 2-2 5 5M15 9h1',
  tune:'M4 7h7m5 0h4M4 17h4m5 0h7M11 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0ZM8 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0Z'
};
function withIcon(b,key){b.insertAdjacentHTML('afterbegin',glyph(paths[key]));return b}
for(const [id,key] of Object.entries({aiOpen:'star',moreOpen:'more',jump:'down',topNew:'plus'}))withIcon($(id),key);
document.querySelectorAll('[data-close]').forEach(b=>b.onclick=()=>b.closest('dialog').close());
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d)return;
  const r=d.getBoundingClientRect();
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)d.close();
}));
$('topNew').onclick=()=>$('addRoom').click();
const defaults={tone51:'Desligado',entryMotion:'Automático',scene:'Supernova',indicator:'Buraco negro',receipt:'Órbitas',theme:'Escuro',accent:'#9674ed',font:16,glass:40,quality:'Automática',anim:'Equilibradas',flags:{
 avatars:true,rounded:true,compact:true,wall:true,keyboard:true,swipe:true,double:true,clock:true,scroll:true,
 previews:true,sound:false,haptic:true,autoplay:true,eco:false,fps:false,presence:true,writing:true,read:true,saveDrafts:true
}};
const prefKey='leticia49prefs';
const oldPrefs=loadJSON('leticia48prefs',{}),currentPrefs=loadJSON(prefKey,{});
let prefs={...defaults,...(oldPrefs.accent?{accent:oldPrefs.accent,font:+oldPrefs.font||16,customBG:oldPrefs.bg,anim:oldPrefs.motion===false?'Desligadas':defaults.anim}:{}),...currentPrefs};
let flags=prefs.flags={...defaults.flags,...currentPrefs.flags};
const safeSet=(key,val)=>{try{localStorage.setItem(key,JSON.stringify(val));return true}catch{toast('Sem espaço no aparelho. Libere espaço para salvar.');return false}};
const root=document.documentElement;
const light=matchMedia('(prefers-color-scheme:light)'),reduced=matchMedia('(prefers-reduced-motion:reduce)');
const moves=()=>!reduced.matches&&!flags.eco&&prefs.anim!=='Desligadas';
const buzz=()=>{if(flags.haptic&&!flags.eco)navigator.vibrate?.(12)};
let fpsJob;
function applyPrefs(){
  const mode=prefs.theme==='Sistema'?(light.matches?'Claro':'Escuro'):prefs.theme;
  root.dataset.mode=mode;
  root.style.setProperty('--ac',prefs.accent);
  const [r,g,b]=prefs.accent.slice(1).match(/../g).map(v=>parseInt(v,16));
  root.style.setProperty('--on',r*.3+g*.59+b*.11>132?'#100b1c':'white');
  root.style.setProperty('--size',prefs.font+'px');
  root.style.setProperty('--opacity',(100-prefs.glass*.34)+'%');
  root.style.setProperty('--blur',flags.eco?'0px':prefs.glass*.45+'px');
  root.style.setProperty('--duration',prefs.anim==='Suaves'?'360ms':'225ms');
  if(mode==='Escuro'&&prefs.customBG)root.style.setProperty('--bg',prefs.customBG);else root.style.removeProperty('--bg');
  root.classList.toggle('ambient51',!!flags.ambient&&moves());
  for(const key of ['avatars','rounded','compact','clock','previews','eco'])root.classList.toggle(key,!!flags[key]);
  root.classList.toggle('noMotion48',!moves());
  document.querySelector('meta[name="theme-color"]').content=getComputedStyle(root).getPropertyValue('--bg').trim();
  wallpaper();
  cancelAnimationFrame(fpsJob);
  $('perf').hidden=!flags.fps;
  if(flags.fps){let start=performance.now(),frames=0;const measure=t=>{frames++;if(t-start>=650){$('perf').textContent=Math.round(frames*1000/(t-start))+' FPS';frames=0;start=t}fpsJob=requestAnimationFrame(measure)};fpsJob=requestAnimationFrame(measure)}
}
function wallpaper(){
  const bg=flags.wall&&rooms[room]?.wall;
  $('chat').style.backgroundImage=bg?'linear-gradient(#100e193d,#100e193d),url("'+bg+'")':'';
}
const prevHeading=setHeading;
setHeading=()=>{prevHeading();wallpaper()};
light.addEventListener('change',applyPrefs);reduced.addEventListener('change',applyPrefs);
function row(title,input){const el=node('label','row',title);el.append(input);return el}
function toggle(value,onChange){
 const input=node('input','sw');input.type='checkbox';input.checked=value;
 input.onchange=()=>onChange(input.checked);return input;
}
function buildSettings(){
 const box=$('preferencesContent');box.replaceChildren();
 const profile=node('div','profile'),ava=node('span','brand');ava.innerHTML=glyph(paths.star);
 const bio=node('div');bio.append(node('b','',$('name').value||'Você'),node('small','','Letícia AI  ·  '+appVersion));profile.append(ava,bio);box.append(profile);
 if(room)box.append(withIcon(btn('Personalizar esta conversa',()=>{$('preferences').close();heading.click()},'wide'),'layout'));
 const save=()=>{safeSet(prefKey,prefs);applyPrefs()};
 const menus=[
 ['Aparência','layout',{theme:['Tema','Escuro','Claro','AMOLED','Sistema'],accent:['Cor principal','color'],font:['Tamanho do texto',12,24],glass:['Transparência',0,100],avatars:'Avatares nas mensagens',rounded:'Balões arredondados',compact:'Modo compacto',wall:'Papel de parede por conversa'}],
 ['Movimento e vistos','star',{ambient:'Luz em movimento no fundo',scene:['Entrada na conversa','Supernova','Buraco negro','Aleatória','Desligada'],entryMotion:['Animação de entrada','Automático','Sempre animar','Reduzida'],indicator:['Digitando','Buraco negro','Três pontos'],receipt:['Confirmações','Órbitas','Clássicas']}],
 ['Conversa','chats',{keyboard:'Manter teclado ao enviar',swipe:'Deslizar para responder',double:'Dois toques para reagir',clock:'Horário das mensagens',scroll:'Acompanhar novas mensagens',previews:'Mostrar cartões de links',saveDrafts:'Salvar rascunhos'}],
 ['Fotos e figurinhas','media',{quality:['Qualidade','Automática','Econômica','HD','Original'],autoplay:'Animar figurinhas automaticamente'}],
 ['Áudio e toque','sound',{tone51:['Som de envio','Desligado','Gota','Sino'],readAloud:'Ler respostas da Letícia em voz alta',sound:'Som nas figurinhas ao tocar',haptic:'Vibrar ao responder, se disponível'}],
 ['Desempenho','speed',{anim:['Animações','Equilibradas','Suaves','Desligadas'],eco:'Batata Suprema · economizar bateria',fps:'Mostrar FPS'}],
 ['Privacidade','shield',{presence:'Mostrar quando estou online',writing:'Mostrar quando estou digitando',read:'Enviar confirmação de leitura'}]
 ];
 for(const [title,key,fields] of menus){
   const d=node('details'),summary=withIcon(node('summary','',title),key);d.append(summary);
   const group=node('div','grp');
   for(const [k,desc] of Object.entries(fields)){
    if(typeof desc==='string'){
      const sw=toggle(flags[k],v=>{flags[k]=v;save();if(room)onPref(k)});sw.id='pref-'+k;group.append(row(desc,sw));continue;
    }
    const [label,...opts]=desc;
    const range=typeof opts[0]==='number',input=node(range||opts[0]==='color'?'input':'select');
    if(range){input.type='range';input.min=opts[0];input.max=opts[1]}
    else if(opts[0]==='color')input.type='color';
    else for(const v of opts)input.add(new Option(v,v));
    input.id='pref-'+k;input.value=prefs[k];const line=row(label,input);
    const update=()=>{if(range)line.firstChild.textContent=label+' · '+prefs[k]+(k==='glass'?'%':'')};
    input.oninput=()=>{prefs[k]=range?Number(input.value):input.value;update();save();refreshOrbits()};update();group.append(line)
   }
   if(fields.entryMotion){
    const hint=node('p','', 'Para ver as estrelas se chocarem mesmo com movimento reduzido, escolha Supernova e Sempre animar.');
    hint.style.cssText='margin:12px 16px;font-size:13px;line-height:1.45;opacity:.8';group.append(hint)
   }
   d.append(group);box.append(d);
 }
 backupPanel(box);
 box.append(btn('Restaurar preferências',async()=>{
 if(!await ask('Voltar às preferências padrão deste aparelho?'))return;
 prefs={...defaults,flags:{...defaults.flags}};flags=prefs.flags;save();buildSettings();if(room)onPref('all')
 },'wide'))
}
$('navYou').onclick=()=>{buildSettings();$('preferences').showModal()};
applyPrefs();

const aiDefaults={name:'Letícia AI',style:'Sarcástica',humor:100,size:'Curtas',freq:'Ocasionalmente',capacidades:[true,true,true,true,true],vision:true,instrucoes:'Entenda nossas zoeiras, use gírias brasileiras e não seja formal demais.'};
let ai={...aiDefaults},manager=false,revision=0;
let editing,editRevision;
function example(){
 $('humorValue').textContent=$('humor').value+'%';
 $('previewName').textContent=$('aiName').value||'Letícia AI';
 $('example').textContent=+$('humor').value<20?'Entendi. Vamos resolver isso juntos.':({
 'Memeira':'Eu tentando entender o plano depois do terceiro áudio 🤡',
 'Amigável':'Bora! Tô aqui pra ajudar vocês 💜','Sarcástica':'Nossa, que ideia ótima. O que poderia dar errado? kkk',
 'Inteligente e séria':'Vamos por partes. O que vocês já tentaram?',
 'Caos controlado':'Eu piscando e vocês já abriram uma investigação kkkkk',
 'Personalizada':$('instructions').value||'Defina o tom nas instruções acima.'
 })[editing.style];
}
const models54=[
 ['openai/gpt-oss-120b','GPT-OSS 120B','Padrão','Para explicar assuntos, comparar opções e resolver dúvidas com várias etapas.'],
 ['qwen/qwen3.8-27b','Qwen 3.8 27B','Texto e fotos','Para testar outro jeito de conversar em português, analisar fotos e ler textos em prints. Em prévia na Groq.'],
 ['openai/gpt-oss-20b','GPT-OSS 20B','Rápido','Para o papo do dia a dia e perguntas simples quando a prioridade é responder rápido.']
];
function selectModel54(id){
 editing.model=models54.some(x=>x[0]===id)?id:models54[0][0];
 for(const b of $('modelList54').children)b.setAttribute('aria-pressed',String(b.dataset.model===editing.model))
}
for(const [id,name,tag,desc] of models54){
 const card=btn('',()=>selectModel54(id),'model54');
 card.type='button';card.dataset.model=id;
 card.append(node('b','',name),node('small','',tag),node('span','',desc));
 $('modelList54').append(card)
}
function aiForm(c){
 editing=structuredClone(c);selectModel54(c.model);$('memory51').value=c.memory||'';
 $('aiName').value=c.name;$('humor').value=c.humor;$('frequency').value=c.freq;$('instructions').value=c.instrucoes;
 const options=(target,field,arr)=>{
  const list=$(target);list.replaceChildren();
  for(const opt of arr){
   const b=btn(opt,()=>{editing[field]=opt;options(target,field,arr);example()});
   b.setAttribute('aria-pressed',String(opt===editing[field]));list.append(b)
  }
 };
 options('personalities','style',['Memeira','Amigável','Sarcástica','Inteligente e séria','Caos controlado','Personalizada']);
 options('lengths','size',['Curtas','Médias','Longas']);
 $('capabilities').replaceChildren(...['Memes e figurinhas','GIFs','Pesquisar na internet','Lembrar contexto da sala','Entender gírias e brincadeiras','Ler imagens quando solicitada'].map((t,i)=>row(t,toggle(i===5?editing.vision:editing.capacidades[i],v=>{if(i===5)editing.vision=v;else editing.capacidades[i]=v}))));
 example()
}
for(const id of ['aiName','instructions','humor'])$(id).oninput=example;
document.querySelector('#aiSheet .brand').innerHTML=glyph(paths.star);
$('aiOpen').onclick=()=>{
 editRevision=revision;aiForm(ai);$('aiFields').disabled=!manager;$('aiSave').hidden=!manager;
 $('aiNote').textContent=manager?'As mudanças valem para toda a sala.':'Só o responsável pela sala pode editar.';
 $('aiSheet').showModal();$('aiSheet').scrollTop=0;
};
$('restoreAI').onclick=()=>aiForm(aiDefaults);
$('aiSave').onclick=async()=>{
 Object.assign(editing,{memory:$('memory51').value.trim(),name:$('aiName').value.trim(),humor:+$('humor').value,freq:$('frequency').value,instrucoes:$('instructions').value.trim()});
 if(!/^[\p{L}\p{M}\d ._-]{1,30}$/u.test(editing.name))return toast('Use letras ou números no nome da IA.');
 $('aiSave').disabled=true;
 try{
   const d=await call('configure',{config:editing,revision:editRevision});
   ai=d.config;revision=d.revision;$('aiSheet').close();toast('Preferências salvas nesta conversa.');sync()
 }catch(e){toast(e.message)}finally{$('aiSave').disabled=false}
};
