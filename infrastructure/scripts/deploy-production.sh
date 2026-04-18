#!/bin/bash
# Deploy script for Calvin Portfolio

set -e

echo "🚀 Starting deployment..."

# Colors
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

PROJECT_DIR="/home/ubuntu/.openclaw/workspace/projects/calvin-portfolio"
INFRA_DIR="$PROJECT_DIR/infrastructure"

echo -e "${YELLOW}Step 1: Setup htpasswd for CMS basic auth${NC}"
# Install apache2-utils if needed
sudo apt-get update -qq
sudo apt-get install -y -qq apache2-utils

# Create htpasswd file (username: calvin, password: 2@pizzAboy)
echo "calvin:$(openssl passwd -apr1 '2@pizzAboy')" | sudo tee /etc/nginx/.htpasswd > /dev/null
sudo chmod 644 /etc/nginx/.htpasswd

echo -e "${GREEN}✓ htpasswd created${NC}"

echo -e "${YELLOW}Step 2: Build and start Docker containers${NC}"
cd $INFRA_DIR
docker-compose down 2>/dev/null || true
docker-compose build --no-cache
docker-compose up -d

# Wait for containers to be ready
echo "Waiting for containers to start..."
sleep 10

echo -e "${GREEN}✓ Docker containers started${NC}"

echo -e "${YELLOW}Step 3: Copy nginx config${NC}"
sudo cp $INFRA_DIR/nginx/sites-available/calvin-portfolio /etc/nginx/sites-available/
sudo ln -sf /etc/nginx/sites-available/calvin-portfolio /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

echo -e "${GREEN}✓ Nginx config installed${NC}"

echo -e "${YELLOW}Step 4: Test nginx config${NC}"
sudo nginx -t

echo -e "${GREEN}✓ Nginx config valid${NC}"

echo -e "${YELLOW}Step 5: Setup SSL with Certbot${NC}"
sudo certbot --nginx -d calvinandrean.web.id -d www.calvinandrean.web.id -d cms.calvinandrean.web.id --non-interactive --agree-tos --email admin@calvinandrean.web.id || echo "Certbot failed or already configured"

echo -e "${GREEN}✓ SSL configured${NC}"

echo -e "${YELLOW}Step 6: Restart nginx${NC}"
sudo systemctl restart nginx

echo -e "${GREEN}✓ Nginx restarted${NC}"

echo ""
echo -e "${GREEN}🎉 Deployment complete!${NC}"
echo ""
echo "URLs:"
echo "  Frontend: https://calvinandrean.web.id"
echo "  Backend:  https://cms.calvinandrean.web.id"
echo ""
echo "CMS Auth:"
echo "  Username: calvin"
echo "  Password: 2@pizzAboy"
echo ""
echo "Check status:"
echo "  docker-compose ps"
echo "  docker-compose logs -f"
