# Calvin Portfolio - Docker Deployment Guide

Complete Docker infrastructure for deploying Calvin Portfolio with Nginx reverse proxy and Let's Encrypt SSL.

## Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                         Nginx (80/443)                       │
│                    Reverse Proxy + SSL                       │
└──────────────────────┬──────────────────────────────────────┘
                       │
        ┌──────────────┼──────────────┐
        │              │              │
   ┌────▼─────┐   ┌────▼─────┐   ┌────▼─────┐
   │ Frontend │   │ Backend  │   │ Certbot  │
   │  :3000   │   │  :3001   │   │ (SSL)    │
   │ Next.js  │   │ Express  │   │          │
   └──────────┘   └──────────┘   └──────────┘
```

## Project Structure

```
infrastructure/
├── docker-compose.yml          # Main orchestration file
├── nginx/
│   ├── nginx.conf              # Main nginx configuration
│   └── sites-available/
│       └── calvin-portfolio    # Site configuration
├── frontend/
│   ├── Dockerfile              # Next.js 14 production build
│   └── .dockerignore           # Frontend ignore rules
├── backend/
│   ├── Dockerfile              # Express.js production build
│   └── .dockerignore           # Backend ignore rules
├── scripts/
│   ├── deploy.sh               # Deployment automation
│   └── setup-ssl.sh            # SSL certificate setup
└── README.md                   # This file
```

## Prerequisites

- Ubuntu 20.04+ (or compatible Linux distribution)
- Docker Engine 20.10+
- Docker Compose 2.0+
- Domain `calvinandrean.web.id` pointing to your VM
- Ports 80 and 443 open in firewall

## Quick Start

### 1. Clone and Prepare

```bash
cd /home/ubuntu/.openclaw/workspace/projects/calvin-portfolio

# Ensure infrastructure directory exists
ls -la infrastructure/
```

### 2. Configure Environment

Create production environment files:

**Backend** (`backend/.env.production`):
```env
# Database
DATABASE_URL="postgresql://calvin:2@pizzAboy@168.110.215.216:5434/general_db?schema=calvin_portfolio"

# JWT
JWT_SECRET="your-super-secret-jwt-key-change-this-in-production"
JWT_EXPIRES_IN="7d"

# S3 / IDCloudHost
S3_ENDPOINT="is3.cloudhost.id"
S3_BUCKET="vecap-storage"
S3_ACCESS_KEY="PDS71SH371KGB50GUAFE"
S3_SECRET_KEY="F8NLQG05ay1G9Hxwws1uNkOwIsMCpeFZTjr9sryJ"
S3_REGION="us-east-1"
S3_FOLDER="calvin-portfolio"

# Server
PORT=3001
NODE_ENV="production"
```

**Frontend** (built-in via docker-compose):
```env
NEXT_PUBLIC_API_URL=https://calvinandrean.web.id/api
```

### 3. Setup SSL Certificate

```bash
cd infrastructure

# Run SSL setup script
./scripts/setup-ssl.sh calvinandrean.web.id admin@calvinandrean.web.id

# Or manually with certbot:
docker-compose run --rm certbot certonly \
  --standalone \
  --agree-tos \
  --no-eff-email \
  --email admin@calvinandrean.web.id \
  -d calvinandrean.web.id \
  -d www.calvinandrean.web.id
```

### 4. Deploy

```bash
# Deploy everything
./scripts/deploy.sh production deploy

# Or using docker-compose directly
docker-compose up -d --build
```

## Deployment Commands

### Using deploy.sh Script

```bash
# Full deployment
./scripts/deploy.sh production deploy

# Check status
./scripts/deploy.sh production status

# View logs
./scripts/deploy.sh production logs

# Restart services
./scripts/deploy.sh production restart

# Stop services
./scripts/deploy.sh production stop

# Rollback
./scripts/deploy.sh production rollback

# Cleanup old images
./scripts/deploy.sh production cleanup
```

### Using Docker Compose Directly

```bash
cd infrastructure

# Build and start
docker-compose up -d --build

# View logs
docker-compose logs -f

# View specific service logs
docker-compose logs -f frontend
docker-compose logs -f backend
docker-compose logs -f nginx

# Restart service
docker-compose restart backend

# Stop all
docker-compose down

# Stop and remove volumes (WARNING: removes data)
docker-compose down -v
```

## SSL Certificate Management

### Initial Setup

```bash
./scripts/setup-ssl.sh calvinandrean.web.id your-email@example.com
```

### Manual Certificate Request

```bash
# Standalone mode (port 80 must be free)
docker-compose run --rm certbot certonly \
  --standalone \
  --agree-tos \
  --email your-email@example.com \
  -d calvinandrean.web.id \
  -d www.calvinandrean.web.id

# Webroot mode (nginx must be running)
docker-compose run --rm certbot certonly \
  --webroot \
  --webroot-path=/var/www/certbot \
  --agree-tos \
  --email your-email@example.com \
  -d calvinandrean.web.id
```

### Renew Certificate

```bash
# Manual renewal
docker-compose run --rm certbot renew

# Reload nginx after renewal
docker-compose exec nginx nginx -s reload

