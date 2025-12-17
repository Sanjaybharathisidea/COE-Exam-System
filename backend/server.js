import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import authRoutes from "./routes/authRoutes.js";
import Student from "./models/Student.js";
import { facultyCredentials } from "./data/facultyCredentials.js";

dotenv.config();

const app = express();

// CORS Configuration - Allow all origins (works for both local and production)
app.use(cors({
  origin: true, // Allow all origins
  credentials: true,
}));
app.use(express.json());

// ================================
// ✅ MongoDB Connection
// ================================
const mongoURI = process.env.MONGO_URI || "mongodb://localhost:27017/coe_exam_system";
mongoose
  .connect(mongoURI)
  .then(async () => {
    console.log("✅ MongoDB Connected");
    await seedSampleStudents();
  })
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ================================
// ✅ Seed sample students
// ================================
async function seedSampleStudents() {
  const existing = await Student.find();
  if (existing.length === 0) {
    const sampleStudents = [
      {
        username: "student1",
        password: "pass123",
        name: "Alice Johnson",
        year: 2,
        department: "Computer Science",
        regNo: "CS2023001",
      },
      {
        username: "student2",
        password: "mypassword",
        name: "Bob Smith",
        year: 3,
        department: "Electrical Engineering",
        regNo: "EE2023005",
      },
    ];
    await Student.insertMany(sampleStudents);
    console.log("✅ Sample students seeded");
  }
}

// ================================
// ✅ Test Route
// ================================
app.get("/api", (req, res) => {
  res.json({ message: "Backend connected successfully to frontend!" });
});

// ================================
// ✅ Role-Based Login Route
// ================================
app.post("/api/login", async (req, res) => {
  try {
    const { username, password, role } = req.body;

    // 🔑 Admin Login
    if (role === "admin" && username === "coeadmin" && password === "coe@123") {
      return res.json({ message: "Admin login successful ✅", role });
    }

    // 👨‍🏫 Faculty Login
    if (role === "faculty") {
      const faculty = facultyCredentials.find(
        (f) => f.username === username && f.password === password
      );
      if (faculty) {
        return res.json({
          message: "Faculty login successful ✅",
          role,
          faculty,
        });
      }
      return res
        .status(401)
        .json({ error: "Invalid faculty credentials ❌" });
    }

    // 🎓 Student Login (check MongoDB for real student)
    if (role === "student") {
      const student = await Student.findOne({ username, password });
      if (student) {
        return res.json({ message: "Student login successful ✅", role, student });
      } else {
        return res.status(401).json({ error: "Invalid student credentials ❌" });
      }
    }

    // ❌ Invalid credentials or role
    return res.status(401).json({ error: "Invalid credentials or role ❌" });
  } catch (err) {
    console.error("Login Error:", err);
    res.status(500).json({ error: "Server error during login ❌" });
  }
});

// ================================
// ✅ Delete All Students (must be before /api/students/:regNo)
// ================================
app.delete("/api/students/all", async (req, res) => {
  try {
    const result = await Student.deleteMany({});
    res.json({ 
      message: `All students deleted successfully ✅ (${result.deletedCount} students removed)`,
      deletedCount: result.deletedCount 
    });
  } catch (err) {
    console.error("Delete All Students Error:", err);
    res.status(500).json({ error: "Failed to delete all students ❌" });
  }
});

// ================================
// ✅ Delete Student (by regNo) - Complete Removal
// ================================
app.delete("/api/students/:regNo", async (req, res) => {
  try {
    // Decode the regNo parameter
    let { regNo } = req.params;
    regNo = decodeURIComponent(regNo);
    
    console.log(`Attempting to delete student with regNo: ${regNo}`);
    
    // Find the student first to verify existence
    const student = await Student.findOne({ regNo });
    
    if (!student) {
      console.log(`Student with regNo ${regNo} not found`);
      return res.status(404).json({ error: "Student not found" });
    }
    
    // Permanently delete the entire student document (all fields including username, password, etc.)
    const deletedStudent = await Student.findOneAndDelete({ regNo });
    
    if (!deletedStudent) {
      console.log(`Failed to delete student with regNo ${regNo}`);
      return res.status(500).json({ error: "Failed to delete student from database" });
    }
    
    // Verify deletion
    const verifyDeleted = await Student.findOne({ regNo });
    if (verifyDeleted) {
      console.log(`Verification failed: Student still exists after deletion`);
      return res.status(500).json({ error: "Student deletion verification failed" });
    }
    
    console.log(`Successfully deleted student: ${deletedStudent.name} (${regNo})`);
    res.json({ 
      message: `Student "${deletedStudent.name}" (${regNo}) completely removed! ✅ All details, username, password, and data have been permanently deleted.`,
      deleted: {
        regNo: deletedStudent.regNo,
        name: deletedStudent.name,
        username: deletedStudent.username
      }
    });
  } catch (err) {
    console.error("Delete Student Error:", err);
    res.status(500).json({ error: `Failed to delete student: ${err.message}` });
  }
});

// ================================
// ✅ Get All Students
// ================================
app.get("/api/students", async (req, res) => {
  try {
    const students = await Student.find();
    res.json(students);
  } catch (err) {
    console.error("Fetch Students Error:", err);
    res.status(500).json({ error: "Failed to fetch students ❌" });
  }
});

app.post("/api/students", async (req, res) => {
  try {
    const {
      username,
      password,
      name,
      regNo,
      dateOfBirth,
      courseName,
      monthYear,
      examCenter,
      collegeCode,
      collegeName,
      department,
      year,
      className,
      email,
      phone,
      address,
      syncedBy,
    } = req.body;

    if (!name || !regNo) {
      return res.status(400).json({ error: "Missing required fields: name and regNo" });
    }

    // Generate username if not provided
    let finalUsername = username;
    if (!finalUsername && name && regNo) {
      const nameParts = name.toLowerCase().split(" ");
      const firstName = nameParts[0];
      const year = regNo.match(/\d{4}/)?.[0]?.slice(2) || "23";
      finalUsername = `${year}_${firstName}`;
    }

    // Use regNo as password if not provided
    const finalPassword = password || regNo;

    const payload = {
      username: finalUsername,
      password: finalPassword,
      name,
      regNo,
      dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
      courseName,
      monthYear,
      examCenter: examCenter || "222-arulmigu arthanareeswrar arts and science college t-gode",
      collegeCode: collegeCode || "222",
      collegeName: collegeName || "arul migu arthanareeswarar arts and science college",
      department: department || "BCOM",
      year: year || 1,
      className,
      email,
      phone,
      address,
      syncedBy,
      syncedAt: new Date(),
    };

    const student = await Student.findOneAndUpdate(
      { regNo },
      { $set: payload },
      { upsert: true, new: true, runValidators: true }
    );

    res.json({ message: "Student synced successfully ✅", student });
  } catch (err) {
    console.error("Create Student Error:", err);
    res.status(500).json({ error: "Failed to sync student ❌" });
  }
});


// ================================
// ✅ 404 Handler for API routes
// ================================
app.use("/api/*", (req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// ================================
// ✅ Authentication Routes
// ================================
app.use("/api/auth", authRoutes);

// ================================
// ✅ Start Server
// ================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
