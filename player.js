'use strict';
const panel=$('videoPanel'),main=document.querySelector('main'),vf=$('videoFrame'),dragBar=$('dragPlayer'),results50=$('ytResults');
const controls=node('div','deck'),look=node('div'),find50=node('input');
look.id='centralSearch';find50.placeholder='Pesquisar ou colar link';find50.enterKeyHint='search';
look.append(find50,btn('Ir',()=>search50YT()));$('videoTabs').after(look);vf.after(controls);
$('tabYT').innerHTML=glyph(icons.videoToggle)+'YouTube<small>Pesquisar vídeos</small>';
$('tabTT').innerHTML=glyph('M9 6l9-4a4 4 0 0 1 3 7l-3 2 2 2a4 4 0 0 1-2 7L7 23a4 4 0 0 1-3-7l3-2-2-2a4 4 0 0 1 4-6M10 9l5 3-5 3z')+'Shorts<small>Surpreenda-me</small>';
let yt50=null,vertical=false,ids=[],idx=-1,videoId='',vtimer,api50,seqVideo=0,seqSearch=0,px=10,py=70,pwidth=320;
const track50=node('input'),play50=btn('▶',()=>yt50?.getPlayerState?.()===1?yt50.pauseVideo():yt50?.playVideo?.()),mute50=btn('Som',()=>yt50?.isMuted?.()?(yt50.unMute(),yt50.playVideo()):yt50?.mute?.()),speed50=btn('1×',()=>{
 const rates=yt50?.getAvailablePlaybackRates?.()||[1];yt50?.setPlaybackRate?.(rates[(rates.indexOf(yt50.getPlaybackRate())+1)%rates.length])
}),screen50=btn('⛶',()=>{const f=vf.querySelector('iframe');if(f?.requestFullscreen)f.requestFullscreen().catch(()=>toast('Use a tela cheia dentro do vídeo.'));else toast('Toque em tela cheia no próprio vídeo.')});
track50.type='range';track50.min=0;track50.max=1000;track50.value=0;track50.setAttribute('aria-label','Posição do vídeo');
let scrub=false;track50.onpointerdown=()=>scrub=true;track50.onchange=track50.onpointercancel=()=>scrub=false;
track50.oninput=()=>yt50?.seekTo?.(track50.value*yt50.getDuration()/1000,true);
['Anterior','Voltar 10 segundos','Reproduzir ou pausar','Avançar 10 segundos','Próximo','Alternar som','Velocidade','Tela cheia'].forEach((s,i)=>queueMicrotask(()=>controls.querySelectorAll('button')[i].setAttribute('aria-label',s)));
const step50=t=>yt50?.seekTo?.(Math.max(0,yt50.getCurrentTime()+t),true);
controls.append(track50,btn('‹',()=>advance50(-1)),btn('−10',()=>step50(-10)),play50,btn('+10',()=>step50(10)),btn('›',()=>advance50(1)),mute50,speed50,screen50);
function fitPlayer(){
 const vv=window.visualViewport,h=vv?.height||innerHeight,W=main.clientWidth;
 main.style.top=(vv?.offsetTop||0)+'px';main.style.setProperty('--visible-height',h+'px');
 const w=Math.min(W-16,panel.classList.contains('playing')?(h<480?218:pwidth):380);
 panel.style.setProperty('--player-w',w+'px');
 vf.style.setProperty('--vh50',Math.max(200,Math.min(h-210,(w-14)*(vertical?16/9:9/16)))+'px');
 panel.style.setProperty('--player-x',clamp50(px,6,W-w-6)+'px');
 panel.style.setProperty('--player-y',clamp50(py,4,h-panel.offsetHeight-72)+'px')
}
function setMode(mode){
 panel.hidden=false;panel.className=mode;dragBar.textContent=mode==='playing'?'⠿ '+(vertical?'Shorts':'Vídeo'):'⠿ Central de vídeos';
 $('playerSize').hidden=$('playerMin').hidden=mode!=='playing';
 fitPlayer()
}
function stop50(){
 seqVideo++;seqSearch++;clearInterval(vtimer);yt50?.destroy?.();yt50=null;vf.replaceChildren();videoId='';panel.hidden=true;panel.className='';results50.replaceChildren()
}
function ytAPI(){
 if(window.YT?.Player)return Promise.resolve();
 if(!api50)api50=new Promise((resolve,reject)=>{
  const tag=node('script'),tm=setTimeout(()=>reject(Error()),12000);
  window.onYouTubeIframeAPIReady=()=>{clearTimeout(tm);resolve()};tag.src='https://www.youtube.com/iframe_api';tag.onerror=reject;document.head.append(tag)
 }).catch(e=>{api50=null;throw e});
 return api50
}
function advance50(n){
 if(ids[idx+n])openYT(ids[idx+n],vertical,idx+n);
 else if(vertical&&n>0)search50YT(true);else toast('Fim da lista.')
}
async function openYT(id,short=false,at=-1){
 if(!/^[\w-]{11}$/.test(id))return;
 if(at===-1){ids=[id];idx=0}else idx=at;
 const gen=++seqVideo;scrub=false;track50.value=0;seqSearch++;videoId=id;vertical=short;clearInterval(vtimer);
 yt50?.destroy?.();yt50=null;vf.replaceChildren(node('div'));find50.blur();pwidth=short?230:320;$('playerSize').value=short?'220':'320';setMode('playing');
 try{
  await ytAPI();if(seqVideo!==gen)return;
  yt50=new YT.Player(vf.firstChild,{width:'100%',height:'100%',videoId:id,playerVars:{playsinline:1,controls:1,origin:location.origin,fs:1},
   events:{onReady:e=>{
    if(gen!==seqVideo)return;
    if(!document.hidden){if(short)e.target.mute();e.target.playVideo()}
    vtimer=setInterval(()=>{
     if(document.hidden||!yt50?.getDuration)return;
     const len=yt50.getDuration();if(!scrub)track50.value=len?1000*yt50.getCurrentTime()/len:0;
     play50.textContent=yt50.getPlayerState()===1?'❚❚':'▶';mute50.textContent=yt50.isMuted()?'Som':'Mudo';speed50.textContent=yt50.getPlaybackRate()+'×'
    },450)
   },onStateChange:e=>{if(gen===seqVideo&&e.data===0&&short&&!document.hidden)advance50(1)},
   onError:()=>{if(gen===seqVideo)toast('Vídeo indisponível aqui. Toque em › ou pesquise outro.')}}
  })
 }catch{if(gen===seqVideo){stop50();toast('Não consegui abrir o YouTube. Tente de novo.')}}
}
const topics50=['gatos engraçados','humor brasileiro','curiosidades','cachorros engraçados','ciência','memes brasileiros','animais fofos','games'];
async function search50YT(short=false){
 const query=short?'#shorts '+topics50[Math.floor(Math.random()*topics50.length)]:find50.value.trim(),url=youtubeLink48(query);
 if(url)return openYT(url.id,url.vertical);
 if(!query)return find50.focus();
 const gen=++seqSearch;
 if(!short||!videoId)results50.textContent='Buscando…';
 try{
  const d=await call('youtube_search',{query,shorts:short});if(gen!==seqSearch)return;
  const videos=d.videos.filter(v=>v.id!==videoId);
  if(!videos.length)throw Error('Não encontrei outros vídeos.');
  if(short)for(let i=videos.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[videos[i],videos[j]]=[videos[j],videos[i]]}
  ids=videos.map(v=>v.id);results50.replaceChildren();
  if(short)return openYT(ids[0],true,0);
  videos.forEach((v,i)=>{const b=btn('',()=>openYT(v.id,false,i)),im=new Image();im.src='https://i.ytimg.com/vi/'+v.id+'/mqdefault.jpg';im.loading='lazy';b.append(im,node('span','',v.title));results50.append(b)});fitPlayer()
 }catch(e){if(gen===seqSearch){results50.textContent=e.message;toast(e.message)}}
}
$('playerClose').onclick=stop50;
$('videoToggle').onclick=()=>{if(!panel.hidden&&!videoId)return stop50();if(videoId){stop50();return}setMode('')};
$('playerSearch').onclick=()=>{stop50();setMode('');find50.focus()};
$('playerShare').onclick=()=>videoId&&send('send',{kind:'text',body:'https://www.youtube.com/'+(vertical?'shorts/':'watch?v=')+videoId});
$('tabTT').onclick=()=>search50YT(true);$('tabYT').onclick=()=>find50.focus();
find50.onkeydown=e=>{if(e.key==='Enter')search50YT()};
$('playerMin').onclick=()=>{pwidth=218;$('playerSize').value='220';px=main.clientWidth;py=5;fitPlayer()};
$('playerSize').onchange=e=>{pwidth=+e.target.value;fitPlayer()};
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

