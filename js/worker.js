import * as tts from 'https://cdn.jsdelivr.net/npm/@mintplex-labs/piper-tts-web@1.0.4/+esm';
onmessage=async({data:{text,voiceId}})=>{try{
const blob=await tts.predict({text,voiceId},p=>postMessage({yuzde:p.total?Math.round(p.loaded*100/p.total):0}));
postMessage({blob})}catch(e){postMessage({hata:String(e.message||e)})}};
