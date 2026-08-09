import mongoose from "mongoose";

const facultySchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    passwordHash: { type: String, required: true },
    name: { type: String, required: true },
    department: { type: String, required: true },
    title: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Faculty", facultySchema);
