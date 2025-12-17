import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";

const gradientBg = "linear-gradient(135deg, #fdfbfb 0%, #ebedee 100%)";
const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const defaultAvatar = "https://i.pravatar.cc/240?img=15";

const departmentHighlights = {
  "Computer Science": {
    specialization: "Artificial Intelligence, Cloud Architecture",
    achievements: "Coordinated NAAC documentation & 4 university rank holders.",
  },
  BBA: {
    specialization: "Entrepreneurship, Service Marketing",
    achievements: "Published 12 case studies; led ED cell initiatives.",
  },
  "B.Com": {
    specialization: "Taxation, Financial Markets",
    achievements: "Designed ICT-based exam schedules for AAASC.",
  },
  BCA: {
    specialization: "Web Engineering, UX Strategy",
    achievements: "Mentored intercollegiate hackathon winners.",
  },
  English: {
    specialization: "ELT, Soft-Skill Training",
    achievements: "Moderated 25+ communicative English bootcamps.",
  },
  Mathematics: {
    specialization: "Optimization, Quant Techniques",
    achievements: "Resource person for UGC NET coaching at AAASC.",
  },
  Tamil: {
    specialization: "Saiva Ilakkiyam, Folklore",
    achievements: "Convenor of AAASC Literary Forum (ref. aaasc.ac.in).",
  },
  Library: {
    specialization: "Digital Archives, RFID systems",
    achievements: "Implemented KOHA automation for AAASC library.",
  },
  "Physical Education": {
    specialization: "Sports Science, Yoga Therapy",
    achievements: "Guided zonal cricket champions (AAASC, 2024).",
  },
  Principal: {
    specialization: "Academic Governance, IQAC",
    achievements: "Spearheads AAASC accreditation roadmap.",
  },
  Administration: {
    specialization: "Finance & statutory compliance",
    achievements: "Oversees AAASC management committee operations.",
  },
};

const createDefaultDuties = () => {
  const today = new Date();
  const days = [0, 1, 3, 7];
  return [
    {
      id: 1,
      hall: "G2",
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 2),
      session: "FN",
      time: "09:30 AM – 12:30 PM",
      status: "completed",
    },
    {
      id: 2,
      hall: "F4",
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() - 1),
      session: "AN",
      time: "01:30 PM – 04:30 PM",
      status: "completed",
    },
    {
      id: 3,
      hall: "CS LAB",
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1),
      session: "FN",
      time: "09:00 AM – 12:00 PM",
      status: "pending",
    },
    {
      id: 4,
      hall: "LIB",
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 3),
      session: "AN",
      time: "02:00 PM – 05:00 PM",
      status: "pending",
    },
    {
      id: 5,
      hall: "G5",
      date: new Date(today.getFullYear(), today.getMonth(), today.getDate() + 7),
      session: "FN",
      time: "10:00 AM – 01:00 PM",
      status: "pending",
    },
  ];
};

function formatDate(date) {
  if (!date) return 'Invalid date';
  
  try {
    const d = new Date(date);
    if (isNaN(d.getTime())) return 'Invalid date';
    
    return d.toLocaleDateString("en-IN", {
      timeZone: 'Asia/Kolkata',
      weekday: "short",
      day: "numeric",
      month: "short",
    });
  } catch (error) {
    console.error('Error formatting date:', error);
    return 'Invalid date';
  }
}

function daysUntil(targetDate) {
  try {
    if (!targetDate) return 0;
    const now = new Date();
    const target = new Date(targetDate);
    if (isNaN(target.getTime())) return 0;
    
    // Normalize both dates to midnight for accurate day difference
    const utcNow = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
    const utcTarget = Date.UTC(target.getFullYear(), target.getMonth(), target.getDate());
    
    const diff = utcTarget - utcNow;
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    
    return days < 0 ? 0 : days;
  } catch (error) {
    console.error('Error calculating days until:', error);
    return 0;
  }
}

