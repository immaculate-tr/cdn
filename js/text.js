const B=['','bir','iki','üç','dört','beş','altı','yedi','sekiz','dokuz'],O=['','on','yirmi','otuz','kırk','elli','altmış','yetmiş','seksen','doksan'];
const AY='Ocak Şubat Mart Nisan Mayıs Haziran Temmuz Ağustos Eylül Ekim Kasım Aralık'.split(' ');
export function sayi(n){n=Number(n);if(!Number.isSafeInteger(n))return String(n);if(n===0)return'sıfır';const r=[];
for(const[v,a]of[[1e12,'trilyon'],[1e9,'milyar'],[1e6,'milyon'],[1e3,'bin'],[1,'']]){const k=Math.floor(n/v);n%=v;if(!k)continue;
const y=Math.floor(k/100);if(!(v===1e3&&k===1))r.push(y>1?B[y]:'',y?'yüz':'',O[Math.floor(k/10)%10],B[k%10]);r.push(a)}
return r.filter(Boolean).join(' ')}
const ondalik=s=>{const[t,k]=s.replace(/\./g,'').split(',');return sayi(t)+(k?' virgül '+(k[0]==='0'?[...k].map(sayi).join(' '):sayi(k)):'')};
const N='(\\d{1,3}(?:\\.\\d{3})+(?:,\\d+)?|\\d+(?:,\\d+)?)';
export function normalize(t){return t
.replace(/\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b/g,(m,g,a,y)=>AY[a-1]?`${sayi(g)} ${AY[a-1]} ${sayi(y)}`:m)
.replace(/\b([01]?\d|2[0-3]):([0-5]\d)\b/g,(m,s,d)=>sayi(s)+(+d?' '+sayi(d):''))
.replace(new RegExp('%\\s?'+N,'g'),(m,x)=>'yüzde '+ondalik(x))
.replace(new RegExp('(?:₺\\s?'+N+')|(?:'+N+'\\s?(?:TL\\b|₺))','g'),(m,a,b)=>ondalik(a||b)+' lira')
.replace(new RegExp(N,'g'),(m,x)=>ondalik(x))
.replace(/\bDr\./g,'Doktor').replace(/\bProf\./g,'Profesör').replace(/\bDoç\./g,'Doçent').replace(/\bvb\./g,'ve benzeri').replace(/\bvs\./g,'vesaire').replace(/(?<!\p{L})örn\./giu,'örneğin')}
const sira=s=>s.replace(/(?<![\d.,])(\d{1,4})\.(?=[ \t]+\p{Ll})/gu,(m,n)=>{const w=sayi(n),u=w.match(/[aeıioöuü]/g).pop(),h='aı'.includes(u)?'ı':'ei'.includes(u)?'i':'ou'.includes(u)?'u':'ü';
return w==='dört'?'dördüncü':/[aeıioöuü]$/.test(w)?w+'nc'+h:w+h+'nc'+h})
export const TONLAR={'NÖTR':'notr','NEŞELİ':'neseli','HEYECANLI':'heyecan','UYARI':'uyari','MERAKLI':'merak','ÖZÜR':'ozur','ÜZGÜN':'uzgun','KIZGIN':'kizgin','FISILTI':'fisilti'};
const ETIKET=[[/laugh|güler|gülüş|kahkaha/,'neseli','gul'],[/cry|cries|sob|ağla/,'uzgun','agla'],[/excit|heyecan|coşku/,'heyecan'],[/playful|happy|neşe|mutlu/,'neseli'],
[/thoughtful|calm|düşünce|sakin|nötr/,'notr'],[/curious|merak|şaşkın|surpris/,'merak'],[/sad|sulk|üzgün|hüzün|küs/,'uzgun'],[/angry|kızgın|öfke/,'kizgin'],[/whisper|fısıl/,'fisilti'],[/sorry|özür/,'ozur'],[/warn|uyarı|ciddi|endişe/,'uyari']];
const tahmin=s=>/özür|affed/i.test(s)?'ozur':/maalesef|üzgün|acıklı|ne yazık|ağlad|gözyaş|kaybettik/i.test(s)?'uzgun':/dikkat|sakın/i.test(s)?'uyari':/öfke|yeter artık|rezalet/i.test(s)?'kizgin':/inanılmaz|müjde|heyecan/i.test(s)?'heyecan':/harika|mutlu|sevin|eğlenceli/i.test(s)?'neseli':/\?/.test(s)?'merak':/!/.test(s)?'neseli':'notr';
const temizle=s=>s.replace(/https?:\/\/(?:www\.)?(\S+?)\/?(?=\s|$)/g,(m,u)=>u.replace(/\./g,' nokta ').replace(/\//g,' bölü ')).replace(/\bTMDB\b/g,'te me de be').replace(/[\p{Extended_Pictographic}\uFE0F\u200D]/gu,'');
export function parcala(metin,varsayilan){const out=[];
for(const par of metin.split(/\n+/)){let etiket=null;const bas=out.length;
const isaretli=par.replace(/[😂🤣😆]+|\b(?:ha){2,}h?\b/giu,'[laughs]').replace(/[😭😢]+/gu,'[cries]');
for(const bolum of temizle(isaretli).split(/(\[[^\]]+\])/)){const m=bolum.match(/^\[(.+)\]$/);
if(m){const a=m[1].toLocaleLowerCase('tr'),en=m[1].toLowerCase();
if(/pause|durak|bekle/.test(a)){out.push({sessiz:700});continue}
const e=ETIKET.find(([r])=>r.test(a)||r.test(en));if(e){etiket=e[1];if(e[2])out.push({efekt:e[2]})}continue}
for(const c of normalize(sira(bolum)).match(/[^.!?…]+[.!?…]*/g)||[]){let s=c.trim();if(!/\p{L}/u.test(s))continue;
const ton=etiket||(varsayilan==='oto'?tahmin(s):varsayilan);
while(s.length>240){let i=s.lastIndexOf(' ',240);if(i<1)i=240;out.push({text:s.slice(0,i),ton});s=s.slice(i).trim()}
out.push({text:s,ton})}}
if(out.length>bas)out[out.length-1].par=true}return out}

// Metnin türünü sözcük ipuçlarından tahmin eder
const TUR=[['Masal',/bir varmış|evvel zaman|masal|prenses|padişah|ormanda/g],['Haber',/açıkland[ıi]|bildirildi|yetkili|bakanlı|son dakika|belirtti|göre,/g],
['Reklam',/indirim|kampanya|fırsat|hemen (al|dene|indir)|sadece|ücretsiz/g],['Eğitim',/adım|öncelikle|örneğin|nasıl yapılır|ders|malzeme/g],
['Belgesel',/yüzyıl|milyon yıl|tarihi|medeniyet|araştırmacı|doğa/g],['Sohbet',/kardeşim|düşünsene|bak |yani|sana|bence|ne yaparsın|\?/g]];
export function turBul(metin){const m=metin.toLocaleLowerCase('tr');let en='Sohbet',puan=0;
for(const[ad,r]of TUR){const p=(m.match(r)||[]).length;if(p>puan){puan=p;en=ad}}return en}
