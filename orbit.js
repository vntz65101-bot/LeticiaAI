'use strict';
let cancelDrag=null;
function gesture(a,m){
 let p,hold,drag=false,block=false,dx=0,prev=0,icon;
 const skip=e=>e.target.closest('button,input,a,video,.player');
 const finish=ok=>{
  if(!p)return;
  p=null;cancelDrag=null;clearTimeout(hold);
  if(drag){
   if(moves())a.animate([{transform:'translateX('+Math.max(0,Math.min(dx,72))+'px)'},{transform:'translateX(-3px)',offset:.74},{transform:'translateX(0)'}],{duration:245,easing:'ease-out'});
   a.classList.remove('drag');a.style.removeProperty('--pull');a.style.setProperty('--progress',0);
   const old=icon;setTimeout(()=>old?.remove(),350);
   if(ok&&dx>=51&&messages.get(m.id)?.kind!=='deleted')chooseReply(m)
  }
  drag=false;requestAnimationFrame(()=>{if(room&&a.isConnected)repaint()})
 };
 const menu=()=>{if(drag)return;block=true;finish(false);buzz();messageOptions(messages.get(m.id)||m)};
 function down(e,t){
  if(cancelDrag||skip(e)||!t)return;
  p={x:t.clientX,y:t.clientY,id:t.identifier??t.pointerId};dx=0;block=false;
  cancelDrag=()=>finish(false);hold=setTimeout(menu,510)
 }
 function move(e,t){
  if(!p||!t)return;
  dx=t.clientX-p.x;const dy=Math.abs(t.clientY-p.y);
  if(Math.abs(dx)+dy>6)clearTimeout(hold);
  if(!drag){
   if(dy>9&&dy>Math.abs(dx)||dx< -8)return finish(false);
   if(!flags.swipe||m.kind==='deleted'||dx<7||dy>dx)return;
   drag=block=true;a.getAnimations().forEach(x=>x.cancel());a.classList.remove('new');a.classList.add('drag');
   icon=node('i','swipeIcon');icon.innerHTML=glyph(paths.reply);a.append(icon)
  }
  if(e.cancelable)e.preventDefault();
  if(dx>=51&&!p.crossed)buzz();p.crossed=dx>=51;
  a.style.setProperty('--pull',Math.max(0,Math.min(dx,58)+Math.min(30,Math.max(0,dx-58)*.2))+'px');
  a.style.setProperty('--progress',Math.max(0,Math.min(1,dx/51)))
 }
 a.addEventListener('touchstart',e=>e.touches.length===1?down(e,e.touches[0]):finish(false),{passive:true});
 a.addEventListener('touchmove',e=>{if(e.touches.length!==1)return finish(false);move(e,e.touches[0])},{passive:false});
 a.addEventListener('touchend',e=>{if(p&&block&&e.cancelable)e.preventDefault();finish(true)},{passive:false});
 a.ontouchcancel=()=>finish(false);
 a.onpointerdown=e=>{if(e.pointerType!=='touch'&&e.button===0&&e.isPrimary){down(e,e);if(p&&e.target===a)a.setPointerCapture(e.pointerId)}};
 a.onpointermove=e=>{if(e.pointerType!=='touch'&&p){if(!a.hasPointerCapture(e.pointerId)&&Math.abs(e.clientX-p.x)>7)a.setPointerCapture(e.pointerId);move(e,e)}};
 a.onpointerup=a.onpointercancel=e=>{if(e.pointerType!=='touch')finish(e.type==='pointerup')};
 a.oncontextmenu=e=>{if(!skip(e)){e.preventDefault();if(!block&&!drag)menu()}};
 a.addEventListener('click',e=>{
  if(block){block=false;e.preventDefault();e.stopImmediatePropagation();return}
  if(skip(e)||e.target.closest('.quote,img')||m.kind==='deleted')return;
  if(flags.double&&Date.now()-prev<320){prev=0;react(m,'❤️')}else prev=Date.now()
 },true);
 a.tabIndex=0;a.onkeydown=e=>{if(e.key==='Enter'&&e.target===a)menu()}
}
addEventListener('blur',()=>cancelDrag?.());
document.addEventListener('visibilitychange',()=>{if(document.hidden)cancelDrag?.()});
let revealedRoom=null;
function closeRoomAction(){revealedRoom?.close()}
document.addEventListener('pointerdown',e=>{
 if(revealedRoom&&!revealedRoom.el.contains(e.target))closeRoomAction()
},true);
$('rooms').addEventListener('scroll',closeRoomAction,{passive:true});
$('roomSearch').addEventListener('input',closeRoomAction);
document.addEventListener('keydown',e=>{if(e.key==='Escape')closeRoomAction()});
function roomActions(b,id){
 const w=node('div','roomWrap'),del=btn('',()=>{settle(false);forgetRoom(id)},'erase');
 del.innerHTML=glyph('M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7');
 del.setAttribute('aria-label','Apagar '+rooms[id].title+' deste aparelho');
 b.setAttribute('aria-description','Deslize à esquerda para mostrar Apagar.');
 let start=null,blocked=false,opened=false;
 const action={el:w,close:()=>settle(false)};
 function shift(px){w.style.setProperty('--slide',-px+'px')}
 function settle(show){
  start=null;w.classList.remove('sliding');
  if(show&&revealedRoom!==action)closeRoomAction();
  if(show)revealedRoom=action;else if(revealedRoom===action)revealedRoom=null;
  opened=show;del.disabled=!show;del.setAttribute('aria-hidden',String(!show));
  b.setAttribute('aria-expanded',String(show));shift(show?78:0)
 }
 b.onpointerdown=e=>{
  if(!e.isPrimary||e.button!==0)return;
  blocked=false;start={id:e.pointerId,x:e.clientX,y:e.clientY,from:opened?78:0};
  b.setPointerCapture(e.pointerId)
 };
 b.onpointermove=e=>{
  if(start?.id!==e.pointerId)return;
  const dx=start.x-e.clientX,dy=Math.abs(start.y-e.clientY);
  if(!start.drag){
   if(Math.max(Math.abs(dx),dy)<8)return;
   blocked=true;
   if(dy>=Math.abs(dx)){settle(opened);return}
   start.drag=true;w.classList.add('sliding')
  }
  start.pos=Math.max(0,Math.min(78,start.from+dx));shift(start.pos)
 };
 b.onpointerup=e=>{
  if(start?.id!==e.pointerId)return;
  settle(start.drag?start.pos>=39:opened)
 };
 b.onlostpointercapture=b.onpointercancel=e=>{if(start?.id===e.pointerId)settle(opened)};
 b.oncontextmenu=e=>e.preventDefault();
 b.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='Delete'){e.preventDefault();settle(true);del.focus()}
  if(e.key==='ArrowRight')settle(false)
 };
 b.addEventListener('click',e=>{
  if(blocked&&e.detail!==0||opened){
   e.preventDefault();e.stopImmediatePropagation();
   if(!blocked||!e.detail)settle(false);
   blocked=false
  }
 },true);
 w.append(b,del);settle(false);return w
}
async function forgetRoom(id){
 if(!rooms[id]||!await ask('Apagar “'+rooms[id].title+'” só deste aparelho? As mensagens continuam para o grupo. Guarde o convite para voltar.'))return;
 if(room===id){showRooms();if(history.state?.chat50)history.back()}
 if(rooms[id].push)muteRoom(id).catch(()=>toast('Sem rede para desligar alertas desta sala.'));
 localVault('delete',id).catch(()=>{});delete rooms[id];delete hidden[id];safeSet('leticia48hidden',hidden);
 if(localStorage.leticia4room===id)localStorage.removeItem('leticia4room');
 for(const k of ['draft','seen','favorites','cache']){localStorage.removeItem(itemKey(k,id));sessionStorage.removeItem(itemKey(k,id))}
 for(const [k,v] of pending)if(v.room===id)pending.delete(k);
 persistRooms();renderRooms()
}
const page=$('preferences'),nav=$('bottomNav'),homeNav=nav.parentNode;
function drawPage(index=-1){
 if(!page.open){buildSettings();page.showModal();page.append(nav)}
 page.classList.toggle('subpage',index>=0);
 const groups=[...page.querySelectorAll('details')];
 groups.forEach((el,i)=>{
  el.open=i===index;
  el.querySelector('summary').onclick=e=>{e.preventDefault();if(i===index)history.back();else{history.pushState({you:i},'');drawPage(i)}}
 });
 page.querySelector('h3').textContent=index<0?'Você':groups[index].querySelector('summary').textContent;
 page.querySelector('.lk').textContent='‹ Voltar';page.querySelector('.lk').onclick=()=>history.back();$('prefScroll').scrollTop=0
}
$('navYou').onclick=()=>{if(!page.open){history.pushState({you:-1},'');drawPage()}else if(page.classList.contains('subpage'))history.back()};
page.oncancel=e=>{e.preventDefault();history.back()};
page.onclose=()=>{homeNav.append(nav);if(history.state?.you!=null)history.go(history.state.you>=0?-2:-1)};
$('navChats').onclick=()=>{page.close();showRooms()};
$('navNew').onclick=()=>{page.close();showRooms();$('addRoom').click()};
addEventListener('popstate',e=>{if(e.state?.you!=null)drawPage(e.state.you);else if(page.open)page.close()});
function orbIcon(){
 const orb=node('span',prefs.indicator==='Três pontos'?'dots':'singularity');
 orb.innerHTML='<i></i><i></i><i></i>';return orb
}
function refreshOrbits(){
 $('typing').firstElementChild.replaceWith(orbIcon());
 if(room){last='';for(const a of bubbles.values())a.signature='';repaint()}
}
function typingOrbit(b,on){
 if(on){clearTimeout(b.fade);b.classList.remove('dying');b.hidden=false}
 else if(!b.hidden&&!b.classList.contains('dying')){b.classList.add('dying');b.fade=setTimeout(()=>{b.hidden=true;b.classList.remove('dying')},moves()?230:0)}
}
refreshOrbits();
let sky,lastCache='';
function cacheRoom(ms){
 const key=itemKey('cache'),data=JSON.stringify({ts:Math.floor(Date.now()/60000),rows:ms.slice(-18)});
 if(data===lastCache)return;
 try{sessionStorage.setItem(key,data);lastCache=data}catch{}
}
chat.addEventListener('pointerdown',()=>{if(sky){endOrbit(true);for(const a of chat.querySelectorAll('article,.intro'))a.getAnimations().forEach(x=>x.cancel());visibleNow()}},{capture:true});
function startOrbit(){
 endOrbit(true);
 try{const data=JSON.parse(sessionStorage.getItem(itemKey('cache')));if(data?.rows.length&&Date.now()/60000-data.ts<30){
  data.rows.forEach(m=>messages.set(m.id,m));repaint();
 }}catch{}
 if(prefs.scene==='Desligada')return;
 const calm=prefs.entryMotion==='Reduzida'||(prefs.entryMotion!=='Sempre animar'&&(reduced.matches||prefs.anim==='Desligadas'));
 const lite=flags.eco||calm;
 const c=node('canvas','cosmos'),g=c.getContext('2d');if(!g)return;
 const r=chat.getBoundingClientRect(),d=Math.min(devicePixelRatio,lite?1:1.6),w=r.width,h=r.height;
 c.width=w*d;c.height=h*d;c.style.cssText='width:'+w+'px;height:'+h+'px;left:'+chat.offsetLeft+'px;top:'+chat.offsetTop+'px';chat.after(c);
 const s=sky={c,calm,begin:performance.now(),nova:prefs.scene==='Supernova'||prefs.scene==='Aleatória'&&Math.random()<.5};
 const tau=Math.PI*2,cloud=Array.from({length:lite?160:440},()=>[Math.random()*tau,Math.random(),Math.random(),Math.random()]);
 const glow=(x,y,r,col,a=1,ratio=1)=>{
  if(r<=0)return;g.save();g.translate(x,y);g.scale(1,ratio);const grad=g.createRadialGradient(0,0,0,0,0,r);
  grad.addColorStop(0,'#fff');grad.addColorStop(.11,col);grad.addColorStop(.46,col+'55');grad.addColorStop(1,col+'00');
  g.globalAlpha=Math.max(0,Math.min(a,1));g.fillStyle=grad;g.fillRect(-r,-r,r*2,r*2);g.restore()
 };
 function frame(now){
  if(!c.isConnected)return;
  const t=calm?.35:(now-s.begin)/1000,p=s.ready?Math.max(0,(now-s.ready)/1000):0;
  if(p>(calm?(s.nova?.69:.21):.97)){c.remove();if(sky===s){sky=null;visibleNow()}return}
  g.setTransform(d,0,0,d,w*d/2,h*d/2);g.globalCompositeOperation='source-over';g.fillStyle='#080713';g.fillRect(-w/2,-h/2,w,h);
  c.style.opacity=s.nova?Math.min(1,(.96-p)*1.8):Math.min(1,(.96-p)*2.8);
  if(calm&&!s.nova)c.style.opacity=Math.max(0,1-p*5);
  if(calm&&s.nova)c.style.opacity=Math.min(1,Math.max(0,(.68-p)/.35));
  const sink=calm||s.nova?0:Math.min(1,p/.58);
  const a=t*3.1+(calm?0:p*4.2),k=calm?1:s.nova?Math.max(0,1-(p/.32)**2):1-sink**3;
  const blast=calm||!s.nova?0:Math.max(0,(p-.29)/.68),R=Math.min(100,w*.235);
  g.globalCompositeOperation='lighter';
  glow(0,0,R*3,prefs.accent,.24*(1-sink));
  for(const [u,v,z,q] of cloud){
   if(sink){
    const f=Math.min(1,sink*(1.55-.55*v));
    if(f>=1)continue;
    const radius=(v+.08)*Math.hypot(w,h)*.55,angle=u+t*.09+f*f*5;
    const dist=radius*(1-f*f),tail=angle-f*.32;
    g.strokeStyle='rgba(164,148,255,'+(.17+q*.55)+')';g.lineWidth=.45+z;
    g.beginPath();g.moveTo(Math.cos(angle)*dist,Math.sin(angle)*dist);
    g.lineTo(Math.cos(tail)*dist*(1+.2*f),Math.sin(tail)*dist*(1+.2*f));g.stroke();continue
   }
   const dist=(v+.08)*Math.hypot(w,h)*.55*(.15+.85*k)+blast*500*q,ang=u+t*.09+(calm?0:p*3*(1-v));
   g.fillStyle='rgba(188,203,255,'+(.15+z*.58)+')';g.fillRect(Math.cos(ang)*dist,Math.sin(ang)*dist,1.4*q+.4,1.4*q+.4)
  }
  g.rotate(-.43);
  if(k>0&&s.nova){
   for(let j of [-1,1]){
    const color=j===1?'#ff7935':'#339aff';
    for(let n=40;n>=0;n--){
     const u=a-.041*n,x=Math.cos(u)*j*R*k,y=Math.sin(u)*j*.62*R*k;
     glow(x,y,(n?12:51)*(1-n/45),color,n?.28:1);
     if(!n){glow(x,y,19,'#fff7d2');glow(x,y,84,color,.83,.045)}
    }
   }
  }else if(k>0){
   g.save();g.rotate(-sink*sink*.65);g.scale(k,k);glow(0,0,90,prefs.accent,.95);
   for(let i=0;i<2;i++){
    g.save();if(i)g.scale(1,.23);
    for(let [u,v,z,q] of cloud){
     let r=i?36+v*89*(1-sink):36+v*v*9,angle=u+(t*4+sink*sink*6)/(v+.45);
     g.fillStyle=z>.68?'#ffdaa2':'#9880ff';g.globalAlpha=.18+q*.7;g.beginPath();g.arc(0,0,r,angle,angle+.09*q);g.strokeStyle=g.fillStyle;g.lineWidth=i?3:1.3;g.stroke()
    }g.restore()
   }
   g.globalCompositeOperation='source-over';g.fillStyle='#03020c';g.beginPath();g.arc(0,0,35,0,tau);g.fill();g.globalCompositeOperation='lighter';glow(0,4,126,'#ffc685',.8,.039);g.restore()
  }else if(!s.nova){
   const fade=Math.max(0,1-(p-.58)/.23);
   glow(0,0,24*fade,'#987bff',fade*.7);
   glow(0,0,5*fade,'#dfd5ff',fade)
  }
  if(calm&&s.nova&&p>0){
   // Crossfade the binary into a fixed nebula without travel, zoom or flashes.
   const u=Math.min(1,p/.32),mix=u*u*(3-2*u);
   g.save();g.globalCompositeOperation='source-over';g.globalAlpha=mix;g.fillStyle='#080713';
   g.fillRect(-w-h,-w-h,2*(w+h),2*(w+h));g.globalCompositeOperation='lighter';
   glow(0,0,R*3.2,'#8850f7',mix*.64);
   for(const [angle,v,z,q] of cloud){
    const r=R*(.25+1.75*v)*(.91+.14*Math.sin(5*angle)),x=Math.cos(angle)*r,y=Math.sin(angle)*r*.77;
    glow(x,y,1+q*q*26,z>.52?'#5596ff':'#ff874b',mix*(.2+.41*z))
   }
   for(let n=0;n<3;n++){
    g.globalAlpha=mix*(.55-.17*n);g.lineWidth=1+n;g.strokeStyle=n?'#987bff':'#ffcca3';
    g.beginPath();g.ellipse(0,0,R*(1.6+n*.07),R*(.38+n*.035),0,0,tau);g.stroke()
   }
   glow(0,0,R*1.3,'#ff973e',mix);glow(0,0,R*2.3,'#ffd99c',mix,.048);
   glow(0,0,R*.63,'#ffebd7',mix);g.restore()
  }
  if(s.nova&&blast){
   const f=blast**.59;
   for(const [u,v,z,q] of cloud){
    const r=f*(55+q*420)*(1+.16*Math.sin(7*u)),x=Math.cos(u)*r,y=Math.sin(u)*r*.93,col=z>.52?'#ff6b28':v>.54?'#8e49ff':'#359fff';
    if(q<.62)glow(x,y,f*(10+46*z),col,(1-blast)*.55);
    else{g.strokeStyle=col;g.beginPath();g.moveTo(x,y);g.lineTo(x*(1.01+v*.23),y*(1.01+v*.23));g.stroke()}
   }
   for(let i=0;i<3;i++){g.beginPath();g.ellipse(0,0,f*(365+i*20),f*(i?85+i*6:365),0,0,tau);g.strokeStyle=i?'#ffd8aa':'#aebfff';g.lineWidth=3-i;g.stroke()}
   glow(0,0,R*3.5,'#ff8333',1-blast);glow(0,0,R*5,'#fffbd5',1-blast,.055);glow(0,0,125,'#ffe5c4',1-blast)
  }
  s.job=requestAnimationFrame(frame)
 }
 frame(s.begin)
}
function endOrbit(cancel){
 const s=sky;if(!s)return;
 if(cancel){cancelAnimationFrame(s.job);s.c.remove();sky=null;return}
 const now=performance.now();
 s.ready=Math.max(s.begin+(s.calm?350:480),now);
 if(s.calm)return;
 const r=chat.getBoundingClientRect();
 let i=0;
 for(const a of chat.querySelectorAll('article,.intro')){
  const b=a.getBoundingClientRect();if(b.bottom<r.top||b.top>r.bottom)continue;
  const x=r.left+r.width/2-b.left-b.width/2,y=r.top+r.height/2-b.top-b.height/2;
  a.animate([{opacity:0,transform:'translate('+x+'px,'+y+'px) scale(.08)'},{opacity:1,transform:'translate(0,0) scale(1)'}],{duration:550,delay:(s.nova?300:580)+s.ready-now+Math.min(i++,7)*24,easing:'cubic-bezier(.18,.82,.25,1.08)',fill:'backwards'})
 }

}

const enter50=enterChat;
enterChat=()=>{
 if(!history.state?.chat50)history.pushState({chat50:true},'');
 enter50()
};
$('backRooms').onclick=()=>{if(room&&history.state?.chat50)history.back();else showRooms()};
addEventListener('popstate',e=>{if(room&&!e.state?.chat50&&e.state?.you==null&&!page.open)showRooms()});
