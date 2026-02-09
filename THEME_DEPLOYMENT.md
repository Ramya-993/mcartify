# 🎨 Theme-Based Deployment Guide

## Overview

This deployment system automatically deploys **only** `styles/` and `views/` folders from your AI-generated code to your existing theme directory on EC2.

---

## 📂 Folder Structure

### Generated Project Structure
```
ai-website-generator (generates)
└── Generated Output:
    ├── src/
    │   ├── styles/          ← DEPLOYED ✅
    │   │   └── main.css
    │   └── views/           ← DEPLOYED ✅
    │       ├── home.php
    │       ├── products.php
    │       ├── cart.php
    │       └── ...
    ├── package.json         ← IGNORED ❌
    └── other files...       ← IGNORED ❌
```

### EC2 Theme Directory
```
/var/www/store-dev/src/themes/default/Home & Living/theme1/
├── styles/              ← Files deployed here
│   └── *.css
├── views/               ← Files deployed here
│   └── *.php
├── config/              ← Not touched
├── assets/              ← Not touched
└── other folders...     ← Not touched
```

---

## 🚀 How It Works

1. **User generates website** in AI builder
2. **Clicks "Deploy to EC2"** button
3. **GitHub Actions:**
   - Extracts only `src/styles` and `src/views`
   - Creates deployment package
   - Uploads to EC2
4. **On EC2:**
   - Backs up existing files (keeps last 3 backups)
   - Copies new files to theme directory
   - Sets proper permissions (`www-data:www-data`)
5. **Done!** Theme files updated instantly

---

## 🔧 Quick Setup

### 1. Run Setup Script on EC2
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
bash setup-ec2.sh
```

### 2. Add GitHub Secrets
Go to: **Repository → Settings → Secrets → Actions**

| Secret Name | Value |
|------------|-------|
| `EC2_SSH_KEY` | Private key from setup script |
| `EC2_HOST` | Your EC2 IP |
| `EC2_USER` | `ubuntu` |
| `THEME_PATH` | `/var/www/store-dev/src/themes/default/Home & Living/theme1` |

### 3. Configure Deploy Button
First time you click "Deploy":
- GitHub Token
- Repository Owner  
- Repository Name

### 4. Deploy!
Click **"Deploy to EC2"** → Wait 2-3 minutes → Done! ✅

---

## 🎯 What Gets Deployed

| Source | Destination | Action |
|--------|-------------|--------|
| `src/styles/*` | `/var/www/.../theme1/styles/` | **Replaces all files** |
| `src/views/*` | `/var/www/.../theme1/views/` | **Replaces all files** |
| Everything else | - | **Ignored** |

**⚠️ Important Notes:**
- Old files are **backed up** before replacement
- Backups are stored as `styles.backup.YYYYMMDD_HHMMSS`
- Last 3 backups are kept automatically
- Permissions are set to `755` with owner `www-data:www-data`

---

## 🔍 Verify Deployment

### On GitHub
```
Repository → Actions tab → Check workflow status
```

### On EC2
```bash
# Check deployed files
ls -la /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/styles/
ls -la /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/views/

# Check backups
ls -la /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/ | grep backup

# Check permissions
ls -l /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/styles/
```

---

## 🔄 Rollback to Previous Version

If you need to restore a previous version:

```bash
# Navigate to theme directory
cd /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/

# List backups
ls -la | grep backup

# Restore styles
rm -rf styles
mv styles.backup.20260209_143022 styles

# Restore views
rm -rf views
mv views.backup.20260209_143022 views

# Fix permissions
sudo chown -R www-data:www-data styles/ views/
sudo chmod -R 755 styles/ views/
```

---

## 💡 Common Scenarios

### Scenario 1: First Deployment
- ✅ Creates `styles/` and `views/` if they don't exist
- ✅ Deploys all files
- ✅ Sets up proper permissions

### Scenario 2: Update Existing Theme
- ✅ Backs up current files
- ✅ Replaces with new files
- ✅ Keeps 3 recent backups

### Scenario 3: Partial Changes
- ✅ Even if only 1 file changed, entire folder is replaced
- ✅ Ensures consistency
- ✅ Backup protects previous version

---

## 🛡️ Safety Features

1. **Automatic Backups**
   - Every deployment creates a backup
   - Timestamp-based naming
   - Auto-cleanup (keeps 3 most recent)

2. **Permission Management**
   - Sets correct owner (`www-data`)
   - Sets correct permissions (`755`)
   - Ensures web server can read files

3. **Atomic Deployment**
   - Uses temporary directory
   - Only replaces after successful extraction
   - Minimizes downtime risk

4. **Error Handling**
   - Validates paths before deployment
   - Stops on any error
   - Preserves backups on failure

---

## 🚨 Troubleshooting

### "Permission denied" on EC2
```bash
# Fix ownership
sudo chown -R $USER:www-data /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/

# Fix permissions
sudo chmod -R 755 /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/
```

### "Directory not found"
```bash
# Create theme directory
sudo mkdir -p "/var/www/store-dev/src/themes/default/Home & Living/theme1"
sudo mkdir -p "/var/www/store-dev/src/themes/default/Home & Living/theme1/styles"
sudo mkdir -p "/var/www/store-dev/src/themes/default/Home & Living/theme1/views"
```

### "Deployment succeeded but files not visible"
```bash
# Check if files were actually deployed
ls -la /var/www/store-dev/src/themes/default/Home\ \&\ Living/theme1/

# Check web server logs
sudo tail -f /var/log/nginx/error.log
# or
sudo tail -f /var/log/apache2/error.log
```

### "Old files still showing"
```bash
# Clear any caching
# For PHP opcache:
sudo systemctl reload php8.1-fpm

# For Nginx:
sudo systemctl reload nginx

# For Apache:
sudo systemctl reload apache2
```

---

## 📊 Deployment Timeline

```
0:00  User clicks "Deploy"
0:02  GitHub Actions starts
0:05  Files extracted & packaged
0:08  Upload to EC2 starts
0:10  Backup created on EC2
0:12  New files deployed
0:14  Permissions set
0:15  ✅ Deployment complete!
```

**Average time: 2-3 minutes** (depending on file size)

---

## 💰 Cost: $0

- ✅ GitHub Actions: FREE (public repo) or 2,000 min/month (private)
- ✅ Typical deployment: 2-3 minutes
- ✅ **~700+ deployments/month FREE**
- ✅ No EC2 cost (uses existing instance)
- ✅ No data transfer charges

---

## 📞 Support Checklist

Before asking for help, verify:
- [ ] EC2_SSH_KEY is the **text content**, not filename
- [ ] THEME_PATH includes full absolute path with spaces properly handled
- [ ] Theme directory exists on EC2
- [ ] User has write permissions to theme directory
- [ ] GitHub secrets are all configured
- [ ] GitHub token has `repo` + `workflow` permissions

---

## ✅ Success Indicators

After deployment, you should see:
1. ✅ Green checkmark in GitHub Actions
2. ✅ New files in theme directory
3. ✅ Backup folder created with timestamp
4. ✅ Correct permissions (755, www-data)
5. ✅ Changes visible on website immediately

---

**Need help?** Check [DEPLOYMENT_GUIDE.md](./DEPLOYMENT_GUIDE.md) for full documentation.
