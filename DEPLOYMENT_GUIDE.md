# 🚀 GitHub Actions → EC2 Deployment Guide

## Overview

This guide explains how to automatically deploy your AI-generated websites to EC2 using GitHub Actions. The build happens on GitHub's servers (7GB RAM), completely avoiding the t3a.small memory issues.

## 📊 Cost Breakdown

### GitHub Actions
- **Public repos:** 100% FREE ✅
- **Private repos:** 
  - 2,000 free minutes/month
  - Next.js build: ~2-5 minutes
  - **≈ 400-800 deployments/month FREE**
  - Extra minutes: ~$0.008/minute

### EC2
- **No additional cost** 
- Same t3a.small instance you're already using
- GitHub Actions only sends built files via SSH

### Data Transfer
- Typical deployment: 20-50 MB
- Well within AWS free tier

---

## 🔧 Setup Guide

### Step 1: EC2 Preparation

#### 1.1 Install PM2 (Process Manager)
```bash
# SSH into your EC2 instance
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install Node.js (if not already installed)
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -
sudo apt-get install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Setup PM2 to start on system boot
pm2 startup
# Follow the command it outputs
```

#### 1.2 Create Deployment Directory
```bash
# Create deployment directory
mkdir -p /home/ubuntu/deployments
cd /home/ubuntu/deployments
```

#### 1.3 Setup SSH Key for GitHub Actions

**On your EC2 instance:**
```bash
# Generate SSH key pair (if you don't have one)
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_deploy -N ""

# Add the public key to authorized_keys
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys

# Display the PRIVATE key (you'll need this for GitHub Secrets)
cat ~/.ssh/github_deploy
```

**⚠️ Important:** Copy the entire private key output (including `-----BEGIN` and `-----END` lines)

---

### Step 2: GitHub Repository Setup

#### 2.1 Create GitHub Personal Access Token

1. Go to **GitHub Settings** → **Developer settings** → **Personal access tokens** → **Tokens (classic)**
2. Click **Generate new token (classic)**
3. Give it a name: `mCartify Deployment`
4. Select scopes:
   - ✅ `repo` (Full control of private repositories)
   - ✅ `workflow` (Update GitHub Action workflows)
5. Click **Generate token**
6. **⚠️ COPY THE TOKEN** - you won't see it again!

#### 2.2 Configure GitHub Secrets

Go to your repository: **Settings** → **Secrets and variables** → **Actions** → **New repository secret**

Add these secrets:

| Secret Name | Description | Example Value |
|------------|-------------|---------------|
| `EC2_SSH_KEY` | Private SSH key from EC2 | `-----BEGIN OPENSSH PRIVATE KEY-----\n...` |
| `EC2_HOST` | Your EC2 public IP or domain | `54.123.45.67` or `myapp.example.com` |
| `EC2_USER` | EC2 username | `ubuntu` (for Ubuntu) or `ec2-user` (for Amazon Linux) |
| `THEME_PATH` | Theme directory path on EC2 | `/var/www/store-dev/src/themes/default/Home & Living/theme1` |

**Example: Adding EC2_SSH_KEY**
```
Name: EC2_SSH_KEY
Secret: 
-----BEGIN OPENSSH PRIVATE KEY-----
b3BlbnNzaC1rZXktdjEAAAAABG5vbmUAAAAEbm9uZQAAAAAAAAABAAAAMwAAAAtzc2gtZW
... (rest of your private key)
-----END OPENSSH PRIVATE KEY-----
```

---

### Step 3: Application Configuration

#### 3.1 Configure Deploy Button

When you click **"Deploy to EC2"** for the first time, you'll see a configuration modal.

Enter:
- **GitHub Token:** Your personal access token from Step 2.1
- **Repository Owner:** Your GitHub username (e.g., `mtouchair2`)
- **Repository Name:** `Mcarify_github`

These credentials are saved in browser localStorage for future deployments.

#### 3.2 Test the Workflow

1. Generate a website in your AI builder
2. Click **"Deploy to EC2"** button in the top bar
3. First time: Enter GitHub configuration
4. Click Deploy

The workflow will:
1. ✅ Send project files to GitHub
2. ✅ Trigger GitHub Actions
3. ✅ Build on GitHub servers (7GB RAM)
4. ✅ Upload to EC2 via SSH
5. ✅ Restart with PM2

---

## 🎯 Deployment Flow

```
User clicks "Deploy"
    ↓
Browser sends files to GitHub API
    ↓
GitHub Actions starts (ubuntu-latest runner, 7GB RAM)
    ↓
Extract src/styles and src/views from generated files
    ↓
Create deployment package (.tar.gz)
    ↓
Upload to EC2 via SCP
    ↓
Backup existing styles/ and views/ folders
    ↓
Deploy new files to theme path
    ↓
Set proper permissions (www-data:www-data)
    ↓
✅ Deployment complete!
```

---

