# MongoDB Setup Guide for Windows 11

This guide will walk you through installing, setting up, and verifying MongoDB on Windows 11.

## 📥 After Downloading MongoDB - Installation Steps

### Step 1: Run the MongoDB Installer

1. **Locate the downloaded file:**
   - Usually in your `Downloads` folder
   - File name: `mongodb-windows-x86_64-7.x.x-signed.msi` (or similar)

2. **Double-click the installer** to start installation

3. **Follow the installation wizard:**
   - Click **"Next"** on the welcome screen
   - **Accept the license agreement** → Click **"Next"**
   - **Choose installation type:**
     - **Recommended:** Select **"Complete"** (installs everything)
     - Or choose **"Custom"** if you want specific components
   - **Choose installation location:**
     - Default: `C:\Program Files\MongoDB\Server\7.0\`
     - You can keep the default or change it
   - **Service Configuration:**
     - ✅ **Check "Install MongoDB as a Service"** (Recommended)
     - ✅ **Check "Run service as Network Service user"**
     - Service Name: `MongoDB` (default)
   - **Install MongoDB Compass:**
     - ✅ **Check "Install MongoDB Compass"** (Recommended - GUI tool)
   - Click **"Install"**
   - Wait for installation to complete
   - Click **"Finish"**

### Step 2: Verify Installation

1. **Open CMD** (Press `Win + R`, type `cmd`, press Enter)

2. **Check if MongoDB is installed:**
   ```cmd
   mongod --version
   ```
   
   You should see something like:
   ```
   db version v7.x.x
   ```

3. **Check if MongoDB Shell (mongosh) is installed:**
   ```cmd
   mongosh --version
   ```

4. **Check if MongoDB Compass is installed:**
   - Press `Win` key
   - Search for **"MongoDB Compass"**
   - If it appears, installation was successful ✅

---

## Step 3: Start MongoDB Service

MongoDB can run in two ways on Windows:

### Option A: MongoDB as a Windows Service (Recommended)

1. **Check if MongoDB service is running:**
   - Press `Win + R`
   - Type `services.msc` and press Enter
   - Look for **"MongoDB"** or **"MongoDB Server"** in the list
   - Check if the Status is **"Running"**

2. **If the service is NOT running:**
   - Right-click on **MongoDB** service
   - Click **"Start"**
   - The status should change to **"Running"**

3. **If MongoDB service is not found:**
   - You may need to install MongoDB as a service
   - Or use Option B below (Manual Start)

### Option B: Start MongoDB Manually

1. **Open CMD as Administrator:**
   - Press `Win + X`
   - Select **"Windows Terminal (Admin)"** or **"Command Prompt (Admin)"**

2. **Navigate to MongoDB bin folder** (usually):
   ```cmd
   cd C:\Program Files\MongoDB\Server\7.0\bin
   ```
   *(Replace `7.0` with your MongoDB version number)*

3. **Start MongoDB:**
   ```cmd
   mongod --dbpath "C:\data\db"
   ```
   
   **Note:** If `C:\data\db` doesn't exist, create it first:
   ```cmd
   mkdir C:\data\db
   ```

4. **Keep this CMD window open** - MongoDB will run in this window

---

## Step 4: Verify MongoDB is Running

### Method 1: Using MongoDB Compass (GUI - Easiest)

1. **Open MongoDB Compass** (if installed)
   - Look for "MongoDB Compass" in your Start Menu
   - Or download from: https://www.mongodb.com/try/download/compass

2. **Connect to MongoDB:**
   - The connection string should be: `mongodb://localhost:27017`
   - Click **"Connect"**
   - You should see the MongoDB dashboard

3. **Verify connection:**
   - You should see databases listed (or an empty list if no databases exist yet)
   - If you see the interface, MongoDB is running correctly ✅

### Method 2: Using MongoDB Shell (mongosh)

1. **Open a new CMD window**

2. **Connect to MongoDB:**
   ```cmd
   mongosh
   ```
   
   Or with explicit connection:
   ```cmd
   mongosh mongodb://localhost:27017
   ```

3. **You should see:**
   ```
   Current Mongosh Log ID: ...
   Connecting to: mongodb://127.0.0.1:27017/?directConnection=true&serverSelectionTimeoutMS=2000
   Using MongoDB: 7.x.x
   Using Mongosh: ...
   
   test>
   ```

4. **Test the connection:**
   ```javascript
   db.version()
   ```
   
   This should return your MongoDB version.

