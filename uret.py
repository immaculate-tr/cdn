"""METIN ve SES ortam değişkenlerinden cikti/ses.wav üretir."""
import os, re
import numpy as np
import soundfile as sf
from pocket_tts_turkish import TurkishTTS

DUYGU = {"mutlu": r"mutlu|neşe|sevinç|harika|yaşasın|başardık|güldüm|hahaha",
         "üzgün": r"üzgün|hüz[üu]n|ağla|özled|ayrılık|yalnız|maalesef|pişman",
         "kızgın": r"öfke|kızgın|sinir|yeter artık|haksızlık|nefret",
         "şaşkın": r"şaşır|şaşkın|inanamıyorum|gerçekten mi|donakal",
         "sakin": r"sakin|huzur|rahat|dingin|endişelenme"}

def bul(cumle):
    t = cumle.replace("I", "ı").replace("İ", "i").lower()
    if re.search(r"\b(değil|yok|hiç)\b", t):
        return None
    return next((d for d, k in DUYGU.items() if re.search(r"\b(?:" + k + ")", t)), None)

def parcala(metin):
    """(cümle, duygu) listesi. [mutlu] gibi etiket, sonraki etikete kadar geçerlidir; [otomatik] sıfırlar."""
    elle, sonuc = None, []
    for p in re.split(r"(\[[^\]]*\])", metin):
        if p.startswith("["):
            ad = p[1:-1].strip()
            if ad in DUYGU:
                elle = ad
            elif ad == "otomatik":
                elle = None
            continue
        for c in re.split(r"(?<=[.!?…])\s+|\n+", p):
            if re.search(r"\w", c):
                sonuc.append((c.strip(), elle or bul(c)))
    return sonuc

def main():
    parcalar = parcala(os.environ.get("METIN", ""))
    if not parcalar:
        raise SystemExit("METIN boş")
    ses = os.path.basename(os.environ.get("SES", "").strip()) or "female_1"
    tts = TurkishTTS.from_pretrained()
    if re.fullmatch(r"(fe)?male_[123]", ses):
        voice = ses
    else:
        yol = os.path.join("ornekler", ses if "." in ses else ses + ".wav")
        if not os.path.isfile(yol):
            raise SystemExit("Örnek ses bulunamadı: " + yol)
        voice = tts.voice_from_file(yol)
    bos = np.zeros(int(tts.sample_rate * 0.3), dtype=np.float32)
    cikti = []
    for cumle, duygu in parcalar:
        ek = {"emotion": duygu} if duygu else {}
        cikti += [np.asarray(tts.generate(cumle, voice=voice, **ek), dtype=np.float32), bos]
        print(duygu or "nötr", "|", cumle)
    os.makedirs("cikti", exist_ok=True)
    sf.write("cikti/ses.wav", np.concatenate(cikti), tts.sample_rate)

if __name__ == "__main__":
    main()
