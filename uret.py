import os, re, numpy as np, soundfile as sf
from pocket_tts_turkish import TurkishTTS
# ses, perde çarpanı (çocuk ve yaşlı: hazır sesten efektle)
SES = {"kadin":("female_2",1),"kiz":("female_1",1),"erkek":("male_1",1),"cocuk":("female_1",1.18),"yasli":("male_1",0.9)}
def duygu(s):
    k = s.replace("I","ı").replace("İ","i").lower()
    for desen, d in [("maalesef|üzgün|özlü|ağla|kaybettik|😢|😭","üzgün"),("beklemiyordum|inanamıyorum|ne oldu|şaşır","şaşkın"),
                     ("öfke|rezalet|yeter artık","kızgın"),("huzur|sakin|derin bir nefes|romantik","sakin"),("!|harika|mutlu|gülelim|haha|😂","mutlu")]:
        if re.search(desen, k): return d
ses, perde = SES[os.environ.get("SES","kadin")]
cumleler = [c.strip() for c in re.findall(r"[^.!?…\n]+[.!?…]*", os.environ["METIN"])]
tts = TurkishTTS.from_pretrained(device="cpu")
parcalar = []
for c in cumleler:
    soz = re.sub(r"\[[^\]]*\]|[\U0001F000-\U0001FAFF]", "", c).strip()
    if not re.search(r"\w", soz): continue
    d = duygu(c)
    a = tts.generate(soz, voice=ses, **({"emotion": d} if d else {}))
    if perde != 1: a = np.interp(np.arange(0, len(a), perde), np.arange(len(a)), a).astype("float32")
    parcalar += [a, np.zeros(int(tts.sample_rate*0.3), dtype="float32")]
if not parcalar: raise SystemExit("Okunacak yazı yok")
os.makedirs("cikti", exist_ok=True)
tum = np.concatenate(parcalar)
sf.write("cikti/ses.mp3", tum, tts.sample_rate); sf.write("cikti/ses.wav", tum, tts.sample_rate)
