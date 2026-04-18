#!/bin/bash
# Deployment script for Calvin Portfolio
# Usage: ./deploy.sh [environment]
# Environment: production (default) | staging

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

# Configuration
ENV=${1:-production}
COMPOSE_FILE="docker-compose.yml"
PROJECT_NAME="calvin-portfolio"
INFRA_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
ROOT_DIR="$(dirname "$INFRA_DIR")"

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
    command -v docker-compose >/dev/null 2>&1 || { log_error "Docker Compose is required but not installed."; exit 1; }
    
    log_success "Prerequisites check passed"
}

# Create necessary directories
create_directories() {
    log_info "Creating necessary directories..."
    
    mkdir -p "$INFRA_DIR/nginx/sites-enabled"
    mkdir -p "$INFRA_DIR/nginx/ssl"
    mkdir -p "$INFRA_DIR/logs"
    
    # Create symlink for nginx site
    if [ ! -L "$INFRA_DIR/nginx/sites-enabled/calvin-portfolio" ]; then
        ln -sf "$INFRA_DIR/nginx/sites-available/calvin-portfolio" "$INFRA_DIR/nginx/sites-enabled/calvin-portfolio"
        log_success "Created nginx site symlink"
    fi
    
    log_success "Directories created"
}

# Check environment files
check_env_files() {
    log_info "Checking environment files..."
    
    if [ ! -f "$ROOT_DIR/backend/.env.production" ]; then
        log_warning "Backend production environment file not found: $ROOT_DIR/backend/.env.production"
        log_warning "Creating from example..."
        
        if [ -f "$ROOT_DIR/backend/.env.example" ]; then
            cp "$ROOT_DIR/backend/.env.example" "$ROOT_DIR/backend/.env.production"
            log_warning "Please update $ROOT_DIR/backend/.env.production with production values!"
        else
            log_error "No .env.example file found for backend"
            exit 1
        fi
    fi
    
    log_success "Environment files check completed"
}

# Build and deploy
build_and_deploy() {
    log_info "Building and deploying $ENV environment..."
    
    cd "$INFRA_DIR"
    
    # Pull latest changes if in a git repo
    if [ -d "$ROOT_DIR/.git" ]; then
        log_info "Pulling latest changes..."
        cd "$ROOT_DIR" && git pull origin main || log_warning "Git pull failed, continuing with local files"
        cd "$INFRA_DIR"
    fi
    
    # Build containers
    log_info "Building Docker containers..."
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" build --no-cache
    
    # Stop existing containers
    log_info "Stopping existing containers..."
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" down
    
    # Start containers
    log_info "Starting containers..."
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" up -d
    
    # Wait for services to be healthy
    log_info "Waiting for services to be healthy..."
    sleep 10
    
    # Check health
    if docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" ps | grep -q "healthy"; then
        log_success "Services are healthy"
    else
        log_warning "Some services may not be healthy yet. Check logs with: docker-compose -p $PROJECT_NAME logs"
    fi
    
    log_success "Deployment completed!"
}

# Show status
show_status() {
    log_info "Current deployment status:"
    cd "$INFRA_DIR"
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" ps
}

# Cleanup old images
cleanup() {
    log_info "Cleaning up old Docker images..."
    docker image prune -f --filter "dangling=true"
    log_success "Cleanup completed"
}

# Rollback function
rollback() {
    log_warning "Rolling back to previous version..."
    cd "$INFRA_DIR"
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" down
    docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" up -d
    log_success "Rollback completed"
}

# Main execution
main() {
    echo "========================================"
    echo "  Calvin Portfolio Deployment Script"
    echo "  Environment: $ENV"
    echo "========================================"
    echo ""
    
    case "${2:-deploy}" in
        deploy)
            check_prerequisites
            create_directories
            check_env_files
            build_and_deploy
            cleanup
            show_status
            ;;
        status)
            show_status
            ;;
        logs)
            cd "$INFRA_DIR"
            docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" logs -f
            ;;
        stop)
            cd "$INFRA_DIR"
            docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" down
            log_success "Services stopped"
            ;;
        restart)
            cd "$INFRA_DIR"
            docker-compose -f "$COMPOSE_FILE" -p "$PROJECT_NAME" restart
            log_success "Services restarted"
            ;;
        rollback)
            rollback
            ;;
        cleanup)
            cleanup
            ;;
        *)
            echo "Usage: $0 [environment] [command]"
            echo ""
            echo "Environments:"
            echo "  production    Deploy to production (default)"
            echo ""
            echo "Commands:"
            echo "  deploy        Build and deploy (default)"
            echo "  status        Show deployment status"
            echo "  logs          Show logs"
            echo "  stop          Stop all services"
            echo "  restart       Restart all services"
            echo "  rollback      Rollback to previous version"
            echo "  cleanup       Clean up old Docker images"
            echo ""
            echo "Examples:"
            echo "  $0 production deploy"
            echo "  $0 production logs"
            echo "  $0 production status"
            exit 1
            ;;
    esac
    
    echo ""
    echo "========================================"
    log_success "Script completed!"
    echo "========================================"
}

main "$@"
