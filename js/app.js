import {parcala,TONLAR,turBul} from './text.js';
import {hizlandir} from './hiz.js';
const $=id=>document.getElementById(id);
let motor='piper',worker,iptal,hz,url;
const durum=t=>$('durum').textContent=t;
const PIPER=[['tr_TR-dfki-medium','DFKI'],['tr_TR-fahrettin-medium','Fahrettin'],['tr_TR-fettah-medium','Fettah']];
const SESLEN=[['ayse','Ayşe, olgun kadın'],['zeynep','Zeynep, genç kız'],['fatma','Fatma, nine'],['emre','Emre, genç erkek'],['hasan','Hasan, dede'],['koca','Koca, çizgi dev']];
// [tempo, cümle arası ms]
const TARZ={'Sohbet':[1,250],'Haber':[1.08,220],'Belgesel':[.92,450],'Masal':[.88,500],'Şiir':[.82,700],'Reklam':[1.12,180],'Eğitim':[.93,400]};
const doldur=(el,l)=>el.replaceChildren(...l.map(([v,a])=>new Option(a,v)));
async function basla(){
 try{const r=await fetch('api/info');if(r.ok&&(await r.json()).motor==='seslen')motor='seslen'}catch{}
 const s=motor==='seslen';
 doldur($('ses'),s?SESLEN:PIPER);doldur($('ton'),[['oto','otomatik'],...Object.entries(TONLAR).map(([a,v])=>[v,a.toLocaleLowerCase('tr')])]);
 doldur($('tarz'),[['oto','Otomatik'],...Object.keys(TARZ).map(k=>[k,k])]);
 for(const id of['ton','yogunluk','perde'])$(id).disabled=!s;
 $('motor').textContent=s?'Seslen motoru: 6 ses ve 9 duygu, bu bilgisayarda çalışıyor.':'Piper motoru: tarayıcıda çalışır. Duygu, hız ve perde desteklemediği için kapalıdır. İlk kullanımda her ses için büyük bir model indirilir.';
}
$('tarz').onchange=()=>{const t=TARZ[$('tarz').value];if(t)$('dur').value=t[1]};
$('metin').oninput=()=>{const t=$('metin').value,k=t.trim()?t.trim().split(/\s+/).length:0;$('say').textContent=`${t.length} karakter, ${k} kelime, yaklaşık ${Math.ceil(k/2.3)} sn`};
$('dosya').onchange=async e=>{const f=e.target.files[0];if(f){$('metin').value=await f.text();$('metin').oninput()}};
$('temizle').onclick=()=>{$('metin').value='';$('metin').oninput()};
function piper(text){return new Promise((res,rej)=>{
 worker??=new Worker('js/worker.js',{type:'module'});iptal=()=>rej(new Error('Durduruldu'));
 worker.onerror=()=>{worker=null;rej(new Error('Motor yüklenemedi. Bağlantınızı ve tarayıcı sürümünü kontrol edin.'))};
 worker.onmessage=({data})=>{if(data.blob)res(data.blob);else if(data.hata)rej(new Error(data.hata));else durum(`Model indiriliyor: %${data.yuzde}`)};
 worker.postMessage({text,voiceId:$('ses').value})})}
async function seslen(p){const c=new AbortController();iptal=()=>c.abort();
 const r=await fetch('api/tts',{method:'POST',signal:c.signal,body:JSON.stringify({text:p.text,ses:$('ses').value,ton:p.ton,hiz:1,perde:+$('perde').value,yogunluk:$('yogunluk').value/100})});
 if(!r.ok)throw new Error(await r.text());return r.blob()}
let parcalarPcm=[],tepe=[],anahtar='',dur_=false,bitti=false;
const bekle=ms=>new Promise(r=>setTimeout(r,ms));
async function dene(p){for(let n=1;;n++){try{return await(motor==='seslen'?seslen(p):piper(p.text))}
 catch(e){if(dur_||n===3)throw e;worker?.terminate();worker=null;durum(`Hata, yeniden deneniyor (${n}/2)`);await bekle(1000*n)}}}
