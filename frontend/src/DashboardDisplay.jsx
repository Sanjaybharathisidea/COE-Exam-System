import React, { useEffect, useState } from "react";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, PieChart, Pie, Cell } from "recharts";

const COLLEGE_INFO = {
  name: "Arulmigu Arthanareeswarar Arts and Science College",
  students: 3200,
  faculty: 185,
  departments: 15,
  halls: 22,
  satisfaction: 84
};

const examData = [
  { name: "Jan", Exams: 12 },
  { name: "Feb", Exams: 20 },
  { name: "Mar", Exams: 18 },
  { name: "Apr", Exams: 14 },
  { name: "May", Exams: 25 },
  { name: "Jun", Exams: 20 },
  { name: "Jul", Exams: 22 },
  { name: "Aug", Exams: 17 },
  { name: "Sep", Exams: 19 },
  { name: "Oct", Exams: 15 },
  { name: "Nov", Exams: 10 },
  { name: "Dec", Exams: 16 }
];

const departmentData = [
  { name: "Science", value: 7 },
  { name: "Arts", value: 5 },
  { name: "Commerce", value: 3 }
];

const COLORS = ['#18372b', '#4f46e5', '#86b088'];

function DashboardDisplay() {
  const [dateTime, setDateTime] = useState(new Date());

  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div className="saas-dashboard-grid">
      {/* 🚀 1. Hero 3D SaaS Card */}
      <div className="hero-saas-card">
        <div>
          <div className="badge-pill-ai">
            ✨ AI-Powered Exam Governance
          </div>
          <h1 className="hero-saas-title">
            One Platform. <br />
            <span>Endless Possibilities.</span>
          </h1>
          <p className="hero-saas-desc">
            COE System integrates seating plans, faculty invigilation, automatic hall allocation, and student result analytics into one seamless controller workspace.
          </p>

          {/* KPI Metrics Row */}
          <div className="kpi-cards-row">
            <div className="kpi-card">
              <div className="kpi-label">Total Exams</div>
              <div className="kpi-value-wrap">
                <div className="kpi-value">128</div>
                <div className="kpi-growth">+24%</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">Completed</div>
              <div className="kpi-value-wrap">
                <div className="kpi-value">96</div>
                <div className="kpi-growth">+18%</div>
              </div>
            </div>

            <div className="kpi-card">
              <div className="kpi-label">In Progress</div>
              <div className="kpi-value-wrap">
                <div className="kpi-value">32</div>
                <div className="kpi-growth">+12%</div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Preview Card */}
        <div className="hero-preview-widget">
          {/* AI Assistant Widget */}
          <div className="widget-ai-assistant">
            <div className="ai-icon">🤖</div>
            <div>
              <div className="ai-text-title">AI Exam Assistant</div>
              <div className="ai-text-sub">What workflow can I assist you with today?</div>
            </div>
          </div>

          {/* Performance Gauge Card */}
          <div className="performance-gauge-card">
            <div>
              <div className="gauge-title">Governance Performance</div>
              <div className="gauge-sub">This week +16% efficiency</div>
            </div>
            <CircularProgress value={78} color="#18372b" />
          </div>

          {/* Live Date / Time Stamp */}
          <div style={{ background: "#ffffff", padding: "12px 16px", borderRadius: "16px", fontSize: "0.85rem", color: "#597365", fontWeight: "600", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <span>🕒 Live Server Time</span>
            <span>{dateTime.toLocaleTimeString()}</span>
          </div>
        </div>
      </div>

      {/* 📊 2. Recharts Analytics Row */}
      <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: "20px" }}>
        {/* Line Chart */}
        <div style={{ background: "#ffffff", padding: "24px", borderRadius: "24px", boxShadow: "0 20px 50px rgba(24, 55, 43, 0.08)", border: "1px solid rgba(210, 228, 211, 0.7)" }}>
          <h3 style={{ color: "#18372b", fontSize: "1.2rem", fontWeight: "800", marginBottom: "16px" }}>Monthly Exam Schedule</h3>
          <div style={{ width: "100%", height: "220px" }}>
            <LineChart width={480} height={200} data={examData}>
              <Line type="monotone" dataKey="Exams" stroke="#18372b" strokeWidth={3} />
              <CartesianGrid stroke="#eef4ee" />
              <XAxis dataKey="name" stroke="#597365" />
              <YAxis stroke="#597365" />
              <Tooltip />
              <Legend />
            </LineChart>
          </div>
        </div>

        {/* Pie Chart */}
        <div style={{ background: "#ffffff", padding: "24px", borderRadius: "24px", boxShadow: "0 20px 50px rgba(24, 55, 43, 0.08)", border: "1px solid rgba(210, 228, 211, 0.7)" }}>
          <h3 style={{ color: "#18372b", fontSize: "1.2rem", fontWeight: "800", marginBottom: "16px" }}>Department Distribution</h3>
          <PieChart width={240} height={200}>
            <Pie
              data={departmentData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={65}
              fill="#18372b"
              label
            >
              {departmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </div>
      </div>

      {/* ⚡ 3. 4-Column Feature Modules Grid */}
      <div className="features-saas-grid">
        <div className="feature-saas-card">
          <div className="feature-saas-icon">🗓️</div>
          <div className="feature-saas-title">Timetable Generator</div>
          <div className="feature-saas-desc">Auto-generate conflict-free timetables across all 15 departments.</div>
        </div>

        <div className="feature-saas-card">
          <div className="feature-saas-icon">🏛️</div>
          <div className="feature-saas-title">Hall Automation</div>
          <div className="feature-saas-desc">Instant seating matrix allocation for 22 exam halls.</div>
        </div>

        <div className="feature-saas-card">
          <div className="feature-saas-icon">📝</div>
          <div className="feature-saas-title">Paper Feeding</div>
          <div className="feature-saas-desc">Encrypted bulk question paper repository & verification.</div>
        </div>

        <div className="feature-saas-card">
          <div className="feature-saas-icon">📊</div>
          <div className="feature-saas-title">Analytics & Reports</div>
          <div className="feature-saas-desc">Real-time student evaluation and grade publishing metrics.</div>
        </div>
      </div>

      {/* 📈 4. Metrics Counter Bar */}
      <div className="metrics-counter-bar">
        <div className="metric-item">
          <div className="metric-icon">🚀</div>
          <div>
            <div className="metric-num">12K+</div>
            <div className="metric-lbl">Active Students</div>
          </div>
        </div>

        <div className="metric-item">
          <div className="metric-icon">✅</div>
          <div>
            <div className="metric-num">240K+</div>
            <div className="metric-lbl">Exams Processed</div>
          </div>
        </div>

        <div className="metric-item">
          <div className="metric-icon">⏱️</div>
          <div>
            <div className="metric-num">99.9%</div>
            <div className="metric-lbl">System Uptime</div>
          </div>
        </div>

        <div className="metric-item">
          <div className="metric-icon">⭐</div>
          <div>
            <div className="metric-num">4.9/5</div>
            <div className="metric-lbl">Governance Rating</div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Circular Progress SVG Gauge Component
function CircularProgress({ value, size = 70, color = "#18372b" }) {
  const r = size / 2 - 8;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - value / 100);
  return (
    <svg width={size} height={size} style={{ display: "block" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#eef4ee" strokeWidth="8" />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={r}
        fill="none"
        stroke={color}
        strokeWidth="8"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.5s ease" }}
      />
      <text
        x="50%"
        y="56%"
        textAnchor="middle"
        fontWeight="800"
        fontSize={size / 4}
        fill={color}
      >
        {value}%
      </text>
    </svg>
  );
}

export default DashboardDisplay;
