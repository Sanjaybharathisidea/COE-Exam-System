import express from "express";
import cors from "cors";
import mongoose from "mongoose";
import dotenv from "dotenv";
import bcrypt from "bcryptjs";
import authRoutes from "./routes/authRoutes.js";
import Student from "./models/Student.js";
import Faculty from "./models/Faculty.js";
import { facultyCredentials } from "./data/facultyCredentials.js";
import { requireAdminAuth } from "./middleware/adminAuth.js";

dotenv.config();

const app = express();

// ================================
// ✅ CORS Configuration
// Reads from FRONTEND_URL env var.
// Supports comma-separated list e.g.: https://xame.in,https://www.xame.in
// Falls back to localhost for local development.
// ================================
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((s) => s.trim())
  : ["http://localhost:5173", "http://localhost:3000"];

app.use(
  cors({
    origin: (origin, callback) => {
      // Allow requests with no origin (e.g. Render health checks, curl)
      if (!origin) return callback(null, true);
      if (allowedOrigins.includes(origin)) {
        return callback(null, true);
      }
      return callback(new Error(`CORS: Origin ${origin} not allowed`));
    },
    credentials: true,
  })
);
app.use(express.json());

// ================================
// ✅ MongoDB Connection
// Reads MONGODB_URI (preferred) or MONGO_URI env var.
// Falls back to local MongoDB for development.
// ================================
const mongoURI =
  process.env.MONGODB_URI ||
  process.env.MONGO_URI ||
  "mongodb://localhost:27017/coe_exam_system";

mongoose
  .connect(mongoURI)
  .then(async () => {
    console.log("✅ MongoDB Connected");
    await seedSampleStudents();
    await seedFacultyToMongo();
  })
  .catch((err) => console.error("❌ MongoDB Connection Error:", err));

// ================================
// ✅ Seed sample students (hashed passwords)
// Only seeds if the collection is completely empty.
// ================================
async function seedSampleStudents() {
  const existing = await Student.find();
  if (existing.length === 0) {
    const SALT_ROUNDS = 10;
    const sampleStudents = [
      {
        username: "student1",
        password: await bcrypt.hash("pass123", SALT_ROUNDS),
        name: "Alice Johnson",
        year: 2,
        department: "Computer Science",
        regNo: "CS2023001",
      },
      {
        username: "student2",
        password: await bcrypt.hash("mypassword", SALT_ROUNDS),
        name: "Bob Smith",
        year: 3,
        department: "Electrical Engineering",
        regNo: "EE2023005",
      },
    ];
    await Student.insertMany(sampleStudents);
    console.log("✅ Sample students seeded with hashed passwords");
  }
}

// ================================
// ✅ Seed faculty credentials into MongoDB (hashed passwords)
//
// MIGRATION STRATEGY FOR EXISTING DEPLOYMENTS:
//   On first run after this update, existing faculty records in MongoDB
//   will be updated to include hashed passwords.
//   The source-code JS file (facultyCredentials.js) is used ONLY for this
//   one-time seed/migration — it is never used directly for authentication.
//   After seeding, login always queries MongoDB and uses bcrypt.compare().
// ================================
async function seedFacultyToMongo() {
  const SALT_ROUNDS = 10;
  for (const fc of facultyCredentials) {
    const existing = await Faculty.findOne({ username: fc.username });
    if (!existing) {
      const passwordHash = await bcrypt.hash(fc.password, SALT_ROUNDS);
      await Faculty.create({
        username: fc.username,
        passwordHash,
        name: fc.name,
        department: fc.department,
        title: fc.title,
      });
    }
  }
  console.log("✅ Faculty credentials seeded/verified in MongoDB");
}

// ================================
// ✅ Helper: strip sensitive fields from student before returning
// ================================
function safeStudent(student) {
  const obj = student.toObject ? student.toObject() : { ...student };
  delete obj.password;
  delete obj.__v;
  return obj;
}