$('uret').onclick=async()=>{
 const ek={...kayit};let tur='';
 if($('tarz').value==='oto'){tur=turBul($('metin').value);const[hiz,ses]={Masal:['0.85','fatma'],Haber:['1','ayse'],Reklam:['1.25','zeynep'],Eğitim:['0.85','ayse'],Belgesel:['0.85','ayse'],Sohbet:['1','emre']}[tur];
  $('dur').value=TARZ[tur][1];$('hiz').value=hiz;$('ton').value='oto';if(motor==='seslen')$('ses').value=ses}
 const liste=parcala($('metin').value,$('ton').value).filter(p=>!p.efekt||ek[p.efekt]);if(!liste.length)return durum('Önce bir metin yazın.');
 const k=JSON.stringify([liste,Object.values(ek).map(x=>x&&[x.name,x.size,x.lastModified]),...['ses','yogunluk','hiz','perde','dur','seviye'].map(i=>$(i).value)]);
 if(k!==anahtar||bitti){anahtar=k;parcalarPcm=[];tepe=[];bitti=false}
 dur_=false;$('uret').disabled=true;$('durdur').disabled=false;$('wav').disabled=$('mp3').disabled=true;
 hz=motor==='seslen'?24000:22050;const ctx=new OfflineAudioContext(1,1,hz),g=$('seviye').value/100;let son='';
 try{for(let i=parcalarPcm.length;i<liste.length;i++){if(dur_)throw new Error('Durduruldu');
   durum(`Seslendiriliyor: ${i+1}/${liste.length}`);const p=liste[i],b=p.sessiz?null:p.efekt?ek[p.efekt]:await dene(p);
   let f=b?(await ctx.decodeAudioData(await b.arrayBuffer())).getChannelData(0):new Float32Array(Math.round(hz*p.sessiz/1000));
   if(p.text)f=hizlandir(f,+$('hiz').value,hz);
   const es=p.text&&i<liste.length-1?Math.round(hz*$('dur').value*(p.par?2:1)/1000):0,d=new Int16Array(f.length+es);let m=0;
   f.forEach((v,j)=>{const x=Math.max(-1,Math.min(1,v*g));d[j]=x*32767;m=Math.max(m,Math.abs(x))});
   parcalarPcm.push(new Blob([d]));tepe.push(m)}
  bitti=true;son=(tur?`Algılanan tarz: ${tur}. `:'')+'Hazır. Bu ses yapay zekâ ile üretildi.'
 }catch(e){son=`${e.message}. Tamamlanan ${parcalarPcm.length}/${liste.length} parça indirilebilir; kaldığı yerden sürdürmek için Seslendir’e basın.`}
 if(parcalarPcm.length){URL.revokeObjectURL(url);url=URL.createObjectURL(wav());$('oynat').src=url;dalga();$('wav').disabled=$('mp3').disabled=false}
 durum(son);$('uret').disabled=false;$('durdur').disabled=true};
$('durdur').onclick=()=>{dur_=true;iptal?.();worker?.terminate();worker=null};
$('ses').onchange=()=>{worker?.terminate();worker=null};
function wav(){const n=parcalarPcm.reduce((a,b)=>a+b.size,0),h=new DataView(new ArrayBuffer(44)),y=(o,s)=>[...s].forEach((c,i)=>h.setUint8(o+i,c.charCodeAt(0)));
 y(0,'RIFF');h.setUint32(4,36+n,true);y(8,'WAVEfmt ');h.setUint32(16,16,true);h.setUint16(20,1,true);h.setUint16(22,1,true);h.setUint32(24,hz,true);h.setUint32(28,hz*2,true);h.setUint16(32,2,true);h.setUint16(34,16,true);y(36,'data');h.setUint32(40,n,true);
 return new Blob([h,...parcalarPcm],{type:'audio/wav'})}
