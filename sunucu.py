"""BoardBlog ses sunucusu (seslen-tts). Kurulum: pip install "seslen-tts[hepsi]" fastapi uvicorn
Çalıştırma: python sunucu.py  →  http://127.0.0.1:8000 (yanındaki index.html açılır)"""
import io, os, re, threading, wave
from pathlib import Path
import numpy as np
import uvicorn
from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, Response
from pydantic import BaseModel, Field
from seslen_tts import Seslen

SESLER = {"ayse", "zeynep", "fatma", "emre", "hasan", "koca"}
TONLAR = {"otomatik", "notr", "neseli", "heyecan", "uyari", "merak", "ozur", "uzgun", "kizgin", "fisilti"}
HZ = 24000
model, kilit = Seslen(), threading.Lock()
# Modelleri açılışta yükle: ilk seslendirme beklemesin
list(model.seslendir("Merhaba, nasılsınız?", ses="ayse", ton="otomatik", uslup="otomatik"))
app = FastAPI()
app.add_middleware(CORSMiddleware, allow_origins=["https://immaculate-tr.github.io"],
                   allow_methods=["*"], allow_headers=["*"])

class Istek(BaseModel):
    metin: str = Field(min_length=1, max_length=2000)
    ses: str = "ayse"
    ton: str = "otomatik"

@app.get("/")
def sayfa():
    return FileResponse(Path(__file__).with_name("index.html"))

@app.get("/api/saglik")
def saglik():
    return {"motor": "seslen"}

@app.post("/api/seslendir")
def seslendir(i: Istek):
    if i.ses not in SESLER or i.ton not in TONLAR:
        raise HTTPException(400, "Geçersiz ses veya duygu")
    parcalar = []
    with kilit:
        i.metin = re.sub(r"\[nefes\]", " … ", i.metin)
        for bolum in re.split(r"(\[duraklama(?:\s+\d+(?:[.,]\d+)?)?\])", i.metin):
            d = re.fullmatch(r"\[duraklama(?:\s+([\d.,]+))?\]", bolum)
            if d:
                sn = min(10.0, float((d[1] or "0.8").replace(",", ".")))
                parcalar.append(np.zeros(int(HZ * sn), np.float32))
            elif re.search(r"\w", bolum):
                for p in model.seslendir(bolum, ses=i.ses, ton=i.ton, uslup="otomatik"):
                    parcalar += [p.ses, np.zeros(int(HZ * p.sessizlik_ms / 1000), np.float32)]
    if not parcalar:
        raise HTTPException(400, "Okunacak metin yok")
    pcm = (np.clip(np.concatenate(parcalar), -1, 1) * 32767).astype("<i2")
    cikti = io.BytesIO()
    with wave.open(cikti, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(HZ); w.writeframes(pcm.tobytes())
    return Response(cikti.getvalue(), media_type="audio/wav")

if __name__ == "__main__":
    uvicorn.run(app, host=os.environ.get("HOST", "127.0.0.1"), port=int(os.environ.get("PORT", "8000")))