# Check certificate status
docker-compose run --rm certbot certificates
```

### Auto-Renewal

Auto-renewal is configured via cron job by the setup script. To verify:

```bash
crontab -l
```

You should see:
```
0 12 * * * cd /path/to/infrastructure && docker-compose run --rm certbot renew --quiet && docker-compose exec nginx nginx -s reload
```

## Nginx Configuration

### File Structure

```
nginx/
├── nginx.conf              # Main configuration
├── sites-available/        # Site configs
│   └── calvin-portfolio
├── sites-enabled/          # Enabled sites (symlinks)
│   └── calvin-portfolio -> ../sites-available/calvin-portfolio
└── ssl/                    # SSL certificates (managed by certbot)
```

### Key Features

1. **Reverse Proxy**:
   - `/` → Frontend (Next.js on port 3000)
   - `/api/` → Backend (Express on port 3001)

2. **WebSocket Support**:
   - `/_next/webpack-hmr` for Next.js HMR (dev mode)
   - `Upgrade` and `Connection` headers configured

3. **Gzip Compression**:
   - Enabled for text, JSON, CSS, JS, fonts, SVG

4. **Static File Caching**:
   - 1 year cache for assets with hash
   - `Cache-Control: public, immutable`

5. **Rate Limiting**:
   - API: 10 req/sec burst 20
   - Auth endpoints: 5 req/min burst 5

6. **Security Headers**:
   - X-Frame-Options: SAMEORIGIN
   - X-Content-Type-Options: nosniff
   - X-XSS-Protection: 1; mode=block
   - Referrer-Policy: strict-origin-when-cross-origin

## Docker Images

### Frontend Image

- Base: `node:20-alpine`
- Multi-stage build for smaller image size
- Output: Standalone Next.js app
- User: `nextjs` (non-root)
- Port: 3000

### Backend Image

- Base: `node:20-alpine`
- Multi-stage build
- Includes Prisma client generation
- User: `expressjs` (non-root)
- Port: 3001
- Health check enabled

### Nginx Image

- Base: `nginx:alpine`
- Custom configuration with SSL
- Static file serving and caching

### Certbot Image

- Base: `certbot/certbot`
- Manages Let's Encrypt certificates
- Auto-renewal via cron

## Troubleshooting

### Services Won't Start

```bash
# Check logs
docker-compose logs

# Check specific service
docker-compose logs frontend
docker-compose logs backend
docker-compose logs nginx

# Check container status
docker-compose ps
```

### SSL Issues

```bash
# Test SSL configuration
openssl s_client -connect calvinandrean.web.id:443 -servername calvinandrean.web.id

# Check certificate expiry
docker-compose run --rm certbot certificates

# Force renew
docker-compose run --rm certbot renew --force-renewal
```

### Database Connection Issues

```bash
# Test database connection from backend container
docker-compose exec backend sh -c "npx prisma db pull"

# Check environment variables
docker-compose exec backend env | grep DATABASE
```

### Port Already in Use

```bash
# Find what's using port 80
sudo netstat -tlnp | grep :80

# Kill process or change port in docker-compose.yml
```

### Rebuild Everything

```bash
# Stop and remove everything
docker-compose down -v

# Remove all images
docker-compose down --rmi all

# Rebuild from scratch
docker-compose up -d --build
```

## Maintenance

### Update Containers

```bash
# Pull latest base images
docker-compose pull

# Rebuild with latest
docker-compose up -d --build
```

### Backup

```bash
# Backup SSL certificates
tar -czf ssl-backup-$(date +%Y%m%d).tar.gz infrastructure/certbot-data/

# Backup database (if needed)
pg_dump $DATABASE_URL > backup-$(date +%Y%m%d).sql
```

### Monitoring

```bash
# Container stats
docker stats

# Resource usage
docker system df

# Clean up unused resources
docker system prune -a
```

## Security Checklist

- [ ] Change default JWT secret in production
- [ ] Enable firewall (ufw) - allow only 22, 80, 443
- [ ] Regularly update base images: `docker-compose pull`
- [ ] Monitor SSL certificate expiry
- [ ] Enable fail2ban for SSH protection
- [ ] Set up log rotation
- [ ] Review nginx access logs regularly

## Useful Commands Reference

```bash
# Container management
docker-compose ps                    # List containers
docker-compose top                   # Show running processes
docker-compose exec <service> sh     # Enter container shell

# Logs
docker-compose logs -f               # Follow all logs
docker-compose logs --tail 100       # Last 100 lines

# Network
docker network ls                    # List networks
docker network inspect infrastructure_calvin-network

# Volumes
docker volume ls                     # List volumes
docker volume inspect infrastructure_certbot-data
```

## Domain Configuration

Ensure your domain `calvinandrean.web.id` points to your VM's IP address:

```
Type: A
Name: @
Value: YOUR_VM_IP
TTL: 3600

Type: A
Name: www
Value: YOUR_VM_IP
TTL: 3600
```

## Support

For issues or questions:
1. Check logs: `docker-compose logs -f`
2. Verify configuration files
3. Ensure ports are open: `sudo ufw status`
4. Check DNS propagation: `dig calvinandrean.web.id`
