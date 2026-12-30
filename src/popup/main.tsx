import { StrictMode, useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import {
  extractFromActiveTab,
  sampleInternship,
  type ExtractedInternship,
} from "../lib/extract";
import { checkEligibility } from "../lib/eligibility";
import { defaultProfile, type StudentProfile } from "../lib/profile";
import { loadProfile } from "../lib/storage";
import { matchSkills } from "../lib/skills";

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
  const [internship, setInternship] =
    useState<ExtractedInternship>(sampleInternship);
  const [status, setStatus] = useState("Reading this page…");
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile);
  const eligibility = useMemo(
    () => checkEligibility(internship.pageText, profile),
    [internship.pageText, profile],
  );
  const skillMatch = useMemo(
    () => matchSkills(internship.pageText, profile.skills),
    [internship.pageText, profile.skills],
  );

  useEffect(() => {
    loadProfile().then(setProfile).catch(() => undefined);
    extractFromActiveTab()
      .then((extracted) => {
        setInternship(extracted);
        setStatus(
          extracted.portal === "Sample"
            ? "Sample data — open an internship page and reopen InternClip."
            : "Detected on this page. Edit anything that looks wrong.",
        );
      })
      .catch(() => {
        setStatus("Could not read this page. Edit the fields manually.");
      });
  }, []);

  function updateField<K extends keyof ExtractedInternship>(
    field: K,
    value: ExtractedInternship[K],
  ) {
    setInternship((current) => ({ ...current, [field]: value }));
  }

  return (
    <main className="popup-shell">
      <header className="head">
        <Logo />
        <span className="brand">InternClip</span>
        <span className="portal-badge">{internship.portal}</span>
        <button className="profile-button" type="button" onClick={openProfile}>
          Profile
        </button>
      </header>

      <section className="popup-body">
        <p className="detect-status">{status}</p>

        <div className="edit-grid">
          <label className="field field-wide">
            <span>Role</span>
            <input
              value={internship.role}
              onChange={(event) => updateField("role", event.target.value)}
            />
          </label>
          <label className="field">
            <span>Company</span>
            <input
              value={internship.company}
              onChange={(event) => updateField("company", event.target.value)}
            />
          </label>
          <label className="field">
            <span>Location</span>
            <input
              value={internship.location}
              onChange={(event) => updateField("location", event.target.value)}
            />
          </label>
          <label className="field">
            <span>Stipend</span>
            <input
              value={internship.stipend}
              onChange={(event) => updateField("stipend", event.target.value)}
            />
          </label>
          <label className="field">
            <span>Duration</span>
            <input
              value={internship.duration}
              onChange={(event) => updateField("duration", event.target.value)}
            />
          </label>
          <label className="field field-wide">
            <span>Deadline</span>
            <input
              value={internship.deadline}
              onChange={(event) => updateField("deadline", event.target.value)}
            />
          </label>
        </div>

        <section className="card eligibility-card" aria-label="Eligibility">
          <div className="card-head">
            <h2>{eligibility.headline}</h2>
            <span
              className={
                eligibility.verdict === "eligible"
                  ? "status-pill status-success"
                  : eligibility.verdict === "not-eligible"
                    ? "status-pill status-error"
                    : "status-pill"
              }
            >
              {eligibility.known
                ? `${eligibility.matched}/${eligibility.known} match`
                : "Check posting"}
            </span>
          </div>
          <ul className="check-list">
            {eligibility.checks.map((check) => (
              <li key={check.label}>
                <span
                  className={`check-icon check-${check.status}`}
                  aria-hidden="true"
                >
                  {check.status === "match"
                    ? "✓"
                    : check.status === "mismatch"
                      ? "×"
                      : "?"}
                </span>
                <span className="check-label">{check.label}</span>
                <span className="check-value">{check.requirement}</span>
                <span className="check-status">Yours {check.yours}</span>
              </li>
            ))}
          </ul>
        </section>

        <section className="card" aria-label="Skill match">
          <div className="card-head">
            <h2>Skill match</h2>
            <span className="match-score">
              {skillMatch.score === null ? "No skills listed" : `${skillMatch.score}%`}
            </span>
          </div>
          <div className="match-bar" aria-hidden="true">
            <span style={{ width: `${skillMatch.score ?? 0}%` }} />
          </div>
          {skillMatch.required.length ? (
            <>
              <p className="skill-group-label">You have</p>
              <div className="chip-row">
                {skillMatch.matched.length ? (
                  skillMatch.matched.map((skill) => (
                    <span className="chip chip-matched" key={skill}>{skill}</span>
                  ))
                ) : (
                  <span className="skill-empty">None of the listed skills yet</span>
                )}
              </div>
              <p className="skill-group-label">Missing</p>
              <div className="chip-row">
                {skillMatch.missing.length ? (
                  skillMatch.missing.map((skill) => (
                    <span className="chip chip-missing" key={skill}>{skill}</span>
                  ))
                ) : (
                  <span className="skill-empty">Nothing missing</span>
                )}
              </div>
            </>
          ) : (
            <p className="skill-empty">
              This posting does not list recognised skills.
            </p>
          )}
        </section>

        <div className="actions">
          <button className="button button-primary" type="button">
            Save internship
          </button>
          <button className="button button-secondary" type="button">
            Mark applied
          </button>
        </div>

        <p className="foot">Day 7 build — real skill matching</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Popup />
  </StrictMode>,
);
