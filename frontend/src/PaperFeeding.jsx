import React, { useState, useEffect } from "react";

const departments = [
  { code: "BCOM", name: "Bachelor of Commerce" },
  { code: "BBA", name: "Bachelor of Business Administration" },
  { code: "BCA", name: "Bachelor of Computer Applications" },
  { code: "BSC.CS", name: "Bachelor of Computer Science" },
];

const years = ["1", "2", "3"];

const formatYearLabel = (value) => {
  if (value === "1") return "I Year";
  if (value === "2") return "II Year";
  if (value === "3") return "III Year";
  return `${value} Year`;
};

const PaperFeeding = () => {
  const [selectedDept, setSelectedDept] = useState("");
  const [selectedYear, setSelectedYear] = useState("");
  const [selectedSemester, setSelectedSemester] = useState("");
  const [paperSets, setPaperSets] = useState(() => {
    const saved = localStorage.getItem("timetablePapers");
    return saved ? JSON.parse(saved) : {};
  });
  const [rows, setRows] = useState([]);

  // Keep paperSets in sync if another tab updates it (e.g. Timetable page)
  useEffect(() => {
    const handleStorage = (event) => {
      if (event.key === "timetablePapers") {
        try {
          const updated = event.newValue ? JSON.parse(event.newValue) : {};
          setPaperSets(updated);
        } catch (error) {
          console.error("Failed to parse timetablePapers from storage", error);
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

  // Persist whenever rows saved
  const savePaperSets = (data) => {
    localStorage.setItem("timetablePapers", JSON.stringify(data));
    setPaperSets(data);
  };

  const currentKey =
    selectedDept && selectedYear && selectedSemester
      ? `${selectedDept}_${selectedYear}_${selectedSemester}`
      : null;

  useEffect(() => {
    if (!currentKey) {
      setRows([]);
      return;
    }
    const paperData = paperSets[currentKey];
    if (paperData && Array.isArray(paperData.papers)) {
      setRows(paperData.papers);
    } else if (Array.isArray(paperData)) {
      // Legacy format support - migrate old data
      setRows(paperData);
    } else {
      setRows([]);
    }
  }, [currentKey, paperSets]);

  const handleRowChange = (index, field, value) => {
    const updated = [...rows];
    if (!updated[index]) updated[index] = { code: "", name: "" };
    updated[index][field] = value;
    setRows(updated);
  };

  const handleAddRow = () => {
    setRows((prev) => [...prev, { code: "", name: "" }]);
  };

  const handleRemoveRow = (index) => {
    setRows((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = () => {
    if (!currentKey) {
      alert("Please select Department, Year, and Semester before saving.");
      return;
    }
    const cleaned = rows
      .map((row) => ({
        code: (row.code || "").trim(),
        name: (row.name || "").trim(),
      }))
      .filter((row) => row.code || row.name);

    // Save with timestamp for 3-month tracking
    const paperData = {
      papers: cleaned,
      savedAt: new Date().toISOString(),
      department: selectedDept,
      year: selectedYear,
      semester: selectedSemester,
    };

    savePaperSets({
      ...paperSets,
      [currentKey]: paperData,
    });
    alert(`Papers saved for ${selectedDept} - ${formatYearLabel(selectedYear)} - ${selectedSemester} Semester. These will remain active for 3 months.`);
  };

  return (
    <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "1.5rem" }}>
      <div
        style={{
          background: "white",
          borderRadius: "18px",
          boxShadow: "0 12px 30px rgba(15, 23, 42, 0.08)",
          padding: "2rem",
        }}
      >
        <header style={{ marginBottom: "1.5rem" }}>
          <p
            style={{
              fontSize: "0.85rem",
              letterSpacing: "0.4em",
              textTransform: "uppercase",
              color: "#6366f1",
              margin: 0,
            }}
          >
            AAASC · COE DASHBOARD
          </p>
          <h1
            style={{
              margin: "0.4rem 0 0",
              fontSize: "1.9rem",
              color: "#111827",
            }}
          >
            Paper Feeding / Subject Master
          </h1>
          <p style={{ color: "#6b7280", margin: "0.3rem 0 0" }}>
            Define subject lists for each Department, Year & Semester. These papers will be available
            while generating exam timetables and remain active for 3 months from the date of saving.
          </p>
        </header>

        <div
          style={{
            display: "flex",
            gap: "1rem",
            flexWrap: "wrap",
            marginBottom: "1.5rem",
          }}
        >
          <div style={{ flex: "1 1 250px" }}>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                fontSize: "0.9rem",
                color: "#374151",
                marginBottom: "0.25rem",
              }}
            >
              Department
            </label>
            <select
              value={selectedDept}
              onChange={(e) => {
                setSelectedDept(e.target.value);
                setSelectedSemester(""); // Reset semester when department changes
              }}
              style={{
                width: "100%",
                padding: "0.65rem",
                borderRadius: "0.75rem",
                border: "1px solid #d1d5db",
                fontSize: "0.95rem",
              }}
            >
              <option value="">-- Select Department --</option>
              {departments.map((dept) => (
                <option key={dept.code} value={dept.code}>
                  {dept.code} ({dept.name})
                </option>
              ))}
            </select>
          </div>
          <div style={{ flex: "1 1 180px" }}>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                fontSize: "0.9rem",
                color: "#374151",
                marginBottom: "0.25rem",
              }}
            >
              Year
            </label>
            <select
              value={selectedYear}
              onChange={(e) => {
                setSelectedYear(e.target.value);
                setSelectedSemester(""); // Reset semester when year changes
              }}
              style={{
                width: "100%",
                padding: "0.65rem",
                borderRadius: "0.75rem",
                border: "1px solid #d1d5db",
                fontSize: "0.95rem",
              }}
            >
              <option value="">-- Select Year --</option>
              {years.map((year) => (
                <option key={year} value={year}>
                  {formatYearLabel(year)}
                </option>
              ))}
            </select>
          </div>
          <div style={{ flex: "1 1 180px" }}>
            <label
              style={{
                display: "block",
                fontWeight: 600,
                fontSize: "0.9rem",
                color: "#374151",
                marginBottom: "0.25rem",
              }}
            >
              Semester <span style={{ color: "#ef4444" }}>*</span>
            </label>
            <select
              value={selectedSemester}
              onChange={(e) => setSelectedSemester(e.target.value)}
              style={{
                width: "100%",
                padding: "0.65rem",
                borderRadius: "0.75rem",
                border: "1px solid #d1d5db",
                fontSize: "0.95rem",
              }}
            >
              <option value="">-- Select Semester --</option>
              <option value="Odd">Odd Semester</option>
              <option value="Even">Even Semester</option>
            </select>
          </div>
        </div>

        {!currentKey && (
          <div
            style={{
              padding: "1rem",
              borderRadius: "0.75rem",
              backgroundColor: "#eef2ff",
              color: "#4338ca",
              fontWeight: 600,
            }}
          >
            Select Department, Year, and Semester to start adding papers.
          </div>
        )}

        {currentKey && (() => {
          const paperData = paperSets[currentKey];
          const savedAt = paperData?.savedAt;
          if (savedAt) {
            const savedDate = new Date(savedAt);
            const threeMonthsLater = new Date(savedDate);
            threeMonthsLater.setMonth(threeMonthsLater.getMonth() + 3);
            const now = new Date();
            const isExpired = now > threeMonthsLater;
            const daysRemaining = Math.ceil((threeMonthsLater - now) / (1000 * 60 * 60 * 24));
            
            return (
              <div
                style={{
                  marginBottom: "1rem",
                  padding: "0.75rem",
                  borderRadius: "0.75rem",
                  backgroundColor: isExpired ? "#fee2e2" : "#dcfce7",
                  border: `1px solid ${isExpired ? "#fca5a5" : "#86efac"}`,
                  color: isExpired ? "#991b1b" : "#166534",
                  fontSize: "0.85rem",
                }}
              >
                {isExpired ? (
                  <span style={{ fontWeight: 600 }}>⚠️ This paper set expired. Please update for current semester.</span>
                ) : (
                  <span>
                    ✅ Saved on {savedDate.toLocaleDateString()} · Valid for{" "}
                    <strong>{daysRemaining} more day{daysRemaining !== 1 ? "s" : ""}</strong>
                  </span>
                )}
              </div>
            );
          }
          return null;
        })()}

        {currentKey && (
          <>
            <div style={{ marginBottom: "1rem", overflowX: "auto" }}>
              <table
                style={{
                  width: "100%",
                  borderCollapse: "collapse",
                  minWidth: "540px",
                }}
              >
                <thead>
                  <tr style={{ backgroundColor: "#f3f4f6" }}>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        fontSize: "0.85rem",
                        color: "#4b5563",
                      }}
                    >
                      Paper Code
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "left",
                        fontSize: "0.85rem",
                        color: "#4b5563",
                      }}
                    >
                      Paper Title
                    </th>
                    <th
                      style={{
                        padding: "0.75rem",
                        textAlign: "center",
                        width: "90px",
                      }}
                    >
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {rows.length === 0 && (
                    <tr>
                      <td
                        colSpan={3}
                        style={{
                          textAlign: "center",
                          padding: "1rem",
                          color: "#6b7280",
                        }}
                      >
                        No papers added yet. Click “Add Paper”.
                      </td>
                    </tr>
                  )}
                  {rows.map((row, index) => (
                    <tr key={index} style={{ borderBottom: "1px solid #f1f5f9" }}>
                      <td style={{ padding: "0.6rem" }}>
                        <input
                          type="text"
                          value={row.code || ""}
                          onChange={(e) =>
                            handleRowChange(index, "code", e.target.value)
                          }
                          placeholder="e.g., BCOM101"
                          style={{
                            width: "100%",
                            padding: "0.55rem",
                            borderRadius: "0.6rem",
                            border: "1px solid #d1d5db",
                          }}
                        />
                      </td>
                      <td style={{ padding: "0.6rem" }}>
                        <input
                          type="text"
                          value={row.name || ""}
                          onChange={(e) =>
                            handleRowChange(index, "name", e.target.value)
                          }
                          placeholder="Enter paper title"
                          style={{
                            width: "100%",
                            padding: "0.55rem",
                            borderRadius: "0.6rem",
                            border: "1px solid #d1d5db",
                          }}
                        />
                      </td>
                      <td style={{ padding: "0.6rem", textAlign: "center" }}>
                        <button
                          type="button"
                          onClick={() => handleRemoveRow(index)}
                          style={{
                            padding: "0.35rem 0.85rem",
                            borderRadius: "999px",
                            border: "none",
                            backgroundColor: "#fee2e2",
                            color: "#b91c1c",
                            fontWeight: 600,
                            cursor: "pointer",
                          }}
                        >
                          Remove
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                gap: "0.75rem",
                flexWrap: "wrap",
              }}
            >
              <button
                type="button"
                onClick={handleAddRow}
                style={{
                  padding: "0.65rem 1.5rem",
                  borderRadius: "0.8rem",
                  border: "1px solid #e5e7eb",
                  backgroundColor: "white",
                  color: "#111827",
                  fontWeight: 600,
                  cursor: "pointer",
                }}
              >
                + Add Paper
              </button>
              <button
                type="button"
                onClick={handleSave}
                style={{
                  padding: "0.65rem 1.8rem",
                  borderRadius: "0.8rem",
                  border: "none",
                  background: "linear-gradient(135deg,#0ea5e9,#2563eb)",
                  color: "white",
                  fontWeight: 600,
                  cursor: "pointer",
                  boxShadow: "0 8px 18px rgba(37, 99, 235, 0.25)",
                }}
              >
                💾 Save Papers
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default PaperFeeding;

