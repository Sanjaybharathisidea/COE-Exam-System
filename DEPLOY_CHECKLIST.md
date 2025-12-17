# ✅ Deployment Checklist

Follow this checklist step-by-step to deploy your COE Exam System.

## 📋 Pre-Deployment

- [ ] Code is working locally (test frontend + backend)
- [ ] All environment variables are documented
- [ ] GitHub account created
- [ ] Code pushed to GitHub repository

## 🗄️ MongoDB Setup

- [ ] MongoDB Atlas account created
- [ ] Free cluster (M0) created
- [ ] Database user created (username + password saved)
- [ ] Network access configured (0.0.0.0/0 allowed)
- [ ] Connection string copied and password replaced
- [ ] Database name added to connection string: `/coe_exam_system?retryWrites=true&w=majority`

## 🚀 Backend Deployment (Render)

- [ ] Render account created (GitHub login)
- [ ] New Web Service created
- [ ] GitHub repository connected
- [ ] Service configured:
  - [ ] Name: `coe-exam-backend`
  - [ ] Root Directory: `backend`
  - [ ] Build Command: `npm install`
  - [ ] Start Command: `npm start`
  - [ ] Instance Type: Free
- [ ] Environment variables set:
  - [ ] `NODE_ENV = production`
  - [ ] `PORT = 10000`
  - [ ] `MONGO_URI = mongodb+srv://...`
- [ ] Service deployed successfully
- [ ] Backend URL saved: `https://coe-exam-backend.onrender.com`

## 🎨 Frontend Deployment (Vercel)

- [ ] Vercel account created (GitHub login)
- [ ] Project imported from GitHub
- [ ] Project configured:
  - [ ] Framework: Vite
  - [ ] Root Directory: `frontend`
  - [ ] Build Command: `npm run build`
  - [ ] Output Directory: `dist`
- [ ] Environment variable set:
  - [ ] `VITE_API_BASE_URL = https://coe-exam-backend.onrender.com`
- [ ] Project deployed successfully
- [ ] Frontend URL saved: `https://your-project.vercel.app`

## 🧪 Testing

- [ ] Frontend URL opens without errors
- [ ] Admin login works (`coeadmin` / `coe@123`)
- [ ] Backend API responds (check network tab)
- [ ] Can create timetable
- [ ] Can allocate halls
- [ ] Can view seating arrangement

## 🔄 Automatic Updates Test

- [ ] Made a small change (e.g., updated README)
- [ ] Committed and pushed to GitHub
- [ ] Verified Render redeployed backend
- [ ] Verified Vercel redeployed frontend
- [ ] Changes appear on live site (may need refresh)

## 📤 Sharing

- [ ] Frontend URL shared with team/users
- [ ] Login credentials documented and shared
- [ ] Any known issues documented

---

## 🎉 You're Live!

Your application is now:
- ✅ Hosted for free
- ✅ Accessible worldwide
- ✅ Auto-updating on every push

**Share your link and enjoy!** 🚀

