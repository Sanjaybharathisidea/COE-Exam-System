import React, { useEffect, useMemo, useState } from "react";
import CLG_LOGO from "./assets/CLG_LOGO.png";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const EDIT_COOLDOWN_DAYS = 30;

const tableHeaderCell = {
  padding: "0.75rem",
  textAlign: "left",
  fontSize: "0.85rem",
  textTransform: "uppercase",
};

const tableCell = {
  padding: "0.75rem",
  color: "#414d5a",
  fontSize: "0.95rem",
};

const cardStyle = {
  backgroundColor: "white",
  borderRadius: "20px",
  padding: "24px",
  boxShadow: "0 2px 12px rgba(15, 35, 58, 0.12)",
};

const StudentDashboard = () => {
  const [currentDate] = useState(new Date());
  const [student, setStudent] = useState(null);
  const [personalInfo, setPersonalInfo] = useState({
    email: "",
    phone: "",
    address: "",
  });
  const [lastEditDate, setLastEditDate] = useState(null);
  const [personalInfoStatus, setPersonalInfoStatus] = useState(null);
  const [isSavingPersonalInfo, setIsSavingPersonalInfo] = useState(false);

  // Donut chart component
  useEffect(() => {
    const storedProfile = localStorage.getItem("studentProfile");
    if (storedProfile) {
      try {
        const parsed = JSON.parse(storedProfile);
        setStudent(parsed);
      } catch (error) {
        console.error("Failed to parse student profile", error);
      }
    }
  }, []);

  useEffect(() => {
    if (!student) return;
    const key = `studentPersonalInfo_${student.username}`;
    const saved = localStorage.getItem(key);
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        setPersonalInfo({
          email: parsed.data?.email || student.email || `${student.username}@aaasc.ac.in`,
          phone: parsed.data?.phone || student.phone || "",
          address: parsed.data?.address || student.address || "",
        });
        setLastEditDate(parsed.lastEdited ? new Date(parsed.lastEdited) : null);
      } catch (error) {
        console.error("Failed to parse personal info", error);
      }
    } else {
      setPersonalInfo({
        email: student.email || `${student.username}@aaasc.ac.in`,
        phone: student.phone || "",
        address: student.address || "",
      });
      setLastEditDate(null);
    }
  }, [student]);

  const personalInfoKey = student ? `studentPersonalInfo_${student.username}` : null;
  const canEditPersonalInfo = useMemo(() => {
    if (!lastEditDate) return true;
    const diff = Date.now() - lastEditDate.getTime();
    return diff >= EDIT_COOLDOWN_DAYS * 24 * 60 * 60 * 1000;
  }, [lastEditDate]);

  const nextEditDate = useMemo(() => {
    if (!lastEditDate) return null;
    const next = new Date(lastEditDate);
    next.setDate(next.getDate() + EDIT_COOLDOWN_DAYS);
    return next;
  }, [lastEditDate]);

  const handlePersonalInfoChange = (field, value) => {
    setPersonalInfo((prev) => ({ ...prev, [field]: value }));
  };

  const savePersonalInfoLocally = (timestamp) => {
    if (!personalInfoKey) return;
    const payload = {
      data: personalInfo,
      lastEdited: timestamp.toISOString(),
    };
    localStorage.setItem(personalInfoKey, JSON.stringify(payload));
  };

  const handlePersonalInfoSubmit = async (event) => {
    event.preventDefault();
    if (!student) return;
    if (!canEditPersonalInfo) {
      setPersonalInfoStatus({
        type: "info",
        message: `You can update again on ${nextEditDate?.toLocaleDateString("en-IN")}`,
      });
      return;
    }
    setIsSavingPersonalInfo(true);
    setPersonalInfoStatus(null);
    const timestamp = new Date();
    try {
      await fetch(`${API_BASE_URL}/api/students`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          username: student.username,
          password: student.password,
          name: student.name,
          regNo: student.regNo,
          year: student.year,
          department: student.department,
          className: student.className,
          email: personalInfo.email,
          phone: personalInfo.phone,
          address: personalInfo.address,
          syncedBy: student.username,
        }),
      });
      savePersonalInfoLocally(timestamp);
      setLastEditDate(timestamp);
      const updatedProfile = {
        ...student,
        email: personalInfo.email,
        phone: personalInfo.phone,
        address: personalInfo.address,
      };
      setStudent(updatedProfile);
      localStorage.setItem("studentProfile", JSON.stringify(updatedProfile));
      setPersonalInfoStatus({
        type: "success",
        message: "Personal information updated successfully.",
      });
    } catch (error) {
      console.error("Failed to update personal info", error);
      setPersonalInfoStatus({
        type: "error",
        message: "Failed to update information. Please try again later.",
      });
    } finally {
      setIsSavingPersonalInfo(false);
    }
  };

  const formatFullDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      weekday: "long",
      day: "numeric",
      month: "long",
    });

  const formatShortDate = (date) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const toRomanYear = (year) => {
    const map = { 1: "I", 2: "II", 3: "III", 4: "IV", 5: "V" };
    return map[Number(year)] || year || "—";
  };

  const studentName = student?.name || "Student";
  const studentFirstName = studentName.split(" ")[0] || "Student";
  const studentRegister = student?.regNo || "—";
  const departmentLabel = student?.department || "Department";
  const classLabel =
    student?.className || `${toRomanYear(student?.year || 1)} Year ${departmentLabel}`;
  const yearLabel = student?.year ? `${toRomanYear(student.year)} Year` : "Year —";
  const studentEmail = personalInfo.email || student?.email || `${student?.username || "student"}@aaasc.ac.in`;
  const studentPhone = personalInfo.phone || "Not set";
  const studentAddress = personalInfo.address || "Add your address";

  const examDetails = useMemo(() => {
    if (!student) return null;
    const date = new Date(currentDate);
    date.setDate(date.getDate() + 7);
    return {
      examName: `Semester Examination · ${departmentLabel}`,
      hall: student.hall || (departmentLabel.includes("Computer") ? "CS LAB - 1" : "Main Hall"),
      date,
      session: date.getDate() % 2 === 0 ? "FN" : "AN",
    };
  }, [student, currentDate, departmentLabel]);

  const examCountdown = examDetails
    ? Math.max(0, Math.ceil((examDetails.date - currentDate) / (1000 * 60 * 60 * 24)))
    : null;
  const examCountdownLabel =
    examCountdown !== null ? `${examCountdown} day${examCountdown === 1 ? "" : "s"}` : "—";

  const studentInitials = useMemo(() => {
    if (!studentName) return "ST";
    const letters = studentName
      .split(" ")
      .map((part) => part[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();
    return letters || "ST";
  }, [studentName]);

  const personalInfoHelper = canEditPersonalInfo
    ? "You can update your personal info now. Changes limited to once every 30 days."
    : `Next update window on ${nextEditDate ? formatShortDate(nextEditDate) : "—"}.`;

  const InfoItem = ({ label, value }) => (
    <div style={{ display: "flex", flexDirection: "column" }}>
      <span style={{ fontSize: "12px", color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.05em" }}>
        {label}
      </span>
      <span style={{ fontSize: "16px", fontWeight: 600, color: "#1f2937", marginTop: "4px" }}>{value || "—"}</span>
    </div>
  );

  const DonutChart = ({ value, color, size = 120 }) => {
    const radius = size / 2 - 10;
    const circumference = 2 * Math.PI * radius;
    const offset = circumference * (1 - value / 100);
    
    return (
      <div style={{ position: 'relative', width: size, height: size }}>
        <svg width={size} height={size} style={{ transform: 'rotate(-90deg)' }}>
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="#e5e7eb"
            strokeWidth="12"
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="12"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            strokeLinecap="round"
            style={{ transition: 'stroke-dashoffset 0.5s' }}
          />
        </svg>
        <div style={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          textAlign: 'center'
        }}>
          <div style={{ fontSize: '28px', fontWeight: 'bold', color: '#1f2937' }}>{value}%</div>
        </div>
      </div>
    );
  };

  // Progress bar component
  const ProgressBar = ({ value, color = '#3b82f6' }) => (
    <div style={{ width: '100%', height: '8px', backgroundColor: '#e5e7eb', borderRadius: '4px', overflow: 'hidden' }}>
      <div style={{
        width: `${value}%`,
        height: '100%',
        backgroundColor: color,
        borderRadius: '4px',
        transition: 'width 0.3s'
      }} />
    </div>
  );

  // Calendar component
  const Calendar = () => {
    const days = ['S', 'M', 'T', 'W', 'T', 'F', 'S'];
    const currentDay = currentDate.getDate();
    const monthName = currentDate.toLocaleDateString('en-US', { month: 'long', day: 'numeric', weekday: 'long' });
    
    // Generate calendar days (simplified - showing current week)
    const calendarDays = [];
    for (let i = 1; i <= 30; i++) {
      calendarDays.push(i);
    }

    return (
      <div style={{ backgroundColor: 'white', borderRadius: '14px', padding: '14px', marginTop: '14px', boxShadow: '0 8px 20px rgba(15, 35, 58, 0.08)' }}>
        <div style={{ marginBottom: '10px', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '2px' }}>
            {monthName.split(',')[1]}
          </div>
          <div style={{ fontSize: '11px', color: '#9ca3af' }}>{monthName.split(',')[0]}</div>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px', marginBottom: '6px' }}>
          {days.map((day, idx) => (
            <div key={idx} style={{ textAlign: 'center', fontSize: '11px', fontWeight: '600', color: '#9ca3af' }}>
              {day}
            </div>
          ))}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '6px' }}>
          {calendarDays.slice(0, 35).map((day, idx) => (
            <div
              key={idx}
              style={{
                textAlign: 'center',
                fontSize: '12px',
                padding: '6px',
                borderRadius: '6px',
                backgroundColor: day === currentDay ? '#fb923c' : '#f8fafc',
                color: day === currentDay ? 'white' : '#1f2937',
                fontWeight: day === currentDay ? '600' : '400',
                boxShadow: day === currentDay ? '0 4px 12px rgba(251, 146, 60, 0.4)' : 'none',
              }}
            >
              {day}
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (!student) {
    return (
      <div
        style={{
          minHeight: "100vh",
          backgroundColor: "#e7e9ff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
        }}
      >
        <div
          style={{
            backgroundColor: "white",
            padding: "40px",
            borderRadius: "20px",
            textAlign: "center",
            boxShadow: "0 20px 45px rgba(15, 35, 58, 0.15)",
            maxWidth: "480px",
          }}
        >
          <h2 style={{ marginBottom: "12px", color: "#1e40af" }}>Student profile not found</h2>
          <p style={{ color: "#6b7280", marginBottom: "24px" }}>
            Please log in as a student to view and manage your dashboard.
          </p>
          <button
            onClick={() => (window.location.href = "/login")}
            style={{
              padding: "12px 28px",
              borderRadius: "999px",
              border: "none",
              background: "linear-gradient(120deg, #3b82f6, #6366f1)",
              color: "white",
              fontWeight: 600,
              cursor: "pointer",
            }}
          >
            Go to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: '#e7e9ff',
      display: 'flex',
      fontFamily: "'Segoe UI', Tahoma, Geneva, Verdana, sans-serif",
      position: 'relative',
      overflow: 'hidden'
    }}>
      {/* Background decorations */}
      <div style={{
        position: 'absolute',
        top: '-100px',
        left: '-100px',
        width: '400px',
        height: '400px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)',
        opacity: 0.3,
        filter: 'blur(80px)',
        zIndex: 0
      }} />
      <div style={{
        position: 'absolute',
        bottom: '-100px',
        right: '-100px',
        width: '300px',
        height: '300px',
        borderRadius: '50%',
        background: 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)',
        opacity: 0.2,
        filter: 'blur(60px)',
        zIndex: 0
      }} />

      <div style={{
        width: '22%',
        backgroundColor: 'white',
        padding: '32px 24px',
        display: 'flex',
        flexDirection: 'column',
        borderRadius: '0 24px 24px 0',
        boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
        position: 'relative',
        zIndex: 1
      }}>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '16px',
          alignItems: 'center',
          marginBottom: '24px'
        }}>
          <img src={CLG_LOGO} alt="AAASC logo" style={{ width: '72px', height: '72px', borderRadius: '16px', objectFit: 'cover' }} />
          <div style={{ textAlign: 'center' }}>
            <p style={{ color: '#6b7280', margin: 0, fontSize: '12px', letterSpacing: '0.1em' }}>
              ARULMIGU ARTHANAREESWARAR ARTS AND SCIENCE COLLEGE
            </p>
            <h1 style={{ margin: '4px 0 0', fontSize: '20px', color: '#1f2937', letterSpacing: '0.05em' }}>AAASC</h1>
            <p style={{ margin: 0, color: '#9ca3af', fontSize: '13px' }}>Controller of Examinations</p>
          </div>
          <div style={{
            width: '100%',
            borderRadius: '16px',
            background: '#f3f4f6',
            padding: '16px',
            textAlign: 'center',
            border: '1px dashed #e5e7eb'
          }}>
            <p style={{ margin: 0, fontSize: '12px', color: '#9ca3af', letterSpacing: '0.08em' }}>SESSION</p>
            <p style={{ margin: '4px 0 0', fontSize: '16px', fontWeight: 700, color: '#fb923c' }}>
              {currentDate.toLocaleString('en-IN', { month: 'short', year: 'numeric' })}
            </p>
          </div>
        </div>
        <div style={{
          marginTop: 'auto',
          paddingTop: '20px',
          borderTop: '1px solid #e5e7eb',
          fontSize: '12px',
          color: '#9ca3af',
          textAlign: 'center'
        }}>
          <p style={{ margin: 0 }}>AAASC Exam Cell · Madurai</p>
          <p style={{ margin: 0 }}>coe@aaasc.ac.in</p>
          <p style={{ margin: '4px 0 0' }}>+91 452 269 2391</p>
        </div>
      </div>

      {/* Central Content Area */}
      <div style={{
        flex: 1,
        padding: '32px',
        position: 'relative',
        zIndex: 1,
        overflowY: 'auto'
      }}>
        {/* Welcome Banner */}
        <div style={{
          backgroundColor: '#dbeafe',
          borderRadius: '20px',
          padding: '32px',
          marginBottom: '24px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)'
        }}>
          <div>
            <h2 style={{ fontSize: '28px', fontWeight: 'bold', color: '#1e40af', marginBottom: '8px' }}>
              Welcome back, {studentFirstName}
            </h2>
            <p style={{ color: '#3b82f6', fontSize: '14px', cursor: 'pointer' }}>
              {classLabel} · {departmentLabel}
            </p>
          </div>
          <div style={{
            display: 'flex',
            gap: '10px',
            alignItems: 'center'
          }}>
            <div style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #fb923c 0%, #f97316 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '24px',
              fontWeight: 'bold'
            }}>{studentInitials}</div>
            <div style={{
              width: '40px',
              height: '40px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #3b82f6 0%, #6366f1 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: 'white',
              fontSize: '18px'
            }}>💻</div>
          </div>
        </div>

        {/* Student Details & Exam Info */}
        <div style={{ display: 'grid', gridTemplateColumns: 'minmax(320px, 2fr) minmax(260px, 1fr)', gap: '20px', marginBottom: '24px' }}>
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '16px' }}>
              <h3 style={{ margin: 0, fontSize: '18px', color: '#1f2937' }}>Student Overview</h3>
              <span style={{ fontSize: '12px', color: '#9ca3af' }}>Updated {formatShortDate(currentDate)}</span>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '16px' }}>
              <InfoItem label="Student Name" value={studentName} />
              <InfoItem label="Register Number" value={studentRegister} />
              <InfoItem label="Class" value={classLabel} />
              <InfoItem label="Year" value={yearLabel} />
              <InfoItem label="Department" value={departmentLabel} />
              <InfoItem label="Email" value={studentEmail} />
              <InfoItem label="Phone" value={studentPhone} />
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ margin: 0, fontSize: '18px', color: '#1f2937', marginBottom: '8px' }}>Exam & Hall Allocation</h3>
            <p style={{ margin: 0, color: '#6b7280', fontSize: '14px', marginBottom: '16px' }}>
              Next exam in {examCountdownLabel}
            </p>
            <div style={{ display: 'grid', gap: '12px' }}>
              <InfoItem label="Exam" value={examDetails?.examName} />
              <InfoItem label="Hall" value={examDetails?.hall} />
              <InfoItem label="Date" value={examDetails ? formatFullDate(examDetails.date) : '—'} />
              <InfoItem label="Session" value={examDetails?.session} />
            </div>
          </div>
        </div>

        {/* Personal Info */}
        <div style={{ marginBottom: '24px' }}>
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#1f2937' }}>Personal Information</h3>
                <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>{personalInfoHelper}</p>
              </div>
              {lastEditDate && (
                <span style={{ fontSize: '12px', color: '#9ca3af' }}>Last updated {formatShortDate(lastEditDate)}</span>
              )}
            </div>
            <form onSubmit={handlePersonalInfoSubmit} style={{ display: 'grid', gap: '16px', maxWidth: '640px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#6b7280', marginBottom: '6px' }}>Email</label>
                <input
                  type="email"
                  value={personalInfo.email}
                  onChange={(e) => handlePersonalInfoChange('email', e.target.value)}
                  disabled={!canEditPersonalInfo || isSavingPersonalInfo}
                  required
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    fontSize: '14px',
                    backgroundColor: canEditPersonalInfo ? '#fff' : '#f3f4f6',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#6b7280', marginBottom: '6px' }}>Phone Number</label>
                <input
                  type="tel"
                  value={personalInfo.phone}
                  onChange={(e) => handlePersonalInfoChange('phone', e.target.value)}
                  disabled={!canEditPersonalInfo || isSavingPersonalInfo}
                  placeholder="+91 98765 43210"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    fontSize: '14px',
                    backgroundColor: canEditPersonalInfo ? '#fff' : '#f3f4f6',
                  }}
                />
              </div>
              <div>
                <label style={{ display: 'block', fontSize: '13px', color: '#6b7280', marginBottom: '6px' }}>Address</label>
                <textarea
                  value={personalInfo.address}
                  onChange={(e) => handlePersonalInfoChange('address', e.target.value)}
                  disabled={!canEditPersonalInfo || isSavingPersonalInfo}
                  rows={3}
                  placeholder="Hostel / Residential address"
                  style={{
                    width: '100%',
                    padding: '12px',
                    borderRadius: '12px',
                    border: '1px solid #e5e7eb',
                    fontSize: '14px',
                    backgroundColor: canEditPersonalInfo ? '#fff' : '#f3f4f6',
                    resize: 'vertical',
                  }}
                />
              </div>
              {personalInfoStatus && (
                <div
                  style={{
                    padding: '12px',
                    borderRadius: '12px',
                    backgroundColor:
                      personalInfoStatus.type === 'success'
                        ? '#ecfdf3'
                        : personalInfoStatus.type === 'error'
                        ? '#fef2f2'
                        : '#fff7ed',
                    color:
                      personalInfoStatus.type === 'success'
                        ? '#166534'
                        : personalInfoStatus.type === 'error'
                        ? '#b91c1c'
                        : '#9a3412',
                    fontSize: '14px',
                    fontWeight: 600,
                  }}
                >
                  {personalInfoStatus.message}
                </div>
              )}
              <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                <button
                  type="submit"
                  disabled={!canEditPersonalInfo || isSavingPersonalInfo}
                  style={{
                    padding: '12px 28px',
                    borderRadius: '999px',
                    border: 'none',
                    background: canEditPersonalInfo
                      ? 'linear-gradient(120deg, #10b981, #3b82f6)'
                      : 'linear-gradient(120deg, #d1d5db, #9ca3af)',
                    color: 'white',
                    fontWeight: 600,
                    cursor: canEditPersonalInfo ? 'pointer' : 'not-allowed',
                  }}
                >
                  {isSavingPersonalInfo ? 'Saving...' : 'Save Personal Info'}
                </button>
                {!canEditPersonalInfo && (
                  <span style={{ fontSize: '13px', color: '#9ca3af' }}>
                    Next edit on {nextEditDate ? formatShortDate(nextEditDate) : '—'}
                  </span>
                )}
              </div>
            </form>
          </div>
        </div>

        {/* Calendar Card */}
        <div style={{ marginBottom: '24px', maxWidth: '360px' }}>
          <div style={cardStyle}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '18px', color: '#1f2937' }}>Academic Calendar</h3>
                <p style={{ margin: 0, color: '#9ca3af', fontSize: '12px' }}>Monthly snapshot</p>
              </div>
            </div>
            <Calendar />
          </div>
        </div>

        {/* Timetable */}
        <div style={{ ...cardStyle, marginBottom: '24px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
            <div>
              <h3 style={{ margin: 0, fontSize: '18px', color: '#1f2937' }}>Exam Timetable</h3>
              <p style={{ margin: 0, color: '#6b7280', fontSize: '13px' }}>Official schedule issued by COE</p>
            </div>
            <button
              style={{
                border: 'none',
                padding: '10px 18px',
                borderRadius: '12px',
                background: 'linear-gradient(120deg, #3b82f6, #6366f1)',
                color: 'white',
                fontWeight: 600,
                cursor: 'pointer'
              }}
              onClick={() => window.print()}
            >
              Download PDF
            </button>
          </div>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f9fafb', color: '#6b7280' }}>
                <th style={tableHeaderCell}>Date</th>
                <th style={tableHeaderCell}>Course Code</th>
                <th style={tableHeaderCell}>Course Title</th>
                <th style={tableHeaderCell}>Session</th>
                <th style={tableHeaderCell}>Hall</th>
              </tr>
            </thead>
            <tbody>
              {[0, 2, 4].map((offset, index) => {
                const date = new Date(currentDate);
                date.setDate(date.getDate() + offset);
                return (
                  <tr key={index} style={{ borderBottom: '1px solid #f0f3f5' }}>
                    <td style={tableCell}>{formatShortDate(date)}</td>
                    <td style={tableCell}>{`CS${student?.year || 1}${index + 1}0${student?.className ? student.className.slice(-1) : '1'}`}</td>
                    <td style={tableCell}>
                      {["Advanced Algorithms", "Distributed Systems", "AI & Ethics"][index]}
                    </td>
                    <td style={tableCell}>{index % 2 === 0 ? "FN · 09:30 AM – 12:30 PM" : "AN · 01:30 PM – 04:30 PM"}</td>
                    <td style={tableCell}>{examDetails?.hall}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};

export default StudentDashboard;
