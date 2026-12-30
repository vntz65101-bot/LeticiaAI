'use strict';
const together=btn('Assistir juntos',toggleSession,'watchAction'),invite51=btn('▶  Vídeo em grupo · Entrar',joinSession,'watchInvite');
controls.after(together);chat.before(invite51);invite51.hidden=true;
let hosting=null,following='',offer=null,watchBusy=false,playerReady=false,skew51=0,latestVideo=0,viewerPaused=false;
function watchUI(){
 invite51.hidden=!offer||!!hosting||!!following||!!offer.mine;
 together.disabled=watchBusy||!playerReady;
 together.textContent=hosting?'Encerrar sessão':following?'Sair da sessão':offer&&!offer.mine?'Entrar na sessão':'Assistir juntos';
 panel.classList.toggle('guest',!!following)
}
function leaveSession(){
 const h=hosting;hosting=null;following='';viewerPaused=false;
 if(h){offer=null;call('watch',{room:h.room,session:h.id,stop:true}).catch(()=>{})}
 watchUI()
}
function closeWatch(){leaveSession();offer=null;playerReady=false;watchUI()}
async function toggleSession(){
 if(hosting||following){leaveSession();return}
 if(offer&&!offer.mine)return joinSession();
 if(!playerReady||!room||watchBusy)return;
 const h=hosting={room,id:random(),seq:0,t:0};watchBusy=true;watchUI();
 await publishWatch(h,true);watchBusy=false;watchUI()
}
async function publishWatch(h=hosting,start=false){
 if(!h||h!==hosting||!playerReady||(!start&&watchBusy))return;
 const seq=++h.seq;h.t=Date.now();
 try{
  const state=yt50.getPlayerState();
  await call('watch',{room:h.room,start,session:h.id,seq,video:videoId,short:vertical,pos:Math.max(0,yt50.getCurrentTime()||0),rate:yt50.getPlaybackRate()||1,playing:state===1||state===3});
  if(hosting!==h){if(start)await call('watch',{room:h.room,session:h.id,stop:true});return}
  if(start)toast('Convite aberto na sala. Você controla o vídeo.')
 }catch(e){
  if(hosting!==h||seq!==h.seq)return;
  if(start||e.code===409){hosting=null;watchUI();toast(e.message)}
 }
}
function joinSession(){
 if(!offer||hosting)return;
 following=offer.session;viewerPaused=false;watchUI();openYT(offer.video,!!offer.short,-1,true)
}
function applyWatch(){
 const s=offer;
 if(!following||!s||s.session!==following||document.hidden)return;
 if(videoId!==s.video){openYT(s.video,!!s.short,-1,true);return}
 if(!playerReady||!yt50||viewerPaused)return;
 const t=s.pos+(s.playing?Math.max(0,(Date.now()+skew51-s.updated)/1000)*s.rate:0);
 const state=yt50.getPlayerState(),delta=Math.abs(yt50.getCurrentTime()-t);
 if(yt50.getPlaybackRate()!==s.rate)yt50.setPlaybackRate?.(s.rate);
 if(delta>(s.playing?1.5:.45))yt50.seekTo(t,true);
 if(s.playing&&![1,3].includes(state))yt50.playVideo();
 if(!s.playing&&(state===1||state===3||delta>.45))yt50.pauseVideo()
}
function receiveWatch(d,start){
 if(!d.serverTime)return;
 skew51=d.serverTime-(Date.now()+start)/2;
 offer=d.watch;
 if(following&&offer?.session!==following){following='';yt50?.pauseVideo?.();toast('Sessão encerrada.')}
 watchUI();applyWatch()
}
function videoTick(){
 if(hosting&&Date.now()-hosting.t>8000)publishWatch();
 const t=yt50.getCurrentTime();
 if(hosting&&Math.abs(t-latestVideo)>2.5&&Date.now()-hosting.t>600)publishWatch();
 latestVideo=t
}
function blocked51(){if(following)viewerPaused=true;toast('Toque em ▶ para iniciar o vídeo.')}
