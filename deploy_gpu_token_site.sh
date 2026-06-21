#!/usr/bin/env bash
set -euo pipefail

SITE_DIR="/var/www/rl-edu"
ARCHIVE="/tmp/gpu-token-site.tar.gz"

if [ ! -f "$ARCHIVE" ]; then
  echo "未找到 $ARCHIVE"
  echo "请先把 gpu-token-site.tar.gz 上传到 /tmp/gpu-token-site.tar.gz"
  exit 1
fi

sudo apt update
sudo apt install -y nginx

sudo mkdir -p "$SITE_DIR"
sudo tar -xzf "$ARCHIVE" -C "$SITE_DIR"
sudo chown -R www-data:www-data "$SITE_DIR"

sudo tee /etc/nginx/sites-available/rl-edu >/dev/null <<'NGINX'
server {
    listen 80 default_server;
    listen [::]:80 default_server;

    root /var/www/rl-edu;
    index index.html;

    server_name _;

    location / {
        try_files $uri $uri/ =404;
    }
}
NGINX

sudo rm -f /etc/nginx/sites-enabled/default
sudo ln -sf /etc/nginx/sites-available/rl-edu /etc/nginx/sites-enabled/rl-edu
sudo nginx -t
sudo systemctl enable --now nginx
sudo systemctl reload nginx

curl -I http://127.0.0.1
echo
echo "部署完成：打开 http://120.77.201.230 查看网站"
