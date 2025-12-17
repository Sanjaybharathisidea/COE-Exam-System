import React, { useEffect, useState } from "react";
import { LineChart, Line, CartesianGrid, XAxis, YAxis, Tooltip, Legend, BarChart, Bar, PieChart, Pie, Cell } from "recharts";

// Demo metric data
const COLLEGE_INFO = {
  name: "Arulmigu Arthanareeswarar Arts and Science College",
  students: 3200,
  faculty: 185,
  departments: 15,
  halls: 22,
  satisfaction: 84
};

// Example chart data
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

const COLORS = ['#8884d8', '#82ca9d', '#ffc658'];

function DashboardDisplay() {
  const [dateTime, setDateTime] = useState(new Date());
  useEffect(() => {
    const timer = setInterval(() => setDateTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{
      background: "#181c2b",
      borderRadius: "20px",
      boxShadow: "0 6px 32px #13122899",
      padding: "2rem 2vw",
      maxWidth: "1400px",
      margin: "auto",
      color: "#F4F5FA",
      width: "100%",
      boxSizing: "border-box",
      overflow: "hidden"
    }}>
      {/* Top Row: College info & Date/Time */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        marginBottom: "2rem",
        flexWrap: "wrap",
        gap: "1.5rem",
        width: "100%",
        overflow: "hidden"
      }}>
        <div style={{ flex: "1 1 300px", minWidth: "250px" }}>
          <h2 style={{ margin: 0, fontWeight: "700", fontSize: "1.8rem", color: "#fff", lineHeight: "1.2" }}>
            {COLLEGE_INFO.name}
          </h2>
          <div style={{ color: "#89a4e8", fontSize: "1.12rem", fontWeight: 500, margin: "0.3rem 0" }}>
            Welcome, Controller!
          </div>
          <div style={{ color: "#8694a7", fontSize: "1rem" }}>
            {dateTime.toLocaleDateString()} &nbsp; {dateTime.toLocaleTimeString()}
          </div>
        </div>
        <div style={{ display: "flex", gap: "1rem", flexWrap: "wrap", justifyContent: "center", flex: "1 1 auto" }}>
          <StatCard value={COLLEGE_INFO.students} label="Students" icon="🧑‍🎓" color="#9bdafb" />
          <StatCard value={COLLEGE_INFO.faculty} label="Faculty" icon="🧑‍🏫" color="#fed76a" />
          <StatCard value={COLLEGE_INFO.departments} label="Departments" icon="🏛️" color="#95f5ae" />
          <StatCard value={COLLEGE_INFO.halls} label="Exam Halls" icon="🏟️" color="#b3bbe8" />
        </div>
        <div style={{ 
          minWidth: "120px", 
          maxWidth: "140px", 
          flexShrink: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center"
        }}>
          <CircularProgress value={COLLEGE_INFO.satisfaction} color="#FF6A6A" />
          <span style={{ marginTop: "0.4rem", color: "#FF6A6A", fontWeight: "600", fontSize: "0.9rem", textAlign: "center" }}>
            Satisfaction
          </span>
        </div>
      </div>

      {/* Charts Row */}
      <div style={{
        display: "flex",
        gap: "2rem",
        marginTop: "2rem",
        flexWrap: "wrap"
      }}>
        {/* Line Chart */}
        <div style={{
          background: "#232946",
          padding: "1rem",
          borderRadius: "14px",
          boxShadow: "0 4px 14px #19162275",
          flex: 2,
          minWidth: "350px"
        }}>
          <h3 style={{ color: "#fff", fontSize: "1.2rem", marginBottom: "0.6rem" }}>Exams per Month</h3>
          <LineChart width={400} height={200} data={examData}>
            <Line type="monotone" dataKey="Exams" stroke="#00bdaa" strokeWidth={3}/>
            <CartesianGrid stroke="#22233a" />
            <XAxis dataKey="name" stroke="#89a4e8" />
            <YAxis stroke="#89a4e8" />
            <Tooltip />
            <Legend />
          </LineChart>
        </div>
        {/* Pie Chart */}
        <div style={{
          background: "#232946",
          padding: "1rem",
          borderRadius: "14px",
          boxShadow: "0 4px 14px #19162275",
          flex: 1,
          minWidth: "260px"
        }}>
          <h3 style={{ color: "#fff", fontSize: "1.2rem", marginBottom: "0.6rem" }}>Department Distribution</h3>
          <PieChart width={250} height={200}>
            <Pie
              data={departmentData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={65}
              fill="#8884d8"
              label
            >
              {departmentData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]}/>
              ))}
            </Pie>
            <Legend />
          </PieChart>
        </div>
      </div>
    </div>
  );
}

// Stat Card
function StatCard({ value, label, icon, color }) {
  return (
    <div style={{
      background: "#232946",
      padding: "0.9rem",
      borderRadius: "14px",
      minWidth: "95px",
      maxWidth: "110px",
      textAlign: "center",
      margin: "0 0.2rem",
      flex: "1 1 auto"
    }}>
      <div style={{ fontSize: "1.8rem" }}>{icon}</div>
      <div style={{ fontSize: "1.5rem", fontWeight: "700", color }}>{value}</div>
      <div style={{ fontSize: "0.9rem", color: "#e4e8f1", fontWeight: "500" }}>{label}</div>
    </div>
  );
}

// Circular Progress SVG
function CircularProgress({ value, size = 100, color = "#FF6A6A" }) {
  const r = size / 2 - 12;
  const circumference = 2 * Math.PI * r;
  const offset = circumference * (1 - value / 100);
  return (
    <svg width={size} height={size} style={{ display: "block" }}>
      <circle cx={size/2} cy={size/2} r={r} fill="#232946" stroke="#28243B" strokeWidth="12"/>
      <circle cx={size/2} cy={size/2} r={r} fill="none" stroke={color} strokeWidth="12"
              strokeDasharray={circumference} strokeDashoffset={offset} strokeLinecap="round"
              style={{transition: "stroke-dashoffset 0.5s"}}/>
      <text x="50%" y="55%" textAnchor="middle" fontWeight="bold" fontSize={size/4.5} fill={color}>
        {value}%
      </text>
    </svg>
  );
}

export default DashboardDisplay;
