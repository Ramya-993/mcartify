# 🚀 Quick Deployment Setup (5 Minutes)

## ✅ Step 1: EC2 Setup
```bash
# SSH into EC2
ssh -i your-key.pem ubuntu@your-ec2-ip

# Install PM2
sudo npm install -g pm2
pm2 startup

# Create SSH key for GitHub
ssh-keygen -t ed25519 -C "github-actions" -f ~/.ssh/github_deploy -N ""
cat ~/.ssh/github_deploy.pub >> ~/.ssh/authorized_keys

# Copy this for GitHub (PRIVATE key):
cat ~/.ssh/github_deploy
```

## ✅ Step 2: GitHub Setup

### Create Personal Access Token
1. GitHub → Settings → Developer settings → Personal access tokens
2. Generate new token (classic)
3. Check: `repo` + `workflow`
4. Copy token

### Add Secrets (Settings → Secrets → Actions)
| Secret | Value |
|--------|-------|
| `EC2_SSH_KEY` | Private key from above |
| `EC2_HOST` | Your EC2 IP: `54.x.x.x` |
| `EC2_USER` | `ubuntu` |
| `THEME_PATH` | `/var/www/store-dev/src/themes/default/Home & Living/theme1` |

## ✅ Step 3: Deploy!
1. Open your AI website builder
2. Generate a website
3. Click **"Deploy to EC2"** button
4. Enter your GitHub token, username, repo name
5. Click Deploy → Done! ✅

## 🎯 That's It!
- ✅ Builds on GitHub (7GB RAM)
- ✅ No more EC2 memory issues
- ✅ 100% automatic
- ✅ FREE for most usage

---

## 🔍 Quick Troubleshooting

**"Deployment failed"**
→ Check GitHub Actions tab for logs

**"SSH failed"**  
→ Verify EC2 security group allows port 22

**"PM2 not found"**  
→ Run: `sudo npm install -g pm2`

**Check deployment:**
```bash
pm2 status
pm2 logs mcartify-app
```

---

## 📚 Full Guide
See [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for complete documentation.
