import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import clgLogo from './assets/CLG_LOGO.png';
import godImg from './assets/GOD.jpg';
import './Home.css';

// Hook to detect if element is visible in viewport
function useOnScreen(options) {
  const ref = useRef();
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) {
        setIsVisible(true);
        observer.unobserve(ref.current);
      }
    }, options);
    if (ref.current) observer.observe(ref.current);
    return () => {
      if (ref.current) observer.unobserve(ref.current);
    };
  }, [ref, options]);

  return [ref, isVisible];
}

function Home() {
  const navigate = useNavigate();
  const green = "#B1FF8B";
  const black = "#111212";
  const borderRadius = "18px";
  const cardShadow = "0 2px 16px rgba(44,62,80,0.10)";

  // Mouse movement effect on hero image
  const heroImgRef = useRef();

  useEffect(() => {
    const onMouseMove = (e) => {
      if (!heroImgRef.current) return;
      const { innerWidth, innerHeight } = window;
      const x = (e.clientX / innerWidth - 0.5) * 10; // less tilt for subtlety
      const y = (e.clientY / innerHeight - 0.5) * 10;
      heroImgRef.current.style.transform = `rotateX(${-y}deg) rotateY(${x}deg) scale(1.02)`;
      heroImgRef.current.style.transition = 'transform 0.1s ease-out';
    };
    window.addEventListener("mousemove", onMouseMove);
    return () => window.removeEventListener("mousemove", onMouseMove);
  }, []);

  const cards = [{
    title: "Exam Cell",
    bgColor: "#fff",
    textColor: black,
    content: "An Examination Cell is crucial for institutional academic governance, conducting timely internal and model assessments, and managing Periyar University Semester Examinations and results."
  }, {
    title: "Key Activities",
    bgColor: "#222",
    textColor: "#fff",
    content: (<ul style={{ paddingLeft: "1.1em", marginBottom: "0.3em" }}>
      <li>Exam scheduling, paper preparation, and invigilation</li>
      <li>Halls, seating, paper collection, result analysis</li>
      <li>Preventing malpractices and coaching tests</li>
      <li>Issue hall tickets, compliance, records</li>
      <li>Faculty/administration collaboration</li>
    </ul>)
  }, {
    title: "Internal Assessment & Semester Exams",
    bgColor: "#fff",
    textColor: black,
    content: "Organizes continuous internal assessments, model tests, and semester exams, ensuring timetable release, question security, attendance, and strict protocols."
  }, {
    title: "Coordinators",
    bgColor: green,
    textColor: black,
    content: <>
      Dr.S. Nalini,<br />Head & AP / Mathematics<br />
      Dr. P. Saravanan,<br />AP / English
    </>
  }];

  return (
    <div className="eduread-bg" style={{ fontFamily: "'Open Sans', Arial, sans-serif", background: "#f7faf9", color: black, minHeight: "100vh" }}>
      <style>{`
        @keyframes fadeSlideIn {
          from { opacity: 0; transform: translateY(40px); }
          to { opacity: 1; transform: translateY(0); }
        }
        @keyframes slideInRight {
          from { opacity: 0; transform: translateX(80px); }
          to { opacity: 1; transform: translateX(0); }
        }
      `}</style>

      {/* Header */}
      <header className="eduread-header">
        <div className="eduread-header-bar" style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: "center",
          gap: "2.3em",
          width: "100%",
          background: "#232323",
          padding: "1.2em 0 .3em 0"
        }}>
          <img ref={heroImgRef} src={godImg} alt="God" style={{
            width: "72px", height: "102px",
            borderRadius: "11px", objectFit: "cover", background: "#fff", border: "2px solid #FFC300"
          }} />
          <span style={{
            color: "#FFC300",
            fontWeight: "800",
            fontSize: "1.55rem",
            letterSpacing: "1px",
            textAlign: "center"
          }}>
            ARULMIGU ARTHANAREESWARAR ARTS & SCIENCE COLLEGE
          </span>
          <img src={clgLogo} alt="College Logo" style={{
            width: "72px", height: "102px",
            borderRadius: "11px", objectFit: "cover", background: "#fff", border: "2px solid #FFC300"
          }} />
        </div>
        <div style={{
          color: "#fff",
          background: "#232323",
          textAlign: "center",
          fontSize: "1.01rem",
          fontWeight: 500,
          padding: "0.38em 2em 0.94em 2em",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: "1.8em"
        }}>
          <span>
            Government of Tamil Nadu | Affiliated to Periyar University, Salem
            <br />
            Administered by Arulmigu Arthanareeswarar Temple, Tiruchengode
          </span>
          <button className="eduread-btn-yellow" style={{ marginLeft: "2em" }} onClick={() => navigate("/login")}>Login</button>
        </div>
      </header>

      {/* Hero */}
      <section className="eduread-hero" style={{ animation: "fadeSlideIn 2.5s ease forwards" }}>
        <div className="eduread-hero-overlay" />
        <div className="eduread-hero-content">
          <h2>Welcome to Exam Cell</h2>
          <h1>Controller of the Examination</h1>
          <p>“Examinations are not just a test of knowledge, but a celebration of learning and perseverance.”</p>
          <button className="eduread-btn-yellow" onClick={() => navigate("/login")}>Get Started</button>
        </div>
      </section>

      {/* Feature bar */}
      <section className="eduread-featurebar" style={{ animation: "fadeSlideIn 2.5s ease forwards" }}>
        <div className="eduread-featurebar-text" style={{ fontStyle: "italic", fontWeight: 500 }}>
          “The best way to predict your future is to create it.”<br />
          <span style={{ fontWeight: 700, fontStyle: "normal" }}>— Abraham Lincoln</span>
        </div>
        <div className="eduread-featurebar-cards">
          <div className="eduread-featurebar-card">
            <span role="img" aria-label="books">📚</span>
            <div>Learn. Earn. Yearn.</div>
          </div>
          <div className="eduread-featurebar-card">
            <span role="img" aria-label="writing">✍️</span>
            <div>Read. Lead. Succeed.</div>
          </div>
          <div className="eduread-featurebar-card">
            <span role="img" aria-label="target">🎯</span>
            <div>Plan. Scan. Win.</div>
          </div>
        </div>
      </section>

      {/* Info main cards */}
      <main className="eduread-main" style={{ animation: "fadeSlideIn 2.5s ease forwards" }}>
        <section className="eduread-info-row">
          <div className="eduread-info-left">
            <h2>Exam Cell</h2>
            <p>
              An Examination Cell is crucial for institutional academic governance, conducting timely internal and model assessments, and managing Periyar University Semester Examinations and results.
            </p>
            <button className="eduread-btn-yellow" onClick={() => navigate("/login")}>Read More</button>
          </div>
          <div className="eduread-info-right">
            <div className="eduread-eventbox">
              <h3>Key Activities</h3>
              <ul>
                <li>Exam scheduling, paper preparation, and invigilation</li>
                <li>Halls, seating, paper collection, result analysis</li>
                <li>Preventing malpractices and coaching tests</li>
                <li>Issue hall tickets, compliance, records</li>
                <li>Faculty/administration collaboration</li>
              </ul>
            </div>
          </div>
        </section>
        <section className="eduread-pair">
          <div className="eduread-pair-left">
            <h3>Internal Assessment & Semester Exams</h3>
            <p>
              Organizes continuous internal assessments, model tests, and semester exams, ensuring timetable release, question security, attendance, and strict protocols.
            </p>
            <button className="eduread-btn-black">Apply Now</button>
          </div>
          <div className="eduread-pair-right">
            <h3>Coordinators</h3>
            <p>
              Dr.S. Nalini, Head & AP / Mathematics<br />
              Dr. P. Saravanan, AP / English
            </p>
            <button className="eduread-btn-black">Contact</button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="eduread-footer" style={{ animation: "fadeSlideIn 2.5s ease forwards" }}>
        <span>
          © All Rights Reserved @ AAASC | Made by <a href="https://www.linkedin.com/in/sanjay-bharathi-m-85169928a/" target="_blank" rel="noopener noreferrer">M. Sanjay Bharathi</a>
        </span>
      </footer>
    </div>
  );
}

export default Home;
