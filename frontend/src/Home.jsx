import React from "react";
import { useNavigate } from "react-router-dom";
import clgLogo from "./assets/CLG_LOGO.png";
import godImg from "./assets/GOD.jpg";
import heroStudent from "./assets/hero_student_3d.png";
import studentAvatar from "./assets/student_avatar.png";
import facultyAvatar from "./assets/faculty_avatar.png";
import adminAvatar from "./assets/admin_avatar.png";
import mobilePreview from "./assets/mobile_preview.png";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  return (
    <div className="home-container">
      {/* 🏛️ Top College Identity Banner */}
      <header className="brand-header">
        <div className="brand-header-content">
          <div className="brand-logos-title">
            <img src={godImg} alt="Deity" className="college-logo-img" />
            <div>
              <div className="college-title-text">
                ARULMIGU ARTHANAREESWARAR ARTS & SCIENCE COLLEGE
              </div>
              <div className="college-sub-text">
                Government of Tamil Nadu | Affiliated to Periyar University, Salem | Administered by Arulmigu Arthanareeswarar Temple, Tiruchengode
              </div>
            </div>
          </div>
          <img src={clgLogo} alt="College Logo" className="college-logo-img" />
        </div>
      </header>

      {/* 🌿 Main Navigation */}
      <nav className="main-navbar">
        <div className="nav-brand">
          <span>COE Exam Portal</span>
          <span className="nav-brand-badge">Autonomous</span>
        </div>
        <ul className="nav-links">
          <li><a href="#hero">Overview</a></li>
          <li><a href="#features">Features</a></li>
          <li><a href="#portals">Portals</a></li>
          <li><a href="#mobile">Mobile App</a></li>
        </ul>
        <button className="btn-primary-dark" onClick={() => navigate("/login")}>
          Portal Login
        </button>
      </nav>

      {/* 🔮 Hero Section with 3D Floating Elements & Orbs */}
      <section className="hero-layout-grid" id="hero">
        {/* Left Side: 3D Floating Portrait & Orbiting Orbs */}
        <div className="hero-3d-wrapper">
          <div className="sage-backdrop-circle" />
          <img
            src={heroStudent}
            alt="COE Student 3D"
            className="hero-main-portrait"
          />

          {/* Floating Orbiting Orbs */}
          <div className="floating-orb orb-1" title="Hall Tickets">
            🎓
          </div>
          <div className="floating-orb orb-2" title="Exam Analytics">
            📊
          </div>
          <div className="floating-orb orb-3" title="Assessment">
            📝
          </div>
          <div className="floating-orb orb-4" title="Digital Results">
            💌
          </div>
        </div>

        {/* Right Side: Headline, Features, and Quick Widgets */}
        <div className="hero-text-content">
          <div className="hero-pill-badge">
            ✨ Premium Autonomous Examination System
          </div>
          <h1 className="hero-title-headline">
            Digitalizing Academic Excellence & Assessment
          </h1>
          <p className="hero-description">
            Streamlining Controller of Examinations governance with automated hall allocations, question paper generation, instant result publishing, and real-time student analytics.
          </p>

          {/* 3 Top Feature Cards */}
          <div className="feature-cards-grid" id="features">
            <div className="feature-3d-card" onClick={() => navigate("/login")}>
              <div className="feature-icon-wrapper">🎓</div>
              <div className="feature-card-title">Hands-on Projects</div>
            </div>

            <div className="feature-3d-card" onClick={() => navigate("/login")}>
              <div className="feature-icon-wrapper">⚙️</div>
              <div className="feature-card-title">Exam Automation</div>
            </div>

            <div className="feature-3d-card" onClick={() => navigate("/login")}>
              <div className="feature-icon-wrapper">💼</div>
              <div className="feature-card-title">Learning Analytics</div>
            </div>
          </div>

          {/* Skill Assessments Widget */}
          <div className="assessment-preview-card">
            <div className="assessment-user-info">
              <img
                src={studentAvatar}
                alt="Assessment User"
                className="assessment-user-avatar"
              />
              <div>
                <div style={{ fontWeight: 700, fontSize: "0.95rem", color: "#18372b" }}>
                  Skill & Exam Assessments
                </div>
                <div style={{ fontSize: "0.8rem", color: "#597365" }}>
                  Active Semester Evaluation & Seating Plan
                </div>
              </div>
            </div>
            <button className="btn-primary-dark" style={{ padding: "8px 18px", fontSize: "0.85rem" }} onClick={() => navigate("/login")}>
              Explore
            </button>
          </div>
        </div>
      </section>

      {/* 🚀 Bottom Grid Section: Portals + Mobile Showcase */}
      <section className="bottom-sections-grid">
        {/* Left Side: Featured Portals */}
        <div className="featured-portals-container" id="portals">
          <h2 className="section-title">Featured Portals</h2>
          <div className="portal-cards-row">
            {/* Student Card */}
            <div className="portal-role-card" onClick={() => navigate("/login")}>
              <img src={studentAvatar} alt="Student Portal" className="portal-avatar-img" />
              <div className="portal-role-name">Student Portal</div>
              <div className="portal-sub-label">Hall tickets & Results</div>
              <button className="portal-btn-sm">Access</button>
            </div>

            {/* Faculty Card */}
            <div className="portal-role-card" onClick={() => navigate("/login")}>
              <img src={facultyAvatar} alt="Faculty Portal" className="portal-avatar-img" />
              <div className="portal-role-name">Faculty Portal</div>
              <div className="portal-sub-label">Papers & Marks Entry</div>
              <button className="portal-btn-sm">Access</button>
            </div>

            {/* Admin Card */}
            <div className="portal-role-card" onClick={() => navigate("/login")}>
              <img src={adminAvatar} alt="Admin Portal" className="portal-avatar-img" />
              <div className="portal-role-name">COE Admin</div>
              <div className="portal-sub-label">Governance & Seating</div>
              <button className="portal-btn-sm">Access</button>
            </div>
          </div>
        </div>

        {/* Right Side: Mobile Showcase */}
        <div className="mobile-showcase-banner" id="mobile">
          <img
            src={mobilePreview}
            alt="Mobile App Preview"
            className="mobile-preview-image"
          />
        </div>
      </section>

      {/* 📄 Modern Footer */}
      <footer className="modern-footer">
        <div>
          © {new Date().getFullYear()} Controller of Examinations (COE) | Arulmigu Arthanareeswarar Arts & Science College
        </div>
        <div style={{ marginTop: "6px", fontSize: "0.82rem" }}>
          Designed with 3D Aesthetics by{" "}
          <a
            href="https://www.linkedin.com/in/sanjay-bharathi-m-85169928a/"
            target="_blank"
            rel="noopener noreferrer"
          >
            M. Sanjay Bharathi
          </a>
        </div>
      </footer>
    </div>
  );
}

export default Home;
