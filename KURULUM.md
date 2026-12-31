# Kalıcı kurulum (sürekli açık bir bilgisayar)
1. Python 3.12 kurun. Klasörde: `pip install pocket-tts-turkish soundfile`
2. `python server.py` çalıştırın, http://localhost:8000 adresinde deneyin (ilk açılışta model iner).
3. cloudflared kurun (Cloudflare Zero Trust indirme sayfası), sonra:
```
cloudflared tunnel login
cloudflared tunnel create ses
cloudflared tunnel route dns ses ses.boardblog.net
cloudflared tunnel run --url http://localhost:8000 ses
```
boardblog.net alan adı Cloudflare hesabınızda olmalıdır. İki pencere de açık kaldıkça site çalışır.
