import React, { useState, useEffect } from "react";

const TimetableGenerator = () => {
  const [step, setStep] = useState(1);
  const [department, setDepartment] = useState("");
  const [year, setYear] = useState("");
  const [semester, setSemester] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [dates, setDates] = useState([]);
  const [entries, setEntries] = useState([]);
  const [exported, setExported] = useState(false);

  // Load timetable statuses from localStorage
  const loadTimetableStatuses = () => {
    const saved = localStorage.getItem("timetableStatuses");
    return saved ? JSON.parse(saved) : {};
  };

  const [timetableStatuses, setTimetableStatuses] = useState(loadTimetableStatuses);

  // Save to localStorage whenever statuses change
  useEffect(() => {
    localStorage.setItem("timetableStatuses", JSON.stringify(timetableStatuses));
  }, [timetableStatuses]);

  // ================================
  // Department & Year definitions
  // ================================
  const departments = [
    { code: "BCOM", name: "Bachelor of Commerce" },
    { code: "BBA", name: "Bachelor of Business Administration" },
    { code: "BCA", name: "Bachelor of Computer Applications" },
    { code: "BSC.CS", name: "Bachelor of Computer Science" },
  ];

  const years = ["1", "2", "3"]; // 1st, 2nd, 3rd year
  const examSessions = ["FN", "AN"];

  const formatYearLabel = (yearValue) => {
    if (yearValue === "1") return "I Year";
    if (yearValue === "2") return "II Year";
    if (yearValue === "3") return "III Year";
    return `${yearValue} Year`;
  };

  // ================================
  // Paper Sets (read-only, fed via PaperFeeding page)
  // ================================
  const [paperSets, setPaperSets] = useState(() => {
    const saved = localStorage.getItem("timetablePapers");
    return saved ? JSON.parse(saved) : {};
  });

  // Listen for updates from PaperFeeding component via storage events
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "timetablePapers") {
        try {
          const updated = event.newValue ? JSON.parse(event.newValue) : {};
          setPaperSets(updated);
        } catch (error) {
          console.error("Failed to parse timetablePapers", error);
        }
      }
    };
    const handleCustomUpdate = () => {
      // Reload from localStorage when custom event is triggered
      const saved = localStorage.getItem("timetablePapers");
      if (saved) {
        try {
          setPaperSets(JSON.parse(saved));
        } catch (error) {
          console.error("Failed to parse timetablePapers", error);
        }
      }
    };
    window.addEventListener("storage", handleStorage);
    window.addEventListener("timetablePapersUpdated", handleCustomUpdate);
    return () => {
      window.removeEventListener("storage", handleStorage);
      window.removeEventListener("timetablePapersUpdated", handleCustomUpdate);
  };
  }, []);

  // Calculate end date based on start date and number of days needed (excluding Sundays)
  const calculateEndDate = (startDateStr, daysNeeded) => {
    if (!startDateStr || daysNeeded <= 0) return "";
    let current = new Date(startDateStr);
    let daysAdded = 0;
    while (daysAdded < daysNeeded) {
      if (current.getDay() !== 0) {
        // Not a Sunday, count it
        daysAdded++;
      }
      if (daysAdded < daysNeeded) {
        current.setDate(current.getDate() + 1);
    }
    }
    // Format as YYYY-MM-DD
    const year = current.getFullYear();
    const month = String(current.getMonth() + 1).padStart(2, "0");
    const day = String(current.getDate()).padStart(2, "0");
    return `${year}-${month}-${day}`;
  };

  // ✅ Exclude Sundays
  const generateDates = () => {
    if (!fromDate || !toDate || !department || !year || !semester) return;
    
    const result = [];
    let current = new Date(fromDate);
    const end = new Date(toDate);
    while (current <= end) {
      if (current.getDay() !== 0) {
        result.push(new Date(current));
      }
      current.setDate(current.getDate() + 1);
    }
    setDates(result);
    
    // Get available papers for auto-selection
    const key = `${department}_${year}_${semester}`;
    const paperData = paperSets[key];
    const availablePapers = paperData?.papers || (Array.isArray(paperData) ? paperData : []);
    
    // Auto-assign papers to dates and sessions
    const autoEntries = result.map(() => ({
      FN: "",
      AN: "",
    }));
    
    // Distribute papers across dates and sessions (alternating FN/AN)
    let paperIndex = 0;
    const sessions = ["FN", "AN"];
    
    for (let dateIndex = 0; dateIndex < result.length && paperIndex < availablePapers.length; dateIndex++) {
      for (let sessionIndex = 0; sessionIndex < sessions.length && paperIndex < availablePapers.length; sessionIndex++) {
        const session = sessions[sessionIndex];
        const paper = availablePapers[paperIndex];
        // Format paper as "CODE – NAME" or just "NAME"
        const paperLabel = paper.code
          ? `${paper.code} – ${paper.name}`
          : paper.name;
        autoEntries[dateIndex][session] = paperLabel;
        paperIndex++;
      }
    }
    
    setEntries(autoEntries);
    setStep(5);
  };

  const handleEntryChange = (index, session, value) => {
    const newEntries = [...entries];
    if (!newEntries[index]) newEntries[index] = { FN: "", AN: "" };
    newEntries[index][session] = value;
    setEntries(newEntries);

    // Mark as in process if any entry has data
    const hasData = newEntries.some((e) =>
      examSessions.some((slot) => (e[slot] || "").trim())
    );
    if (hasData && department && year && semester) {
      const key = `${department}_${year}_${semester}`;
      const currentStatus = timetableStatuses[key];
      if (!currentStatus || currentStatus.status === "not_started") {
        setTimetableStatuses({
          ...timetableStatuses,
          [key]: { status: "in_process", updatedAt: new Date().toISOString() }
        });
      }
    }
  };

  const handlePreview = () => {
    setStep(6);
  };

  const handleExport = () => {
    if (window.confirm("Export and lock timetable? After exporting, editing will be disabled.")) {
      const headers = ["Date", "Session", "Paper Name"];
      const rows = [];
      entries.forEach((entry, index) => {
        examSessions.forEach((slot) => {
          rows.push([
            dates[index]?.toLocaleDateString() || "",
            slot,
            entry?.[slot] || "",
      ]);
        });
      });
      const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
      const blob = new Blob([csv], { type: "text/csv" });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${department}_${year}_${semester}_Timetable.csv`;
      a.click();
      window.URL.revokeObjectURL(url);
      setExported(true);
      
      // Mark as completed with timestamp
      const key = `${department}_${year}_${semester}`;
      const now = new Date();
      setTimetableStatuses({
        ...timetableStatuses,
        [key]: { 
          status: "completed", 
          completedAt: now.toISOString() 
        }
      });

      // Persist timetable details for hall allocation automation
      const timetableSnapshot = {
        department,
        year,
        semester,
        generatedAt: now.toISOString(),
        dates: dates.map((d) => d.toISOString()),
        entries,
      };
      const allTimetables = (() => {
        try {
          const saved = localStorage.getItem("timetableData");
          return saved ? JSON.parse(saved) : {};
        } catch {
          return {};
        }
      })();
      allTimetables[key] = timetableSnapshot;
      localStorage.setItem("timetableData", JSON.stringify(allTimetables));
      
      alert("Exported and locked!");
    }
  };

  // 🌈 Common button style
  const buttonStyle = {
    padding: "10px 20px",
    borderRadius: "10px",
    backgroundColor: "#4e73df",
    color: "white",
    fontWeight: "600",
    border: "none",
    cursor: "pointer",
    transition: "0.3s",
  };

  const disabledStyle = {
    ...buttonStyle,
    backgroundColor: "#ccc",
    cursor: "not-allowed",
  };

  const subtleButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#6b7280",
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    backgroundColor: "#dc2626",
  };

  const resetStateToStart = () => {
    setStep(1);
    setDepartment("");
    setYear("");
    setSemester("");
    setFromDate("");
    setToDate("");
    setDates([]);
    setEntries([]);
    setExported(false);
  };

  const handleResetCurrent = () => {
    if (!currentTimetableKey) {
      alert("Select a Department · Year · Semester first.");
      return;
    }
    if (
      !window.confirm(
        `Reset timetable for ${department} · ${formatYearLabel(year)} · ${semester} semester?`
      )
    ) {
      return;
    }
    const updatedStatuses = { ...timetableStatuses };
    delete updatedStatuses[currentTimetableKey];
    setTimetableStatuses(updatedStatuses);

    try {
      const saved = localStorage.getItem("timetableData");
      if (saved) {
        const parsed = JSON.parse(saved);
        delete parsed[currentTimetableKey];
        localStorage.setItem("timetableData", JSON.stringify(parsed));
      }
    } catch (error) {
      console.error("Failed to reset timetableData", error);
    }
    resetStateToStart();
    alert("Timetable cleared for the selected cohort.");
  };

  const handleClearAllTimetables = () => {
    if (
      !window.confirm(
        "Clear ALL timetable statuses and data? This cannot be undone."
      )
    ) {
      return;
    }
    setTimetableStatuses({});
    localStorage.setItem("timetableStatuses", JSON.stringify({}));
    localStorage.setItem("timetableData", JSON.stringify({}));
    resetStateToStart();
    alert("All timetable data has been cleared.");
  };

  // Format completion time
  const formatCompletionTime = (isoString) => {
    if (!isoString) return "";
    const date = new Date(isoString);
    const hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? "pm" : "am";
    const hour12 = hours % 12 || 12;
    const minStr = minutes.toString().padStart(2, "0");
    const monthNames = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return `${hour12}:${minStr}${ampm} ${monthNames[date.getMonth()]} ${date.getDate()}`;
  };

  // Get status for a department, year, and semester
  const getStatus = (dept, yr, sem) => {
    const key = `${dept}_${yr}_${sem}`;
    return timetableStatuses[key] || { status: "not_started" };
  };

  const currentTimetableKey =
    department && year && semester ? `${department}_${year}_${semester}` : null;
  const availablePapersForCurrent = (() => {
    if (!currentTimetableKey || !paperSets[currentTimetableKey]) return [];
    const paperData = paperSets[currentTimetableKey];
    // Support both new format (with papers array) and legacy format (direct array)
    return paperData?.papers || (Array.isArray(paperData) ? paperData : []);
  })();

  return (
    <div style={{ maxWidth: "1400px", margin: "auto", padding: "1rem" }}>
      {/* Timetable Status Display */}
      <div
        style={{
          background: "white",
          padding: "1.5rem",
          borderRadius: "15px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          marginBottom: "2rem",
        }}
      >
        <h3
          style={{
            textAlign: "center",
            marginBottom: "1.5rem",
            color: "#2d3436",
            fontSize: "1.5rem",
            fontWeight: "bold",
          }}
        >
          📊 Timetable Status Overview
        </h3>
        <div style={{ overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              minWidth: "600px",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#4e73df", color: "white" }}>
                <th style={{ padding: "12px", textAlign: "left", border: "1px solid #ddd" }}>
                  Department / Year
                </th>
                <th style={{ padding: "12px", textAlign: "center", border: "1px solid #ddd" }}>
                  {formatYearLabel("1")}
                </th>
                <th style={{ padding: "12px", textAlign: "center", border: "1px solid #ddd" }}>
                  {formatYearLabel("2")}
                </th>
                <th style={{ padding: "12px", textAlign: "center", border: "1px solid #ddd" }}>
                  {formatYearLabel("3")}
                </th>
              </tr>
            </thead>
            <tbody>
              {departments.map((dept) => (
                <tr key={dept.code}>
                  <td
                    style={{
                      padding: "12px",
                      fontWeight: "600",
                      backgroundColor: "#f8f9fa",
                      border: "1px solid #ddd",
                    }}
                  >
                    {dept.code}
                  </td>
                  {years.map((yr) => {
                    // Check both Odd and Even semesters
                    const oddStatus = getStatus(dept.code, yr, "Odd");
                    const evenStatus = getStatus(dept.code, yr, "Even");
                    
                    // Determine combined status (prioritize completed > in_process > not_started)
                    let combinedStatus = { status: "not_started" };
                    if (oddStatus.status === "completed" || evenStatus.status === "completed") {
                      combinedStatus = oddStatus.status === "completed" ? oddStatus : evenStatus;
                    } else if (oddStatus.status === "in_process" || evenStatus.status === "in_process") {
                      combinedStatus = oddStatus.status === "in_process" ? oddStatus : evenStatus;
                    }
                    
                    const hasOdd = oddStatus.status !== "not_started";
                    const hasEven = evenStatus.status !== "not_started";
                    
                    return (
                      <td
                        key={`${dept.code}_${yr}`}
                        style={{
                          padding: "12px",
                          textAlign: "center",
                          border: "1px solid #ddd",
                        }}
                      >
                        <div
                          style={{
                            display: "flex",
                            flexDirection: "column",
                            alignItems: "center",
                            gap: "5px",
                          }}
                        >
                          {combinedStatus.status === "completed" && (
                            <>
                              <span
                                style={{
                                  fontSize: "24px",
                                  color: "#27ae60",
                                  fontWeight: "bold",
                                }}
                              >
                                ✓
                              </span>
                              <span
                                style={{
                                  fontSize: "11px",
                                  color: "#27ae60",
                                  fontWeight: "500",
                                }}
                              >
                                {formatCompletionTime(combinedStatus.completedAt)}
                              </span>
                              {(hasOdd || hasEven) && (
                                <span
                                  style={{
                                    fontSize: "9px",
                                    color: "#6b7280",
                                  }}
                                >
                                  {hasOdd && hasEven ? "Both Sem" : hasOdd ? "Odd" : "Even"}
                                </span>
                              )}
                            </>
                          )}
                          {combinedStatus.status === "in_process" && (
                            <>
                              <span
                                style={{
                                  fontSize: "24px",
                                  color: "#f39c12",
                                  fontWeight: "bold",
                                }}
                              >
                                ⏳
                              </span>
                              <span
                                style={{
                                  fontSize: "11px",
                                  color: "#f39c12",
                                  fontWeight: "500",
                                }}
                              >
                                In Process
                              </span>
                              {(hasOdd || hasEven) && (
                                <span
                                  style={{
                                    fontSize: "9px",
                                    color: "#6b7280",
                                  }}
                                >
                                  {hasOdd && hasEven ? "Both Sem" : hasOdd ? "Odd" : "Even"}
                                </span>
                              )}
                            </>
                          )}
                          {combinedStatus.status === "not_started" && (
                            <>
                              <span
                                style={{
                                  fontSize: "24px",
                                  color: "#e74c3c",
                                  fontWeight: "bold",
                                }}
                              >
                                ✗
                              </span>
                              <span
                                style={{
                                  fontSize: "11px",
                                  color: "#7f8c8d",
                                  fontWeight: "500",
                                }}
                              >
                                Not Started
                              </span>
                            </>
                          )}
                        </div>
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Timetable Generator */}
      <div
        style={{
          background: "linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)",
          padding: "2rem",
          borderRadius: "20px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
          maxWidth: "900px",
          margin: "auto",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "1.5rem",
            color: "#2d3436",
          }}
        >
          🗓️ Timetable Generator
        </h2>
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            gap: "0.75rem",
            justifyContent: "center",
            marginBottom: "1.5rem",
          }}
        >
          <button
            type="button"
            onClick={handleResetCurrent}
            style={{
              ...subtleButtonStyle,
              backgroundColor: currentTimetableKey ? "#6366f1" : "#cbd5f5",
              cursor: currentTimetableKey ? "pointer" : "not-allowed",
            }}
            disabled={!currentTimetableKey}
          >
            ♻️ Reset current timetable
          </button>
          <button
            type="button"
            onClick={handleClearAllTimetables}
            style={dangerButtonStyle}
          >
            🧹 Clear all timetables
          </button>
        </div>

      {step === 1 && (
        <div style={{ textAlign: "center" }}>
          <label style={{ fontWeight: "bold" }}>Select Department:</label>
          <select
            value={department}
            onChange={(e) => {
              setDepartment(e.target.value);
              setSemester(""); // Reset semester when department changes
              setStep(2);
            }}
            style={{
              marginLeft: "10px",
              padding: "8px",
              borderRadius: "8px",
              border: "1px solid #ccc",
            }}
          >
            <option value="">-- Choose Department --</option>
            {departments.map((d) => (
              <option key={d.code} value={d.code}>
                {d.code} ({d.name})
              </option>
            ))}
          </select>
        </div>
      )}

      {step === 2 && (
        <div style={{ textAlign: "center" }}>
          <label style={{ fontWeight: "bold" }}>Select Year:</label>
          <select
            value={year}
            onChange={(e) => {
              setYear(e.target.value);
              setSemester(""); // Reset semester when year changes
              setStep(3);
            }}
            style={{
              marginLeft: "10px",
              padding: "8px",
              borderRadius: "8px",
              border: "1px solid #ccc",
            }}
          >
            <option value="">-- Choose Year --</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      )}

      {step === 3 && (
        <div style={{ textAlign: "center" }}>
          <label style={{ fontWeight: "bold" }}>Select Semester:</label>
          <select
            value={semester}
            onChange={(e) => {
              setSemester(e.target.value);
              setStep(4);
            }}
            style={{
              marginLeft: "10px",
              padding: "8px",
              borderRadius: "8px",
              border: "1px solid #ccc",
            }}
          >
            <option value="">-- Choose Semester --</option>
            <option value="Odd">Odd Semester</option>
            <option value="Even">Even Semester</option>
          </select>
          {department && year && semester && (
            <div
              style={{
                marginTop: "20px",
                padding: "15px",
                backgroundColor: "#e8f4f8",
                borderRadius: "10px",
                border: "2px solid #4e73df",
              }}
            >
              <div style={{ fontSize: "16px", fontWeight: "bold", color: "#2d3436", marginBottom: "5px" }}>
                📊 Total Papers Available
              </div>
              <div style={{ fontSize: "24px", fontWeight: "bold", color: "#4e73df" }}>
                {(() => {
                  const key = `${department}_${year}_${semester}`;
                  const paperData = paperSets[key];
                  const papers = paperData?.papers || (Array.isArray(paperData) ? paperData : []);
                  return papers.length;
                })()}{" "}
                Papers
              </div>
              <div style={{ fontSize: "12px", color: "#7f8c8d", marginTop: "5px" }}>
                {(() => {
                  const key = `${department}_${year}_${semester}`;
                  const paperData = paperSets[key];
                  const papers = paperData?.papers || (Array.isArray(paperData) ? paperData : []);
                  const daysNeeded = Math.ceil(papers.length / 2);
                  return papers.length > 0
                    ? `Estimated ${daysNeeded} day${daysNeeded !== 1 ? "s" : ""} needed (excluding Sundays)`
                    : "No papers added yet. Please add papers in Paper Feeding section first.";
                })()}
              </div>
            </div>
          )}
        </div>
      )}

      {step === 4 && (
        <div style={{ textAlign: "center" }}>
          <h4 style={{ marginBottom: "10px" }}>Select Date Range (Sundays excluded)</h4>
          
          {/* Paper Count Display */}
          {department && year && semester && (() => {
            const key = `${department}_${year}_${semester}`;
            const paperData = paperSets[key];
            const papers = paperData?.papers || (Array.isArray(paperData) ? paperData : []);
            const totalPapers = papers.length;
            const daysNeeded = Math.ceil(totalPapers / 2);
            return (
              <div
                style={{
                  marginBottom: "20px",
                  padding: "12px",
                  backgroundColor: "#fff3cd",
                  borderRadius: "8px",
                  border: "1px solid #ffc107",
                }}
              >
                <div style={{ fontSize: "14px", fontWeight: "600", color: "#856404" }}>
                  📋 Total Papers: <span style={{ fontSize: "18px", color: "#d68910" }}>{totalPapers}</span> | 
                  Estimated Days: <span style={{ fontSize: "18px", color: "#d68910" }}>{daysNeeded}</span>
                </div>
              </div>
            );
          })()}

          <div style={{ marginBottom: "10px" }}>
            <label style={{ fontWeight: "600", display: "block", marginBottom: "5px" }}>Starting Date: </label>
            <input
              type="date"
              value={fromDate}
              onChange={(e) => {
                setFromDate(e.target.value);
                // Auto-calculate end date based on paper count
                if (e.target.value && department && year && semester) {
                  const key = `${department}_${year}_${semester}`;
                  const paperData = paperSets[key];
                  const papers = paperData?.papers || (Array.isArray(paperData) ? paperData : []);
                  const totalPapers = papers.length;
                  if (totalPapers > 0) {
                    const daysNeeded = Math.ceil(totalPapers / 2);
                    const endDate = calculateEndDate(e.target.value, daysNeeded);
                    setToDate(endDate);
                  }
                }
              }}
              style={{ 
                padding: "8px", 
                borderRadius: "8px", 
                border: "2px solid #4e73df",
                fontSize: "14px",
                fontWeight: "500"
              }}
            />
          </div>
          <div style={{ marginBottom: "15px" }}>
            <label style={{ fontWeight: "600", display: "block", marginBottom: "5px" }}>Ending Date: </label>
            <input
              type="date"
              value={toDate}
              onChange={(e) => setToDate(e.target.value)}
              style={{ 
                padding: "8px", 
                borderRadius: "8px", 
                border: "2px solid #4e73df",
                fontSize: "14px",
                fontWeight: "500"
              }}
            />
            {fromDate && department && year && semester && (() => {
              const key = `${department}_${year}_${semester}`;
              const paperData = paperSets[key];
              const papers = paperData?.papers || (Array.isArray(paperData) ? paperData : []);
              const totalPapers = papers.length;
              if (totalPapers > 0) {
                const daysNeeded = Math.ceil(totalPapers / 2);
                const autoEndDate = calculateEndDate(fromDate, daysNeeded);
                return (
                  <div style={{ fontSize: "11px", color: "#6b7280", marginTop: "5px" }}>
                    💡 Auto-calculated based on {totalPapers} papers ({daysNeeded} days needed)
                  </div>
                );
              }
              return null;
            })()}
          </div>
          <button
            onClick={generateDates}
            disabled={!fromDate || !toDate}
            style={!fromDate || !toDate ? disabledStyle : buttonStyle}
          >
            Next ➜
          </button>
        </div>
      )}

      {step === 5 && (
        <div>
          <h4 style={{ textAlign: "center", marginBottom: "1rem" }}>
            Fill Exam Details ({department}, {year}, {semester} Semester)
          </h4>
          {dates.map((d, index) => (
            <div
              key={index}
              style={{
                backgroundColor: "#fff",
            padding: "14px",
            borderRadius: "14px",
            boxShadow: "0 2px 6px rgba(0,0,0,0.08)",
            marginBottom: "14px",
              }}
            >
          <div
            style={{
              fontWeight: 600,
              color: "#1f2937",
              marginBottom: "10px",
            }}
          >
            {d.toLocaleDateString("en-IN", {
              weekday: "long",
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </div>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(260px, 1fr))",
              gap: "12px",
            }}
          >
            {examSessions.map((session) => (
              <div
                key={session}
                style={{
                  border: "1px solid #e5e7eb",
                  borderRadius: "12px",
                  padding: "12px",
                  backgroundColor: "#f9fafb",
                }}
              >
                <div
                  style={{
                    fontSize: "0.85rem",
                    fontWeight: 600,
                    color: session === "FN" ? "#2563eb" : "#db2777",
                    marginBottom: "8px",
                    display: "flex",
                    justifyContent: "space-between",
                  }}
                >
                  <span>{session === "FN" ? "Forenoon (FN)" : "Afternoon (AN)"}</span>
                  <span style={{ fontSize: "0.75rem", color: "#6b7280" }}>
                    {session} slot
                  </span>
                </div>
              <select
                  onChange={(e) => handleEntryChange(index, session, e.target.value)}
                disabled={exported || availablePapersForCurrent.length === 0}
                style={{
                    width: "100%",
                  padding: "8px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                    marginBottom: "8px",
                    backgroundColor:
                      availablePapersForCurrent.length === 0 ? "#f3f4f6" : "white",
                    color:
                      availablePapersForCurrent.length === 0 ? "#9ca3af" : "#111827",
                  }}
                  value=""
              >
                <option value="">
                  {availablePapersForCurrent.length === 0
                      ? "No master papers · type below"
                      : "Select from Subject Master"}
                </option>
                  {availablePapersForCurrent.map((paper, i) => {
                    const label = paper.code
                      ? `${paper.code} – ${paper.name}`
                      : paper.name;
                    return (
                      <option key={i} value={label}>
                        {label}
                  </option>
                    );
                  })}
              </select>
              <input
                type="text"
                  placeholder="Or type paper name"
                  value={entries[index]?.[session] || ""}
                  onChange={(e) => handleEntryChange(index, session, e.target.value)}
                disabled={exported}
                style={{
                    width: "100%",
                  padding: "8px",
                    borderRadius: "8px",
                    border: "1px solid #d1d5db",
                }}
              />
              </div>
            ))}
          </div>
            </div>
          ))}
          {!exported && (
            <button onClick={handlePreview} style={buttonStyle}>
              Preview Timetable
            </button>
          )}
        </div>
      )}

      {step === 6 && (
        <div style={{ textAlign: "center" }}>
          <h3>📋 Timetable Preview</h3>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              backgroundColor: "white",
              borderRadius: "10px",
              overflow: "hidden",
            }}
          >
            <thead>
              <tr style={{ backgroundColor: "#4e73df", color: "white" }}>
                <th style={{ padding: "10px" }}>Date</th>
                <th style={{ padding: "10px" }}>Session</th>
                <th style={{ padding: "10px" }}>Paper Name</th>
              </tr>
            </thead>
            <tbody>
              {entries.map((entry, i) =>
                examSessions.map((session) => (
                  <tr key={`${i}_${session}`}>
                  <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                    {dates[i]?.toLocaleDateString()}
                  </td>
                  <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                      {session}
                  </td>
                  <td style={{ padding: "8px", borderBottom: "1px solid #eee" }}>
                      {entry?.[session] || "—"}
                  </td>
                </tr>
                ))
              )}
            </tbody>
          </table>
          <div style={{ marginTop: "20px" }}>
            {!exported && (
              <button onClick={handleExport} style={buttonStyle}>
                Export & Lock 🔒
              </button>
            )}
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default TimetableGenerator;