## 📂 What Gets Deployed

The workflow deploys **only these folders** from your generated project:

```
Generated Project:          →    EC2 Theme Path:
src/                             /var/www/store-dev/src/themes/default/Home & Living/theme1/
├── styles/                  →   ├── styles/
│   └── *.css                    │   └── *.css
└── views/                   →   └── views/
    └── *.php/html/jsx               └── *.php/html/jsx
```

**What's deployed:**
- ✅ `src/styles/*` → `theme1/styles/`
- ✅ `src/views/*` → `theme1/views/`

**What's ignored:**
- ❌ Root files (package.json, etc.)
- ❌ Other folders
- ❌ node_modules
- ❌ .git directory

---

## 📝 Manual Deployment (Alternative)

If you prefer to deploy manually or troubleshoot:

```bash
# 1. Navigate to theme directory
cd /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1

# 2. Backup existing files
cp -r styles styles.backup.$(date +%Y%m%d_%H%M%S)
cp -r views views.backup.$(date +%Y%m%d_%H%M%S)

# 3. Copy new files (from your local machine or temp location)
cp -r /path/to/generated/src/styles/* ./styles/
cp -r /path/to/generated/src/views/* ./views/

# 4. Set permissions
chown -R www-data:www-data styles/ views/
chmod -R 755 styles/ views/
npm run build

# 4. Start with PM2
pm2 start npm --name my-app -- start
pm2 save
```

---

## 🔍 Monitoring & Troubleshooting

### Check Deployment Status

**On GitHub:**
- Go to your repository
- Click **Actions** tab
- See workflow runs and logs

**On EC2:**
```bash
# Check PM2 status
pm2 status

# View app logs
pm2 logs mcartify-app

# Restart app
pm2 restart mcartify-app

# Check last deployment
ls -ltr /home/ubuntu/deployments/
```

### Common Issues

#### ❌ "Deployment failed" - GitHub Actions
**Solution:**
1. Check GitHub Actions logs
2. Verify all secrets are set correctly
3. Ensure workflow file is in `.github/workflows/deploy.yml`

#### ❌ "SSH connection failed"
**Solution:**
1. Verify EC2 security group allows SSH (port 22)
2. Check SSH key is correct in GitHub secrets
3. Verify EC2_HOST and EC2_USER are correct

#### ❌ "PM2 command not found"
**Solution:**
```bash
# On EC2:
sudo npm install -g pm2
pm2 startup
```

#### ❌ "Port already in use"
**Solution:**
```bash
# Kill existing process
pm2 delete mcartify-app
pm2 start npm --name mcartify-app -- start
```

---

## 🔒 Security Best Practices

1. **SSH Keys:**
   - Use separate key for GitHub Actions
   - Never commit private keys to Git
   - Rotate keys every 6-12 months

2. **GitHub Token:**
   - Use minimal required permissions
   - Set expiration date
   - Revoke if compromised

3. **EC2 Security:**
   - Only open necessary ports (80, 443, 22)
   - Use security groups effectively
   - Keep system updated: `sudo apt update && sudo apt upgrade`

4. **Application:**
   - Use environment variables for secrets
   - Never commit `.env` files
   - Enable HTTPS in production

---

## 📦 What Gets Deployed

The workflow deploys:
- ✅ All generated source files
- ✅ Built `.next` directory (for Next.js)
- ✅ `public` assets
- ✅ `package.json` and configs
- ❌ `node_modules` (reinstalled on EC2)
- ❌ `.git` directory
- ❌ Build cache

---

## 🚀 Advanced: Custom Domain

To use a custom domain (e.g., `mystore.com`):

1. **Setup Nginx as reverse proxy:**
```bash
sudo apt install nginx

# Create config
sudo nano /etc/nginx/sites-available/myapp

# Add:
server {
    listen 80;
    server_name mystore.com;
    
    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}

# Enable config
sudo ln -s /etc/nginx/sites-available/myapp /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

2. **Setup SSL (HTTPS):**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d mystore.com
```

---

## 💰 Cost Optimization

### For Heavy Usage
If you exceed GitHub Actions free tier:

1. **Self-hosted runner** (Free but requires another server)
2. **Build caching** (reduce build time by 50%)
3. **Conditional builds** (only build changed files)

### For Very Light Usage
- Consider **Vercel** or **Netlify** (free tier, auto-scaling)
- Use **GitHub Pages** for static sites

---

## 📞 Support

If you encounter issues:
1. Check GitHub Actions logs
2. Check EC2 PM2 logs: `pm2 logs`
3. Verify all secrets are configured
4. Check EC2 security groups
5. Ensure port 3000 (or your app port) is open

---

## 🎉 Success!

Once configured, deployment is **one-click**:
1. Generate website in AI builder
2. Click "Deploy to EC2"
3. Wait 3-5 minutes
4. Your site is live! 🚀

**No more memory issues. No more manual builds. Full automation.** ✅
