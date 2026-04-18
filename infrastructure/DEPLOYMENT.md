# Deployment Quick Reference

## Project: Calvin Portfolio
Domain: calvinandrean.web.id

## Directory Structure
```
infrastructure/
├── docker-compose.yml              # Main orchestration
├── nginx/
│   ├── nginx.conf                  # Nginx main config
│   └── sites-available/
│       └── calvin-portfolio        # Site config (reverse proxy)
├── frontend/
│   ├── Dockerfile                  # Next.js 14 production
│   └── .dockerignore
├── backend/
│   ├── Dockerfile                  # Express.js production
│   └── .dockerignore
├── scripts/
│   ├── deploy.sh                   # Main deployment script
│   └── setup-ssl.sh                # SSL certificate setup
└── README.md                       # Full documentation
```

## Step-by-Step Deployment

### 1. Prerequisites Check
```bash
# Check Docker and Docker Compose
docker --version
docker-compose --version

# Ensure domain points to this VM
dig calvinandrean.web.id +short
```

### 2. Setup Environment
```bash
cd /home/ubuntu/.openclaw/workspace/projects/calvin-portfolio

# Create backend production env
cp backend/.env.production.example backend/.env.production
# Edit: nano backend/.env.production
# IMPORTANT: Change JWT_SECRET to a secure random string!

# Frontend env is auto-configured in docker-compose.yml
```

### 3. Setup SSL Certificate
```bash
cd infrastructure

# Option A: Automated script
./scripts/setup-ssl.sh calvinandrean.web.id your-email@example.com

# Option B: Manual (if port 80 is free)
docker-compose run --rm certbot certonly \
  --standalone \
  --agree-tos \
  --email your-email@example.com \
  -d calvinandrean.web.id -d www.calvinandrean.web.id
```

### 4. Deploy Application
```bash
# Full deployment
./scripts/deploy.sh production deploy

# Or manual:
docker-compose up -d --build
```

### 5. Verify Deployment
```bash
# Check all services are running
docker-compose ps

# Check logs
docker-compose logs -f

# Test endpoints
curl http://localhost:3001/health          # Backend health
curl -I http://localhost:3000              # Frontend
curl -I https://calvinandrean.web.id       # Full SSL
```

## Common Commands

### Deployment
```bash
./scripts/deploy.sh production deploy    # Deploy
./scripts/deploy.sh production status    # Check status
./scripts/deploy.sh production logs      # View logs
./scripts/deploy.sh production restart   # Restart all
./scripts/deploy.sh production stop      # Stop all
./scripts/deploy.sh production cleanup   # Clean old images
```

### Docker Compose
```bash
docker-compose up -d --build             # Build & start
docker-compose logs -f [service]         # View logs
docker-compose restart [service]         # Restart service
docker-compose down                      # Stop all
docker-compose ps                        # List containers
```

### SSL Management
```bash
# Check certificate status
docker-compose run --rm certbot certificates

# Manual renewal
docker-compose run --rm certbot renew
docker-compose exec nginx nginx -s reload

# Force renewal
docker-compose run --rm certbot renew --force-renewal
```

## Services

| Service  | Container Port | External Access | Purpose                |
|----------|----------------|-----------------|------------------------|
| nginx    | 80, 443        | calvinandrean.web.id | Reverse proxy + SSL    |
| frontend | 3000           | localhost only  | Next.js frontend       |
| backend  | 3001           | localhost only  | Express API            |
| certbot  | -              | -               | SSL certificate mgmt   |

## Routes

| URL Pattern                     | Destination                  |
|---------------------------------|------------------------------|
| /                               | Frontend (Next.js)           |
| /api/*                          | Backend (Express)            |
| /api/health                     | Health check (no rate limit) |
| /.well-known/acme-challenge/*   | Certbot (SSL validation)     |

## Troubleshooting

### Port 80/443 Already in Use
```bash
sudo netstat -tlnp | grep -E ':(80|443)'
sudo systemctl stop apache2 nginx  # If running
```

### Containers Won't Start
```bash
# Check logs
docker-compose logs -f

# Rebuild from scratch
docker-compose down -v
docker-compose up -d --build
```

### SSL Certificate Issues
```bash
# Test SSL
openssl s_client -connect calvinandrean.web.id:443 -servername calvinandrean.web.id

# Renew manually
docker-compose run --rm certbot renew
```

### Database Connection Issues
```bash
# Test from backend container
docker-compose exec backend sh -c "npx prisma db pull"
```

## Security Notes

1. **Change JWT_SECRET**: MUST change from default in production
2. **Firewall**: Allow only 22 (SSH), 80 (HTTP), 443 (HTTPS)
   ```bash
   sudo ufw default deny incoming
   sudo ufw allow 22/tcp
   sudo ufw allow 80/tcp
   sudo ufw allow 443/tcp
   sudo ufw enable
   ```
3. **SSL Auto-Renewal**: Configured via cron (check with `crontab -l`)
4. **Non-root containers**: Both frontend and backend run as non-root users

## Important Files

- `backend/.env.production` - Backend configuration (CREATE THIS!)
- `infrastructure/certbot-data/` - SSL certificates (auto-created)
- `infrastructure/nginx/sites-available/calvin-portfolio` - Nginx config

## Post-Deployment Checklist

- [ ] Domain resolves to VM IP
- [ ] HTTPS working (no certificate warnings)
- [ ] Frontend loads correctly
- [ ] API endpoints responding
- [ ] JWT_SECRET changed from default
- [ ] Firewall configured
- [ ] SSL auto-renewal cron job active
- [ ] Logs rotating (if needed)