function FacultyDashboard() {
  const [profile, setProfile] = useState(null);
  const [photoUrl, setPhotoUrl] = useState(defaultAvatar);
  const [lastPhotoUpdate, setLastPhotoUpdate] = useState(null);
  const [duties, setDuties] = useState([]);
  const [students, setStudents] = useState([]);
  const [newStudent, setNewStudent] = useState({
    name: "",
    registerNo: "",
    course: "",
  });
  const [studentConfirmed, setStudentConfirmed] = useState(false);
  const [uploadResults, setUploadResults] = useState([]);
  const [lastRemoval, setLastRemoval] = useState(null);
  const fileInputRef = useRef(null);
  const rosterInputRef = useRef(null);
  const syncingStudentsRef = useRef(new Set());

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      try {
        const storedProfile = localStorage.getItem("facultyProfile");
        if (!storedProfile) return;

        const parsed = JSON.parse(storedProfile);
        if (!isMounted) return;

        setProfile(parsed);
        
        // Load photo
        const savedPhoto = localStorage.getItem(`facultyPhoto_${parsed.username}`);
        if (savedPhoto && isMounted) setPhotoUrl(savedPhoto);
        
        // Load photo timestamp
        const savedTimestamp = localStorage.getItem(
          `facultyPhotoUpdatedAt_${parsed.username}`
        );
        if (savedTimestamp && isMounted) {
          setLastPhotoUpdate(new Date(savedTimestamp));
        }

        // Load duties
        const dutiesKey = `facultyDuties_${parsed.username}`;
        const savedDuties = localStorage.getItem(dutiesKey);
        if (savedDuties) {
          const parsedDuties = JSON.parse(savedDuties).map(d => ({
            ...d,
            date: new Date(d.date)
          }));
          if (isMounted) setDuties(parsedDuties);
        } else {
          const defaults = createDefaultDuties();
          if (isMounted) setDuties(defaults);
          localStorage.setItem(
            dutiesKey,
            JSON.stringify(defaults.map(d => ({
              ...d,
              date: d.date.toISOString()
            })))
          );
        }

        // Load students
        const studentsKey = `facultyStudents_${parsed.username}`;
        const savedStudents = localStorage.getItem(studentsKey);
        if (savedStudents) {
          const parsedStudents = JSON.parse(savedStudents).map(enrichStudentRecord);
          if (isMounted) setStudents(parsedStudents);
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
        // Consider adding error state handling here
      }
    };

    loadProfile();

    return () => {
      isMounted = false;
    };
  }, []);

  const dutiesKey = profile ? `facultyDuties_${profile.username}` : null;
  const studentsKey = profile ? `facultyStudents_${profile.username}` : null;

  const syncStudentWithBackend = useCallback(
    async (student) => {
      if (!profile) return null;
      try {
        const payload = buildStudentPayload(student, profile);
        const response = await fetch(`${API_BASE_URL}/api/students`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        
        if (!response.ok) {
          const errorData = await response.json().catch(() => ({}));
          throw new Error(
            errorData.message || `HTTP error! status: ${response.status}`
          );
        }
        
        const data = await response.json();
        return data?.student?.syncedAt || new Date().toISOString();
      } catch (error) {
        console.error("Failed to sync student:", error);
        // Consider adding error state handling here
        return null;
      }
    },
    [profile, API_BASE_URL, buildStudentPayload]
  );

  const syncAndMarkStudent = useCallback(
    async (student) => {
      const syncedStamp = await syncStudentWithBackend(student);
      if (syncedStamp) {
        setStudents((prev) =>
          prev.map((entry) =>
            entry.id === student.id ? { ...entry, syncedAt: syncedStamp } : entry
          )
        );
        return true;
      }
      return false;
    },
    [syncStudentWithBackend]
  );

  const requestStudentSync = useCallback(
    (student) => {
      if (!student || syncingStudentsRef.current.has(student.id)) return;
      syncingStudentsRef.current.add(student.id);
      syncAndMarkStudent(student).finally(() => {
        syncingStudentsRef.current.delete(student.id);
      });
    },
    [syncAndMarkStudent]
  );

  const canUpdatePhoto = useMemo(() => {
    if (!lastPhotoUpdate) return true;
    const daysSince = Math.floor(
      (Date.now() - lastPhotoUpdate.getTime()) / (1000 * 60 * 60 * 24)
    );
    return daysSince >= 30;
  }, [lastPhotoUpdate]);

  const handlePhotoClick = () => {
    if (canUpdatePhoto && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  const handlePhotoChange = (event) => {
    const file = event.target.files?.[0];
    if (!file || !profile) return;
    const reader = new FileReader();
    reader.onload = () => {
      const dataUrl = reader.result;
      setPhotoUrl(dataUrl);
      const timestamp = new Date();
      setLastPhotoUpdate(timestamp);
      localStorage.setItem(`facultyPhoto_${profile.username}`, dataUrl);
      localStorage.setItem(
        `facultyPhotoUpdatedAt_${profile.username}`,
        timestamp.toISOString()
      );
    };
    reader.readAsDataURL(file);
  };

  const toggleDutyStatus = (id) => {
    if (!profile) return;
    const updated = duties.map((duty) =>
      duty.id === id
        ? {
            ...duty,
            status: duty.status === "completed" ? "pending" : "completed",
          }
        : duty
    );
    setDuties(updated);
    localStorage.setItem(
      dutiesKey,
      JSON.stringify(updated.map((d) => ({ ...d, date: new Date(d.date).toISOString() })))
    );
  };

  useEffect(() => {
    if (!profile) return;
    const savedStudents = localStorage.getItem(`facultyStudents_${profile.username}`);
    if (savedStudents) {
      const parsedStudents = JSON.parse(savedStudents).map(enrichStudentRecord);
      setStudents(parsedStudents);
      localStorage.setItem(`facultyStudents_${profile.username}`, JSON.stringify(parsedStudents));
    }
  }, [profile]);

  useEffect(() => {
    if (!studentsKey) return;
    localStorage.setItem(studentsKey, JSON.stringify(students));
  }, [students, studentsKey]);

  useEffect(() => {
    if (!profile) return;
    students.forEach((student) => {
      if (!student.syncedAt) {
        requestStudentSync(student);
      }
    });
  }, [students, profile, requestStudentSync]);

  const handleStudentInput = (field, value) => {
    setNewStudent((prev) => ({ ...prev, [field]: value }));
    setStudentConfirmed(false);
  };

  const handleAddStudent = async (event) => {
    event.preventDefault();
    if (!profile) return;
    if (!newStudent.name.trim() || !newStudent.registerNo.trim()) return;
    const entry = {
      id: Date.now(),
      ...newStudent,
      createdAt: new Date().toISOString(),
      ...createStudentCredentials(newStudent.name, newStudent.registerNo),
      syncedAt: null,
    };
    setStudents((prev) => [...prev, entry]);
    setNewStudent({
      name: "",
      registerNo: "",
      course: "",
    });
    setStudentConfirmed(false);
    setLastRemoval(null);
    requestStudentSync(entry);
  };

  const handleDownloadTemplate = () => {
    const rows = [
      studentTemplateHeaders.join(","),
      ["1", "John Doe", "23CS001", "REG23001", "9876543210", "Computer Science", "III B.Sc", "john.doe@aaasc.ac.in"].join(
        ","
      ),
      ["2", "Jane Smith", "23CS002", "REG23002", "9876543211", "Mathematics", "II B.Sc", "jane.smith@aaasc.ac.in"].join(
        ","
      ),
    ].join("\n");
    const blob = new Blob([rows], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const tempLink = document.createElement("a");
    tempLink.href = url;
    tempLink.setAttribute("download", "student_roster_template.csv");
    document.body.appendChild(tempLink);
    tempLink.click();
    document.body.removeChild(tempLink);
    URL.revokeObjectURL(url);
  };

  const normalizeHeader = (header) =>
    header.toLowerCase().replace(/\./g, "").replace(/\s+/g, " ").trim();

  const handleUploadRoster = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (e) => {
      const text = e.target?.result;
      if (typeof text !== "string") return;
      const lines = text
        .split(/\r?\n/)
        .map((line) => line.trim())
        .filter((line) => line.length);

      if (!lines.length) return;

      const headers = lines[0].split(",").map((h) => normalizeHeader(h));
      const findIndex = (candidates) =>
        headers.findIndex((header) => candidates.includes(header));

      const idxName = findIndex(["student name", "name"]);
      const idxRegister = findIndex(["register number", "register no", "reg no"]);
      const idxCourse = findIndex(["class", "course"]);

      if (idxName === -1 || idxRegister === -1) {
        alert("CSV missing required columns: Student Name & Register Number");
        return;
      }

      const parsed = lines.slice(1).reduce((acc, line, index) => {
        const columns = line.split(",").map((c) => c.trim());
        const name = columns[idxName] || "";
        const registerNo = columns[idxRegister] || "";
        if (!name || !registerNo) return acc;
        const course = idxCourse !== -1 ? columns[idxCourse] || "" : "";
        acc.push({
          id: Date.now() + index + Math.random(),
          name,
          registerNo,
          course,
          createdAt: new Date().toISOString(),
          ...createStudentCredentials(name, registerNo),
          syncedAt: null,
        });
        return acc;
      }, []);

      if (!parsed.length) {
        alert("No valid student rows detected.");
        return;
      }

      setUploadResults(parsed);
      setLastRemoval(null);
      const newlyAdded = [];
      setStudents((prev) => {
        const existing = new Set(
          prev.map((entry) => entry.registerNo?.toLowerCase() ?? "")
        );
        const merged = [...prev];
        parsed.forEach((entry) => {
          if (!existing.has(entry.registerNo.toLowerCase())) {
            merged.push(entry);
            existing.add(entry.registerNo.toLowerCase());
            newlyAdded.push(entry);
          }
        });
        return merged;
      });
      newlyAdded.forEach((student) => requestStudentSync(student));
      if (event.target) {
        event.target.value = "";
      }
    };
    reader.readAsText(file);
  };

  const handleRosterUploadClick = () => {
    rosterInputRef.current?.click();
  };

  const handleConfirmStudent = () => {
    if (!newStudent.name.trim() || !newStudent.registerNo.trim()) {
      alert("Please enter both Student Name and Register Number to confirm.");
      return;
    }
    setStudentConfirmed(true);
  };

  const handleRemoveStudent = (student) => {
    const confirmation = window.prompt(
      `Type the student name "${student.name}" to confirm removal:`
    );
    if (!confirmation) return;
    if (confirmation.trim().toLowerCase() !== student.name.trim().toLowerCase()) {
      alert("Name mismatch. Removal cancelled.");
      return;
    }
    setStudents((prev) => prev.filter((entry) => entry.id !== student.id));
    setLastRemoval(student.name);
  };

  const handleClearAllStudents = () => {
    if (students.length === 0) return;
    const confirmation = window.prompt(
      `Type "CLEAR" to remove all ${students.length} students from your roster:`
    );
    if (!confirmation) return;
    if (confirmation.trim().toUpperCase() !== "CLEAR") {
      alert("Confirmation text mismatch. No students were removed.");
      return;
    }
    setStudents([]);
    setUploadResults([]);
    setLastRemoval("all students");
  };

  const stats = useMemo(() => {
    const completed = duties.filter((d) => d.status === "completed").length;
    const pending = duties.filter((d) => d.status === "pending").length;
    const nextDuty = duties
      .filter((d) => new Date(d.date) >= new Date())
      .sort((a, b) => new Date(a.date) - new Date(b.date))[0];
    return { completed, pending, nextDuty };
  }, [duties]);

  const deptInfo =
    (profile && departmentHighlights[profile.department]) || departmentHighlights["Computer Science"];

  if (!profile) {
    return (
      <div
        style={{
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          background: gradientBg,
          color: "#555",
          flexDirection: "column",
          gap: "1rem",
        }}
      >
        <h2>Please log in as Faculty to view this dashboard.</h2>
        <p>Use the credentials shared via the COE office (AAASC).</p>
      </div>
    );
  }

  return (
    <div
      style={{
        minHeight: "100vh",
        background: gradientBg,
        padding: "2rem",
        fontFamily: "'Poppins', sans-serif",
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: "1.5rem",
        }}
      >
        <div>
          <p style={{ margin: 0, color: "#7f8c8d" }}>Faculty dashboard · AAASC</p>
          <h1 style={{ margin: "0.2rem 0", color: "#2c3e50" }}>
            Welcome back, {profile.name?.split(" ")[0]} 👋
          </h1>
          <p style={{ margin: 0, color: "#95a5a6" }}>
            {profile.title} · {profile.department}
          </p>
        </div>
        <div style={{ textAlign: "right" }}>
          <p style={{ margin: 0, fontWeight: 600, color: "#2c3e50" }}>{profile.name}</p>
          <p style={{ margin: 0, color: "#7f8c8d" }}>{profile.username}@aaasc.ac.in</p>
        </div>
      </header>

      <section
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(250px, 1fr))",
          gap: "1rem",
          marginBottom: "1.5rem",
        }}
      >
        <StatCard label="Duties Completed" value={stats.completed} color="#58cc5d" />
        <StatCard label="Pending Duties" value={stats.pending} color="#f39c12" />
        <StatCard
          label="Next Duty"
          value={
            stats.nextDuty
              ? `${formatDate(stats.nextDuty.date)} · ${stats.nextDuty.session}`
              : "All clear"
          }
          color="#3498db"
          subline={
            stats.nextDuty ? `${daysUntil(stats.nextDuty.date)} day(s) to go` : "—"
          }
        />
      </section>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "minmax(320px, 380px) 1fr",
          gap: "1.5rem",
          alignItems: "start",
        }}
      >
        <div style={cardStyle}>
          <div style={{ textAlign: "center" }}>
            <div
              style={{
                width: 170,
                height: 170,
                borderRadius: "28px",
                overflow: "hidden",
                margin: "0 auto 1rem",
                border: "6px solid #fff",
                boxShadow: "0 15px 35px rgba(0,0,0,0.08)",
                cursor: canUpdatePhoto ? "pointer" : "not-allowed",
              }}
              onClick={handlePhotoClick}
            >
              <img
                src={photoUrl}
                alt="Faculty avatar"
                style={{ width: "100%", height: "100%", objectFit: "cover" }}
              />
            </div>
            <input
              type="file"
              accept="image/*"
              style={{ display: "none" }}
              ref={fileInputRef}
              onChange={handlePhotoChange}
              disabled={!canUpdatePhoto}
            />
            <button
              onClick={handlePhotoClick}
              disabled={!canUpdatePhoto}
              style={{
                padding: "0.7rem 1.8rem",
                borderRadius: "25px",
                border: "none",
                background: canUpdatePhoto ? "#f45c43" : "#bdc3c7",
                color: "white",
                fontWeight: 600,
                cursor: canUpdatePhoto ? "pointer" : "not-allowed",
              }}
            >
              {canUpdatePhoto ? "Update photo" : "Available next month"}
            </button>
            {lastPhotoUpdate && (
              <p style={{ marginTop: "0.4rem", fontSize: "0.85rem", color: "#7f8c8d" }}>
                Last updated: {new Date(lastPhotoUpdate).toLocaleDateString()}
              </p>
            )}
          </div>
          <hr style={{ border: "none", borderTop: "1px dashed #ecf0f1", margin: "1.5rem 0" }} />
          <div style={{ lineHeight: 1.8, color: "#4d606e" }}>
            <InfoRow label="Name" value={profile.name} />
            <InfoRow label="Department" value={profile.department} />
            <InfoRow label="Designation" value={profile.title} />
            <InfoRow label="Email" value={`${profile.username}@aaasc.ac.in`} />
            <InfoRow label="Specialization" value={deptInfo.specialization} />
            <InfoRow label="Highlights" value={deptInfo.achievements} />
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "1.5rem" }}>
          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, color: "#2c3e50" }}>Duty Tracker</h3>
              <div style={{ fontSize: "0.9rem", color: "#95a5a6" }}>
                {new Date().toLocaleDateString("en-IN", {
                  weekday: "long",
                  day: "numeric",
                  month: "long",
                })}
              </div>
            </div>
            <div style={{ marginTop: "1rem" }}>
              {duties.map((duty) => (
                <div
                  key={duty.id}
                  style={{
                    background: duty.status === "completed" ? "#ecfdf3" : "#fff8e7",
                    borderRadius: "14px",
                    padding: "1rem",
                    marginBottom: "0.9rem",
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    border: "1px solid rgba(0,0,0,0.04)",
                  }}
                >
                  <div>
                    <p style={{ margin: 0, color: "#2c3e50", fontWeight: 600 }}>
                      Hall {duty.hall} · {duty.session}
                    </p>
                    <p style={{ margin: "0.2rem 0", color: "#7f8c8d" }}>
                      {formatDate(duty.date)} · {duty.time}
                    </p>
                  </div>
                  <div style={{ textAlign: "right" }}>
                    <span
                      style={{
                        display: "inline-block",
                        padding: "0.35rem 0.9rem",
                        borderRadius: "999px",
                        fontSize: "0.85rem",
                        fontWeight: 600,
                        marginBottom: "0.3rem",
                        background:
                          duty.status === "completed" ? "rgba(46, 204, 113, 0.2)" : "rgba(241, 196, 15, 0.2)",
                        color: duty.status === "completed" ? "#27ae60" : "#e67e22",
                      }}
                    >
                      {duty.status === "completed" ? "Completed" : "Pending"}
                    </span>
                    <div>
                      <button
                        onClick={() => toggleDutyStatus(duty.id)}
                        style={{
                          border: "none",
                          background: "transparent",
                          color: "#2980b9",
                          fontWeight: 600,
                          cursor: "pointer",
                        }}
                      >
                        {duty.status === "completed" ? "Mark Pending" : "Mark Done"}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div style={cardStyle}>
            <h3 style={{ marginTop: 0, color: "#2c3e50" }}>Upcoming Week Snapshot</h3>
            <table style={{ width: "100%", borderCollapse: "collapse" }}>
              <thead>
                <tr style={{ background: "#f4f6f9", color: "#586875" }}>
                  <th style={tableHeaderCell}>Date</th>
                  <th style={tableHeaderCell}>Hall</th>
                  <th style={tableHeaderCell}>Session</th>
                  <th style={tableHeaderCell}>Timing</th>
                  <th style={tableHeaderCell}>Status</th>
                </tr>
              </thead>
              <tbody>
                {duties
                  .filter((duty) => daysUntil(duty.date) <= 7)
                  .map((duty) => (
                    <tr key={`table_${duty.id}`} style={{ borderBottom: "1px solid #f0f3f5" }}>
                      <td style={tableCell}>{formatDate(duty.date)}</td>
                      <td style={tableCell}>{duty.hall}</td>
                      <td style={tableCell}>{duty.session}</td>
                      <td style={tableCell}>{duty.time}</td>
                      <td style={tableCell}>
                        <span
                          style={{
                            padding: "0.2rem 0.7rem",
                            borderRadius: "999px",
                            background:
                              duty.status === "completed" ? "rgba(46, 204, 113, 0.15)" : "rgba(241, 196, 15, 0.15)",
                            color: duty.status === "completed" ? "#27ae60" : "#e67e22",
                            fontWeight: 600,
                            fontSize: "0.85rem",
                          }}
                        >
                          {duty.status}
                        </span>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>

          <div style={cardStyle}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <h3 style={{ margin: 0, color: "#2c3e50" }}>Student Quick Add</h3>
              <span style={{ fontSize: "0.85rem", color: "#95a5a6" }}>
                {students.length} saved
              </span>
            </div>
            <p style={{ margin: "0.4rem 0 1rem", color: "#5d6d7e" }}>
              Log students who need hall passes, special seating or quick follow-ups.
            </p>
            <div style={{ display: "flex", gap: "0.8rem", flexWrap: "wrap", marginBottom: "1rem" }}>
              <button
                type="button"
                onClick={handleDownloadTemplate}
                style={{
                  flex: "1 1 180px",
                  padding: "0.75rem 1rem",
                  borderRadius: "14px",
                  border: "1px solid #dfe6f2",
                  background: "#ffffff",
                  color: "#5d6d7e",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Download Template
              </button>
              <button
                type="button"
                onClick={handleRosterUploadClick}
                style={{
                  flex: "1 1 180px",
                  padding: "0.75rem 1rem",
                  borderRadius: "14px",
                  border: "none",
                  background: "linear-gradient(120deg, #2ebf91, #8360c3)",
                  color: "white",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                Upload CSV
              </button>
              <button
                type="button"
                onClick={handleClearAllStudents}
                disabled={students.length === 0}
                style={{
                  flex: "1 1 180px",
                  padding: "0.75rem 1rem",
                  borderRadius: "14px",
                  border: "1px solid #f5b7b1",
                  background: students.length === 0 ? "#fbeaea" : "#fdecea",
                  color: "#c0392b",
                  fontWeight: 600,
                  cursor: students.length === 0 ? "not-allowed" : "pointer",
                }}
              >
                Clear All
              </button>
              <input
                type="file"
                accept=".csv"
                ref={rosterInputRef}
                onChange={handleUploadRoster}
                style={{ display: "none" }}
              />
            </div>
            <form onSubmit={handleAddStudent} style={{ display: "grid", gap: "0.8rem" }}>
              <input
                type="text"
                placeholder="Student name"
                value={newStudent.name}
                onChange={(e) => handleStudentInput("name", e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Register no."
                value={newStudent.registerNo}
                onChange={(e) => handleStudentInput("registerNo", e.target.value)}
                style={inputStyle}
              />
              <input
                type="text"
                placeholder="Course / Semester"
                value={newStudent.course}
                onChange={(e) => handleStudentInput("course", e.target.value)}
                style={inputStyle}
              />
              <button
                type="button"
                onClick={handleConfirmStudent}
                style={{
                  padding: "0.75rem",
                  borderRadius: "14px",
                  border: "1px solid #d5e5ff",
                  background: studentConfirmed ? "#eaf3ff" : "#f6f9ff",
                  color: "#1f4e79",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                {studentConfirmed ? "Confirmed" : "Confirm Details"}
              </button>
              <button
                type="submit"
                disabled={!studentConfirmed}
                style={{
                  padding: "0.85rem",
                  borderRadius: "16px",
                  border: "none",
                  background: studentConfirmed
                    ? "linear-gradient(120deg, #667eea, #764ba2)"
                    : "linear-gradient(120deg, #d5d8dc, #bfc9ca)",
                  color: "white",
                  fontWeight: 600,
                  cursor: studentConfirmed ? "pointer" : "not-allowed",
                }}
              >
                Add Student
              </button>
            </form>
            <div style={{ marginTop: "1.2rem" }}>
              {uploadResults.length > 0 && (
                <div
                  style={{
                    padding: "0.8rem",
                    borderRadius: "16px",
                    background: "#eef6ff",
                    marginBottom: "0.9rem",
                    color: "#1a5276",
                    fontSize: "0.9rem",
                    fontWeight: 600,
                  }}
                >
                  Imported {uploadResults.length} student
                  {uploadResults.length > 1 ? "s" : ""} from CSV.
                </div>
              )}
              {lastRemoval && (
                <div
                  style={{
                    padding: "0.7rem",
                    borderRadius: "12px",
                    background: "#fff4e6",
                    marginBottom: "0.9rem",
                    color: "#a04000",
                    fontSize: "0.88rem",
                    fontWeight: 600,
                  }}
                >
                  Removed {lastRemoval} from the roster.
                </div>
              )}
              {students.length === 0 ? (
                <p style={{ color: "#95a5a6", margin: 0 }}>No students added yet.</p>
              ) : (
                <div style={{ maxHeight: "260px", overflowY: "auto", paddingRight: "0.4rem" }}>
                  {students
                    .slice()
                    .reverse()
                    .map((student) => (
                      <div
                        key={student.id}
                        style={{
                          padding: "0.8rem",
                          borderRadius: "16px",
                          background: "#f7f9fc",
                          marginBottom: "0.6rem",
                          display: "flex",
                          justifyContent: "space-between",
                          gap: "0.8rem",
                          alignItems: "center",
                          flexWrap: "wrap",
                        }}
                      >
                        <div style={{ flex: "1 1 220px" }}>
                          <p style={{ margin: 0, fontWeight: 600, color: "#2c3e50" }}>{student.name}</p>
                          <p style={{ margin: 0, color: "#7f8c8d", fontSize: "0.85rem" }}>
                            {student.registerNo}
                            {student.course ? ` · ${student.course}` : ""}
                          </p>
                          {student.syncedAt ? (
                            <>
                              <p style={{ margin: 0, color: "#4a6275", fontSize: "0.8rem", fontWeight: 600 }}>
                                User: {student.username} | Pass: {student.tempPassword}
                              </p>
                              <p
                                style={{
                                  margin: 0,
                                  color: "#27ae60",
                                  fontSize: "0.75rem",
                                  fontWeight: 600,
                                }}
                              >
                                Synced on {new Date(student.syncedAt).toLocaleDateString()}
                              </p>
                            </>
                          ) : (
                            <>
                              <p
                                style={{
                                  margin: 0,
                                  color: "#e67e22",
                                  fontSize: "0.8rem",
                                  fontWeight: 600,
                                }}
                              >
                                Provisioning login… please wait
                              </p>
                              <button
                                type="button"
                                onClick={() => requestStudentSync(student)}
                                style={{
                                  marginTop: "0.35rem",
                                  border: "none",
                                  background: "#ffe3c3",
                                  color: "#af601a",
                                  fontWeight: 600,
                                  padding: "0.4rem 0.8rem",
                                  borderRadius: "10px",
                                  cursor: "pointer",
                                }}
                              >
                                Retry sync
                              </button>
                            </>
                          )}
                          <p style={{ margin: 0, color: "#b0b8c2", fontSize: "0.75rem" }}>
                            Added {new Date(student.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                        <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", alignItems: "flex-end" }}>
                          <button
                            type="button"
                            onClick={() => handleRemoveStudent(student)}
                            style={{
                              border: "none",
                              background: "#ffe6e6",
                              color: "#c0392b",
                              fontWeight: 600,
                              padding: "0.5rem 0.9rem",
                              borderRadius: "12px",
                              cursor: "pointer",
                              flexShrink: 0,
                            }}
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, color, subline }) {
  return (
    <div
      style={{
        borderRadius: "20px",
        padding: "1.4rem",
        background: "white",
        boxShadow: "0 20px 45px rgba(15, 34, 58, 0.08)",
      }}
    >
      <p style={{ margin: 0, color: "#95a5a6", fontWeight: 600 }}>{label}</p>
      <h2 style={{ margin: "0.3rem 0", color, fontSize: "2rem" }}>{value}</h2>
      {subline && <p style={{ margin: 0, color: "#7f8c8d" }}>{subline}</p>}
    </div>
  );
}

function InfoRow({ label, value }) {
  return (
    <div style={{ marginBottom: "0.4rem" }}>
      <span style={{ color: "#95a5a6", fontSize: "0.9rem" }}>{label}</span>
      <p style={{ margin: 0, color: "#2c3e50", fontWeight: 600 }}>{value}</p>
    </div>
  );
}

const cardStyle = {
  background: "white",
  borderRadius: "30px",
  padding: "1.8rem",
  boxShadow: "0 25px 55px rgba(15, 34, 58, 0.12)",
};

const tableHeaderCell = {
  padding: "0.75rem",
  textAlign: "left",
  fontSize: "0.85rem",
  textTransform: "uppercase",
  letterSpacing: "0.05em",
};

const tableCell = {
  padding: "0.75rem",
  color: "#414d5a",
};

const inputStyle = {
  padding: "0.75rem 1rem",
  borderRadius: "14px",
  border: "1px solid #e1e6ee",
  fontSize: "0.95rem",
  fontFamily: "'Poppins', sans-serif",
  background: "#fdfdff",
};

const studentTemplateHeaders = [
  "S.NO.",
  "Student Name",
  "Roll Number",
  "Register Number",
  "Phone Number",
  "Department",
  "Class",
  "Mail",
];

const credentialSuffix = () => Math.floor(100 + Math.random() * 900);

const normalizeValue = (value) =>
  (value || "")
    .toString()
    .toLowerCase()
    .replace(/[^a-z0-9]/g, "");

const generateUsername = (name, registerNo) => {
  const regPart = normalizeValue(registerNo).slice(0, 10);
  const safeName = normalizeValue(name);
  const namePart = safeName ? safeName.slice(0, 6) : "";
  const pieces = [regPart, namePart].filter(Boolean);
  if (pieces.length) {
    return pieces.join("_");
  }
  return `student_${credentialSuffix()}`;
};

const generateTempPassword = () => {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789";
  return Array.from({ length: 8 }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
};

const createStudentCredentials = (name, registerNo) => ({
  username: generateUsername(name, registerNo),
  tempPassword: generateTempPassword(),
});

const ensureStudentCredentials = (student) => {
  if (student.username && student.tempPassword) return student;
  return {
    ...student,
    ...createStudentCredentials(student.name, student.registerNo),
  };
};

const enrichStudentRecord = (student) => {
  const base = ensureStudentCredentials(student);
  return {
    ...base,
    syncedAt: base.syncedAt || null,
  };
};

const parseYearFromCourse = (course) => {
  if (!course) return 1;
  const numberMatch = course.match(/(\d)/);
  if (numberMatch) return Number(numberMatch[1]);
  const romanMatch = course.match(/\b(i{1,3}|iv|v)\b/i);
  if (romanMatch) {
    const roman = romanMatch[0].toUpperCase();
    const map = { I: 1, II: 2, III: 3, IV: 4, V: 5 };
    return map[roman] || 1;
  }
  return 1;
};

const buildStudentPayload = (student, profile) => ({
  username: student.username,
  password: student.tempPassword,
  name: student.name,
  regNo: student.registerNo,
  year: parseYearFromCourse(student.course),
  department: profile?.department || student.course || "General",
  className: student.course,
  email: student.email || "",
  phone: student.phone || "",
  syncedBy: profile?.username,
});

// Add Error Boundary as a static property
FacultyDashboard.ErrorBoundary = class ErrorBoundary extends React.Component {
  state = { hasError: false, error: null };

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error in FacultyDashboard:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="p-4 bg-red-50 text-red-700 rounded-lg">
          <h3 className="font-bold">Something went wrong</h3>
          <p className="mt-2 text-sm">
            {this.state.error?.message || 'An unexpected error occurred'}
          </p>
        </div>
      );
    }
    return this.props.children;
  }
};

export default FacultyDashboard;
