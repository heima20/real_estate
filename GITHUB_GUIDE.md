# SAIMO — GitHub Deployment Guide

## Step 1: Create GitHub Repository

1. Go to [github.com](https://github.com)
2. Click **New Repository**
3. Name: `saimo-real-estate`
4. Make it **Public**
5. Click **Create Repository**

## Step 2: Push Your Code

```bash
# Initialize git
git init

# Add all files
git add .

# Commit
git commit -m "Initial commit - SAIMO Real Estate Project"

# Add remote (replace YOUR_USERNAME with your GitHub username)
git remote add origin https://github.com/YOUR_USERNAME/saimo-real-estate.git

# Push
git push -u origin main
```

## Step 3: Deploy on Render (Free Hosting)

1. Go to [render.com](https://render.com)
2. Sign up with GitHub
3. Click **New Web Service**
4. Connect your GitHub repo
5. Settings:
   - **Name**: saimo
   - **Runtime**: Node
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: Free
6. Click **Deploy**

Your site will be live at: `https://saimo.onrender.com`

## Step 4: Environment Variables (Render)

Add in Render Dashboard → Environment:
```
PORT=10000
JWT_SECRET=your-super-secret-key-here
```

## Step 5: Database on Render

SQLite is file-based and works automatically on Render.
Run seed once after deploy:
```bash
# In Render Shell
npm run seed
```
