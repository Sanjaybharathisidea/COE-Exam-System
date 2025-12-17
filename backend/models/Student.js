import mongoose from "mongoose";

const studentSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
    regNo: { type: String, required: true, unique: true },
    dateOfBirth: { type: Date },
    courseName: { type: String },
    monthYear: { type: String },
    examCenter: { type: String, default: "222-arulmigu arthanareeswrar arts and science college t-gode" },
    collegeCode: { type: String, default: "222" },
    collegeName: { type: String, default: "arul migu arthanareeswarar arts and science college" },
    department: { type: String, default: "BCOM" },
    year: { type: Number, default: 1 },
    className: { type: String },
    email: { type: String },
    phone: { type: String },
    address: { type: String },
    syncedBy: { type: String },
    syncedAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

export default mongoose.model("Student", studentSchema);