function indir(b,ad){const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=ad;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
$('wav').onclick=()=>indir(wav(),'yapay-ses.wav');
$('mp3').onclick=async()=>{$('mp3').disabled=$('uret').disabled=true;try{const e=new lamejs.Mp3Encoder(1,hz,128),c=[];
 for(const[i,p]of parcalarPcm.entries()){durum(`MP3 hazırlanıyor: ${i+1}/${parcalarPcm.length}`);const d=new Int16Array(await p.arrayBuffer());
  for(let j=0;j<d.length;j+=1152)c.push(e.encodeBuffer(d.subarray(j,j+1152)));await bekle(0)}
 c.push(e.flush());indir(new Blob(c,{type:'audio/mpeg'}),'yapay-ses.mp3');durum('MP3 indirildi.')}catch{durum('MP3 oluşturulamadı. WAV indirebilirsiniz.')}
 $('mp3').disabled=$('uret').disabled=false};
function dalga(){const c=$('dalga'),x=c.getContext('2d'),w=c.width/tepe.length;x.clearRect(0,0,c.width,c.height);x.fillStyle='#e0a100';
 tepe.forEach((m,i)=>x.fillRect(i*w,40-m*38,Math.max(1,w-1),m*76+1))}
const kayit={};
const db=new Promise((ok,no)=>{const r=indexedDB.open('studyo',1);r.onupgradeneeded=()=>r.result.createObjectStore('ses');r.onsuccess=()=>ok(r.result);r.onerror=no});
for(const id of['gul','agla']){
 db.then(d=>{const r=d.transaction('ses').objectStore('ses').get(id);r.onsuccess=()=>{if(r.result&&!kayit[id]){kayit[id]=r.result;$(id+'Ad').textContent='Kayıtlı: '+r.result.name}}}).catch(()=>durum('Örnek ses listesi alınamadı.'));
 $(id).onchange=()=>{const f=$(id).files[0];if(!f)return;kayit[id]=f;$(id+'Ad').textContent='Kayıtlı: '+f.name;db.then(d=>d.transaction('ses','readwrite').objectStore('ses').put(f,id)).catch(()=>{})}}
$('isaretler').onclick=e=>{const t=e.target.dataset.e;if(!t)return;const m=$('metin'),i=m.value.lastIndexOf('\n',m.selectionStart-1)+1,eski=m.value.slice(i).match(/^\[[^\]\n]+\] ?/);
 m.setRangeText(t,i,i+(eski?eski[0].length:0),'end');m.focus();m.oninput()};
async function sesListesi(){
 if(location.hostname.endsWith('.github.io')){const u=location.hostname.split('.')[0],d=location.pathname.split('/')[1]||location.hostname;
  try{const r=await fetch(`https://api.github.com/repos/${u}/${d}/contents/ornekler`);if(r.ok)return(await r.json()).map(x=>x.name).filter(n=>/\.(wav|mp3)$/i.test(n))}catch{}}
 return(await fetch('ornekler/liste.json',{cache:'no-store'})).json()}
sesListesi().then(l=>{for(const f of l){
 const ad=f.replace(/\.\w+$/,''),k=document.createElement('div'),b=document.createElement('strong'),a=document.createElement('audio');
 b.textContent=ad;a.controls=true;a.preload='none';a.src='ornekler/'+encodeURIComponent(f);k.append(b,a);
 if(SESLEN.some(s=>s[0]===ad)){const s=document.createElement('button');s.textContent='Bu sesi seç';s.onclick=()=>{if(motor!=='seslen')return durum('Bu ses yalnız Seslen motorunda (server.py) kullanılabilir.');$('ses').value=ad;$('tarz').value='Sohbet';durum(ad+' seçildi.')};k.append(s)}
 $('ornekler').append(k)}}).catch(()=>durum('Örnek ses listesi alınamadı.'));
navigator.serviceWorker?.register('sw.js');basla();
