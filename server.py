"""Yerel Seslen motoru: pip install seslen-tts && python server.py  ->  http://localhost:8000"""
import io, json, wave
from functools import partial
from pathlib import Path
import threading
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
import numpy as np
from seslen_tts import Seslen

model = Seslen()
kilit = threading.Lock()

class H(SimpleHTTPRequestHandler):
    def send(self, code, kind, body):
        self.send_response(code); self.send_header("Content-Type", kind); self.end_headers(); self.wfile.write(body)
    def do_GET(self):
        if self.path == "/api/info": return self.send(200, "application/json", b'{"motor":"seslen"}')
        super().do_GET()
    def do_POST(self):
        try:
            d = json.loads(self.rfile.read(min(int(self.headers["Content-Length"]), 10000)))
            with kilit: a = model.tum(d["text"], ses=d["ses"], ton=d["ton"], hiz=d["hiz"], perde=d["perde"], yogunluk=d["yogunluk"])
            f = io.BytesIO()
            with wave.open(f, "wb") as w:
                w.setnchannels(1); w.setsampwidth(2); w.setframerate(24000)
                w.writeframes((np.clip(a, -1, 1) * 32767).astype("<i2").tobytes())
            self.send(200, "audio/wav", f.getvalue())
        except Exception as e:
            self.send(500, "text/plain; charset=utf-8", str(e).encode())

ThreadingHTTPServer(("127.0.0.1", 8000), partial(H, directory=str(Path(__file__).parent))).serve_forever()