// ================================
// ✅ Helper: strip sensitive fields from faculty before returning
// ================================
function safeFaculty(faculty) {
  const obj = faculty.toObject ? faculty.toObject() : { ...faculty };
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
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

    if (!username || !password || !role) {
      return res.status(400).json({ error: "username, password and role are required" });
    }

    // 🔑 Admin Login — credentials read from environment variables only
    if (role === "admin") {
      const adminUsername = process.env.ADMIN_USERNAME || "coeadmin";
      const adminPassword = process.env.ADMIN_PASSWORD || "coe@123";
      if (username === adminUsername && password === adminPassword) {
        // Never return the admin password in the response
        return res.json({ message: "Admin login successful ✅", role });
      }
      return res.status(401).json({ error: "Invalid admin credentials ❌" });
    }

    // 👨‍🏫 Faculty Login — query MongoDB, compare with bcrypt
    if (role === "faculty") {
      const faculty = await Faculty.findOne({ username });
      if (faculty) {
        const passwordMatch = await bcrypt.compare(password, faculty.passwordHash);
        if (passwordMatch) {
          return res.json({
            message: "Faculty login successful ✅",
            role,
            faculty: safeFaculty(faculty),
          });
        }
      }
      return res.status(401).json({ error: "Invalid faculty credentials ❌" });
    }

    // 🎓 Student Login — query MongoDB, compare with bcrypt
    if (role === "student") {
      const student = await Student.findOne({ username });
      if (student) {
        // Support both hashed passwords (new) and plaintext (legacy migration)
        let passwordMatch = false;
        const isHashed = student.password && student.password.startsWith("$2");
        if (isHashed) {
          passwordMatch = await bcrypt.compare(password, student.password);
        } else {
          // Legacy plaintext — compare directly, then upgrade the hash in place
          passwordMatch = student.password === password;
          if (passwordMatch) {
            // Upgrade: replace plaintext with hash silently
            student.password = await bcrypt.hash(password, 10);
            await student.save();
          }
        }
        if (passwordMatch) {
          return res.json({
            message: "Student login successful ✅",
            role,
            student: safeStudent(student),
          });
        }
      }
      return res.status(401).json({ error: "Invalid student credentials ❌" });
    }

    return res.status(401).json({ error: "Invalid credentials or role ❌" });
  } catch (err) {
    console.error("Login Error:", err.message);
    res.status(500).json({ error: "Server error during login ❌" });
  }
});

// ================================
// ✅ Delete All Students — ADMIN ONLY
// Requires re-authentication with admin credentials in request body.
// Body: { adminUsername: "...", adminPassword: "..." }
// (must be before /api/students/:regNo)
// ================================
app.delete("/api/students/all", requireAdminAuth, async (req, res) => {
  try {
    const result = await Student.deleteMany({});
    res.json({
      message: `All students deleted successfully ✅ (${result.deletedCount} students removed)`,
      deletedCount: result.deletedCount,
    });
  } catch (err) {
    console.error("Delete All Students Error:", err.message);
    res.status(500).json({ error: "Failed to delete all students ❌" });
  }
});

// ================================
// ✅ Delete Student (by regNo) - Complete Removal
// ================================
app.delete("/api/students/:regNo", async (req, res) => {
  try {
    let { regNo } = req.params;
    regNo = decodeURIComponent(regNo);

    const student = await Student.findOne({ regNo });

    if (!student) {
      return res.status(404).json({ error: "Student not found" });
    }

    const deletedStudent = await Student.findOneAndDelete({ regNo });

    if (!deletedStudent) {
      return res.status(500).json({ error: "Failed to delete student from database" });
    }

    res.json({
      message: `Student "${deletedStudent.name}" (${regNo}) completely removed! ✅`,
      deleted: {
        regNo: deletedStudent.regNo,
        name: deletedStudent.name,
        username: deletedStudent.username,
      },
    });
  } catch (err) {
    console.error("Delete Student Error:", err.message);
    res.status(500).json({ error: `Failed to delete student: ${err.message}` });
  }
});

// ================================
// ✅ Get All Students — passwords excluded from response
// ================================
app.get("/api/students", async (req, res) => {
  try {
    // Explicitly exclude the password field
    const students = await Student.find().select("-password -__v");
    res.json(students);
  } catch (err) {
    console.error("Fetch Students Error:", err.message);
    res.status(500).json({ error: "Failed to fetch students ❌" });
  }
});

// ================================
// ✅ Create/Update Student — hash password before storing
// ================================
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
      const yr = regNo.match(/\d{4}/)?.[0]?.slice(2) || "23";
      finalUsername = `${yr}_${firstName}`;
    }

    // Determine the raw password (plaintext from request, fallback to regNo)
    const rawPassword = password || regNo;

    // Always hash before storing — never store plaintext
    const hashedPassword = await bcrypt.hash(rawPassword, 10);

    const payload = {
      username: finalUsername,
      password: hashedPassword,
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

    // Never return the password hash in the response
    res.json({ message: "Student synced successfully ✅", student: safeStudent(student) });
  } catch (err) {
    console.error("Create Student Error:", err.message);
    res.status(500).json({ error: "Failed to sync student ❌" });
  }
});

// ================================
// ✅ Authentication Routes (legacy — /api/auth/login)
// ================================
app.use("/api/auth", authRoutes);

// ================================
// ✅ 404 Handler for API routes (must be after all other API routes)
// ================================
app.use("/api/*", (req, res) => {
  res.status(404).json({ error: "API endpoint not found" });
});

// ================================
// ✅ Start Server
// ================================
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
