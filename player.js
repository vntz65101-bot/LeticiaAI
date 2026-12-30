'use strict';
const panel=$('videoPanel'),main=document.querySelector('main'),vf=$('videoFrame'),dragBar=$('dragPlayer'),results50=$('ytResults');
const controls=node('div','deck'),look=node('div'),find50=node('input');
look.id='centralSearch';find50.placeholder='Pesquisar ou colar link';find50.enterKeyHint='search';
look.append(find50,btn('Ir',()=>search50YT()));$('videoTabs').after(look);vf.after(controls);
$('tabYT').innerHTML=glyph(icons.videoToggle)+'YouTube<small>Pesquisar vídeos</small>';
$('tabTT').innerHTML=glyph('M9 6l9-4a4 4 0 0 1 3 7l-3 2 2 2a4 4 0 0 1-2 7L7 23a4 4 0 0 1-3-7l3-2-2-2a4 4 0 0 1 4-6M10 9l5 3-5 3z')+'Shorts<small>Surpreenda-me</small>';
let yt50=null,vertical=false,ids=[],idx=-1,videoId='',vtimer,api50,seqVideo=0,seqSearch=0,px=10,py=70,pwidth=320;
let muted51=null,loadingNext=false,swapAt=0;
const track50=node('input'),play50=btn('',()=>{
 if(!playerReady)return;
 if(yt50.getPlayerState()===1){if(following)viewerPaused=true;yt50.pauseVideo()}
 else{viewerPaused=false;restoreVolume();yt50.playVideo();if(following)applyWatch()}
}),mute50=btn('',()=>{
 if(!playerReady)return;
 muted51=!yt50.isMuted();
 restoreVolume();if(!muted51&&yt50.getPlayerState()!==1)yt50.playVideo();paintPlayer()
}),speed50=btn('1×',()=>{
 const rates=yt50?.getAvailablePlaybackRates?.()||[1];yt50?.setPlaybackRate?.(rates[(rates.indexOf(yt50.getPlaybackRate())+1)%rates.length])
}),screen50=btn('',()=>{const f=vf.querySelector('iframe');if(f?.requestFullscreen)f.requestFullscreen().catch(()=>toast('Use a tela cheia dentro do vídeo.'));else toast('Toque em tela cheia no próprio vídeo.')});
const prev51=btn('',()=>advance50(-1)),next51=btn('',()=>advance50(1)),extra51=node('div','extraDeck');
const more51=btn('',()=>{extra51.hidden=!extra51.hidden;more51.setAttribute('aria-expanded',String(!extra51.hidden));fitPlayer()});
const step50=t=>{if(!playerReady||following)return;yt50.seekTo(Math.max(0,yt50.getCurrentTime()+t),true);setTimeout(()=>publishWatch(),280)};
const back51=btn('−10 s',()=>step50(-10)),forward51=btn('+10 s',()=>step50(10));
function playerIcon(button,label,path){
 if(button.getAttribute('aria-label')===label)return;
 button.setAttribute('aria-label',label);button.title=label;
 if(path)button.innerHTML=glyph(path)
}
playerIcon(prev51,'Vídeo anterior','M5 5v14M19 5 8 12l11 7z');
playerIcon(next51,'Próximo vídeo','M19 5v14M5 5l11 7-11 7z');
playerIcon(more51,'Mais controles','M5 12h.2M12 12h.2M19 12h.2');
playerIcon(screen50,'Tela cheia','M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5');
playerIcon(back51,'Voltar 10 segundos');playerIcon(forward51,'Avançar 10 segundos');playerIcon(speed50,'Velocidade');
function paintPlayer(){
 const play=playerReady&&yt50?.getPlayerState()===1,mute=playerReady?yt50.isMuted():muted51;
 playerIcon(play50,play?'Pausar':'Reproduzir',play?'M8 5v14M16 5v14':'M7 4l12 8-12 8Z');
 playerIcon(mute50,mute?'Ativar som':'Silenciar',paths[mute?'mute':'sound']);
 prev51.disabled=!!following||idx<1;next51.disabled=!!following||(!vertical&&!ids[idx+1])||loadingNext;
 track50.disabled=speed50.disabled=back51.disabled=forward51.disabled=!!following;
 play50.disabled=mute50.disabled=!playerReady
}
function restoreVolume(){
 if(!yt50||muted51==null)return;
 if(muted51){if(!yt50.isMuted())yt50.mute()}
 else{if(yt50.isMuted())yt50.unMute();if(yt50.getVolume?.()===0)yt50.setVolume?.(75)}
}
track50.type='range';track50.min=0;track50.max=1000;track50.value=0;track50.setAttribute('aria-label','Posição do vídeo');
let scrub=false;track50.onpointerdown=()=>scrub=true;track50.onchange=track50.onpointercancel=()=>{scrub=false;setTimeout(()=>publishWatch(),250)};
track50.oninput=()=>yt50?.seekTo?.(track50.value*yt50.getDuration()/1000,true);
extra51.hidden=true;extra51.append(back51,forward51,speed50,screen50);
controls.append(track50,prev51,play50,next51,mute50,more51,extra51);
let swipe51;
controls.addEventListener('touchstart',e=>{swipe51=e.target.closest('button')&&e.touches.length===1?e.touches[0]:null},{passive:true});
controls.addEventListener('touchend',e=>{
 if(!swipe51||following)return;
 const dx=e.changedTouches[0].clientX-swipe51.clientX,dy=e.changedTouches[0].clientY-swipe51.clientY;swipe51=null;
 if(Math.abs(dx)>46&&Math.abs(dx)>1.6*Math.abs(dy)){if(e.cancelable)e.preventDefault();advance50(dx<0?1:-1)}
},{passive:false});
let dockLeft51=false,dockBaseline51=innerHeight,dockShrank51=false;
$('msg').addEventListener('blur',()=>{dockShrank51=false});
const dockTools51=node('div','dockTools51');
const switch51=btn('',()=>{dockLeft51=!dockLeft51;fitPlayer()}),expand51=btn('',()=>{$('msg').blur();fitPlayer()});
playerIcon(switch51,'Trocar de lado','M3 12h18M8 7l-5 5 5 5M16 7l5 5-5 5');
playerIcon(expand51,'Ampliar vídeo e fechar teclado','M14 4h6v6M20 4l-7 7M10 20H4v-6M4 20l7-7');
dockTools51.append(switch51,expand51);panel.append(dockTools51);
dockTools51.addEventListener('pointerdown',e=>e.preventDefault());
dockTools51.addEventListener('mousedown',e=>e.preventDefault());
function refreshDock51(){requestAnimationFrame(fitPlayer)}
$('msg').addEventListener('focus',refreshDock51);
$('msg').addEventListener('blur',refreshDock51);
new ResizeObserver(refreshDock51).observe($('form'));
function fitPlayer(){
 const vv=window.visualViewport,h=vv?.height||innerHeight,W=main.clientWidth;

 if(document.activeElement!==$('msg'))dockBaseline51=Math.max(h,innerHeight);
 const shrunk51=Math.max(innerHeight,dockBaseline51)-h>70;
 if(shrunk51&&document.activeElement===$('msg'))dockShrank51=true;
 const dock=!!videoId&&!panel.hidden&&document.activeElement===$('msg')&&(shrunk51||!dockShrank51&&matchMedia('(pointer:coarse)').matches);
 panel.classList.toggle('docked51',dock);
 panel.classList.toggle('left51',dock&&dockLeft51);
 if(dock){
  const top=main.querySelector('header').getBoundingClientRect().bottom-main.getBoundingClientRect().top+5;
  const space=h-top-$('form').offsetHeight-16;
  const iw=vertical?207:368,ih=vertical?368:207;
  const scale=Math.min((W-66)/iw,Math.max(72,space)/ih,vertical ? .43 : .46);
  for(const [k,v] of Object.entries({'dock-top':space<78?4:top,dw:iw*scale,dh:ih*scale,iw,ih}))panel.style.setProperty('--'+k,v+'px');
  panel.style.setProperty('--ds',scale);panel.scrollTop=0;return
 }
 const w=Math.min(W-16,panel.classList.contains('playing')?(h<480?232:Math.max(232,pwidth)):380);
 panel.style.setProperty('--player-w',w+'px');
 vf.style.setProperty('--vh50',Math.max(200,Math.min(h-(extra51.hidden?255:301),(w-14)*(vertical?16/9:9/16)))+'px');
 panel.style.setProperty('--player-x',clamp50(px,6,W-w-6)+'px');
 panel.style.setProperty('--player-y',clamp50(py,4,h-panel.offsetHeight-72)+'px')
}
function setMode(mode){
 panel.hidden=false;panel.className=mode;dragBar.textContent=mode==='playing'?'⠿ '+(vertical?'Shorts':'Vídeo'):'⠿ Central de vídeos';
 return51.hidden=mode!=='playing'||vertical;
 if(!return51.hidden)dragBar.textContent='⠿';
 $('playerSize').hidden=$('playerMin').hidden=mode!=='playing';
 fitPlayer()
}
function stop50(keep=false){
 const old=yt50;
 seqVideo++;seqSearch++;clearInterval(vtimer);
 yt50=null;videoId='';panel.hidden=true;panel.className='';
 muted51=null;extra51.hidden=true;scrub=false;loadingNext=false;
 try{closeWatch()}finally{
  try{old?.destroy?.()}catch{}
  vf.replaceChildren();
  if(keep!==true)results50.replaceChildren()
 }
}
function returnToVideos51(){
 stop50(true);setMode('');panel.scrollTop=0
}
const return51=btn('‹ Voltar',returnToVideos51,'return51');
return51.setAttribute('aria-label','Voltar à busca de vídeos');
dragBar.before(return51);
function ytAPI(){
 if(window.YT?.Player)return Promise.resolve();
 if(!api50)api50=new Promise((resolve,reject)=>{
  const tag=node('script'),tm=setTimeout(()=>reject(Error()),12000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(tm);resolve()};tag.src='https://www.youtube.com/iframe_api';tag.onerror=reject;document.head.append(tag)
 }).catch(e=>{api50=null;throw e});
 return api50
}
async function advance50(n){
 if(following||loadingNext)return;
 if(ids[idx+n])return openYT(ids[idx+n],vertical,idx+n);
 if(vertical&&n>0){
  loadingNext=true;paintPlayer();
  try{await search50YT(true)}finally{loadingNext=false;paintPlayer()}
 }else toast('Fim da lista.')
}
async function openYT(id,short=false,at=-1,shared=false){
 if(!/^[\w-]{11}$/.test(id))return;
 if(following&&!shared)leaveSession();
 const reuse=playerReady&&yt50&&typeof yt50.loadVideoById==='function';
 if(playerReady&&yt50&&performance.now()-swapAt>650)muted51=yt50.isMuted();
 if(muted51===null)muted51=!!short||!!following;
 if(at===-1){ids=[id];idx=0}else idx=at;
 const sameMode=!!videoId&&vertical===short;
 scrub=false;track50.value=0;seqSearch++;videoId=id;vertical=short;latestVideo=0;
 if(short){seenShorts51.push(id);if(seenShorts51.length>32)seenShorts51.shift()}
 find50.blur();
 if(!sameMode){
  pwidth=Number(localStorage.getItem(short?'shortWidth51':'videoWidth51'))||(short?220:320);
  $('playerSize').value=String(pwidth)
 }
 back51.hidden=forward51.hidden=short;
 extra51.classList.toggle('shortTools',short);
 setMode('playing');swapAt=performance.now();
 if(reuse){
  watchUI();paintPlayer();
  if(following&&!offer?.playing)yt50.cueVideoById?.(id,offer?.pos||0);
  else yt50.loadVideoById(id,following?offer?.pos||0:0);
  restoreVolume();return
 }
 playerReady=false;watchUI();paintPlayer();
 const gen=++seqVideo;clearInterval(vtimer);yt50?.destroy?.();yt50=null;vf.replaceChildren(node('div'));
 try{
  await ytAPI();if(seqVideo!==gen)return;
  yt50=new YT.Player(vf.firstChild,{width:'100%',height:'100%',videoId:id,playerVars:{playsinline:1,controls:1,origin:location.origin,fs:1},
   events:{onReady:e=>{
    if(gen!==seqVideo)return;
    playerReady=true;watchUI();restoreVolume();paintPlayer();
    if(following)applyWatch();else if(!document.hidden)e.target.playVideo();
    vtimer=setInterval(()=>{
     if(document.hidden||!playerReady||!yt50?.getDuration)return;
     videoTick();const len=yt50.getDuration();if(!scrub)track50.value=len?1000*yt50.getCurrentTime()/len:0;
     paintPlayer();speed50.textContent=yt50.getPlaybackRate()+'×'
    },400)
   },onAutoplayBlocked:()=>{if(gen===seqVideo)blocked51()},
   onPlaybackRateChange:()=>{if(gen===seqVideo)publishWatch()},
   onStateChange:e=>{
    if(gen!==seqVideo||!playerReady)return;
    const current=e.target?.getVideoData?.()?.video_id;if(current&&current!==videoId)return;
    if(e.data===1){viewerPaused=false;if(performance.now()-swapAt<1500)restoreVolume()}
    paintPlayer();
    if(e.data===0&&vertical&&!following&&!document.hidden)return advance50(1);
    if([0,1,2].includes(e.data))publishWatch()
   },
   onError:()=>{if(gen===seqVideo){leaveSession();playerReady=false;watchUI();paintPlayer();toast('Vídeo indisponível aqui. Toque em próximo ou pesquise outro.')}}}
  })
 }catch{if(gen===seqVideo){stop50();toast('Não consegui abrir o YouTube. Tente de novo.')}}
}
const seenShorts51=[];
const topics50=['gatos engraçados','humor brasileiro','curiosidades','cachorros engraçados','ciência','memes brasileiros','animais fofos','games'];
async function search50YT(short=false){
 const query=short?'#shorts '+topics50[Math.floor(Math.random()*topics50.length)]:find50.value.trim(),url=youtubeLink48(query);
 if(url)return openYT(url.id,url.vertical);
 if(!query)return find50.focus();
 const gen=++seqSearch;
 if(!short||!videoId)results50.textContent='Buscando…';
 try{
  const d=await call('youtube_search',{query,shorts:short});if(gen!==seqSearch)return;
  let videos=d.videos.filter(v=>v.id!==videoId);
  if(short){const fresh=videos.filter(v=>!seenShorts51.includes(v.id));if(fresh.length)videos=fresh}
  if(!videos.length)throw Error('Não encontrei outros vídeos.');
  if(short)for(let i=videos.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[videos[i],videos[j]]=[videos[j],videos[i]]}
  const past=short&&vertical&&videoId?ids.slice(0,idx+1).slice(-32):[];
  ids=past.concat(videos.map(v=>v.id));results50.replaceChildren();
  if(short)return openYT(ids[past.length],true,past.length);
  videos.forEach((v,i)=>{const b=btn('',()=>openYT(v.id,false,i)),im=new Image();im.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';im.loading='lazy';b.append(im,node('span','',v.title));results50.append(b)});fitPlayer()
 }catch(e){if(gen===seqSearch){results50.textContent=e.message;toast(e.message)}}
}
$('playerClose').onclick=stop50;
$('videoToggle').onclick=()=>{if(!panel.hidden&&!videoId)return stop50();if(videoId){stop50();return}setMode('')};
$('playerSearch').onclick=()=>{returnToVideos51();find50.focus()};
$('playerShare').onclick=()=>videoId&&send('send',{kind:'text',body:'https://www.youtube.com/'+(vertical?'shorts/':'watch?v=')+videoId});
$('tabTT').onclick=()=>search50YT(true);$('tabYT').onclick=()=>find50.focus();
find50.onkeydown=e=>{if(e.key==='Enter')search50YT()};
$('playerMin').onclick=()=>{pwidth=218;$('playerSize').value='220';px=main.clientWidth;py=5;fitPlayer()};
$('playerSize').onchange=e=>{pwidth=+e.target.value;fitPlayer();localStorage.setItem(vertical?'shortWidth51':'videoWidth51',pwidth)};
chat.addEventListener('click',e=>{const link=e.target.closest('a[href]'),u=link&&youtubeLink48(link.href);if(u){e.preventDefault();e.stopPropagation();openYT(u.id,u.vertical)}},true);
let drag50;
dragBar.onpointerdown=e=>{dragBar.setPointerCapture(e.pointerId);drag50=[e.clientX-panel.offsetLeft,e.clientY-panel.offsetTop]};
dragBar.onpointermove=e=>{if(!drag50)return;px=e.clientX-drag50[0];py=e.clientY-drag50[1];fitPlayer()};
dragBar.onpointerup=dragBar.onpointercancel=()=>{if(!drag50)return;drag50=null;px=panel.offsetLeft+panel.offsetWidth/2>main.clientWidth/2?main.clientWidth:6;fitPlayer()};
let pinch50;
$('playerBar').addEventListener('touchstart',e=>{if(e.touches.length===2){pinch50=pwidth/span50(e.touches);drag50=null}},{passive:true});
$('playerBar').addEventListener('touchmove',e=>{if(e.touches.length===2&&pinch50){e.preventDefault();pwidth=clamp50(span50(e.touches)*pinch50,218,480);fitPlayer()}},{passive:false});
window.visualViewport?.addEventListener('resize',fitPlayer);addEventListener('resize',fitPlayer);
document.addEventListener('visibilitychange',()=>{if(document.hidden)yt50?.pauseVideo?.()});
document.addEventListener('play',e=>{if(e.target.matches?.('#chat audio,#chat video'))yt50?.pauseVideo?.()},true);
fitPlayer()

