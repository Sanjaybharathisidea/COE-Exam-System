import React, { useState, useEffect } from "react";
import CLG_LOGO from "./assets/CLG_LOGO.png";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const AddStudents = () => {
  const [formData, setFormData] = useState({
    regNo: "",
    name: "",
    dateOfBirth: "",
    courseName: "",
    monthYear: "",
    startYear: "",
    endYear: "",
    examCenter: "222-arulmigu arthanareeswrar arts and science college t-gode",
    collegeCode: "222",
    collegeName: "ARULMIGU ARTHANAREESWARAR ARTS AND SCIENCE COLLEGE",
    department: "BCOM",
    username: "",
    password: "",
    phone: "",
    email: "",
  });

  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ type: "", text: "" });
  const [showForm, setShowForm] = useState(true);

  // Fetch all students on component mount
  useEffect(() => {
    fetchStudents();
  }, []);

  const fetchStudents = async () => {
    try {
      const response = await fetch(`${API_BASE_URL}/api/students`);
      if (response.ok) {
        const data = await response.json();
        setStudents(data);
      }
    } catch (error) {
      console.error("Error fetching students:", error);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));

    // Auto-generate username when name or regNo changes
    if (name === "name" || name === "regNo") {
      const nameValue = name === "name" ? value : formData.name;
      const regNoValue = name === "regNo" ? value : formData.regNo;
      if (nameValue && regNoValue) {
        const generatedUsername = generateUsername(nameValue, regNoValue);
        const generatedEmail = generateEmail(generatedUsername);
        setFormData((prev) => ({
          ...prev,
          username: generatedUsername,
          email: prev.email || generatedEmail, // Only set if email is empty
        }));
      }
    }

    // Auto-generate email when username changes manually
    if (name === "username" && value) {
      const generatedEmail = generateEmail(value);
      setFormData((prev) => ({
        ...prev,
        email: prev.email || generatedEmail, // Only set if email is empty
      }));
    }
  };

  const generateUsername = (name, regNo) => {
    if (!name || !regNo) return "";
    const nameParts = name.toLowerCase().split(" ");
    const firstName = nameParts[0];
    const year = regNo.match(/\d{4}/)?.[0]?.slice(2) || "23";
    return `${year}_${firstName}`;
  };

  const generateEmail = (username) => {
    if (!username) return "";
    return `${username}@aaasc.ac.in`;
  };

  // Map department to course name
  const getCourseNameFromDepartment = (department) => {
    const courseMap = {
      BCOM: "Bachelor of Commerce",
      BBA: "Bachelor of Business Administration",
      BCA: "Bachelor of Computer Applications",
      "BSC.CS": "BSC.COMPUTER SCIENCE",
    };
    return courseMap[department] || "";
  };

  // Auto-populate course name when department changes
  useEffect(() => {
    if (formData.department) {
      const courseName = getCourseNameFromDepartment(formData.department);
      setFormData((prev) => ({
        ...prev,
        courseName: courseName,
      }));
    }
  }, [formData.department]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage({ type: "", text: "" });

    try {
      // Generate email from username
      const email = generateEmail(formData.username);

      // Combine startYear and endYear if monthYear is not set
      const courseDuration = formData.monthYear || 
        (formData.startYear && formData.endYear 
          ? `${formData.startYear} to ${formData.endYear}` 
          : "");

      const studentData = {
        regNo: formData.regNo,
        name: formData.name,
        dateOfBirth: formData.dateOfBirth ? new Date(formData.dateOfBirth) : null,
        courseName: formData.courseName,
        monthYear: courseDuration,
        examCenter: formData.examCenter,
        collegeCode: formData.collegeCode,
        collegeName: formData.collegeName,
        department: formData.department,
        username: formData.username || generateUsername(formData.name, formData.regNo),
        password: formData.password || formData.regNo, // Default password to regNo if not provided
        email: formData.email || email,
        phone: formData.phone,
        syncedBy: "admin",
      };

      const response = await fetch(`${API_BASE_URL}/api/students`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(studentData),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({
          type: "success",
          text: `Student "${formData.name}" added successfully! ✅`,
        });
        setFormData({
          regNo: "",
          name: "",
          dateOfBirth: "",
          courseName: "",
          monthYear: "",
          startYear: "",
          endYear: "",
          examCenter: "222-arulmigu arthanareeswrar arts and science college t-gode",
          collegeCode: "222",
          collegeName: "ARULMIGU ARTHANAREESWARAR ARTS AND SCIENCE COLLEGE",
          department: "BCOM",
          username: "",
          password: "",
          phone: "",
          email: "",
        });
        fetchStudents();
        setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      } else {
        setMessage({
          type: "error",
          text: data.error || "Failed to add student. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error adding student:", error);
      setMessage({
        type: "error",
        text: "Network error. Please check your connection and try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (regNo, name) => {
    if (!window.confirm(`Are you sure you want to delete student "${name}" (${regNo})?\n\nThis will permanently remove:\n- All student details\n- Username and password\n- All associated data\n\nThis action cannot be undone!`)) {
      return;
    }

    // Optimistically remove from UI immediately
    const studentToDelete = students.find(s => s.regNo === regNo);
    setStudents(prevStudents => prevStudents.filter(s => s.regNo !== regNo));

    try {
      // Encode the regNo to handle special characters
      const encodedRegNo = encodeURIComponent(regNo);
      const response = await fetch(`${API_BASE_URL}/api/students/${encodedRegNo}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json",
        },
      });

      // Check if response is JSON
      const contentType = response.headers.get("content-type");
      let data;
      
      if (contentType && contentType.includes("application/json")) {
        data = await response.json();
      } else {
        // If not JSON, read as text to see what we got
        const text = await response.text();
        console.error("Non-JSON response:", text);
        throw new Error(`Server returned non-JSON response. Status: ${response.status}`);
      }

      if (response.ok) {
        setMessage({
          type: "success",
          text: data.message || `Student "${name}" (${regNo}) completely removed! ✅\nAll details, username, password, and data have been permanently deleted.`,
        });
        // Refresh to ensure sync with backend
        fetchStudents();
        setTimeout(() => setMessage({ type: "", text: "" }), 4000);
      } else {
        // Restore student if deletion failed
        if (studentToDelete) {
          setStudents(prevStudents => [...prevStudents, studentToDelete].sort((a, b) => 
            (a.name || "").localeCompare(b.name || "")
          ));
        }
        setMessage({
          type: "error",
          text: data.error || `Failed to delete student. Server returned status ${response.status}.`,
        });
      }
    } catch (error) {
      console.error("Error deleting student:", error);
      // Restore student if deletion failed
      if (studentToDelete) {
        setStudents(prevStudents => [...prevStudents, studentToDelete].sort((a, b) => 
          (a.name || "").localeCompare(b.name || "")
        ));
      }
      
      let errorMessage = "Network error. Please check your connection and try again.";
      if (error.message.includes("JSON")) {
        errorMessage = `Server error: The server returned an unexpected response. Please check if the backend server is running on ${API_BASE_URL}`;
      } else {
        errorMessage = `Error: ${error.message}`;
      }
      
      setMessage({
        type: "error",
        text: errorMessage,
      });
    }
  };

  const handleDeleteAll = async () => {
    if (students.length === 0) {
      setMessage({
        type: "info",
        text: "No students to delete.",
      });
      setTimeout(() => setMessage({ type: "", text: "" }), 3000);
      return;
    }

    const confirmMessage = `Are you sure you want to delete ALL ${students.length} students?\n\nThis action cannot be undone!`;
    if (!window.confirm(confirmMessage)) {
      return;
    }

    // Double confirmation for safety
    if (!window.confirm(`FINAL CONFIRMATION: Delete all ${students.length} students?`)) {
      return;
    }

    // Re-authenticate: require admin to enter credentials before destructive action
    const adminUsername = window.prompt("Enter your Admin Username to confirm:");
    if (!adminUsername) {
      setMessage({ type: "error", text: "Admin username is required to delete all students." });
      return;
    }
    const adminPassword = window.prompt("Enter your Admin Password to confirm:");
    if (!adminPassword) {
      setMessage({ type: "error", text: "Admin password is required to delete all students." });
      return;
    }

    try {
      const response = await fetch(`${API_BASE_URL}/api/students/all`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ adminUsername, adminPassword }),
      });

      const data = await response.json();

      if (response.ok) {
        setMessage({
          type: "success",
          text: data.message || `All ${students.length} students deleted successfully! ✅`,
        });
        fetchStudents();
        setTimeout(() => setMessage({ type: "", text: "" }), 5000);
      } else {
        setMessage({
          type: "error",
          text: data.error || "Failed to delete all students. Please try again.",
        });
      }
    } catch (error) {
      console.error("Error deleting all students:", error);
      setMessage({
        type: "error",
        text: `Network error: ${error.message}. Please check your connection and try again.`,
      });
    }
  };

  const inputStyle = {
    width: "100%",
    padding: "10px 14px",
    borderRadius: "8px",
    border: "1px solid #ddd",
    fontSize: "14px",
    fontFamily: "'Segoe UI', sans-serif",
    transition: "border-color 0.3s",
  };

  const labelStyle = {
    display: "block",
    marginBottom: "6px",
    fontSize: "13px",
    fontWeight: "600",
    color: "#2c3e50",
  };

  const readOnlyStyle = {
    ...inputStyle,
    backgroundColor: "#f5f5f5",
    color: "#6c757d",
    cursor: "not-allowed",
  };

  // Get current year for default course duration
  const currentDate = new Date();
  const currentYear = currentDate.getFullYear();
  
  // Generate year options (from 2020 to 2035)
  const generateYearOptions = () => {
    const years = [];
    for (let year = 2020; year <= 2035; year++) {
      years.push(year);
    }
    return years;
  };
  
  const yearOptions = generateYearOptions();

  // Update monthYear when startYear or endYear changes
  useEffect(() => {
    if (formData.startYear && formData.endYear) {
      setFormData((prev) => ({
        ...prev,
        monthYear: `${prev.startYear} to ${prev.endYear}`,
      }));
    }
  }, [formData.startYear, formData.endYear]);

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto" }}>
      {/* College Header with Logo */}
      <div
        style={{
          backgroundColor: "white",
          padding: "24px 28px",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
          marginBottom: "24px",
          display: "flex",
          alignItems: "center",
          gap: "20px",
        }}
      >
        <img
          src={CLG_LOGO}
          alt="College Logo"
          style={{
            width: "80px",
            height: "80px",
            objectFit: "contain",
            borderRadius: "8px",
          }}
        />
        <div style={{ flex: 1 }}>
          <h1
            style={{
              fontSize: "24px",
              color: "#1e40af",
              margin: "0 0 4px 0",
              fontWeight: "bold",
              letterSpacing: "0.5px",
            }}
          >
            AAASC
          </h1>
          <p
            style={{
              fontSize: "14px",
              color: "#2c3e50",
              margin: 0,
              fontWeight: "500",
            }}
          >
            ARULMIGU ARTHANAREESWARAR ARTS AND SCIENCE COLLEGE
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: "10px 20px",
            borderRadius: "8px",
            border: "none",
            background: showForm ? "#e74c3c" : "#27ae60",
            color: "white",
            fontWeight: "600",
            cursor: "pointer",
            fontSize: "14px",
          }}
        >
          {showForm ? "Hide Form" : "Show Form"}
        </button>
      </div>

      {message.text && (
        <div
          style={{
            padding: "12px 16px",
            borderRadius: "8px",
            marginBottom: "20px",
            backgroundColor:
              message.type === "success" ? "#d4edda" : "#f8d7da",
            color: message.type === "success" ? "#155724" : "#721c24",
            border: `1px solid ${
              message.type === "success" ? "#c3e6cb" : "#f5c6cb"
            }`,
          }}
        >
          {message.text}
        </div>
      )}

      {showForm && (
        <div
          style={{
            backgroundColor: "white",
            padding: "0",
            borderRadius: "12px",
            boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
            marginBottom: "28px",
            overflow: "hidden",
          }}
        >
          {/* Form Header */}
          <div
            style={{
              background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
              padding: "24px 32px",
              color: "white",
            }}
          >
            <h2
              style={{
                fontSize: "22px",
                fontWeight: "bold",
                margin: "0 0 8px 0",
                letterSpacing: "0.5px",
              }}
            >
              Student Registration Form
            </h2>
            <p style={{ margin: 0, fontSize: "14px", opacity: 0.9 }}>
              Please fill in all required fields marked with <span style={{ color: "#fbbf24" }}>*</span>
            </p>
          </div>

          <form onSubmit={handleSubmit} style={{ padding: "32px" }}>
            {/* Section 1: Personal Information */}
            <div
              style={{
                marginBottom: "32px",
                paddingBottom: "24px",
                borderBottom: "2px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "20px",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "4px",
                    height: "24px",
                    background: "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
                    borderRadius: "2px",
                  }}
                />
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#1e40af",
                    margin: 0,
                  }}
                >
                  Personal Information
                </h3>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {/* Register Number */}
                <div>
                  <label style={labelStyle}>
                    Register Number <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="regNo"
                    value={formData.regNo}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    placeholder="e.g., CS2023001"
                  />
                </div>

                {/* Name of the Student */}
                <div>
                  <label style={labelStyle}>
                    Full Name <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    placeholder="Enter full name"
                  />
                </div>

                {/* Date of Birth */}
                <div>
                  <label style={labelStyle}>
                    Date of Birth <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <input
                    type="date"
                    name="dateOfBirth"
                    value={formData.dateOfBirth}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    max={new Date().toISOString().split("T")[0]}
                  />
                </div>
              </div>
            </div>

            {/* Section 2: Academic Information */}
            <div
              style={{
                marginBottom: "32px",
                paddingBottom: "24px",
                borderBottom: "2px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "20px",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "4px",
                    height: "24px",
                    background: "linear-gradient(135deg, #059669 0%, #10b981 100%)",
                    borderRadius: "2px",
                  }}
                />
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#059669",
                    margin: 0,
                  }}
                >
                  Academic Information
                </h3>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {/* Department */}
                <div>
                  <label style={labelStyle}>
                    Department <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <select
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                  >
                    <option value="BCOM">BCOM</option>
                    <option value="BBA">BBA</option>
                    <option value="BCA">BCA</option>
                    <option value="BSC.CS">BSC.COMPUTER SCIENCE</option>
                  </select>
                </div>

                {/* Name of the Course */}
                <div>
                  <label style={labelStyle}>
                    Course Name <span style={{ color: "#e74c3c" }}>*</span>
                    <span style={{ fontSize: "11px", color: "#6c757d", fontWeight: "normal", marginLeft: "8px" }}>
                      (Auto-filled)
                    </span>
                  </label>
                  <input
                    type="text"
                    name="courseName"
                    value={formData.courseName}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    placeholder="Auto-filled from department"
                  />
                </div>

                {/* Course Duration - Start Year */}
                <div>
                  <label style={labelStyle}>
                    Course Duration - Start Year <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <select
                    name="startYear"
                    value={formData.startYear}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                  >
                    <option value="">Select Start Year</option>
                    {yearOptions.map((year) => (
                      <option key={year} value={year}>
                        {year}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Course Duration - End Year */}
                <div>
                  <label style={labelStyle}>
                    Course Duration - End Year <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <select
                    name="endYear"
                    value={formData.endYear}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    disabled={!formData.startYear}
                  >
                    <option value="">Select End Year</option>
                    {yearOptions
                      .filter((year) => !formData.startYear || year > parseInt(formData.startYear))
                      .map((year) => (
                        <option key={year} value={year}>
                          {year}
                        </option>
                      ))}
                  </select>
                </div>
              </div>
            </div>

            {/* Section 3: Contact Information */}
            <div
              style={{
                marginBottom: "32px",
                paddingBottom: "24px",
                borderBottom: "2px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "20px",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "4px",
                    height: "24px",
                    background: "linear-gradient(135deg, #dc2626 0%, #ef4444 100%)",
                    borderRadius: "2px",
                  }}
                />
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#dc2626",
                    margin: 0,
                  }}
                >
                  Contact Information
                </h3>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {/* Phone Number */}
                <div>
                  <label style={labelStyle}>
                    Phone Number <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    placeholder="+91 98765 43210"
                    pattern="[0-9+\s-]{10,}"
                    title="Enter a valid phone number"
                  />
                </div>

                {/* Email */}
                <div>
                  <label style={labelStyle}>
                    Email Address <span style={{ color: "#e74c3c" }}>*</span>
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    required
                    style={inputStyle}
                    placeholder="Auto-generated from username"
                  />
                </div>
              </div>
            </div>

            {/* Section 4: Institutional Information */}
            <div
              style={{
                marginBottom: "32px",
                paddingBottom: "24px",
                borderBottom: "2px solid #e5e7eb",
              }}
            >
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "20px",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "4px",
                    height: "24px",
                    background: "linear-gradient(135deg, #7c3aed 0%, #a855f7 100%)",
                    borderRadius: "2px",
                  }}
                />
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#7c3aed",
                    margin: 0,
                  }}
                >
                  Institutional Information
                </h3>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {/* Exam Center (Read-only) */}
                <div>
                  <label style={labelStyle}>Exam Center</label>
                  <input
                    type="text"
                    name="examCenter"
                    value={formData.examCenter}
                    readOnly
                    style={readOnlyStyle}
                  />
                </div>

                {/* College Code (Read-only) */}
                <div>
                  <label style={labelStyle}>College Code</label>
                  <input
                    type="text"
                    name="collegeCode"
                    value={formData.collegeCode}
                    readOnly
                    style={readOnlyStyle}
                  />
                </div>

                {/* College Name (Read-only) */}
                <div style={{ gridColumn: "1 / -1" }}>
                  <label style={labelStyle}>College Name</label>
                  <input
                    type="text"
                    name="collegeName"
                    value={formData.collegeName}
                    readOnly
                    style={readOnlyStyle}
                  />
                </div>
              </div>
            </div>

            {/* Section 5: Login Credentials */}
            <div style={{ marginBottom: "32px" }}>
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  marginBottom: "20px",
                  gap: "12px",
                }}
              >
                <div
                  style={{
                    width: "4px",
                    height: "24px",
                    background: "linear-gradient(135deg, #ea580c 0%, #f97316 100%)",
                    borderRadius: "2px",
                  }}
                />
                <h3
                  style={{
                    fontSize: "18px",
                    fontWeight: "bold",
                    color: "#ea580c",
                    margin: 0,
                  }}
                >
                  Login Credentials
                </h3>
              </div>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(2, 1fr)",
                  gap: "20px",
                }}
              >
                {/* Username (Auto-generated) */}
                <div>
                  <label style={labelStyle}>Username</label>
                  <input
                    type="text"
                    name="username"
                    value={formData.username}
                    onChange={handleInputChange}
                    style={inputStyle}
                    placeholder="Auto-generated"
                  />
                </div>

                {/* Password (Optional) */}
                <div>
                  <label style={labelStyle}>Password</label>
                  <input
                    type="password"
                    name="password"
                    value={formData.password}
                    onChange={handleInputChange}
                    style={inputStyle}
                    placeholder="Leave empty to use Register Number"
                  />
                </div>
              </div>
            </div>

            {/* Form Actions */}
            <div
              style={{
                display: "flex",
                gap: "12px",
                justifyContent: "flex-end",
                paddingTop: "24px",
                borderTop: "2px solid #e5e7eb",
                marginTop: "8px",
              }}
            >
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    regNo: "",
                    name: "",
                    dateOfBirth: "",
                    courseName: "",
                    monthYear: "",
                    startYear: "",
                    endYear: "",
                    examCenter: "222-arulmigu arthanareeswrar arts and science college t-gode",
                    collegeCode: "222",
                    collegeName: "ARULMIGU ARTHANAREESWARAR ARTS AND SCIENCE COLLEGE",
                    department: "BCOM",
                    username: "",
                    password: "",
                    phone: "",
                    email: "",
                  });
                  setMessage({ type: "", text: "" });
                }}
                style={{
                  padding: "12px 24px",
                  borderRadius: "8px",
                  border: "1px solid #ddd",
                  background: "white",
                  color: "#2c3e50",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontSize: "14px",
                }}
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: "14px 32px",
                  borderRadius: "8px",
                  border: "none",
                  background: loading
                    ? "#95a5a6"
                    : "linear-gradient(135deg, #1e40af 0%, #3b82f6 100%)",
                  color: "white",
                  fontWeight: "600",
                  cursor: loading ? "not-allowed" : "pointer",
                  fontSize: "15px",
                  boxShadow: loading
                    ? "none"
                    : "0 4px 12px rgba(30, 64, 175, 0.3)",
                  transition: "all 0.3s",
                }}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = "translateY(-2px)";
                    e.currentTarget.style.boxShadow = "0 6px 16px rgba(30, 64, 175, 0.4)";
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.currentTarget.style.transform = "translateY(0)";
                    e.currentTarget.style.boxShadow = "0 4px 12px rgba(30, 64, 175, 0.3)";
                  }
                }}
              >
                {loading ? "⏳ Adding Student..." : "✓ Register Student"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Students List */}
      <div
        style={{
          backgroundColor: "white",
          padding: "28px",
          borderRadius: "12px",
          boxShadow: "0 2px 8px rgba(0,0,0,0.1)",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            marginBottom: "20px",
          }}
        >
          <h2 style={{ fontSize: "20px", color: "#2c3e50", margin: 0 }}>
            All Students ({students.length})
          </h2>
          <div style={{ display: "flex", gap: "10px" }}>
            <button
              onClick={fetchStudents}
              style={{
                padding: "8px 16px",
                borderRadius: "8px",
                border: "none",
                background: "#3498db",
                color: "white",
                fontWeight: "600",
                cursor: "pointer",
                fontSize: "13px",
              }}
            >
              Refresh
            </button>
            {students.length > 0 && (
              <button
                onClick={handleDeleteAll}
                style={{
                  padding: "8px 16px",
                  borderRadius: "8px",
                  border: "none",
                  background: "#e74c3c",
                  color: "white",
                  fontWeight: "600",
                  cursor: "pointer",
                  fontSize: "13px",
                }}
              >
                Delete All Students
              </button>
            )}
          </div>
        </div>

        {students.length === 0 ? (
          <div
            style={{
              textAlign: "center",
              padding: "40px",
              color: "#7f8c8d",
            }}
          >
            No students found. Add your first student using the form above.
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table
              style={{
                width: "100%",
                borderCollapse: "collapse",
                fontSize: "14px",
              }}
            >
              <thead>
                <tr style={{ background: "#f8f9fa", borderBottom: "2px solid #dee2e6" }}>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Reg No
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Name
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Department
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Course
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Course Duration
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Username
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Phone
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Email
                  </th>
                  <th style={{ padding: "12px", textAlign: "left", color: "#2c3e50" }}>
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {students.map((student, index) => (
                  <tr
                    key={student._id || index}
                    style={{
                      borderBottom: "1px solid #e9ecef",
                      transition: "background 0.2s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "#f8f9fa")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "white")}
                  >
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.regNo}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.name}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.department || "—"}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.courseName || "—"}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.monthYear || "—"}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.username || "—"}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.phone || "—"}
                    </td>
                    <td style={{ padding: "12px", color: "#2c3e50" }}>
                      {student.email || "—"}
                    </td>
                    <td style={{ padding: "12px" }}>
                      <button
                        onClick={() => handleDelete(student.regNo, student.name)}
                        style={{
                          padding: "6px 12px",
                          borderRadius: "6px",
                          border: "none",
                          background: "#e74c3c",
                          color: "white",
                          fontWeight: "600",
                          cursor: "pointer",
                          fontSize: "12px",
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default AddStudents;
