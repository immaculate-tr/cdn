"""BoardBlog Ses Stüdyosu sunucusu:  pip install pocket-tts-turkish soundfile  ->  python server.py"""
import base64, io, json, re, threading
from http.server import ThreadingHTTPServer, BaseHTTPRequestHandler
from pathlib import Path
import numpy as np, soundfile as sf
from pocket_tts_turkish import TurkishTTS

# ses, perde çarpanı (çocuk ve yaşlı: hazır sesten efektle)
SES = {"kadin":("female_2",1),"kiz":("female_1",1),"erkek":("male_1",1),"cocuk":("female_1",1.18),"yasli":("male_1",0.9)}
def duygu(s):
    k = s.replace("I","ı").replace("İ","i").lower()
    for desen, d in [("maalesef|üzgün|özlü|ağla|kaybettik|😢|😭","üzgün"),("beklemiyordum|inanamıyorum|ne oldu|şaşır","şaşkın"),
                     ("öfke|rezalet|yeter artık","kızgın"),("huzur|sakin|derin bir nefes|romantik","sakin"),("!|harika|mutlu|gülelim|haha|😂","mutlu")]:
        if re.search(desen, k): return d
tts = TurkishTTS.from_pretrained(device="cpu")
kilit, sira = threading.Lock(), threading.BoundedSemaphore(4)
SAYFA = Path(__file__).with_name("index.html")

def uret(metin, tip):
    ses, perde = SES[tip]
    parcalar = []
    for c in re.findall(r"[^.!?…\n]+[.!?…]*", metin):
        soz = re.sub(r"\[[^\]]*\]|[\U0001F000-\U0001FAFF]", "", c).strip()
        if not re.search(r"\w", soz): continue
        d = duygu(c)
        a = tts.generate(soz, voice=ses, **({"emotion": d} if d else {}))
        if perde != 1: a = np.interp(np.arange(0, len(a), perde), np.arange(len(a)), a).astype("float32")
        parcalar += [a, np.zeros(int(tts.sample_rate * 0.3), dtype="float32")]
    if not parcalar: raise ValueError("Okunacak yazı yok.")
    tum, sonuc = np.concatenate(parcalar), {}
    for tur in ("mp3", "wav"):
        b = io.BytesIO(); sf.write(b, tum, tts.sample_rate, format=tur.upper())
        sonuc[tur] = base64.b64encode(b.getvalue()).decode()
    return sonuc  # yalnız bellekte; diske hiçbir ses yazılmaz

class H(BaseHTTPRequestHandler):
    def yolla(self, kod, tur, govde):
        self.send_response(kod); self.send_header("Content-Type", tur); self.send_header("Content-Length", str(len(govde)))
        self.end_headers(); self.wfile.write(govde)
    def hata(self, kod, mesaj): self.yolla(kod, "text/plain; charset=utf-8", mesaj.encode())
    def do_GET(self):
        if self.path.split("?")[0] != "/": return self.hata(404, "Yok")
        self.yolla(200, "text/html; charset=utf-8", SAYFA.read_bytes())
    def do_POST(self):
        if self.path != "/api": return self.hata(404, "Yok")
        try:
            n = int(self.headers.get("Content-Length", 0))
            if not 0 < n <= 40000: return self.hata(413, "Yazı çok uzun.")
            d = json.loads(self.rfile.read(n))
            metin, tip = str(d["metin"]).strip(), d["ses"]
            if not metin or len(metin) > 5000 or tip not in SES: return self.hata(400, "En çok 5000 karakter girin.")
        except Exception: return self.hata(400, "Geçersiz istek.")
        if not sira.acquire(blocking=False): return self.hata(429, "Sunucu yoğun, biraz sonra deneyin.")
        try:
            with kilit: sonuc = uret(metin, tip)
            self.yolla(200, "application/json", json.dumps(sonuc).encode())
        except Exception as e:
            print(e); self.hata(500, "Ses üretilemedi.")
        finally: sira.release()

ThreadingHTTPServer(("127.0.0.1", 8000), H).serve_forever()