5. **Exit MongoDB Shell:**
   ```javascript
   exit
   ```

### Method 3: Check if Port 27017 is Listening

1. **Open CMD**

2. **Check if port 27017 is in use:**
   ```cmd
   netstat -an | findstr 27017
   ```
   
   You should see:
   ```
   TCP    0.0.0.0:27017          0.0.0.0:0              LISTENING
   ```

---

## Step 5: Create Database Directory (If Needed - Only for Manual Start)

If you're running MongoDB manually and haven't created the data directory:

1. **Open CMD as Administrator**

2. **Create the data directory:**
   ```cmd
   mkdir C:\data
   mkdir C:\data\db
   ```

3. **Or use a custom location:**
   ```cmd
   mkdir D:\mongodb-data
   mkdir D:\mongodb-data\db
   ```

4. **Start MongoDB with custom path:**
   ```cmd
   mongod --dbpath "D:\mongodb-data\db"
   ```

---

## Step 6: Verify MongoDB is Ready for Your Application

Before running your backend, make sure:

1. ✅ **MongoDB service is running** (check in `services.msc`)
   OR
   ✅ **MongoDB is running manually** (you have a CMD window with `mongod` running)

2. ✅ **Port 27017 is listening** (check with `netstat`)

3. ✅ **You can connect** (tested with MongoDB Compass or `mongosh`)

---

## Step 7: Test Connection from Your Backend

Once MongoDB is running:

1. **Navigate to your backend folder:**
   ```cmd
   cd D:\coe-exam-system\backend
   ```

2. **Start your backend:**
   ```cmd
   npm start
   ```

3. **Look for this message:**
   ```
   ✅ MongoDB Connected
   ✅ Sample students seeded
   🚀 Server running on port 5000
   ```

   If you see this, MongoDB is connected successfully! ✅

   If you see an error like:
   ```
   ❌ MongoDB Connection Error: ...
   ```
   
   Then MongoDB is not running or not accessible.

---

## Troubleshooting

### Problem: "MongoDB service not found"

**Solution:**
- Install MongoDB as a Windows service, OR
- Start MongoDB manually using `mongod` command

### Problem: "Port 27017 already in use"

**Solution:**
- Another MongoDB instance might be running
- Check `services.msc` and stop the MongoDB service
- Or find and close the process using port 27017:
  ```cmd
  netstat -ano | findstr 27017
  taskkill /PID <process_id> /F
  ```

### Problem: "Cannot connect to MongoDB"

**Solutions:**
1. Make sure MongoDB is actually running
2. Check firewall settings - allow port 27017
3. Verify the connection string in your backend code
4. Try connecting with MongoDB Compass first

### Problem: "Access denied" when creating data directory

**Solution:**
- Run CMD as Administrator
- Or choose a location where you have write permissions (like your user folder)

### Problem: "mongod command not found"

**Solution:**
- MongoDB might not be in your PATH
- Use the full path: `C:\Program Files\MongoDB\Server\7.0\bin\mongod.exe`
- Or add MongoDB to your system PATH environment variable

---

## Quick Reference: MongoDB Connection String

Your backend uses this connection string by default:
```
mongodb://localhost:27017/coe_exam_system
```

This means:
- **Host:** localhost (your computer)
- **Port:** 27017 (default MongoDB port)
- **Database:** coe_exam_system (will be created automatically)

---

## Next Steps

Once MongoDB is running and verified:

1. ✅ MongoDB is running (service or manual)
2. ✅ Connection tested (Compass or mongosh)
3. ✅ Backend can connect (see "✅ MongoDB Connected" message)

**Now you can:**
- Run your backend: `cd backend && npm start`
- Run your frontend: `cd frontend && npm run dev`
- Or use the `start-dev.bat` script to start both!

---

## Useful MongoDB Commands (mongosh)

Once connected with `mongosh`:

```javascript
// Show all databases
show dbs

// Use your database
use coe_exam_system

// Show collections (tables)
show collections

// Find all students
db.students.find()

// Count documents
db.students.countDocuments()

// Exit
exit
```

---

## Summary Checklist

Before running your application, verify:

- [ ] MongoDB is installed (`mongod --version` works)
- [ ] MongoDB service is running OR `mongod` is running manually
- [ ] Port 27017 is listening (`netstat -an | findstr 27017`)
- [ ] Can connect with MongoDB Compass or `mongosh`
- [ ] Backend shows "✅ MongoDB Connected" when started

Once all checkboxes are checked, you're ready to run your application! 🚀

