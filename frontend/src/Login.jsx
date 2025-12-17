import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";
const roles = [
  { label: "Student", value: "student" },
  { label: "Faculty", value: "faculty" },
  { label: "COE Admin", value: "admin" },
];

const REMEMBER_KEY = "aaascLoginRemember";

function Login({ onLoginRole }) {
  const [selectedRole, setSelectedRole] = useState("student");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [remember, setRemember] = useState(false);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();

  useEffect(() => {
    try {
      const stored = localStorage.getItem(REMEMBER_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (parsed?.remember) {
          setRemember(true);
          if (parsed.role) setSelectedRole(parsed.role);
          if (parsed.username) setUsername(parsed.username);
        }
      }
    } catch (error) {
      console.warn("Failed to parse remembered login:", error);
    }
  }, []);

  useEffect(() => {
    if (remember) {
      const payload = {
        remember: true,
        role: selectedRole,
        username,
        persistedAt: new Date().toISOString(),
      };
      localStorage.setItem(REMEMBER_KEY, JSON.stringify(payload));
    } else {
      localStorage.removeItem(REMEMBER_KEY);
    }
  }, [remember, selectedRole, username]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    const sanitizedUsername = username.trim();
    const sanitizedPassword = password.trim();

    if (!sanitizedUsername || !sanitizedPassword) {
      setLoading(false);
      setError("Username and password are required.");
      return;
    }

    const normalizedUsername =
      selectedRole === "student" ? sanitizedUsername.toLowerCase() : sanitizedUsername;

    try {
      const response = await fetch(`${API_BASE_URL}/api/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username: normalizedUsername, password: sanitizedPassword, role: selectedRole }),
      });

      const data = await response.json();
      setLoading(false);

      if (response.ok) {
        if (data.role === "faculty" && data.faculty) {
          localStorage.setItem("facultyProfile", JSON.stringify(data.faculty));
        }
        if (data.role === "student" && data.student) {
          localStorage.setItem("studentProfile", JSON.stringify(data.student));
        }
        onLoginRole(data.role);
        if (data.role === "student") navigate("/student");
        else if (data.role === "faculty") navigate("/faculty");
        else if (data.role === "admin") navigate("/admin");
      } else {
        const fallbackError = data.error || "Invalid login credentials";
        if (selectedRole === "student" && (data.error || "").toLowerCase().includes("invalid student")) {
          setError(
            "Invalid student credentials. Ensure the faculty dashboard shows the account as Synced and try again."
          );
        } else {
          setError(fallbackError);
        }
      }
    } catch (err) {
      setLoading(false);
      setError("Server unreachable. Make sure backend is running.");
    }
  };

  // Neumorphic shared style
  const neumorphicStyle = {
    background: "#e0e5ec",
    borderRadius: "16px",
    boxShadow: "8px 8px 16px #a3b1c6, -8px -8px 16px #ffffff",
    transition: "all 0.2s ease-in-out",
    cursor: "pointer",
  };

  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        background: "#bcbcbc",
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <div
        style={{
          background: "#d7dee6",
          borderRadius: "24px",
          boxShadow: "inset 12px 12px 30px #bec9d7, inset -12px -12px 30px #ffffff",
          maxWidth: "860px",
          width: "100%",
          minHeight: "560px",
          display: "flex",
          overflow: "hidden",
          padding: "48px 64px",
          boxSizing: "border-box",
        }}
      >
        {/* Left form */}
        <div
          style={{
            flex: 1,
            display: "flex",
            flexDirection: "column",
            justifyContent: "center",
          }}
        >
          <h1
            style={{
              fontWeight: 700,
              fontSize: "2.5rem",
              marginBottom: "40px",
              color: "#30475e",
              textAlign: "center",
              textShadow: "1px 1px 2px #bec9d7",
            }}
          >
            Log in
          </h1>

          {error && (
            <div
              style={{
                color: "red",
                fontWeight: 600,
                marginBottom: "20px",
                textAlign: "center",
              }}
            >
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit}>
            {/* Role Selector */}
            <div style={{ display: "flex", justifyContent: "space-between", gap: "20px", marginBottom: "40px" }}>
              {roles.map((role) => (
                <div
                  key={role.value}
                  onClick={() => setSelectedRole(role.value)}
                  style={{
                    ...neumorphicStyle,
                    flex: 1,
                    padding: "18px 0",
                    textAlign: "center",
                    fontWeight: selectedRole === role.value ? 700 : 500,
                    color: selectedRole === role.value ? "#2c3e50" : "#7b8a99",
                    boxShadow:
                      selectedRole === role.value
                        ? "inset 6px 6px 12px #bbc9da, inset -6px -6px 12px #ffffff"
                        : neumorphicStyle.boxShadow,
                    transform: selectedRole === role.value ? "translateY(-2px)" : "none",
                    userSelect: "none",
                  }}
                >
                  {role.label}
                </div>
              ))}
            </div>

            {/* Username Input */}
            <div style={{ ...neumorphicStyle, display: "flex", alignItems: "center", padding: "14px 20px", marginBottom: "32px" }}>
              <span style={{ marginRight: "16px", color: "#7b8a99" }}>
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="4" stroke="#7b8a99" strokeWidth="2" />
                  <path d="M4 20c0-4 8-4 8-4s8 0 8 4" stroke="#7b8a99" strokeWidth="2" />
                </svg>
              </span>
              <input
                type="text"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                style={{ border: "none", background: "transparent", outline: "none", fontSize: "1.2rem", color: "#34495e", width: "100%", fontWeight: 600 }}
                required
              />
            </div>

            {/* Password Input */}
            <div style={{ ...neumorphicStyle, display: "flex", alignItems: "center", padding: "14px 20px", marginBottom: "30px" }}>
              <span style={{ marginRight: "16px", color: "#7b8a99" }}>
                <svg width="21" height="24" fill="none" viewBox="0 0 24 24">
                  <rect x="7" y="11" width="10" height="7" rx="2" stroke="#7b8a99" strokeWidth="2" />
                  <path d="M12 14v4" stroke="#7b8a99" strokeWidth="2" strokeLinecap="round" />
                  <rect x="9" y="7" width="6" height="5" rx="2" stroke="#7b8a99" strokeWidth="2" />
                </svg>
              </span>
              <input
                type="password"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                style={{ border: "none", background: "transparent", outline: "none", fontSize: "1.2rem", color: "#34495e", width: "100%", fontWeight: 600 }}
                required
              />
            </div>

            {/* Remember Me */}
            <label
              style={{
                display: "flex",
                alignItems: "center",
                gap: "12px",
                marginBottom: "40px",
                color: "#4caf50",
                fontWeight: 600,
                cursor: "pointer",
                userSelect: "none",
              }}
            >
              <input
                type="checkbox"
                checked={remember}
                onChange={(e) => setRemember(e.target.checked)}
                style={{ width: "18px", height: "18px", accentColor: "#4caf50", cursor: "pointer" }}
              />
              Remember me
            </label>

            {/* Login Button */}
            <button
              type="submit"
              disabled={loading}
              style={{
                width: "100%",
                padding: "16px 0",
                borderRadius: "24px",
                border: "none",
                background: "#d7dee6",
                boxShadow: "8px 8px 16px #a3b1c6, -8px -8px 16px #ffffff",
                fontWeight: 700,
                fontSize: "1.3rem",
                color: "#2c3e50",
                cursor: loading ? "not-allowed" : "pointer",
                transition: "all 0.2s ease-in-out",
                opacity: loading ? 0.7 : 1,
              }}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
        </div>

        {/* Right image */}
        <div
          style={{
            flex: 1,
            minHeight: "560px",
            background:
              "url('https://images.unsplash.com/photo-1506744038136-46273834b3fb?auto=format&fit=crop&w=650&q=80') center center / cover no-repeat",
            borderRadius: "24px",
            marginLeft: "32px",
          }}
        ></div>
      </div>
    </div>
  );
}

export default Login;
