import React, { useState, useEffect } from "react";

// Standard Periyar University Papers for all departments and years
const standardPapers = {
  // BCOM - Bachelor of Commerce
  BCOM: {
    "1": {
      Odd: [
        { code: "BCOM101", name: "Financial Accounting" },
        { code: "BCOM102", name: "Business Economics" },
        { code: "BCOM103", name: "Business Mathematics" },
        { code: "BCOM104", name: "Business Communication" },
        { code: "BCOM105", name: "Principles of Management" },
        { code: "BCOM106", name: "Environmental Studies" },
        { code: "TAMIL101", name: "Tamil I" },
        { code: "ENGLISH101", name: "English I" },
      ],
      Even: [
        { code: "BCOM107", name: "Corporate Accounting" },
        { code: "BCOM108", name: "Business Statistics" },
        { code: "BCOM109", name: "Business Law" },
        { code: "BCOM110", name: "Cost Accounting" },
        { code: "BCOM111", name: "Computer Applications in Business" },
        { code: "BCOM112", name: "Business Organization" },
        { code: "TAMIL102", name: "Tamil II" },
        { code: "ENGLISH102", name: "English II" },
      ],
    },
    "2": {
      Odd: [
        { code: "BCOM201", name: "Advanced Corporate Accounting" },
        { code: "BCOM202", name: "Income Tax Law and Practice" },
        { code: "BCOM203", name: "Business Regulatory Framework" },
        { code: "BCOM204", name: "Marketing Management" },
        { code: "BCOM205", name: "Human Resource Management" },
        { code: "BCOM206", name: "Banking and Insurance" },
        { code: "TAMIL201", name: "Tamil III" },
        { code: "ENGLISH201", name: "English III" },
      ],
      Even: [
        { code: "BCOM207", name: "Management Accounting" },
        { code: "BCOM208", name: "Auditing" },
        { code: "BCOM209", name: "Financial Management" },
        { code: "BCOM210", name: "E-Commerce" },
        { code: "BCOM211", name: "Entrepreneurship Development" },
        { code: "BCOM212", name: "Business Ethics and Corporate Governance" },
        { code: "TAMIL202", name: "Tamil IV" },
        { code: "ENGLISH202", name: "English IV" },
      ],
    },
    "3": {
      Odd: [
        { code: "BCOM301", name: "Advanced Accounting" },
        { code: "BCOM302", name: "Income Tax Assessment and Procedures" },
        { code: "BCOM303", name: "Company Law" },
        { code: "BCOM304", name: "International Business" },
        { code: "BCOM305", name: "Investment Management" },
        { code: "BCOM306", name: "Research Methodology" },
      ],
      Even: [
        { code: "BCOM307", name: "Strategic Management" },
        { code: "BCOM308", name: "Goods and Services Tax (GST)" },
        { code: "BCOM309", name: "Project Work" },
        { code: "BCOM310", name: "Business Analytics" },
        { code: "BCOM311", name: "Financial Markets and Services" },
        { code: "BCOM312", name: "Corporate Social Responsibility" },
      ],
    },
  },
  // BBA - Bachelor of Business Administration
  BBA: {
    "1": {
      Odd: [
        { code: "BBA101", name: "Principles of Management" },
        { code: "BBA102", name: "Business Economics" },
        { code: "BBA103", name: "Financial Accounting" },
        { code: "BBA104", name: "Business Mathematics" },
        { code: "BBA105", name: "Business Communication" },
        { code: "BBA106", name: "Environmental Studies" },
        { code: "TAMIL101", name: "Tamil I" },
        { code: "ENGLISH101", name: "English I" },
      ],
      Even: [
        { code: "BBA107", name: "Organizational Behavior" },
        { code: "BBA108", name: "Business Statistics" },
        { code: "BBA109", name: "Cost Accounting" },
        { code: "BBA110", name: "Business Law" },
        { code: "BBA111", name: "Computer Applications" },
        { code: "BBA112", name: "Business Environment" },
        { code: "TAMIL102", name: "Tamil II" },
        { code: "ENGLISH102", name: "English II" },
      ],
    },
    "2": {
      Odd: [
        { code: "BBA201", name: "Marketing Management" },
        { code: "BBA202", name: "Human Resource Management" },
        { code: "BBA203", name: "Financial Management" },
        { code: "BBA204", name: "Operations Management" },
        { code: "BBA205", name: "Research Methods" },
        { code: "BBA206", name: "Business Ethics" },
        { code: "TAMIL201", name: "Tamil III" },
        { code: "ENGLISH201", name: "English III" },
      ],
      Even: [
        { code: "BBA207", name: "Consumer Behavior" },
        { code: "BBA208", name: "Training and Development" },
        { code: "BBA209", name: "Investment Analysis" },
        { code: "BBA210", name: "Supply Chain Management" },
        { code: "BBA211", name: "E-Business" },
        { code: "BBA212", name: "Entrepreneurship" },
        { code: "TAMIL202", name: "Tamil IV" },
        { code: "ENGLISH202", name: "English IV" },
      ],
    },
    "3": {
      Odd: [
        { code: "BBA301", name: "Strategic Management" },
        { code: "BBA302", name: "International Business" },
        { code: "BBA303", name: "Project Management" },
        { code: "BBA304", name: "Business Analytics" },
        { code: "BBA305", name: "Leadership and Change Management" },
        { code: "BBA306", name: "Digital Marketing" },
      ],
      Even: [
        { code: "BBA307", name: "Corporate Governance" },
        { code: "BBA308", name: "Business Valuation" },
        { code: "BBA309", name: "Project Work" },
        { code: "BBA310", name: "Startup Management" },
        { code: "BBA311", name: "Retail Management" },
        { code: "BBA312", name: "Service Marketing" },
      ],
    },
  },
  // BCA - Bachelor of Computer Applications
  BCA: {
    "1": {
      Odd: [
        { code: "BCA101", name: "Programming in C" },
        { code: "BCA102", name: "Digital Computer Fundamentals" },
        { code: "BCA103", name: "Discrete Mathematics" },
        { code: "BCA104", name: "Business Communication" },
        { code: "BCA105", name: "Office Automation Tools" },
        { code: "BCA106", name: "Environmental Studies" },
        { code: "TAMIL101", name: "Tamil I" },
        { code: "ENGLISH101", name: "English I" },
      ],
      Even: [
        { code: "BCA107", name: "Data Structures" },
        { code: "BCA108", name: "Database Management Systems" },
        { code: "BCA109", name: "Object Oriented Programming with C++" },
        { code: "BCA110", name: "Operating Systems" },
        { code: "BCA111", name: "Web Technology" },
        { code: "BCA112", name: "Computer Organization" },
        { code: "TAMIL102", name: "Tamil II" },
        { code: "ENGLISH102", name: "English II" },
      ],
    },
    "2": {
      Odd: [
        { code: "BCA201", name: "Java Programming" },
        { code: "BCA202", name: "Computer Networks" },
        { code: "BCA203", name: "Software Engineering" },
        { code: "BCA204", name: "Web Programming" },
        { code: "BCA205", name: "System Analysis and Design" },
        { code: "BCA206", name: "Management Information Systems" },
        { code: "TAMIL201", name: "Tamil III" },
        { code: "ENGLISH201", name: "English III" },
      ],
      Even: [
        { code: "BCA207", name: "Python Programming" },
        { code: "BCA208", name: "Computer Graphics" },
        { code: "BCA209", name: "Mobile Application Development" },
        { code: "BCA210", name: "Cloud Computing" },
        { code: "BCA211", name: "E-Commerce" },
        { code: "BCA212", name: "Data Communication" },
        { code: "TAMIL202", name: "Tamil IV" },
        { code: "ENGLISH202", name: "English IV" },
      ],
    },
    "3": {
      Odd: [
        { code: "BCA301", name: "Advanced Java Programming" },
        { code: "BCA302", name: "Network Security" },
        { code: "BCA303", name: "Data Mining and Data Warehousing" },
        { code: "BCA304", name: "Internet of Things (IoT)" },
        { code: "BCA305", name: "Artificial Intelligence" },
        { code: "BCA306", name: "Project Management" },
      ],
      Even: [
        { code: "BCA307", name: "Machine Learning" },
        { code: "BCA308", name: "Cyber Security" },
        { code: "BCA309", name: "Project Work" },
        { code: "BCA310", name: "Big Data Analytics" },
        { code: "BCA311", name: "Blockchain Technology" },
        { code: "BCA312", name: "Software Testing" },
      ],
    },
  },
  // BSC.CS - Bachelor of Computer Science
  "BSC.CS": {
    "1": {
      Odd: [
        { code: "BSC.CS101", name: "Programming in C" },
        { code: "BSC.CS102", name: "Digital Computer Fundamentals" },
        { code: "BSC.CS103", name: "Discrete Mathematics" },
        { code: "BSC.CS104", name: "Business Communication" },
        { code: "BSC.CS105", name: "Office Automation Tools" },
        { code: "BSC.CS106", name: "Environmental Studies" },
        { code: "TAMIL101", name: "Tamil I" },
        { code: "ENGLISH101", name: "English I" },
      ],
      Even: [
        { code: "BSC.CS107", name: "Data Structures" },
        { code: "BSC.CS108", name: "Database Management Systems" },
        { code: "BSC.CS109", name: "Object Oriented Programming with C++" },
        { code: "BSC.CS110", name: "Operating Systems" },
        { code: "BSC.CS111", name: "Web Technology" },
        { code: "BSC.CS112", name: "Computer Organization" },
        { code: "TAMIL102", name: "Tamil II" },
        { code: "ENGLISH102", name: "English II" },
      ],
    },
    "2": {
      Odd: [
        { code: "BSC.CS201", name: "Advanced Data Structures" },
        { code: "BSC.CS202", name: "Computer Networks" },
        { code: "BSC.CS203", name: "Database Systems" },
        { code: "BSC.CS204", name: "Object Oriented Programming" },
        { code: "BSC.CS205", name: "Operating Systems" },
        { code: "BSC.CS206", name: "Software Engineering" },
        { code: "TAMIL201", name: "Tamil III" },
        { code: "ENGLISH201", name: "English III" },
      ],
      Even: [
        { code: "BSC.CS207", name: "Web Technologies" },
        { code: "BSC.CS208", name: "Computer Graphics" },
        { code: "BSC.CS209", name: "System Programming" },
        { code: "BSC.CS210", name: "Mobile Computing" },
        { code: "BSC.CS211", name: "Network Security" },
        { code: "BSC.CS212", name: "Data Communication" },
        { code: "TAMIL202", name: "Tamil IV" },
        { code: "ENGLISH202", name: "English IV" },
      ],
    },
    "3": {
      Odd: [
        { code: "BSC.CS301", name: "Artificial Intelligence" },
        { code: "BSC.CS302", name: "Machine Learning" },
        { code: "BSC.CS303", name: "Cloud Computing" },
        { code: "BSC.CS304", name: "Internet of Things" },
        { code: "BSC.CS305", name: "Data Mining" },
        { code: "BSC.CS306", name: "Cryptography and Network Security" },
      ],
      Even: [
        { code: "BSC.CS307", name: "Big Data Analytics" },
        { code: "BSC.CS308", name: "Blockchain Technology" },
        { code: "BSC.CS309", name: "Project Work" },
        { code: "BSC.CS310", name: "Advanced Algorithms" },
        { code: "BSC.CS311", name: "Distributed Systems" },
        { code: "BSC.CS312", name: "Software Testing and Quality Assurance" },
      ],
    },
  },
};

