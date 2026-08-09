/**
 * /api/auth — legacy authentication route
 *
 * NOTE: The primary login endpoint is /api/login in server.js.
 * This route is kept for backward compatibility only.
 *
 * All credentials are verified securely:
 *  - Faculty: queried from MongoDB, password compared with bcrypt
 *  - Student: queried from MongoDB, password compared with bcrypt (with legacy plaintext upgrade)
 *  - Hardcoded test credentials have been removed.
 */

import express from "express";
import bcrypt from "bcryptjs";
import Faculty from "../models/Faculty.js";
import Student from "../models/Student.js";

const router = express.Router();

// Helper: strip password hash from faculty object before returning
function safeFaculty(faculty) {
  const obj = faculty.toObject ? faculty.toObject() : { ...faculty };
  delete obj.passwordHash;
  delete obj.__v;
  return obj;
}

// Helper: strip password from student object before returning
function safeStudent(student) {
  const obj = student.toObject ? student.toObject() : { ...student };
  delete obj.password;
  delete obj.__v;
  return obj;
}

router.post("/login", async (req, res) => {
  const { role, username, password } = req.body;

  if (!role || !username || !password) {
    return res.status(400).json({ success: false, message: "role, username and password are required" });
  }

  // 👨‍🏫 Faculty Login — query MongoDB, bcrypt.compare
  if (role === "faculty") {
    try {
      const faculty = await Faculty.findOne({ username });
      if (faculty) {
        const match = await bcrypt.compare(password, faculty.passwordHash);
        if (match) {
          return res.json({
            success: true,
            message: "Welcome faculty!",
            faculty: safeFaculty(faculty),
          });
        }
      }
      return res.status(401).json({ success: false, message: "Invalid faculty credentials" });
    } catch (err) {
      console.error("Faculty auth error:", err.message);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  // 🎓 Student Login — query MongoDB, bcrypt.compare (with legacy plaintext upgrade)
  if (role === "student") {
    try {
      const student = await Student.findOne({ username });
      if (student) {
        let passwordMatch = false;
        const isHashed = student.password && student.password.startsWith("$2");
        if (isHashed) {
          passwordMatch = await bcrypt.compare(password, student.password);
        } else {
          // Legacy plaintext — compare and upgrade to hash
          passwordMatch = student.password === password;
          if (passwordMatch) {
            student.password = await bcrypt.hash(password, 10);
            await student.save();
          }
        }
        if (passwordMatch) {
          return res.json({
            success: true,
            message: "Welcome student!",
            student: safeStudent(student),
          });
        }
      }
      return res.status(401).json({ success: false, message: "Invalid student credentials" });
    } catch (err) {
      console.error("Student auth error:", err.message);
      return res.status(500).json({ success: false, message: "Server error" });
    }
  }

  return res.status(401).json({ success: false, message: "Invalid credentials" });
});

export default router;
