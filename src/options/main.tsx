import { StrictMode, useEffect, useState, type FormEvent } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";
import { defaultProfile, type StudentProfile } from "../lib/profile";
import { loadProfile, saveProfile } from "../lib/storage";

function ProfilePage() {
  const [profile, setProfile] = useState<StudentProfile>(defaultProfile);
  const [skillsText, setSkillsText] = useState(defaultProfile.skills.join(", "));
  const [status, setStatus] = useState("");

  useEffect(() => {
    loadProfile().then((saved) => {
      setProfile(saved);
      setSkillsText(saved.skills.join(", "));
    });
  }, []);

  function updateField<K extends keyof StudentProfile>(
    field: K,
    value: StudentProfile[K],
  ) {
    setProfile((current) => ({ ...current, [field]: value }));
    setStatus("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const nextProfile: StudentProfile = {
      ...profile,
      name: profile.name.trim(),
      college: profile.college.trim(),
      branch: profile.branch.trim().toUpperCase(),
      skills: skillsText
        .split(",")
        .map((skill) => skill.trim())
        .filter(Boolean),
    };

    await saveProfile(nextProfile);
    setProfile(nextProfile);
    setSkillsText(nextProfile.skills.join(", "));
    setStatus("Profile saved on this device.");
  }

  return (
    <main className="page-shell">
      <header className="page-head">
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
        <div>
          <p className="brand">InternClip</p>
          <h1>Your profile</h1>
          <p className="page-sub">
            Used to check eligibility and skill match. Stored only in this browser.
          </p>
        </div>
      </header>

      <form className="profile-form" onSubmit={handleSubmit}>
        <section className="card form-card">
          <h2>Student details</h2>
          <div className="form-grid">
            <label className="field field-wide">
              <span>Name</span>
              <input
                value={profile.name}
                onChange={(event) => updateField("name", event.target.value)}
                required
              />
            </label>
            <label className="field field-wide">
              <span>College</span>
              <input
                value={profile.college}
                onChange={(event) => updateField("college", event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Branch</span>
              <input
                value={profile.branch}
                onChange={(event) => updateField("branch", event.target.value)}
                required
              />
            </label>
            <label className="field">
              <span>Graduation year</span>
              <input
                type="number"
                min="2024"
                max="2035"
                value={profile.graduationYear}
                onChange={(event) =>
                  updateField("graduationYear", Number(event.target.value))
                }
                required
              />
            </label>
            <label className="field">
              <span>Current year</span>
              <select
                value={profile.currentYear}
                onChange={(event) =>
                  updateField("currentYear", Number(event.target.value))
                }
              >
                <option value={1}>1st year</option>
                <option value={2}>2nd year</option>
                <option value={3}>3rd year</option>
                <option value={4}>4th year</option>
              </select>
            </label>
            <label className="field">
              <span>CGPA</span>
              <input
                type="number"
                min="0"
                max="10"
                step="0.01"
                value={profile.cgpa}
                onChange={(event) =>
                  updateField("cgpa", Number(event.target.value))
                }
                required
              />
            </label>
          </div>
        </section>

        <section className="card form-card">
          <h2>Your skills</h2>
          <label className="field">
            <span>Separate skills with commas</span>
            <textarea
              rows={4}
              value={skillsText}
              onChange={(event) => {
                setSkillsText(event.target.value);
                setStatus("");
              }}
            />
          </label>
          <div className="chip-row">
            {skillsText
              .split(",")
              .map((skill) => skill.trim())
              .filter(Boolean)
              .map((skill) => (
                <span className="chip chip-matched" key={skill}>
                  {skill}
                </span>
              ))}
          </div>
        </section>

        <div className="form-actions">
          <button className="button button-primary" type="submit">
            Save profile
          </button>
          {status ? <p className="save-status">{status}</p> : null}
        </div>
      </form>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ProfilePage />
  </StrictMode>,
);
