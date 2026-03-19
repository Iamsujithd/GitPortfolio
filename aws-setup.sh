#!/usr/bin/env bash
# =======================================================
# GitPortfolio — AWS EC2 Bootstrap Script
# Tested on: Amazon Linux 2023 / Ubuntu 22.04 LTS
# Instance type recommended: t3.small or higher
# =======================================================
set -e

echo "==> Updating system packages..."
if command -v apt-get &>/dev/null; then
    sudo apt-get update -y
    sudo apt-get upgrade -y
    PKG_MANAGER="apt"
else
    sudo yum update -y
    PKG_MANAGER="yum"
fi

echo "==> Installing Docker..."
if ! command -v docker &>/dev/null; then
    if [ "$PKG_MANAGER" = "apt" ]; then
        sudo apt-get install -y docker.io
    else
        sudo yum install -y docker
    fi
    sudo systemctl start docker
    sudo systemctl enable docker
    sudo usermod -aG docker $USER
    echo "NOTE: Log out and back in for docker group to take effect, or use 'newgrp docker'"
fi

echo "==> Installing Docker Compose v2..."
if ! command -v docker-compose &>/dev/null && ! docker compose version &>/dev/null; then
    COMPOSE_VERSION="v2.24.5"
    sudo curl -L "https://github.com/docker/compose/releases/download/${COMPOSE_VERSION}/docker-compose-$(uname -s)-$(uname -m)" \
         -o /usr/local/bin/docker-compose
    sudo chmod +x /usr/local/bin/docker-compose
fi

echo "==> Installing Git..."
if ! command -v git &>/dev/null; then
    if [ "$PKG_MANAGER" = "apt" ]; then
        sudo apt-get install -y git
    else
        sudo yum install -y git
    fi
fi

echo "==> Cloning repository..."
# Replace this URL with your actual Git repo
REPO_URL="${REPO_URL:-https://github.com/YOUR_GITHUB_USERNAME/gitportfolio}"
APP_DIR="${APP_DIR:-/opt/gitportfolio}"

if [ -d "$APP_DIR" ]; then
    echo "Directory exists, pulling latest..."
    cd "$APP_DIR" && git pull
else
    git clone "$REPO_URL" "$APP_DIR"
    cd "$APP_DIR"
fi

echo "==> Setting up environment variables..."
if [ ! -f "$APP_DIR/.env" ]; then
    cp "$APP_DIR/.env.example" "$APP_DIR/.env"
    echo ""
    echo "============================================================"
    echo "ACTION REQUIRED: Edit the .env file with your actual keys:"
    echo "  sudo nano $APP_DIR/.env"
    echo ""
    echo "  GITHUB_TOKEN=ghp_your_token_here"
    echo "  AI_API_KEY=your_gemini_or_openai_key"
    echo "  AI_PROVIDER=gemini"
    echo "============================================================"
    echo ""
    read -p "Press Enter after editing .env to continue deployment..."
fi

echo "==> Starting services with Docker Compose..."
cd "$APP_DIR"
docker compose pull --ignore-pull-failures || true
docker compose up -d --build

echo ""
echo "============================================================"
echo "✅ GitPortfolio deployed successfully!"
echo ""
INSTANCE_IP=$(curl -s http://169.254.169.254/latest/meta-data/public-ipv4 2>/dev/null || echo "YOUR_EC2_IP")
echo "  App URL: http://${INSTANCE_IP}"
echo ""
echo "Useful commands:"
echo "  View logs:    docker compose -f $APP_DIR/docker-compose.yml logs -f"
echo "  Status:       docker compose -f $APP_DIR/docker-compose.yml ps"
echo "  Restart:      docker compose -f $APP_DIR/docker-compose.yml restart"
echo "  Stop:         docker compose -f $APP_DIR/docker-compose.yml down"
echo "============================================================"

echo ""
echo "==> Configure AWS Security Group to allow:"
echo "  - Port 80 (HTTP)  — Inbound, Source: 0.0.0.0/0"
echo "  - Port 22 (SSH)   — Inbound, Source: Your IP"
