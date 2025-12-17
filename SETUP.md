# How to Run Frontend and Backend on Windows 11

This guide will help you run both the frontend and backend of the COE Exam System on Windows 11.

## Prerequisites

1. **Node.js** - Make sure you have Node.js installed (version 14 or higher)
   - Check by running: `node --version`
   - Download from: https://nodejs.org/

2. **MongoDB** - The backend requires MongoDB
   - Make sure MongoDB is installed and running
   - Default connection: `mongodb://localhost:27017/coe_exam_system`
   - Or set `MONGO_URI` in a `.env` file in the backend folder
   - **📖 Need help setting up MongoDB?** See **[MONGODB_SETUP.md](MONGODB_SETUP.md)** for detailed step-by-step instructions

## Quick Start

### Easiest Method: Use the Batch Script

**Double-click `start-dev.bat`** in the project root folder. This will automatically:
- Start the backend server in one CMD window
- Start the frontend server in another CMD window

---

### Manual Method: Using Two CMD Windows

#### Option 1: Production Mode

**CMD Window 1 - Backend:**
```cmd
cd backend
npm install
npm start
```
The backend will run on **http://localhost:5000**

**CMD Window 2 - Frontend:**
```cmd
cd frontend
npm install
npm run dev
```
The frontend will run on **http://localhost:5173** (or another port if 5173 is busy)

---

#### Option 2: Development Mode (Auto-restart)

**CMD Window 1 - Backend (with nodemon):**
```cmd
cd backend
npm install
npm run dev
```

**CMD Window 2 - Frontend:**
```cmd
cd frontend
npm install
npm run dev
```

---

## Step-by-Step Instructions

### Step 1: Install Dependencies

**Backend:**
```cmd
cd D:\coe-exam-system\backend
npm install
```

**Frontend:**
```cmd
cd D:\coe-exam-system\frontend
npm install
```

### Step 2: Set Up Environment Variables (Optional)

If you need to customize MongoDB connection, create a `.env` file in the `backend` folder:

```env
MONGO_URI=mongodb://localhost:27017/coe_exam_system
PORT=5000
```

### Step 3: Start MongoDB

Make sure MongoDB is running on your system:
- If installed as a service, it should start automatically
- Or run: `mongod` in a separate terminal

### Step 4: Start Backend Server

Open **CMD Window 1**:
```cmd
cd D:\coe-exam-system\backend
npm start
```

You should see:
```
✅ MongoDB Connected
✅ Sample students seeded
🚀 Server running on port 5000
```

### Step 5: Start Frontend Development Server

Open **CMD Window 2** (keep the first one running):
```cmd
cd D:\coe-exam-system\frontend
npm run dev
```

You should see:
```
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: use --host to expose
```

### Step 6: Access the Application

Open your browser and go to:
- **Frontend**: http://localhost:5173
- **Backend API**: http://localhost:5000/api

---

## Troubleshooting

### Port Already in Use
- If port 5000 is busy, set `PORT=5001` in backend `.env` file
- If port 5173 is busy, Vite will automatically use the next available port

### MongoDB Connection Error
- Make sure MongoDB is installed and running
- Check if MongoDB service is running: `services.msc` → MongoDB
- Or start MongoDB manually: `mongod`

### Module Not Found Errors
- Make sure you ran `npm install` in both `backend` and `frontend` folders
- Delete `node_modules` and `package-lock.json`, then run `npm install` again

### CORS Errors
- The backend already has CORS enabled, but if you see errors, check the `cors` configuration in `server.js`

---

## Default Login Credentials

- **Admin**: 
  - Username: `coeadmin`
  - Password: `coe@123`

- **Faculty**: 
  - Username: `faculty`
  - Password: `fac@123`

- **Student**: 
  - Username: `student1`
  - Password: `pass123`
  
  OR
  
  - Username: `student2`
  - Password: `mypassword`

---

## Stopping the Servers

- Press `Ctrl + C` in each terminal window to stop the servers
- Make sure to stop both frontend and backend before closing

