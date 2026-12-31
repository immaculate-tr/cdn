#!/usr/bin/env bash
# Ubuntu 24.04 (Oracle A1, arm64). Zip'i ayıklayıp bu klasörde çalıştırın:  bash kur.sh
set -e
sudo apt-get update && sudo apt-get install -y python3-venv
python3 -m venv .venv
.venv/bin/pip install torch --index-url https://download.pytorch.org/whl/cpu
.venv/bin/pip install pocket-tts-turkish soundfile
curl -L -o /tmp/cf.deb https://github.com/cloudflare/cloudflared/releases/latest/download/cloudflared-linux-arm64.deb
sudo dpkg -i /tmp/cf.deb
cloudflared tunnel login
cloudflared tunnel create ses
cloudflared tunnel route dns ses ses.boardblog.net
servis() { sudo tee /etc/systemd/system/$1.service >/dev/null <<S
[Unit]
After=network-online.target
[Service]
User=$USER
WorkingDirectory=$PWD
ExecStart=$2
Restart=always
[Install]
WantedBy=multi-user.target
S
}
servis ses "$PWD/.venv/bin/python server.py"
servis ses-tunel "/usr/bin/cloudflared tunnel run --url http://localhost:8000 ses"
sudo systemctl daemon-reload && sudo systemctl enable --now ses ses-tunel
echo "Hazır: https://ses.boardblog.net (model ilk açılışta iner, birkaç dakika bekleyin)"
