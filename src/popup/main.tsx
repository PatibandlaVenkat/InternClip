import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "../styles.css";

// Day 1: placeholder popup. Real UI arrives on Day 2.
function Popup() {
  return (
    <main className="popup-shell">
      <header className="head">
        <div className="logo" aria-hidden="true">
          <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#fff" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
            <path d="M6 3h12v18l-6-4.5L6 21z" />
          </svg>
        </div>
        <span className="brand">InternClip</span>
      </header>
      <section className="popup-body">
        <h1 className="role-title">Save internships in one click</h1>
        <p className="role-sub">
          Check your eligibility and skill match before you apply, and never
          miss a deadline.
        </p>
        <p className="foot">Day 1 build — popup shell</p>
      </section>
    </main>
  );
}

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <Popup />
  </StrictMode>,
);
