# 🎓 COE Exam System

A comprehensive examination management system for colleges, featuring timetable generation, hall allocation, seating arrangements, and faculty/student dashboards.

## ✨ Features

- 📅 **Timetable Generator**: Create exam timetables for multiple departments and years
- 🏛️ **Auto Hall Allocation**: Intelligent hall and bench allocation based on student counts
- 🪑 **Seating Arrangement**: Visual seating charts with department-wise distribution
- 👨‍🏫 **Faculty Dashboard**: Manage duties, students, and view allocations
- 🎓 **Student Dashboard**: View personal exam schedules and seating
- 👤 **Admin Dashboard**: Complete system management

## 🚀 Quick Start (Local Development)

### Prerequisites
- Node.js 18+ installed
- MongoDB installed locally or MongoDB Atlas account

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/YOUR_USERNAME/coe-exam-system.git
   cd coe-exam-system
   ```

2. **Install dependencies**
   ```bash
   # Backend
   cd backend
   npm install
   
   # Frontend
   cd ../frontend
   npm install
   ```

3. **Set up environment variables**

   **Backend** (`backend/.env`):
   ```env
   MONGO_URI=mongodb://localhost:27017/coe_exam_system
   PORT=5000
   NODE_ENV=development
   ```

   **Frontend** (`frontend/.env`):
   ```env
   VITE_API_BASE_URL=http://localhost:5000
   ```

4. **Start the application**
   ```bash
   # Terminal 1 - Backend
   cd backend
   npm start

   # Terminal 2 - Frontend
   cd frontend
   npm run dev
   ```

5. **Access the application**
   - Frontend: http://localhost:5173
   - Backend API: http://localhost:5000

## 🌐 Deployment

See [DEPLOYMENT.md](./DEPLOYMENT.md) for detailed deployment instructions.

### Quick Deploy Summary

1. **Push to GitHub**
2. **Deploy Backend to Render** (free tier)
3. **Deploy Frontend to Vercel** (free tier)
4. **Set environment variables** in both platforms
5. **Automatic updates** on every git push!

## 📋 Default Login Credentials

### Admin
- Username: `coeadmin`
- Password: `coe@123`

### Faculty
- Check `backend/data/facultyCredentials.js` for faculty credentials

### Student
- Username: `student1`
- Password: `pass123`
- (Or add students via Admin Dashboard)

## 🛠️ Tech Stack

- **Frontend**: React 19, Vite, React Router, TailwindCSS
- **Backend**: Node.js, Express.js
- **Database**: MongoDB (Mongoose)
- **Deployment**: Vercel (Frontend), Render (Backend)

## 📝 Project Structure

```
coe-exam-system/
├── frontend/          # React frontend application
│   ├── src/
│   │   ├── AdminDashboard.jsx
│   │   ├── HallAllocation.jsx
│   │   ├── TimetableGenerator.jsx
│   │   └── ...
│   └── package.json
├── backend/           # Express.js backend API
│   ├── routes/
│   ├── models/
│   ├── data/
│   └── server.js
├── .github/           # GitHub Actions for CI/CD
├── DEPLOYMENT.md      # Deployment guide
└── README.md
```

## 🔄 Automatic Updates

Once deployed, the system automatically updates when you:
1. Make changes to the code
2. Commit and push to GitHub
3. Vercel and Render detect changes and redeploy automatically

Users will see updates within 1-2 minutes!

## 📞 Support

For deployment issues, see [DEPLOYMENT.md](./DEPLOYMENT.md) troubleshooting section.

## 📄 License

ISC

