#!/bin/bash
# SSL Certificate Setup Script using Let's Encrypt
# Usage: ./setup-ssl.sh [domain]

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
DOMAIN=${1:-calvinandrean.web.id}
EMAIL=${2:-admin@calvinandrean.web.id}  # Change this to your email
INFRA_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)/.."

# Functions
log_info() {
    echo -e "${BLUE}[INFO]${NC} $1"
}

log_success() {
    echo -e "${GREEN}[SUCCESS]${NC} $1"
}

log_warning() {
    echo -e "${YELLOW}[WARNING]${NC} $1"
}

log_error() {
    echo -e "${RED}[ERROR]${NC} $1"
}

# Check prerequisites
check_prerequisites() {
    log_info "Checking prerequisites..."
    
    command -v docker >/dev/null 2>&1 || { log_error "Docker is required but not installed."; exit 1; }
    
    # Check if port 80 is available
    if netstat -tlnp 2>/dev/null | grep -q ':80 '; then
        log_warning "Port 80 is already in use. Make sure nginx is stopped."
        read -p "Do you want to stop existing services? (y/n) " -n 1 -r
        echo
        if [[ $REPLY =~ ^[Yy]$ ]]; then
            cd "$INFRA_DIR"
            docker-compose down 2>/dev/null || true
            sudo systemctl stop nginx 2>/dev/null || true
        fi
    fi
    
    log_success "Prerequisites check passed"
}

# Create necessary directories for certbot
create_directories() {
    log_info "Creating certbot directories..."
    
    mkdir -p "$INFRA_DIR/certbot-data"
    mkdir -p "$INFRA_DIR/certbot-www"
    
    log_success "Directories created"
}

# Initial certificate request
request_certificate() {
    log_info "Requesting SSL certificate for $DOMAIN..."
    
    # Start a temporary nginx for certbot validation
    docker run -d \
        --name temp-nginx \
        -p 80:80 \
        -v "$INFRA_DIR/certbot-www:/var/www/certbot:ro" \
        -v "$INFRA_DIR/nginx/nginx.conf:/etc/nginx/nginx.conf:ro" \
        nginx:alpine 2>/dev/null || true
    
    # Wait for nginx to start
    sleep 2
    
    # Request certificate
    docker run -it --rm \
        -v "$INFRA_DIR/certbot-data:/etc/letsencrypt" \
        -v "$INFRA_DIR/certbot-www:/var/www/certbot" \
        certbot/certbot certonly \
        --standalone \
        --preferred-challenges http \
        --agree-tos \
        --no-eff-email \
        --email "$EMAIL" \
        -d "$DOMAIN" \
        -d "www.$DOMAIN" \
        || {
            log_error "Certificate request failed"
            docker stop temp-nginx 2>/dev/null || true
            docker rm temp-nginx 2>/dev/null || true
            exit 1
        }
    
    # Clean up temp nginx
    docker stop temp-nginx 2>/dev/null || true
    docker rm temp-nginx 2>/dev/null || true
    
    log_success "SSL certificate obtained successfully!"
}

# Alternative: Webroot method (if nginx is already running)
request_certificate_webroot() {
    log_info "Requesting SSL certificate using webroot method..."
    
    docker run -it --rm \
        -v "$INFRA_DIR/certbot-data:/etc/letsencrypt" \
        -v "$INFRA_DIR/certbot-www:/var/www/certbot" \
        certbot/certbot certonly \
        --webroot \
        --webroot-path=/var/www/certbot \
        --agree-tos \
        --no-eff-email \
        --email "$EMAIL" \
        -d "$DOMAIN" \
        -d "www.$DOMAIN" \
        || {
            log_error "Certificate request failed"
            exit 1
        }
    
    log_success "SSL certificate obtained successfully!"
}

# Setup auto-renewal
setup_renewal() {
    log_info "Setting up auto-renewal..."
    
    # Create renewal hook script
    mkdir -p "$INFRA_DIR/certbot-data/renewal-hooks/deploy"
    cat > "$INFRA_DIR/certbot-data/renewal-hooks/deploy/reload-nginx.sh" << 'EOF'
#!/bin/bash
# Reload nginx after certificate renewal
nginx -s reload
EOF
    chmod +x "$INFRA_DIR/certbot-data/renewal-hooks/deploy/reload-nginx.sh"
    
    # Add crontab entry
    if ! crontab -l 2>/dev/null | grep -q "certbot renew"; then
        (crontab -l 2>/dev/null; echo "0 12 * * * cd $INFRA_DIR && docker-compose run --rm certbot renew --quiet && docker-compose exec nginx nginx -s reload") | crontab -
        log_success "Auto-renewal cron job added"
    else
        log_warning "Auto-renewal cron job already exists"
    fi
    
    log_success "Auto-renewal configured"
}

# Verify certificate
verify_certificate() {
    log_info "Verifying SSL certificate..."
    
    if [ -d "$INFRA_DIR/certbot-data/live/$DOMAIN" ]; then
        log_success "Certificate directory exists"
        ls -la "$INFRA_DIR/certbot-data/live/$DOMAIN/"
        
        # Check certificate expiry
        docker run --rm \
            -v "$INFRA_DIR/certbot-data:/etc/letsencrypt:ro" \
            certbot/certbot certificates
    else
        log_error "Certificate directory not found"
        exit 1
    fi
}

# Test SSL configuration
test_ssl() {
    log_info "Testing SSL configuration..."
    
    echo "Testing SSL connection to $DOMAIN..."
    openssl s_client -connect "$DOMAIN:443" -servername "$DOMAIN" < /dev/null 2>/dev/null | openssl x509 -noout -text || {
        log_warning "SSL test failed - domain may not be pointing to this server yet"
    }
}

# Main execution
main() {
    echo "========================================"
    echo "  SSL Certificate Setup"
    echo "  Domain: $DOMAIN"
    echo "  Email: $EMAIL"
    echo "========================================"
    echo ""
    
    read -p "Continue with SSL setup? (y/n) " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        log_info "Setup cancelled"
        exit 0
    fi
    
    check_prerequisites
    create_directories
    
    echo ""
    echo "Select certificate request method:"
    echo "1) Standalone (requires port 80 to be free)"
    echo "2) Webroot (requires nginx to be running)"
    read -p "Enter choice (1-2): " choice
    
    case $choice in
        1)
            request_certificate
            ;;
        2)
            request_certificate_webroot
            ;;
        *)
            log_error "Invalid choice"
            exit 1
            ;;
    esac
    
    verify_certificate
    setup_renewal
    
    echo ""
    echo "========================================"
    log_success "SSL setup completed!"
    echo "========================================"
    echo ""
    echo "Next steps:"
    echo "1. Update your .env.production files"
    echo "2. Run ./deploy.sh to start the services"
    echo "3. Your site should be accessible at https://$DOMAIN"
    echo ""
    echo "Certificate will auto-renew via cron job."
    echo "Manual renewal command:"
    echo "  cd $INFRA_DIR && docker-compose run --rm certbot renew"
}

main "$@"
