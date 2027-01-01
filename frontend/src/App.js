import { useState } from "react";
import Dashboard from "./components/Dashboard";
import Students from "./components/Students";
import StudentProfile from "./components/StudentProfile";
import Attendance from "./components/Attendance";
import Reports from "./components/Reports";
import Faculty from "./components/Faculty";
import Subjects from "./components/Subjects";
import Assignment from "./components/Assignment";
import VerificationCenter from "./components/VerificationCenter";
import FloatingParticles from "./components/FloatingParticles";
import BackgroundEffects from "./components/BackgroundEffects";

const views = [
  { key: "dashboard", label: "Trust Dashboard", icon: "🛡️", Component: Dashboard },
  { key: "attendance", label: "Access Logs", icon: "📝", Component: Attendance },
  { key: "students", label: "Identity Registry", icon: "🆔", Component: Students },
  { key: "faculty", label: "Role Permissions", icon: "🔐", Component: Faculty },
  { key: "subjects", label: "Services", icon: "🏢", Component: Subjects },
  { key: "assignments", label: "Service Mapping", icon: "🔗", Component: Assignment },
  { key: "reports", label: "Analytics", icon: "📊", Component: Reports },
  { key: "verification", label: "Verification Center", icon: "🔎", Component: VerificationCenter }
];

export default function App() {
  const [view, setView] = useState(views[0]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const { Component } = view;

  function navigateTo(nextView) {
    setSelectedStudent(null);
    setView(nextView);
    window.scrollTo(0, 0);
  }

  return (
    <div className="portfolio-layout">
      <BackgroundEffects />
      <FloatingParticles />
      <nav className="portfolio-nav" aria-label="Platform">
        <p className="portfolio-brand">🛡️ Digital Identity Platform</p>
        {views.map((item) => (
          <button type="button" key={item.key} className="portfolio-nav-button"
            aria-current={view.key === item.key ? "page" : undefined}
            onClick={() => navigateTo(item)}>
            <span aria-hidden="true">{item.icon}</span> {item.label}
          </button>
        ))}
      </nav>
      <main className="portfolio-main">
        <div className="portfolio-banner">
          <span><strong>Portfolio demo</strong> · Fictional identities and simulated verification</span>
          <button type="button" className="btn btn-sm btn-outline-info"
            onClick={() => navigateTo(views.find((item) => item.key === "verification"))}>
            Try verification
          </button>
        </div>
        {selectedStudent
          ? <StudentProfile student={selectedStudent} onBack={() => setSelectedStudent(null)} />
          : <Component onViewProfile={setSelectedStudent} />}
      </main>
    </div>
  );
}
