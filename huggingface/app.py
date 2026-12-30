import spaces
import re, numpy as np, soundfile as sf, gradio as gr
from voxcpm import VoxCPM
m = VoxCPM.from_pretrained("openbmb/VoxCPM2", load_denoiser=False, optimize=False)
hz = m.tts_model.sample_rate
import json, urllib.request
DEPO = "https://api.github.com/repos/immaculate-tr/cdn/contents/ornekler"
SESLER = {}
for x in json.load(urllib.request.urlopen(DEPO)):
    if x["name"].lower().endswith((".wav", ".mp3")):
        urllib.request.urlretrieve(x["download_url"], x["name"])
        SESLER[x["name"].rsplit(".", 1)[0]] = x["name"]
TARIF = {"NEŞELİ":"cheerful","ÜZGÜN":"sad, almost crying","GÜLEREK":"laughing","ROMANTİK":"romantic, soft","ŞAŞKIN":"surprised","COŞKULU":"very excited","DÜŞÜNCELİ":"thoughtful, slow","KIZGIN":"angry","FISILTI":"whispering"}
def tahmin(s):
    s = s.lower()
    for ipuclari, t in [(("haha","gül","😂"),"laughing"),(("maalesef","üzgün","ağla","özlü","😢"),"sad, almost crying"),(("beklemiyordum","inanamıyorum","ne oldu"),"surprised"),(("öfke","yeter","rezalet"),"angry"),(("aşk","sevgi","güzel söz"),"romantic, soft"),(("haydi","müjde"),"very excited"),(("?",),"curious"),(("!",),"cheerful")]:
        if any(i in s for i in ipuclari): return t
    return "natural"
@spaces.GPU(duration=90)
def seslendir(metin, ornek_ses, ilerleme=gr.Progress()):
    satirlar = [s.strip() for s in metin.splitlines() if s.strip()]
    if not satirlar: raise gr.Error("Önce bir yazı girin.")
    if len(metin) > 800: raise gr.Error("Ücretsiz kota için tek seferde en çok 800 karakter girin.")
    ek = {"reference_wav_path": SESLER[ornek_ses]}
    parcalar = []
    for satir in ilerleme.tqdm(satirlar):
        e = re.match(r"\[(.+?)\]\s*", satir)
        duygu = (TARIF.get(e.group(1)) if e else None) or tahmin(satir)
        soz = satir[e.end():] if e else satir
        parcalar += [m.generate(text=f"({duygu}){soz}", cfg_value=2.0, inference_timesteps=10, **ek), np.zeros(int(hz * 0.4))]
    ses = np.concatenate(parcalar)
    sf.write("ses.wav", ses, hz); sf.write("ses.mp3", ses, hz)
    return "ses.wav", ["ses.mp3", "ses.wav"]
gr.Interface(seslendir,
    [gr.Textbox(lines=10, label="Yazınız (en çok 800 karakter)"), gr.Dropdown(sorted(SESLER), value=sorted(SESLER)[0], label="Örnek ses")],
    [gr.Audio(label="Dinle"), gr.File(label="İndir (MP3 ve WAV)")],
    title="BoardBlog Ses Stüdyosu", description="Üretilen ses yapay zekâ sesidir.", submit_btn="Seslendir", clear_btn="Temizle", flagging_mode="never").queue().launch()
