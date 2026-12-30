'use strict';
const themes50=['Risada','Choque','Fofura','Dúvida','Raiva','Amor','Drama','Sono','Animação','Ironia'];
const critters=['Gato','Urso','Sapo','Coelho','Panda','Pintinho','Fantasma','Raposa','Cachorro','Axolote'];
const phrases=[
 'KAKAKAKA|PERDI|EU GRITEI|ME QUEBROU|SOCORRO|EU NÃO TANKO|MORRI|RINDO DE NERVOSO|KSKSKS|O BERRO',
 'OLK|MEU DEUS|QUE ISSO|COMO ASSIM|CHOCADA|EITA|TRAVEI| DO NADA|MENTIRA|EU VI ISSO?',
 'MIAU|ABRAÇO?|PITICO|BOM DIA|OII|FOFURA|TÔ AQUI|NHAC|AU AU|CAFUNÉ?',
 'UÉ|COMO É?|EXPLICA|QUÊ|TÁ CERTO?|PENSANDO|OI?|BUGUEI|QUEM?|CADÊ?',
 'AÍ NÃO|PARE|QUE ÓDIO|SAI|TÔ DE OLHO|SÉRIO ISSO?|AFFFF|NEM VEM|EU AVISEI|AH PRONTO',
 'TE AMO|MEU BEM|SAUDADE|BEIJINHO|AMOOO|VEM CÁ|MEU XODÓ|CORAÇÃO|PERFEIÇÃO|QUE LINDO',
 'POXA|FUI DE BASE|CHOREI|TRISTE FIM|ME AJUDA|COITADO|F NO CHAT|ACABOU|SOFRO|SEM CHÃO',
 'MIMIR|BOA NOITE|SÓ +5 MIN|SONINHO|CANSADO|PREGUIÇA|ZZZZ|TÔ OFF|BATERIA 1%|FUI',
 'BORA|AEEEE|DEU BOM|PARTIU|EU SABIA|GANHAMO|É HOJE|BRABO|FECHOU|VAMO',
 'CONFIA|AHAM|SEI|TÁ BOM KKK|IMAGINA|QUE FASE|ANOTADO|OLHA ELE|JURA?|EU HEIN'
].flatMap(s=>s.split('|'));
const catalog=phrases.map((text,i)=>({id:'art'+i,design:i,text,pack:themes50[Math.floor(i/10)],animal:critters[i%10]}));
function illustration(id,c,t=0){
 const g=c.getContext('2d'),a=id%10,m=Math.floor(id/10),ink='#281d39',cream='#fffdf5',color=['#b19bff','#cf8664','#7bdb98','#ffd5ea','#f7f4fc','#ffd456','#bdeaff','#ff955c','#efb885','#ff92bf'][a];
 const oval=(x,y,w,h,f,l=0,r=0)=>{g.beginPath();g.ellipse(x,y,w,h,r,0,Math.PI*2);g.fillStyle=f;g.fill();if(l){g.strokeStyle=ink;g.lineWidth=l;g.stroke()}};
 const path=(d,f,l=0,stroke=ink)=>{const p=new Path2D(d);if(f){g.fillStyle=f;g.fill(p)}if(l){g.lineWidth=l;g.strokeStyle=stroke;g.stroke(p)}};
 const heart=(x,y,r)=>{g.save();g.translate(x,y);g.scale(r,r);path('M0 10 Q-18 -2 -9 -8 Q-4 -12 0 -6 Q5 -12 10 -7 Q17 0 0 10','#ff4669',1.6);g.restore()};
 g.save();g.scale(c.width/200,c.height/200);g.lineCap=g.lineJoin='round';g.translate(100,93+6*Math.sin(t*6.283));g.rotate((a%3-1)*.055+.12*Math.sin(t*6.283));
 for(const side of [-1,1]){
  g.save();g.scale(side,1);
  if([0,7].includes(a)){path('M20 -42 Q59 -90 62 -67 L65 -7 Z',color,6);path('M34 -41 L55 -61 L57 -26','#ff8490')}
  if([1,4].includes(a)){oval(47,-43,22,22,a===4?ink:color,6);oval(47,-43,11,11,'#ffabad')}
  if(a===2)oval(39,-41,26,26,color,6);
  if(a===3){oval(31,-48,16,35,color,5,.22);oval(31,-50,8,24,'#ff9bb7',0,.22)}
  if(a===8)oval(57,-18,22,44,'#925845',6,-.45);
  if(a===9)for(let j=-1;j<=1;j++)oval(65,j*17,24,8,'#fc567e',4,j*.6);
  g.restore()
 }
 if(a===5)path('M-12 -38 Q-28 -82 -3 -61 Q14 -85 13 -42',color,5);
 if(a===6)path('M-63 42 Q-68 -58 0 -58 Q66 -58 63 48 Q47 65 32 46 Q15 68 0 48 Q-18 68 -31 49 Q-44 63 -63 42Z',color,6);
 else oval(0,0,65,53,color,6);
 if(a===7)path('M-61 -9 Q-19 -12 0 24 Q24 -13 62 -9 Q55 48 0 49 Q-54 47 -61 -9',cream);
 if([1,8].includes(a))oval(0,17,24,18,cream);
 for(const side of [-1,1]){
  g.save();g.scale(side,1);oval(42,11,12,6,'#ff8290');
  if(a===4)oval(26,-7,18,20,ink,0,.4);
  const pen=a===4?cream:ink;
  if(m===5)heart(26,-8,1.4);
  else if([0,7,8,9].includes(m))path(m===9?'M13 -6 H37':m===7?'M16 -11 Q26 0 37 -11':'M15 -5 Q26 -24 37 -5',null,6,pen);
  else{oval(26,-9,m===1?16:11,m===1?18:14,cream,3);oval(24,-8,m===1?4:8,m===1?5:10,ink);oval(21,-12,3,3,cream)}
  if([0,6].includes(m))oval(33,8,5,m===6?15:9,'#66d9ff',1.8,-.13);
  if([4,6].includes(m))path(m===4?'M9 -15 L40 -30':'M13 -32 L39 -24',null,6);
  if([2,5,8].includes(m))oval(36,39,16,14,color,5);
  g.restore()
 }
 if([0,8,1].includes(m)){oval(0,19,m===1?9:19,16,ink);oval(0,25,m===1?5:13,6,'#f87692')}
 else if(a===5)oval(0,13,15,7,'#ff8944',4);
 else path(m===6?'M-12 24 Q0 8 12 24':m===3?'M-8 19 L11 14':m===4?'M-12 18 H12':'M-14 12 Q-7 24 0 13 Q8 24 15 12',null,4);
 if([2,5].includes(m))heart(66,-43,1.55);
 else{g.fillStyle=ink;g.font='900 31px sans-serif';g.fillText(['!!','!','','?','#','','…','Z','!','…'][m],63,-32)}
 g.restore();g.save();g.scale(c.width/200,c.height/200);g.translate(100,175);g.rotate(-.045);g.font='1000 28px sans-serif';g.textAlign='center';g.lineJoin='round';
 for(const [n,col] of [[13,cream],[8,ink]]){g.lineWidth=n;g.strokeStyle=col;g.strokeText(phrases[id],0,0,178)}
 g.fillStyle=m===8?'#ffe276':cream;g.fillText(phrases[id],0,0,178);g.restore()
}
function chime(id){
 const b=new ArrayBuffer(6444),v=new DataView(b);
 for(const [p,w] of [[0,'RIFF'],[8,'WAVEfmt '],[36,'data']])for(let j=0;j<w.length;j++)v.setUint8(p+j,w.charCodeAt(j));
 for(const [p,n] of [[4,6436],[16,16],[20,65537],[24,8000],[28,16000],[32,1048578],[40,6400]])v.setUint32(p,n,true);
 for(let i=0;i<3200;i++)v.setInt16(44+2*i,9000*Math.sin(i*(.25+id*.002+i*.00009))*Math.sin(Math.PI*i/3200)**2,true);
 return {sound:'data:audio/wav;base64,'+btoa(String.fromCharCode(...new Uint8Array(b))),ms:400}
}
async function designData(i){
 const c=node('canvas'),native=StickerCodec.native(c),n=i%3===0?10:1;
 c.width=c.height=native?320:n>1?170:320;
 const frames=[];
 for(let j=0;j<n;j++){c.getContext('2d').clearRect(0,0,c.width,c.height);illustration(i,c,j/n);frames.push(StickerCodec.encode(c,native))}
 return {body:await StickerCodec.data(frames,c.width,85),effect:i%9===0?chime(i):null,design:i}
}
const tools50=node('div','toolstrip'),search50=node('input'),organize=btn('Selecionar',()=>{manage=!manage;chosen50.clear();if(manage)category='Minhas';showCollection()}),chosen50=new Set();
search50.placeholder='Buscar figurinhas';search50.type='search';search50.oninput=()=>showCollection();
tools50.append(search50,organize);$('shelf').before(tools50);
let info=loadJSON('designStats',{}),popular=loadJSON('popular50',{});
function saveArt(item){
 if(item.design!=null){info[item.id]={favorite:item.favorite,recent:item.recent,count:item.count};safeSet('designStats',info);return Promise.resolve()}
 return storage('put',item)
}
async function removeMany(ids){
 if(!ids.length||!await ask('Apagar '+ids.length+' figurinha(s) deste aparelho? As já enviadas continuam no chat.'))return;
 try{await Promise.all(ids.map(id=>storage('delete',id)));manage=false;chosen50.clear();await populate()}catch{toast('Não consegui apagar.')}
}
function showCollection(){
 const list=$('collection'),s=$('shelf'),left=s.scrollLeft;s.replaceChildren();list.replaceChildren();
 organize.textContent=manage?'Cancelar':'Selecionar';
 if(manage)s.append(btn('Apagar ('+chosen50.size+')',()=>removeMany([...chosen50]),'erase'));
 else for(const tab of new Set(['Em alta','Mais usadas','Recentes','Favoritas','Minhas','Todas','Animadas','Com som',...collection.map(x=>x.pack)])){
  s.append(btn(tab,()=>{category=tab;search50.value='';showCollection()},category===tab?'chosen':''))
 }
 s.scrollLeft=left;if(s.querySelector('.chosen'))s.scrollLeft=Math.max(0,s.querySelector('.chosen').offsetLeft-s.offsetLeft-60);
 const q=plain50(search50.value.trim());
 const arr=[...catalog.map(x=>({...x,...info[x.id]})),...collection];
 const rank=x=>category==='Em alta'?(popular[x.design]||0)*1000-((x.design%10+10-Math.floor(x.design/10))%10)*10-Math.floor(x.design/10):category==='Mais usadas'?x.count:category==='Recentes'?x.recent:x.created||0;
 const filtered=arr.filter(x=>{
  if(manage&&x.design!=null)return false;
  if(q)return plain50([x.pack,x.text,x.animal].join(' ')).includes(q);
  switch(category){
   case 'Todas':return true;case 'Em alta':return x.design!=null;case 'Minhas':return x.design==null;
   case 'Mais usadas':return x.count;case 'Recentes':return x.recent;case 'Favoritas':return x.favorite;
   case 'Animadas':return x.design%3===0||x.body&&animateTime(x.body)>0;
   case 'Com som':return x.effect||x.design%9===0;
   default:return x.pack===category
  }
 }).sort((a,b)=>rank(b)-rank(a));
 let pageNo=0;
 function more(){
  for(const x of filtered.slice(pageNo,pageNo+24)){
   let held=false,hold;
   const b=btn('',async()=>{
    if(held){held=false;return}
    if(manage){if(chosen50.has(x.id))chosen50.delete(x.id);else chosen50.add(x.id);b.classList.toggle('picked',chosen50.has(x.id));s.firstChild.textContent='Apagar ('+chosen50.size+')';return}
    const seq=epoch;
    try{
     const data=x.design!=null?await designData(x.design):x;
     if(seq!==epoch)return;$('studio').close();x.recent=Date.now();x.count=(x.count||0)+1;saveArt(x).catch(()=>{});
     send('send',{kind:'sticker',body:data.body,effect:data.effect,design:x.design})
    }catch{toast('Não consegui preparar essa figurinha.')}
   });
   b.setAttribute('aria-label',x.text||x.pack);b.classList.toggle('picked',chosen50.has(x.id));
   if(x.design!=null){const c=node('canvas');c.width=c.height=190;illustration(x.design,c);b.append(c)}
   else{const im=new Image();im.loading='lazy';im.src=x.body;im.alt=x.pack;b.append(im)}
   if(x.favorite||x.design%3===0||x.effect)b.append(node('span','starMark',x.favorite?'★':x.design%9===0||x.effect?'♫':'▶'));
   b.onpointerdown=()=>{held=false;if(!manage)hold=setTimeout(()=>{held=true;buzz();stickerActions(x)},520)};
   b.onpointerup=b.onpointerleave=b.onpointercancel=()=>clearTimeout(hold);
   b.oncontextmenu=e=>{e.preventDefault();clearTimeout(hold);if(!manage)stickerActions(x);held=true};
   list.append(b)
  }
  pageNo+=24;
  if(pageNo<filtered.length){const b=btn('Ver mais',()=>{b.remove();more()},'moreArt');list.append(b)}
 }
 more()
}
function stickerActions(x){
 const a=node('div','stickerActions'),get=()=>x.design!=null?designData(x.design):x;
 a.append(btn(x.favorite?'Desfavoritar':'Favoritar',async()=>{x.favorite=!x.favorite;await saveArt(x);showCollection()}),btn('Editar cópia',async()=>{if(x.design!=null){const c=node('canvas');c.width=c.height=420;illustration(x.design,c);await editExisting({body:c.toDataURL(),effect:x.design%9===0?chime(x.design):null});if(x.design%3===0)$('motion').value='Pular'}else await editExisting(x)}),
 x.design!=null?btn('Salvar',async()=>storeSticker(await get())):btn('Apagar',()=>removeMany([x.id]),'erase'),btn('Fechar',showCollection));
 $('shelf').replaceChildren(a);$('shelf').scrollLeft=0
}
$('stickers').addEventListener('click',()=>{tools50.hidden=false;call('popular').then(d=>{popular=Object.fromEntries(d.list.map(x=>[x.id,x.uses]));safeSet('popular50',popular);if(category==='Em alta'&&$('studio').open&&$('editor').hidden&&!manage&&!search50.value&&!$('shelf').querySelector('.stickerActions')&&$('collection').childElementCount<=25)showCollection()}).catch(()=>{})});

