# BoardBlog AI Voice Studio

## Motorlar
- **Piper (GitHub Pages):** ses tarayıcıda üretilir, metin sunucuya gitmez. 3 Türkçe ses. Duygu, hız, perde yok.
- **Seslen (bilgisayarda):** `pip install seslen-tts`, sonra `python server.py`, adres http://localhost:8000 . 6 ses, 9 duygu. İlk açılışta yaklaşık 330 MB model iner.

## Uzun makaleler
Metin sınırı konmadı; pratik sınır cihaz belleği ve işlem süresidir (WAV en çok 4 GB). Hata olursa sayfayı kapatmadan Seslendir’e basınca kaldığı yerden sürer.

## GitHub Pages
1. Depo açın, tüm dosyaları (`.github` dahil) `main` dalına yükleyin.
2. Settings > Pages > Source: **GitHub Actions**.
3. Actions sekmesinde `deploy` tamamlanınca adres görünür.

## Cloudflare alan adı (ör. ses.alanadiniz.com)
1. Alan adını Cloudflare'e ekleyip kayıt kuruluşunda ad sunucularını değiştirin.
2. GitHub Settings > Pages > Custom domain alanına `ses.alanadiniz.com` yazın.
3. Cloudflare DNS: `CNAME`, ad `ses`, hedef `KULLANICI.github.io`, önce "DNS only".
4. GitHub'da "Enforce HTTPS" açılınca proxy'yi açın, SSL/TLS modunu **Full (strict)** yapın.
Worker gerekmez.

## Lisans ve atıf
- Bu kod: MIT. Seslen kodu MIT, model ve sesleri CC BY-SA 4.0 (seslen-tr).
- piper-tts-web MIT. Piper ses modellerinin lisanslarını model kartlarından ayrıca doğrulayın. lamejs LGPL.
- Üretilen sesin yapay zekâ sesi olduğunu dinleyiciye belirtin. Gerçek kişileri taklit etmeyin.

## Test durumu
Yalnız metin işleme Node ile denendi. Ses üretimi, MP3/WAV, tarayıcılar, mobil, çevrimdışı ve dağıtım **test edilmedi**.

## Bilinen eksikler
Seslen tarayıcıya taşınmadı. Pocket TTS Turkish ve Enpe AI incelenmedi. Cümle sonu, vurgu ve nefes ayarı yok. İleri/geri sarma tarayıcının oynatıcısıyla yapılır. Modeller çevrimdışı önbelleği tarayıcı desteğine bağlıdır.