const BulkPaperFeeder = () => {
  const [status, setStatus] = useState("");
  const [loading, setLoading] = useState(false);

  // Auto-feed BSC.CS Year 1 Even semester on component mount if it doesn't exist
  useEffect(() => {
    const key = "BSC.CS_1_Even";
    const existing = localStorage.getItem("timetablePapers");
    const paperSets = existing ? JSON.parse(existing) : {};
    
    if (!paperSets[key] && standardPapers["BSC.CS"]?.["1"]?.["Even"]) {
      const papers = standardPapers["BSC.CS"]["1"]["Even"];
      paperSets[key] = {
        papers: papers,
        savedAt: new Date().toISOString(),
        department: "BSC.CS",
        year: "1",
        semester: "Even",
      };
      localStorage.setItem("timetablePapers", JSON.stringify(paperSets));
      // Trigger custom event to update other components
      const event = new Event("timetablePapersUpdated");
      window.dispatchEvent(event);
    }
  }, []);

  const handleBulkFeed = () => {
    if (
      !window.confirm(
        "This will populate papers for all departments, years, and semesters. Continue?"
      )
    ) {
      return;
    }

    setLoading(true);
    setStatus("Feeding papers...");

    try {
      const existing = localStorage.getItem("timetablePapers");
      const paperSets = existing ? JSON.parse(existing) : {};

      let count = 0;
      const now = new Date().toISOString();

      // Iterate through all departments
      Object.keys(standardPapers).forEach((dept) => {
        const deptData = standardPapers[dept];
        // Iterate through all years
        Object.keys(deptData).forEach((year) => {
          const yearData = deptData[year];
          // Iterate through Odd and Even semesters
          ["Odd", "Even"].forEach((semester) => {
            const papers = yearData[semester];
            if (papers && papers.length > 0) {
              const key = `${dept}_${year}_${semester}`;
              
              // Only add if it doesn't exist. Skip BSC.CS Year 1 Odd (already done), but allow Even
              if (!paperSets[key] && !(dept === "BSC.CS" && year === "1" && semester === "Odd")) {
                paperSets[key] = {
                  papers: papers,
                  savedAt: now,
                  department: dept,
                  year: year,
                  semester: semester,
                };
                count++;
              }
            }
          });
        });
      });

      localStorage.setItem("timetablePapers", JSON.stringify(paperSets));
      
      setStatus(
        `✅ Successfully fed ${count} paper sets! Papers are now available for timetable generation.`
      );
      
      // Trigger storage event to update other components
      // Note: StorageEvent only works across tabs, so we'll use a custom event
      const event = new Event("timetablePapersUpdated");
      window.dispatchEvent(event);
      
      setTimeout(() => {
        setStatus("");
      }, 5000);
    } catch (error) {
      setStatus(`❌ Error: ${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const handleFeedSpecific = (dept, year, semester) => {
    if (!standardPapers[dept]?.[year]?.[semester]) {
      alert("No papers defined for this combination.");
      return;
    }

    const papers = standardPapers[dept][year][semester];
    const key = `${dept}_${year}_${semester}`;
    const existing = localStorage.getItem("timetablePapers");
    const paperSets = existing ? JSON.parse(existing) : {};

    paperSets[key] = {
      papers: papers,
      savedAt: new Date().toISOString(),
      department: dept,
      year: year,
      semester: semester,
    };

    localStorage.setItem("timetablePapers", JSON.stringify(paperSets));
    // Trigger custom event to update other components
    const event = new Event("timetablePapersUpdated");
    window.dispatchEvent(event);
    alert(`Papers fed for ${dept} - Year ${year} - ${semester} Semester!`);
  };

  return (
    <div style={{ maxWidth: "1200px", margin: "0 auto", padding: "1.5rem" }}>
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
            Bulk Paper Feeder
          </h1>
          <p style={{ color: "#6b7280", margin: "0.3rem 0 0" }}>
            Populate papers for all departments, years, and semesters based on
            Periyar University curriculum. (BSC.CS Year 1 Odd semester is already completed and
            will be skipped)
          </p>
        </header>

        <div
          style={{
            padding: "1.5rem",
            backgroundColor: "#f0f9ff",
            borderRadius: "12px",
            marginBottom: "2rem",
            border: "2px solid #0ea5e9",
          }}
        >
          <h3 style={{ marginTop: 0, color: "#0369a1" }}>
            📋 Papers to be Fed:
          </h3>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))", gap: "1rem", marginTop: "1rem" }}>
            {Object.keys(standardPapers).map((dept) => (
              <div key={dept} style={{ marginBottom: "1rem" }}>
                <strong style={{ color: "#0c4a6e" }}>{dept}:</strong>
                <ul style={{ margin: "0.5rem 0", paddingLeft: "1.5rem", fontSize: "0.9rem" }}>
                  {Object.keys(standardPapers[dept]).map((year) => (
                    <li key={year} style={{ marginBottom: "0.25rem" }}>
                      Year {year}: {standardPapers[dept][year].Odd.length} papers (Odd) +{" "}
                      {standardPapers[dept][year].Even.length} papers (Even)
                      {dept === "BSC.CS" && year === "1" && (
                        <span style={{ color: "#059669", fontWeight: "600" }}>
                          {" "}
                          (Odd ✓ done, Even available)
                        </span>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div style={{ textAlign: "center", marginBottom: "2rem" }}>
          <button
            onClick={handleBulkFeed}
            disabled={loading}
            style={{
              padding: "0.85rem 2rem",
              borderRadius: "0.8rem",
              border: "none",
              background: loading
                ? "#94a3b8"
                : "linear-gradient(135deg,#0ea5e9,#2563eb)",
              color: "white",
              fontWeight: 600,
              cursor: loading ? "not-allowed" : "pointer",
              fontSize: "1rem",
              boxShadow: "0 8px 18px rgba(37, 99, 235, 0.25)",
            }}
          >
            {loading ? "⏳ Feeding Papers..." : "🚀 Feed All Papers"}
          </button>
        </div>

        {status && (
          <div
            style={{
              padding: "1rem",
              borderRadius: "8px",
              backgroundColor: status.includes("✅") ? "#dcfce7" : "#fee2e2",
              color: status.includes("✅") ? "#166534" : "#991b1b",
              fontWeight: 600,
              textAlign: "center",
            }}
          >
            {status}
          </div>
        )}

        <div
          style={{
            marginTop: "2rem",
            padding: "1rem",
            backgroundColor: "#f9fafb",
            borderRadius: "12px",
          }}
        >
          <h4 style={{ marginTop: 0, color: "#374151" }}>
            Individual Paper Sets (Click to feed specific combination):
          </h4>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
              gap: "0.75rem",
              marginTop: "1rem",
            }}
          >
            {Object.keys(standardPapers).map((dept) =>
              Object.keys(standardPapers[dept]).map((year) =>
                ["Odd", "Even"].map((semester) => {
                  const key = `${dept}_${year}_${semester}`;
                  const existing = localStorage.getItem("timetablePapers");
                  const paperSets = existing ? JSON.parse(existing) : {};
                  const exists = !!paperSets[key];
                  
                  return (
                    <button
                      key={key}
                      onClick={() => handleFeedSpecific(dept, year, semester)}
                      disabled={exists || (dept === "BSC.CS" && year === "1" && semester === "Odd")}
                      style={{
                        padding: "0.6rem",
                        borderRadius: "8px",
                        border: "1px solid #d1d5db",
                        backgroundColor: exists
                          ? "#dcfce7"
                          : dept === "BSC.CS" && year === "1" && semester === "Odd"
                          ? "#f3f4f6"
                          : "white",
                        color: exists
                          ? "#166534"
                          : dept === "BSC.CS" && year === "1" && semester === "Odd"
                          ? "#9ca3af"
                          : "#111827",
                        fontWeight: 600,
                        cursor:
                          exists || (dept === "BSC.CS" && year === "1" && semester === "Odd")
                            ? "not-allowed"
                            : "pointer",
                        fontSize: "0.85rem",
                      }}
                    >
                      {dept} Y{year} {semester}
                      {exists && " ✓"}
                      {dept === "BSC.CS" && year === "1" && semester === "Odd" && " (Done)"}
                    </button>
                  );
                })
              )
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BulkPaperFeeder;

