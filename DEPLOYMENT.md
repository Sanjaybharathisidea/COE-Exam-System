# 🚀 Deployment Guide - COE Exam System

This guide will help you deploy the COE Exam System for free with automatic updates.

## 📋 Table of Contents
1. [Prerequisites](#prerequisites)
2. [Free Hosting Options](#free-hosting-options)
3. [Step-by-Step Deployment](#step-by-step-deployment)
4. [Automatic Updates Setup](#automatic-updates-setup)
5. [Environment Variables](#environment-variables)
6. [Troubleshooting](#troubleshooting)

---

## ✅ Prerequisites

1. **GitHub Account** (free) - [Sign up here](https://github.com/signup)
2. **Render Account** (free) - [Sign up here](https://render.com)
3. **Vercel Account** (free) - [Sign up here](https://vercel.com/signup)
4. **MongoDB Atlas Account** (free) - [Sign up here](https://www.mongodb.com/cloud/atlas/register)

---

## 🎯 Recommended Hosting Setup

- **Frontend**: Vercel (Automatic deployments from GitHub)
- **Backend**: Render (Free tier includes MongoDB)
- **Database**: MongoDB Atlas (Free 512MB) OR Render's MongoDB

---

## 📦 Step-by-Step Deployment

### Step 1: Push Your Code to GitHub

1. **Create a GitHub repository:**
   ```bash
   cd D:\coe-exam-system
   git init
   git add .
   git commit -m "Initial commit - COE Exam System"
   ```

2. **Create a new repository on GitHub** (don't initialize with README)

3. **Push your code:**
   ```bash
   git remote add origin https://github.com/YOUR_USERNAME/coe-exam-system.git
   git branch -M main
   git push -u origin main
   ```

---

### Step 2: Deploy Backend to Render

1. **Go to [Render Dashboard](https://dashboard.render.com)**
2. **Click "New +" → "Web Service"**
3. **Connect your GitHub repository**
4. **Configure the service:**
   - **Name**: `coe-exam-backend`
   - **Environment**: `Node`
   - **Region**: `Singapore` (closest to you)
   - **Branch**: `main`
   - **Root Directory**: `backend`
   - **Build Command**: `npm install`
   - **Start Command**: `npm start`
   - **Plan**: `Free`

5. **Add Environment Variables** (click "Advanced" → "Add Environment Variable"):
   ```
   NODE_ENV = production
   PORT = 10000
   MONGO_URI = mongodb+srv://username:password@cluster.mongodb.net/coe_exam_system?retryWrites=true&w=majority
   ```

6. **Click "Create Web Service"**

7. **Copy your backend URL** (e.g., `https://coe-exam-backend.onrender.com`)
   - ⚠️ Note: Free tier services spin down after 15 minutes of inactivity
   - First request after spin-down may take 30-60 seconds

---

### Step 3: Set Up MongoDB (If not using Render's MongoDB)

#### Option A: MongoDB Atlas (Recommended)

1. **Go to [MongoDB Atlas](https://cloud.mongodb.com)**
2. **Create a free cluster** (M0 Sandbox - Free forever)
3. **Create a database user:**
   - Database Access → Add New User
   - Username & Password (save these!)
4. **Whitelist IP addresses:**
   - Network Access → Add IP Address
   - Click "Allow Access from Anywhere" (0.0.0.0/0) for Render
5. **Get connection string:**
   - Clusters → Connect → Connect your application
   - Copy the connection string
   - Replace `<password>` with your user password
   - Replace `<dbname>` with `coe_exam_system`

#### Option B: Render MongoDB (Easier)

1. In Render dashboard, click "New +" → "MongoDB"
2. Name it: `coe-exam-mongodb`
3. Plan: `Free`
4. Copy the Internal Connection String
5. Use this in your backend environment variables

---

### Step 4: Deploy Frontend to Vercel

1. **Go to [Vercel Dashboard](https://vercel.com/dashboard)**
2. **Click "Add New..." → "Project"**
3. **Import your GitHub repository**
4. **Configure the project:**
   - **Framework Preset**: `Vite`
   - **Root Directory**: `frontend` (click "Edit" and set)
   - **Build Command**: `npm run build`
   - **Output Directory**: `dist`
   - **Install Command**: `npm install`

5. **Add Environment Variable:**
   - Click "Environment Variables"
   - **Name**: `VITE_API_BASE_URL`
   - **Value**: `https://coe-exam-backend.onrender.com` (your Render backend URL)
   - Select all environments (Production, Preview, Development)

6. **Click "Deploy"**

7. **Copy your frontend URL** (e.g., `https://coe-exam-system.vercel.app`)

---

## 🔄 Automatic Updates Setup

### Vercel (Frontend) - Automatic ✅

- **Vercel automatically deploys** when you push to GitHub
- Every commit to `main` branch = new deployment
- Users will see updates immediately (or after browser refresh)

### Render (Backend) - Automatic ✅

- **Render automatically deploys** when you push to GitHub
- Every commit to `main` branch = new deployment
- Auto-redeploy is enabled by default

### GitHub Actions (Optional CI/CD)

The included `.github/workflows/deploy.yml` will:
- ✅ Build your frontend on every push
- ✅ Test your backend syntax
- ✅ Catch errors before deployment

---

## 🔐 Environment Variables Summary

### Backend (Render)
```env
NODE_ENV=production
PORT=10000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/coe_exam_system?retryWrites=true&w=majority
```

### Frontend (Vercel)
```env
VITE_API_BASE_URL=https://coe-exam-backend.onrender.com
```

---

## 📝 How to Update Your Application

1. **Make changes locally**
2. **Test locally** (`npm run dev` in both frontend and backend)
3. **Commit and push to GitHub:**
   ```bash
   git add .
   git commit -m "Description of changes"
   git push origin main
   ```
4. **Vercel and Render will automatically deploy** within 1-2 minutes
5. **Share the link** - users will see updates automatically!

---

## 🔧 Troubleshooting

### Backend not connecting?

1. **Check Render logs:**
   - Render Dashboard → Your Service → Logs
   - Look for MongoDB connection errors

2. **Verify MongoDB URI:**
   - Make sure password is URL-encoded
   - Check that IP whitelist includes Render's IPs

3. **Check environment variables:**
   - Render Dashboard → Environment
   - Ensure `MONGO_URI` is set correctly

### Frontend can't reach backend?

1. **Check CORS settings:**
   - Backend has `app.use(cors())` - should work
   - If issues persist, add frontend URL to CORS whitelist

2. **Verify `VITE_API_BASE_URL`:**
   - Vercel Dashboard → Your Project → Settings → Environment Variables
   - Ensure it matches your Render backend URL

3. **Check browser console:**
   - Open DevTools (F12)
   - Look for network errors
   - Check if API calls are going to correct URL

### Slow first load (Render free tier)?

- **Free tier spins down after 15 min inactivity**
- First request after spin-down takes 30-60 seconds
- Consider upgrading to paid tier for always-on service

---

## 🎉 You're All Set!

Your application is now:
- ✅ **Hosted for free**
- ✅ **Automatically updates** when you push to GitHub
- ✅ **Accessible worldwide** via your Vercel URL

**Share your link:**
- Frontend: `https://your-project.vercel.app`
- Backend: `https://your-backend.onrender.com` (for API testing)

---

## 📞 Support

If you encounter issues:
1. Check Render/Vercel logs
2. Check GitHub Actions (if enabled)
3. Verify environment variables
4. Test locally first before deploying

**Happy Deploying! 🚀**

