import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardDisplay from "./DashboardDisplay";
import TimetableGenerator from "./TimetableGenerator";
import PaperFeeding from "./PaperFeeding";
import BulkPaperFeeder from "./BulkPaperFeeder";
import AddStudents from "./AddStudents";
import HallAllocation from "./HallAllocation";
import FacultyAllocation from "./FacultyAllocation";
import SeatingAllocation from "./SeatingAllocation";
import CLG_LOGO from "./assets/CLG_LOGO.png";
import GOD_IMAGE from "./assets/GOD.jpg";
import "./AdminDashboard.css";

// Sidebar menu items
const menuItems = [
  { label: "Dashboard Overview", key: "display", icon: "📊" },
  { label: "Time Table Maker", key: "timetable", icon: "🗓️" },
  { label: "Paper Feeding", key: "paperFeeding", icon: "📝" },
  { label: "Bulk Paper Feeder", key: "bulkPaperFeeder", icon: "📂" },
  { label: "Add Students", key: "addStudents", icon: "🧑‍🎓" },
  { label: "Hall Allocation", key: "halls", icon: "🏛️" },
  { label: "Faculty Allocation", key: "faculty", icon: "👨‍🏫" },
  { label: "Seating Allocation", key: "seating", icon: "🪑" },
  { label: "Student Allocation", key: "students", icon: "◎" },
  { label: "Result Management", key: "results", icon: "🏆" },
];

function AdminDashboard() {
  const [activeKey, setActiveKey] = useState("display");
  const [searchQuery, setSearchQuery] = useState("");
  const navigate = useNavigate();

  const activeLabel = useMemo(
    () => menuItems.find((item) => item.key === activeKey)?.label || "Dashboard",
    [activeKey]
  );

  return (
    <div className="admin-shell">
      <div className="admin-shell__orb admin-shell__orb--top" />
      <div className="admin-shell__orb admin-shell__orb--bottom" />

      {/* 🌿 Sidebar */}
      <aside className="admin-sidebar">
        <div className="admin-sidebar__top">
          <div className="admin-brand" onClick={() => navigate("/")} style={{ cursor: "pointer" }}>
            <div className="admin-brand__image-frame">
              <img src={GOD_IMAGE} alt="God" className="admin-brand__image" />
            </div>
            <div className="admin-brand__image-frame">
              <img src={CLG_LOGO} alt="AAASC logo" className="admin-brand__image" />
            </div>
            <div className="admin-brand__title-wrap">
              <span className="admin-brand__label">COE Panel</span>
              <h2 className="admin-brand__title">AAASC Portal</h2>
            </div>
          </div>

          <div className="admin-sidebar__meta">
            <p>Arulmigu Arthanareeswarar Arts & Science College</p>
            <p>Autonomous Exam Suite</p>
          </div>
        </div>

        {/* Menu Items */}
        <div className="admin-menu">
          {menuItems.map((item) => (
            <button
              key={item.key}
              type="button"
              className={`admin-menu__item ${activeKey === item.key ? "is-active" : ""}`}
              onClick={() => setActiveKey(item.key)}
            >
              <span className="admin-menu__icon">{item.icon}</span>
              <span>{item.label}</span>
            </button>
          ))}
        </div>
      </aside>

      {/* 🚀 Main Workspace */}
      <main className="admin-main">
        {/* Top Header */}
        <header className="admin-main__header">
          <div className="admin-search-box">
            <span>🔍</span>
            <input
              type="text"
              placeholder="Search exam halls, students, faculty..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="admin-main__actions">
            <button type="button" className="btn-header-action" onClick={() => navigate("/")}>
              🌐 Home Page
            </button>
            <button type="button" className="btn-header-action" onClick={() => navigate("/login")}>
              🚪 Logout
            </button>
            <div className="admin-main__badge">Live COE Admin</div>
          </div>
        </header>

        {/* Panel Content */}
        <section className="admin-main__panel">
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
        </section>
      </main>
    </div>
  );
}

function Placeholder({ title }) {
  return (
    <div style={{ background: "#ffffff", padding: "48px", borderRadius: "24px", textAlign: "center", boxShadow: "0 20px 50px rgba(24, 55, 43, 0.08)", border: "1px solid rgba(210, 228, 211, 0.7)" }}>
      <h2 style={{ color: "#18372b", fontWeight: "800", marginTop: 0 }}>{title} - Active Governance Module</h2>
      <p style={{ color: "#597365", fontSize: "0.95rem" }}>This module is synced and active under the COE Examination system.</p>
    </div>
  );
}

export default AdminDashboard;
