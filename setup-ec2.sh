#!/bin/bash
# EC2 Setup Script for GitHub Actions Deployment
# Run this on your EC2 instance: bash setup-ec2.sh

set -e

echo "🚀 Setting up EC2 for GitHub Actions deployment..."
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if running as root
if [[ $EUID -eq 0 ]]; then
   echo -e "${RED}❌ Don't run this script as root. Run as ubuntu/ec2-user.${NC}"
   exit 1
fi

echo -e "${YELLOW}📦 Step 1: Installing Node.js 20...${NC}"
# Check if Node.js is installed
if command -v node &> /dev/null; then
    NODE_VERSION=$(node -v)
    echo "Node.js already installed: $NODE_VERSION"
else
    # Install Node.js 20
    curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
    sudo apt-get install -y nodejs
    echo -e "${GREEN}✅ Node.js installed successfully${NC}"
fi

echo ""
echo -e "${YELLOW}📦 Step 2: Installing PM2...${NC}"
if command -v pm2 &> /dev/null; then
    echo "PM2 already installed: $(pm2 -v)"
else
    sudo npm install -g pm2
    echo -e "${GREEN}✅ PM2 installed successfully${NC}"
fi

# Setup PM2 startup
echo ""
echo -e "${YELLOW}⚙️  Setting up PM2 to start on boot...${NC}"
pm2 startup | tail -n 1 > /tmp/pm2-startup.sh
if [ -s /tmp/pm2-startup.sh ]; then
    sudo bash /tmp/pm2-startup.sh
    rm /tmp/pm2-startup.sh
    echo -e "${GREEN}✅ PM2 startup configured${NC}"
fi

echo ""
echo -e "${YELLOW}🔑 Step 3: Creating SSH key for GitHub Actions...${NC}"
SSH_KEY_PATH="$HOME/.ssh/github_deploy"

if [ -f "$SSH_KEY_PATH" ]; then
    echo "SSH key already exists at $SSH_KEY_PATH"
    read -p "Do you want to regenerate it? (y/N): " -n 1 -r
    echo
    if [[ ! $REPLY =~ ^[Yy]$ ]]; then
        echo "Skipping key generation..."
    else
        rm -f "$SSH_KEY_PATH" "$SSH_KEY_PATH.pub"
        ssh-keygen -t ed25519 -C "github-actions-deploy" -f "$SSH_KEY_PATH" -N ""
        echo -e "${GREEN}✅ New SSH key generated${NC}"
    fi
else
    ssh-keygen -t ed25519 -C "github-actions-deploy" -f "$SSH_KEY_PATH" -N ""
    echo -e "${GREEN}✅ SSH key generated${NC}"
fi

# Add public key to authorized_keys
if ! grep -q "$(cat $SSH_KEY_PATH.pub)" ~/.ssh/authorized_keys 2>/dev/null; then
    cat "$SSH_KEY_PATH.pub" >> ~/.ssh/authorized_keys
    chmod 600 ~/.ssh/authorized_keys
    echo -e "${GREEN}✅ Public key added to authorized_keys${NC}"
else
    echo "Public key already in authorized_keys"
fi

echo ""
echo -e "${YELLOW}📁 Step 4: Verifying theme directory...${NC}"
THEME_DIR="/var/www/store-dev/src/themes/default/Home & Living/theme1"

if [ -d "$THEME_DIR" ]; then
    echo -e "${GREEN}✅ Theme directory exists: $THEME_DIR${NC}"
    
    # Check if styles and views directories exist
    if [ ! -d "$THEME_DIR/styles" ]; then
        echo "Creating styles directory..."
        sudo mkdir -p "$THEME_DIR/styles"
    fi
    
    if [ ! -d "$THEME_DIR/views" ]; then
        echo "Creating views directory..."
        sudo mkdir -p "$THEME_DIR/views"
    fi
    
    # Set permissions
    echo "Setting permissions..."
    sudo chown -R $USER:www-data "$THEME_DIR/styles" "$THEME_DIR/views" 2>/dev/null || true
    sudo chmod -R 755 "$THEME_DIR/styles" "$THEME_DIR/views"
    
    echo -e "${GREEN}✅ Theme directories ready${NC}"
else
    echo -e "${YELLOW}⚠️  Theme directory not found: $THEME_DIR${NC}"
    echo "   Please verify the path or create it manually:"
    echo "   sudo mkdir -p '$THEME_DIR'"
fi

echo ""
echo -e "${YELLOW}🔧 Step 5: Installing optional tools...${NC}"
# Install nginx (optional)
read -p "Install Nginx for reverse proxy? (y/N): " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    sudo apt-get update
    sudo apt-get install -y nginx
    echo -e "${GREEN}✅ Nginx installed${NC}"
fi

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo -e "${GREEN}✅ EC2 Setup Complete!${NC}"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo -e "${YELLOW}📝 Next Steps:${NC}"
echo ""
echo "1️⃣  Copy this PRIVATE KEY to GitHub Secrets as EC2_SSH_KEY:"
echo "    (Go to: Repository → Settings → Secrets → Actions)"
echo ""
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
cat "$SSH_KEY_PATH"
echo -e "${YELLOW}━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━${NC}"
echo ""
echo "2️⃣  Add these GitHub Secrets:"
echo "    EC2_HOST          = $(curl -s ifconfig.me 2>/dev/null || echo 'YOUR_EC2_IP')"
echo "    EC2_USER          = $(whoami)"
echo "    THEME_PATH        = /var/www/store-dev/src/themes/default/Home & Living/theme1"
echo ""
echo "3️⃣  In your browser, configure the Deploy button with:"
echo "    - GitHub Personal Access Token"
echo "    - Repository Owner"
echo "    - Repository Name"
echo ""
echo -e "${GREEN}🎉 Ready to deploy!${NC}"
echo "   Only src/styles and src/views will be deployed to theme directory"
echo ""
