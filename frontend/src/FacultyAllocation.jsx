import React, { useEffect, useMemo, useState } from "react";
import { facultyMembers, facultyDepartments } from "./facultyData";

const FacultyAllocation = () => {
  const [hallAllocations, setHallAllocations] = useState([]);
  const [assignments, setAssignments] = useState(() => {
    const stored = localStorage.getItem("facultyAssignments");
    return stored ? JSON.parse(stored) : {};
  });
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("hallAllocations");
    setHallAllocations(stored ? JSON.parse(stored) : []);
  }, []);

  useEffect(() => {
    localStorage.setItem("facultyAssignments", JSON.stringify(assignments));
  }, [assignments]);

  const filteredFaculty = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return facultyMembers;
    return facultyMembers.filter(
      (f) =>
        f.name.toLowerCase().includes(term) ||
        f.department.toLowerCase().includes(term)
    );
  }, [searchTerm]);

  const handleAssign = (hallKey, facultyName) => {
    setAssignments({
      ...assignments,
      [hallKey]: facultyName,
    });
  };

  const exportAssignmentsCSV = () => {
    let csv = "Hall,Hall Name,Faculty,Department,Title\n";
    hallAllocations.forEach((allocation, idx) => {
      const hallKey = `${allocation.hall}_${idx}`;
      const facultyName = assignments[hallKey] || "";
      const faculty = facultyMembers.find((f) => f.name === facultyName);
      csv += `${idx + 1},${allocation.hall},${facultyName},${
        faculty?.department || ""
      },${faculty?.title || ""}\n`;
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `Faculty_Assignments_${new Date()
      .toISOString()
      .split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const exportAssignmentsPDF = () => {
    const win = window.open("", "_blank");
    let html = `
      <html>
        <head>
          <title>Faculty Allocation Report</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            table { width: 100%; border-collapse: collapse; margin-top: 20px; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #4e73df; color: white; }
            h1 { color: #2c3e50; }
          </style>
        </head>
        <body>
          <h1>Faculty Allocation Report</h1>
          <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
          <table>
            <thead>
              <tr>
                <th>Hall No</th>
                <th>Hall Name</th>
                <th>Faculty</th>
                <th>Department</th>
                <th>Title</th>
              </tr>
            </thead>
            <tbody>
    `;
    hallAllocations.forEach((allocation, idx) => {
      const hallKey = `${allocation.hall}_${idx}`;
      const facultyName = assignments[hallKey] || "-";
      const faculty = facultyMembers.find((f) => f.name === facultyName);
      html += `
        <tr>
          <td>${idx + 1}</td>
          <td>${allocation.hall}</td>
          <td>${facultyName || "-"}</td>
          <td>${faculty?.department || "-"}</td>
          <td>${faculty?.title || "-"}</td>
        </tr>
      `;
    });
    html += `
            </tbody>
          </table>
        </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
    win.print();
  };

  return (
    <div style={{ maxWidth: "1400px", margin: "auto", padding: "1rem" }}>
      <div
        style={{
          background: "white",
          padding: "2rem",
          borderRadius: "15px",
          boxShadow: "0 4px 15px rgba(0,0,0,0.1)",
        }}
      >
        <h2 style={{ textAlign: "center", marginBottom: "1rem", color: "#2c3e50" }}>
          👩‍🏫 Faculty Allocation
        </h2>
        <p style={{ textAlign: "center", marginBottom: "1.5rem", color: "#555" }}>
          Assign proctors to each hall that was configured in Hall Allocation.
        </p>

        {hallAllocations.length === 0 ? (
          <div
            style={{
              padding: "2rem",
              borderRadius: "10px",
              background: "#fff4e6",
              border: "1px dashed #f39c12",
              textAlign: "center",
            }}
          >
            <h3 style={{ color: "#d35400" }}>No halls found</h3>
            <p>
              Please complete the Hall Allocation process first. Once halls are
              generated, they will show up here automatically.
            </p>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                flexWrap: "wrap",
                gap: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              <div style={{ flex: "1 1 250px" }}>
                <label
                  style={{
                    display: "block",
                    fontWeight: 600,
                    marginBottom: "5px",
                    color: "#2c3e50",
                  }}
                >
                  Search Faculty
                </label>
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by name or department"
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                  }}
                />
              </div>
              <div>
                <button
                  onClick={exportAssignmentsCSV}
                  style={{
                    padding: "10px 20px",
                    background: "#16a085",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                    marginRight: "10px",
                  }}
                >
                  📥 Download CSV
                </button>
                <button
                  onClick={exportAssignmentsPDF}
                  style={{
                    padding: "10px 20px",
                    background: "#c0392b",
                    color: "white",
                    border: "none",
                    borderRadius: "8px",
                    cursor: "pointer",
                  }}
                >
                  📄 Download PDF
                </button>
              </div>
            </div>

            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(320px, 1fr))",
                gap: "1.5rem",
              }}
            >
              {hallAllocations.map((allocation, idx) => {
                const hallKey = `${allocation.hall}_${idx}`;
                const selectedFaculty = assignments[hallKey] || "";
                return (
                  <div
                    key={hallKey}
                    style={{
                      border: "1px solid #e1e4e8",
                      borderRadius: "12px",
                      padding: "1.25rem",
                      background: "#fdfefe",
                      boxShadow: "0 2px 8px rgba(0,0,0,0.05)",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        justifyContent: "space-between",
                        marginBottom: "0.75rem",
                        flexWrap: "wrap",
                        gap: "0.5rem",
                      }}
                    >
                      <div>
                        <h4 style={{ margin: 0, color: "#2c3e50" }}>
                          Hall No. {idx + 1}
                        </h4>
                        <p style={{ margin: 0, color: "#2980b9", fontWeight: 600 }}>
                          {allocation.hall}
                        </p>
                      </div>
                      <span
                        style={{
                          background: "#ecf0f1",
                          borderRadius: "20px",
                          padding: "0.2rem 0.8rem",
                          fontSize: "0.85rem",
                          color: "#7f8c8d",
                        }}
                      >
                        {allocation.examType === "practical" ? "Practical" : "Theory"}
                      </span>
                    </div>
                    <p style={{ color: "#7f8c8d", marginBottom: "0.75rem" }}>
                      Departments:{" "}
                      <strong>
                        {allocation.departments
                          .map((d) => `${d.department} ${d.year}`)
                          .join(", ")}
                      </strong>
                    </p>
                    <label
                      style={{
                        display: "block",
                        marginBottom: "0.4rem",
                        fontWeight: 600,
                      }}
                    >
                      Select Faculty
                    </label>
                    <select
                      value={selectedFaculty}
                      onChange={(e) => handleAssign(hallKey, e.target.value)}
                      style={{
                        width: "100%",
                        padding: "10px",
                        borderRadius: "8px",
                        border: "1px solid #ccc",
                        marginBottom: "0.5rem",
                      }}
                    >
                      <option value="">-- Select Faculty --</option>
                      {filteredFaculty.map((faculty) => (
                        <option key={faculty.name} value={faculty.name}>
                          {faculty.name} ({faculty.department})
                        </option>
                      ))}
                    </select>
                    {selectedFaculty && (
                      <div
                        style={{
                          padding: "0.8rem",
                          borderRadius: "8px",
                          background: "#e8f8f5",
                          color: "#117864",
                          fontSize: "0.9rem",
                          lineHeight: 1.3,
                        }}
                      >
                        <strong>{selectedFaculty}</strong>
                        <br />
                        {
                          facultyMembers.find(
                            (f) => f.name === selectedFaculty
                          )?.title
                        }
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

export default FacultyAllocation;

