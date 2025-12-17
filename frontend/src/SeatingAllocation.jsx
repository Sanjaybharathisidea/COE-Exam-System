import React, { useEffect, useMemo, useState } from "react";

const SeatingAllocation = () => {
  const [hallAllocations, setHallAllocations] = useState([]);
  const [selectedHall, setSelectedHall] = useState("ALL");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const stored = localStorage.getItem("hallAllocations");
    setHallAllocations(stored ? JSON.parse(stored) : []);
  }, []);

  const hallOptions = useMemo(() => {
    const seen = new Set();
    const list = [];
    hallAllocations.forEach((allocation) => {
      if (!seen.has(allocation.hall)) {
        seen.add(allocation.hall);
        list.push(allocation.hall);
      }
    });
    return list;
  }, [hallAllocations]);

  useEffect(() => {
    if (selectedHall !== "ALL" && !hallOptions.includes(selectedHall)) {
      setSelectedHall("ALL");
    }
  }, [hallOptions, selectedHall]);

  const filteredAllocations = useMemo(() => {
    let halls = hallAllocations;
    if (selectedHall !== "ALL") {
      halls = halls.filter((h) => h.hall === selectedHall);
    }
    if (search.trim()) {
      const term = search.trim().toLowerCase();
      halls = halls
        .map((hall) => ({
          ...hall,
          seating: hall.seating.filter((seat) => {
            const student = seat.student || {};
            return (
              (student.regNo || "").toLowerCase().includes(term) ||
              (student.name || "").toLowerCase().includes(term) ||
              seat.department.toLowerCase().includes(term)
            );
          }),
        }))
        .filter((hall) => hall.seating.length > 0);
    }
    return halls;
  }, [hallAllocations, selectedHall, search]);

  const downloadCSV = () => {
    let csv = "Hall,Bench,Seat,Seat No,Reg No,Student,Department,Year\n";
    hallAllocations.forEach((hall) => {
      hall.seating.forEach((seat) => {
        const [dept, year] = seat.department.split("_");
        csv += `${hall.hall},${seat.bench},${seat.seat},${seat.seatNumber},${
          seat.student?.regNo || ""
        },${seat.student?.name || ""},${dept},${year}\n`;
      });
    });
    const blob = new Blob([csv], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `SeatingPlan_${new Date().toISOString().split("T")[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
  };

  const printPDF = () => {
    const win = window.open("", "_blank");
    let html = `
      <html>
        <head>
          <title>Seating Allocation</title>
          <style>
            body { font-family: Arial, sans-serif; padding: 20px; }
            h1 { color: #2c3e50; }
            table { width: 100%; border-collapse: collapse; margin: 15px 0; }
            th, td { border: 1px solid #ddd; padding: 8px; text-align: left; }
            th { background-color: #4e73df; color: white; }
            .hall-block { margin-bottom: 30px; page-break-inside: avoid; }
          </style>
        </head>
        <body>
          <h1>Seating Allocation Report</h1>
          <p><strong>Generated:</strong> ${new Date().toLocaleString()}</p>
    `;

    hallAllocations.forEach((hall) => {
      html += `
        <div class="hall-block">
          <h2>${hall.hall} (${hall.examType === "practical" ? "Practical" : "Theory"})</h2>
          <p><strong>Departments:</strong> ${hall.departments
            .map((d) => `${d.department} ${d.year}`)
            .join(", ")}</p>
          <table>
            <thead>
              <tr>
                <th>Bench</th>
                <th>Seat</th>
                <th>Seat No</th>
                <th>Reg No</th>
                <th>Student Name</th>
                <th>Department</th>
                <th>Year</th>
              </tr>
            </thead>
            <tbody>
      `;
      hall.seating.forEach((seat) => {
        const [dept, year] = seat.department.split("_");
        html += `
          <tr>
            <td>${seat.bench}</td>
            <td>${seat.seat}</td>
            <td>${seat.seatNumber}</td>
            <td>${seat.student?.regNo || "-"}</td>
            <td>${seat.student?.name || "-"}</td>
            <td>${dept}</td>
            <td>${year}</td>
          </tr>
        `;
      });
      html += `
            </tbody>
          </table>
        </div>
      `;
    });

    html += `
        </body>
      </html>
    `;
    win.document.write(html);
    win.document.close();
    win.print();
  };

  const summary = useMemo(() => {
    const totalSeats = hallAllocations.reduce(
      (sum, hall) => sum + hall.seating.length,
      0
    );
    return {
      halls: hallAllocations.length,
      students: totalSeats,
      theory: hallAllocations.filter((h) => h.examType === "theory").length,
      practical: hallAllocations.filter((h) => h.examType === "practical")
        .length,
    };
  }, [hallAllocations]);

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
          🪑 Seating Allocation
        </h2>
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
            <h3 style={{ color: "#d35400" }}>No seating data yet</h3>
            <p>Generate a hall allocation first to see the detailed seating.</p>
          </div>
        ) : (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                gap: "1rem",
                marginBottom: "1.5rem",
              }}
            >
              {[
                { label: "Total Halls", value: summary.halls },
                { label: "Total Students", value: summary.students },
                { label: "Theory Halls", value: summary.theory },
                { label: "Practical Halls", value: summary.practical },
              ].map((card) => (
                <div
                  key={card.label}
                  style={{
                    background: "#f4f6f9",
                    borderRadius: "12px",
                    padding: "1rem",
                    border: "1px solid #e1e4e8",
                    textAlign: "center",
                  }}
                >
                  <p style={{ margin: 0, color: "#7f8c8d" }}>{card.label}</p>
                  <h3 style={{ margin: "0.2rem 0", color: "#2c3e50" }}>
                    {card.value}
                  </h3>
                </div>
              ))}
            </div>

            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: "1rem",
                alignItems: "flex-end",
                marginBottom: "1.5rem",
              }}
            >
              <div style={{ minWidth: "200px", flex: "1 1 200px" }}>
                <label style={{ fontWeight: 600 }}>Filter Hall</label>
                <select
                  value={selectedHall}
                  onChange={(e) => setSelectedHall(e.target.value)}
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                  }}
                >
                  <option value="ALL">All Halls</option>
                  {hallOptions.map((hallName) => (
                    <option key={hallName} value={hallName}>
                      {hallName}
                    </option>
                  ))}
                </select>
              </div>
              <div style={{ minWidth: "220px", flex: "1 1 200px" }}>
                <label style={{ fontWeight: 600 }}>Search Student / Dept</label>
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Reg no, name, department"
                  style={{
                    width: "100%",
                    padding: "10px",
                    borderRadius: "8px",
                    border: "1px solid #ccc",
                  }}
                />
              </div>
              <div style={{ marginLeft: "auto" }}>
                <button
                  onClick={downloadCSV}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#16a085",
                    color: "white",
                    marginRight: "10px",
                    cursor: "pointer",
                  }}
                >
                  📥 CSV
                </button>
                <button
                  onClick={printPDF}
                  style={{
                    padding: "10px 18px",
                    borderRadius: "8px",
                    border: "none",
                    background: "#c0392b",
                    color: "white",
                    cursor: "pointer",
                  }}
                >
                  📄 PDF
                </button>
              </div>
            </div>

            {filteredAllocations.length === 0 ? (
              <p style={{ textAlign: "center", color: "#7f8c8d" }}>
                No seats match the current filters.
              </p>
            ) : (
              filteredAllocations.map((hall, index) => (
                <div
                  key={`${hall.hall}_${hall.dateISO || index}_${hall.session || "FN"}_${index}`}
                  style={{
                    border: "1px solid #e1e4e8",
                    borderRadius: "12px",
                    marginBottom: "1.5rem",
                    overflow: "hidden",
                    background: "white",
                  }}
                >
                  <div
                    style={{
                      background: "#34495e",
                      color: "white",
                      padding: "1rem",
                    }}
                  >
                    <h3 style={{ margin: 0 }}>
                      Hall: {hall.hall} • {hall.examType === "practical" ? "Practical" : "Theory"}
                    </h3>
                    <p style={{ margin: "0.3rem 0", color: "#d5dbdb" }}>
                      Departments:{" "}
                      {hall.departments
                        .map((d) => `${d.department} ${d.year}`)
                        .join(", ")}
                    </p>
                  </div>
                  <div style={{ padding: "1rem", overflowX: "auto" }}>
                    <table
                      style={{
                        width: "100%",
                        borderCollapse: "collapse",
                      }}
                    >
                      <thead>
                        <tr style={{ background: "#ecf0f1" }}>
                          <th style={thStyle}>Bench</th>
                          <th style={thStyle}>Seat</th>
                          <th style={thStyle}>Seat No</th>
                          <th style={thStyle}>Reg No</th>
                          <th style={thStyle}>Student Name</th>
                          <th style={thStyle}>Department</th>
                          <th style={thStyle}>Year</th>
                        </tr>
                      </thead>
                      <tbody>
                        {hall.seating.map((seat, idx) => {
                          const [dept, year] = seat.department.split("_");
                          return (
                            <tr
                              key={idx}
                              style={{
                                background: idx % 2 === 0 ? "#fdfefe" : "#f8f9f9",
                              }}
                            >
                              <td style={tdStyle}>{seat.bench}</td>
                              <td style={tdStyle}>{seat.seat}</td>
                              <td style={tdStyle}>{seat.seatNumber}</td>
                              <td style={tdStyle}>{seat.student?.regNo || "-"}</td>
                              <td style={tdStyle}>{seat.student?.name || "-"}</td>
                              <td style={tdStyle}>{dept}</td>
                              <td style={tdStyle}>{year}</td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))
            )}
          </>
        )}
      </div>
    </div>
  );
};

const thStyle = {
  padding: "10px",
  textAlign: "left",
  borderBottom: "1px solid #dfe4ea",
  fontSize: "0.9rem",
};

const tdStyle = {
  padding: "10px",
  borderBottom: "1px solid #f0f3f5",
  fontSize: "0.9rem",
};

export default SeatingAllocation;

