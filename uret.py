# metin.txt -> uretilen/ses.wav ve ses.mp3 (Pocket TTS Turkish, işlemcide)
import os, re, numpy as np, soundfile as sf
from pocket_tts_turkish import TurkishTTS

DUYGU = {"NEŞELİ":"mutlu","MUTLU":"mutlu","GÜLEREK":"mutlu","COŞKULU":"mutlu","HEYECANLI":"mutlu","ÜZGÜN":"üzgün",
         "KIZGIN":"kızgın","ŞAŞKIN":"şaşkın","SAKİN":"sakin","DÜŞÜNCELİ":"sakin","ROMANTİK":"sakin"}

def tahmin(s):
    k = s.lower()
    if re.search("maalesef|üzgün|özlü|ağla", k): return "üzgün"
    if re.search("beklemiyordum|inanamıyorum|ne oldu", k): return "şaşkın"
    if re.search("öfke|rezalet|yeter artık", k): return "kızgın"
    if "!" in s: return "mutlu"
    return None

satirlar = [s.strip() for s in open("metin.txt", encoding="utf-8") if s.strip()]
ses_adi = "female_1"
if satirlar and satirlar[0].lower().startswith("ses:"):
    ses_adi = satirlar.pop(0).split(":", 1)[1].strip()
if not satirlar: raise SystemExit("metin.txt içinde okunacak yazı yok.")

tts = TurkishTTS.from_pretrained(device="cpu")
dosyalar = {os.path.splitext(f)[0]: os.path.join("ornekler", f) for f in os.listdir("ornekler") if f.lower().endswith((".wav", ".mp3"))}
ses = tts.voice_from_file(dosyalar[ses_adi]) if ses_adi in dosyalar else ses_adi

parcalar = []
for satir in satirlar:
    e = re.match(r"\[(.+?)\]\s*", satir)
    duygu = (DUYGU.get(e.group(1).strip()) if e else None) or tahmin(satir)
    soz = re.sub(r"\[[^\]]*\]|[\U0001F000-\U0001FAFF]", "", satir).strip()
    if not soz: continue
    ek = {"emotion": duygu} if duygu else {}
    parcalar += [tts.generate(soz, voice=ses, **ek), np.zeros(int(tts.sample_rate * 0.4), dtype="float32")]

os.makedirs("uretilen", exist_ok=True)
tum = np.concatenate(parcalar)
sf.write("uretilen/ses.wav", tum, tts.sample_rate)
sf.write("uretilen/ses.mp3", tum, tts.sample_rate)
