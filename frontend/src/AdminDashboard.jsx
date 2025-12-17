import React, { useState } from "react";
import DashboardDisplay from "./DashboardDisplay";
import TimetableGenerator from "./TimetableGenerator";
import PaperFeeding from "./PaperFeeding";
import BulkPaperFeeder from "./BulkPaperFeeder";
import AddStudents from "./AddStudents";
import HallAllocation from "./HallAllocation";
import FacultyAllocation from "./FacultyAllocation";
import SeatingAllocation from "./SeatingAllocation";

// Sidebar menu items
const menuItems = [
  { label: "Dashboard", key: "display" },
  { label: "Time Table Maker", key: "timetable" },
  { label: "Paper Feeding", key: "paperFeeding" },
  { label: "Bulk Paper Feeder", key: "bulkPaperFeeder" },
  { label: "Add Students", key: "addStudents" },
  { label: "Hall Allocation", key: "halls" },
  { label: "Faculty Allocation", key: "faculty" },
  { label: "Seating Allocation", key: "seating" },
  { label: "Student Allocation", key: "students" },
  { label: "Result Management", key: "results" },
];

function AdminDashboard() {
  const [activeKey, setActiveKey] = useState("display");

  return (
    <div
      style={{
        display: "flex",
        height: "100vh",
        fontFamily: "'Segoe UI', sans-serif",
      }}
    >
      {/* Sidebar */}
      <aside
        style={{
          width: "230px",
          backgroundColor: "#2c3e50",
          color: "#ecf0f1",
          display: "flex",
          flexDirection: "column",
          paddingTop: "2rem",
          boxShadow: "2px 0 6px rgba(0,0,0,0.2)",
        }}
      >
        <h2
          style={{
            textAlign: "center",
            marginBottom: "1.5rem",
            fontWeight: "bold",
            fontSize: "1.3rem",
            letterSpacing: "0.5px",
          }}
        >
          COE Dashboard
        </h2>
        {menuItems.map((item) => (
          <div
            key={item.key}
            onClick={() => setActiveKey(item.key)}
            style={{
              padding: "1rem 1.2rem",
              cursor: "pointer",
              backgroundColor:
                activeKey === item.key ? "#34495e" : "transparent",
              borderLeft:
                activeKey === item.key ? "4px solid #27ae60" : "4px solid transparent",
              fontWeight: activeKey === item.key ? "bold" : "normal",
              transition: "0.3s",
            }}
          >
            {item.label}
          </div>
        ))}
      </aside>

      {/* Main content area */}
      <main
        style={{
          flex: 1,
          padding: "2rem",
          backgroundColor: "#f5f6fa",
          overflowY: "auto",
        }}
      >
        {activeKey === "display" && <DashboardDisplay />}
        {activeKey === "timetable" && <TimetableGenerator />}
        {activeKey === "paperFeeding" && <PaperFeeding />}
        {activeKey === "bulkPaperFeeder" && <BulkPaperFeeder />}
        {activeKey === "addStudents" && <AddStudents />}
        {activeKey === "halls" && <HallAllocation />}
        {activeKey === "faculty" && <FacultyAllocation />}
        {activeKey === "seating" && <SeatingAllocation />}
        {activeKey === "students" && <Placeholder title="Student Allocation" />}
        {activeKey === "results" && <Placeholder title="Result Management" />}
      </main>
    </div>
  );
}

// Placeholder Components
function Placeholder({ title }) {
  return (
    <div
      style={{
        padding: "3rem",
        textAlign: "center",
        fontSize: "1.2rem",
        color: "#555",
        background: "white",
        borderRadius: "12px",
        boxShadow: "0 2px 6px rgba(0,0,0,0.1)",
      }}
    >
      <h2>{title} - Coming Soon...</h2>
    </div>
  );
}

export default AdminDashboard;
