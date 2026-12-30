'use strict';
let speaking51=null;
function stopVoice(){
 if(speaking51){speaking51=null;window.speechSynthesis?.cancel()}
}
function say51(text){
 if(!window.speechSynthesis)return toast('Voz indisponível neste aparelho.');
 if(speaking51){stopVoice();return}
 quiet();yt50?.pauseVideo?.();
 const cleaned=text.replace(/https?:\/\/\S+|[*#_`]/g,'').trim();
 if(!cleaned)return;
 const voice=new SpeechSynthesisUtterance(cleaned);voice.lang='pt-BR';
 const preferred=speechSynthesis.getVoices().find(v=>v.lang.toLowerCase()==='pt-br'&&v.localService);
 if(preferred)voice.voice=preferred;
 speaking51=voice;
 voice.onend=()=>{if(speaking51===voice)speaking51=null};
 voice.onerror=()=>{if(speaking51===voice){speaking51=null;toast('Não consegui ler em voz alta.')}};
 speechSynthesis.speak(voice)
}
const voiceSheet=node('dialog','sheet');voiceSheet.id='voiceSheet';
const transcript=node('textarea'),note51=node('p'),ask51=btn('Perguntar à Letícia',askTranscript,'wide');
const voiceHead=node('div','sh');voiceHead.append(node('span'),node('h3','','Transcrição'),btn('Fechar',()=>voiceSheet.close(),'lk'));
transcript.maxLength=3500;transcript.rows=6;transcript.placeholder='Transcrevendo…';
voiceSheet.append(voiceHead,note51,transcript,ask51);document.body.append(voiceSheet);
let voiceRequest=0,voiceMid;
voiceSheet.onclose=()=>{voiceRequest++;transcript.value=''};
async function transcribe51(id){
 const seq=epoch;
 if(!await ask('Enviar este áudio à Groq para transcrever? A prévia fica só neste aparelho. Use áudios que você tem permissão de compartilhar.')||epoch!==seq)return;
 const next=++voiceRequest;voiceMid=id;
 transcript.value='';transcript.disabled=ask51.disabled=true;
 voiceSheet.showModal();note51.textContent='Lendo a mensagem de voz…';
 try{
  const d=await call('transcribe',{id});if(next!==voiceRequest||epoch!==seq)return;
  transcript.value=d.text;transcript.disabled=ask51.disabled=false;
  note51.textContent='Revise o texto. Ao perguntar, a transcrição e a resposta aparecem no grupo.'
 }catch(e){if(next===voiceRequest){transcript.placeholder='';note51.textContent=e.message}}
}
function askTranscript(){
 const text=transcript.value.trim();if(!text)return;
 voiceSheet.close();send('send',{kind:'text',body:'@'+ai.name+' · Voz transcrita — '+text,reply_to:voiceMid})
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)stopVoice()});
