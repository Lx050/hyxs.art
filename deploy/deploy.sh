#!/bin/bash
set -euo pipefail

LOG=/opt/huayun-birth-cn/deploy/deploy.log
APP_DIR=/opt/huayun-birth-cn
CONTAINER_NAME=huayun-birth-cn
IMAGE_NAME=huayun-birth-cn:latest
HOST_PORT=3456
APP_PORT=3000
NETWORK_NAME=zhixia-biaoshu_default
HEALTH_URL="http://127.0.0.1:${HOST_PORT}/api/health"

exec >> "$LOG" 2>&1
echo "=== Deploy started: $(date) ==="

cd "$APP_DIR"
git pull origin master

echo "Building Docker image..."
docker build -t "$IMAGE_NAME" .

echo "Restarting container..."
docker rm -f "$CONTAINER_NAME" 2>/dev/null || true
docker run -d \
  --name "$CONTAINER_NAME" \
  --restart unless-stopped \
  --network "$NETWORK_NAME" \
  -p "${HOST_PORT}:${APP_PORT}" \
  -v /opt/huayun-birth-cn/data:/app/data \
  -v /opt/huayun-birth-cn/uploads:/app/uploads \
  --env-file /opt/huayun-birth-cn/.env \
  "$IMAGE_NAME"

sleep 3
if curl -fsS "$HEALTH_URL" >/dev/null; then
  echo "Health check PASSED"
else
  echo "Health check FAILED"
  exit 1
fi
echo "=== Deploy finished: $(date) ==="
