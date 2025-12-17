import express from "express";
import { facultyCredentials } from "../data/facultyCredentials.js";

const router = express.Router();

router.post("/login", (req, res) => {
  const { role, username, password } = req.body;

  if (role === "faculty") {
    const faculty = facultyCredentials.find(
      (f) => f.username === username && f.password === password
    );
    if (faculty) {
      return res.json({
        success: true,
        message: "Welcome faculty!",
        faculty,
      });
    }
    return res
      .status(401)
      .json({ success: false, message: "Invalid faculty credentials" });
  }

  if (role === "student" && username === "student123" && password === "pass123") {
    return res.json({ success: true, message: "Welcome student!" });
  }

  return res
    .status(401)
    .json({ success: false, message: "Invalid credentials" });
});

export default router;
