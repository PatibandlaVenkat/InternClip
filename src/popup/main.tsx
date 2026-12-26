import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";

const sampleInternship = {
  role: "React Native Developer Intern",
  company: "NovaTech",
  portal: "Internshala",
  location: "Remote",
  stipend: "₹25,000/month",
  duration: "6 months",
  deadline: "Closes in 6 days",
};

const eligibilityChecks = [
  { label: "Batch", requirement: "2028", status: "Match" },
  { label: "CGPA", requirement: "7.5+", status: "Match" },
  { label: "Branch", requirement: "CSE", status: "Match" },
];

const matchedSkills = ["React Native", "TypeScript", "JavaScript", "REST APIs"];
const missingSkills = ["Redux", "Testing"];

function Logo() {
  return (
    <div className="logo" aria-hidden="true">
      <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M6 3h12v18l-6-4.5L6 21z" />
      </svg>
    </div>
  );
}

function openProfile() {
  if (typeof chrome !== "undefined" && chrome.runtime?.openOptionsPage) {
    chrome.runtime.openOptionsPage();
    return;
  }
  window.open("/options.html", "_blank");
}

function Popup() {
  return (
    <main className="popup-shell">
      <header className="head">
        <Logo />
        <span className="brand">InternClip</span>
        <span className="portal-badge">{sampleInternship.portal}</span>
        <button className="profile-button" type="button" onClick={openProfile}>
          Profile
        </button>
      </header>

      <section className="popup-body">
        <div className="role-block">
          <h1 className="role-title">{sampleInternship.role}</h1>
          <p className="role-sub">
            {sampleInternship.company} · {sampleInternship.location}
          </p>
          <div className="meta-row">
            <span>{sampleInternship.stipend}</span>
            <span>{sampleInternship.duration}</span>
            <span className="deadline">{sampleInternship.deadline}</span>
          </div>
        </div>

        <section className="card eligibility-card" aria-label="Eligibility">
          <div className="card-head">
            <h2>You are eligible</h2>
            <span className="status-pill status-success">3/3 match</span>
          </div>
          <ul className="check-list">
            {eligibilityChecks.map((check) => (
              <li key={check.label}>
                <span className="check-icon" aria-hidden="true">✓</span>
                <span className="check-label">{check.label}</span>
                <span className="check-value">{check.requirement}</span>
                <span className="check-status">{check.status}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card" aria-label="Skill match">
          <div className="card-head">
            <h2>Skill match</h2>
            <span className="match-score">67%</span>
          </div>
          <div className="match-bar" aria-hidden="true">
            <span style={{ width: "67%" }} />
          </div>
          <p className="skill-group-label">You have</p>
          <div className="chip-row">
            {matchedSkills.map((skill) => (
              <span className="chip chip-matched" key={skill}>{skill}</span>
            ))}
          </div>
          <p className="skill-group-label">Missing</p>
          <div className="chip-row">
            {missingSkills.map((skill) => (
              <span className="chip chip-missing" key={skill}>{skill}</span>
            ))}
          </div>
        </section>

        <div className="actions">
          <button className="button button-primary" type="button">
            Save internship
          </button>
          <button className="button button-secondary" type="button">
            Mark applied
          </button>
        </div>

        <p className="foot">Day 3 build — profile page with local storage</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Popup />
  </StrictMode>,
);
