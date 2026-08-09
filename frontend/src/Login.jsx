import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import loginIllustration from "./assets/login_3d_illustration.png";
import "./Login.css";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:5000";

const roles = [
  { label: "Student", value: "student", icon: "🎓" },
  { label: "Faculty", value: "faculty", icon: "👨‍🏫" },
  { label: "COE Admin", value: "admin", icon: "🛡️" },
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
        body: JSON.stringify({
          username: normalizedUsername,
          password: sanitizedPassword,
          role: selectedRole,
        }),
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
        if (
          selectedRole === "student" &&
          (data.error || "").toLowerCase().includes("invalid student")
        ) {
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

  return (
    <div className="login-page-wrapper">
      {/* Background Ambient Orbs */}
      <div className="bg-ambient-orb bg-orb-1" />
      <div className="bg-ambient-orb bg-orb-2" />

      {/* Main Login Card */}
      <div className="login-card-container">
        {/* Left Form Area */}
        <div className="login-form-area">
          <div className="login-brand-header" onClick={() => navigate("/")}>
            <div className="login-brand-icon">COE</div>
            <div className="login-brand-name">AAASC Exam System</div>
          </div>

          <h1 className="login-title-headline">Welcome Back</h1>
          <p className="login-sub-headline">
            Please select your portal role and enter your credentials to log in.
          </p>

          {error && <div className="login-error-alert">{error}</div>}

          <form onSubmit={handleSubmit}>
            {/* Role Selector Tabs */}
            <div className="login-role-selector">
              {roles.map((role) => (
                <button
                  key={role.value}
                  type="button"
                  className={`role-tab-btn ${
                    selectedRole === role.value ? "active" : ""
                  }`}
                  onClick={() => setSelectedRole(role.value)}
                >
                  <span>{role.icon}</span>
                  <span>{role.label}</span>
                </button>
              ))}
            </div>

            {/* Username Input */}
            <div className="input-group-3d">
              <span className="input-icon-prefix">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none">
                  <circle cx="12" cy="8" r="4" stroke="currentColor" strokeWidth="2" />
                  <path d="M4 20c0-4 8-4 8-4s8 0 8 4" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
              <input
                type="text"
                className="input-field-styled"
                placeholder="Username"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                required
              />
            </div>

            {/* Password Input */}
            <div className="input-group-3d">
              <span className="input-icon-prefix">
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24">
                  <rect x="7" y="11" width="10" height="7" rx="2" stroke="currentColor" strokeWidth="2" />
                  <path d="M12 14v4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                  <rect x="9" y="7" width="6" height="5" rx="2" stroke="currentColor" strokeWidth="2" />
                </svg>
              </span>
              <input
                type="password"
                className="input-field-styled"
                placeholder="Password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
              />
            </div>

            {/* Remember Me */}
            <div className="form-options-row">
              <label className="remember-checkbox-label">
                <input
                  type="checkbox"
                  checked={remember}
                  onChange={(e) => setRemember(e.target.checked)}
                />
                Remember me
              </label>
              <a href="#forgot" className="forgot-link" onClick={(e) => { e.preventDefault(); alert("Please contact your COE Admin to reset your password."); }}>
                Forgot Password?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="login-submit-btn"
              disabled={loading}
            >
              {loading ? "Logging in..." : "Log in"}
            </button>
          </form>
        </div>

        {/* Right Illustration Showcase */}
        <div className="login-illustration-area">
          <img
            src={loginIllustration}
            alt="3D Login Illustration"
            className="login-3d-img"
          />
        </div>
      </div>
    </div>
  );
}

export default Login;
