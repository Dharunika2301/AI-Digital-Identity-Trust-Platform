import { useState } from "react";

import Dashboard from "./components/Dashboard";
import Students from "./components/Students";
import Login from "./components/Login";
import StudentProfile from "./components/StudentProfile";
import Attendance from "./components/Attendance";
import Reports from "./components/Reports";
import Faculty from "./components/Faculty";
import Subjects from "./components/Subjects";
import Assignment from "./components/Assignment";
import VerificationCenter from "./components/VerificationCenter";
import FloatingParticles from "./components/FloatingParticles";
import BackgroundEffects
from "./components/BackgroundEffects";
function App() {

  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("loggedIn") === "true"
  );

  const [page, setPage] = useState(
    "dashboard"
  );
  const [selectedStudent,
setSelectedStudent] =
useState(null);

  if (!loggedIn) {

    return (
      <Login
        onLogin={() => {

          localStorage.setItem(
            "loggedIn",
            "true"
          );

          setLoggedIn(true);

        }}
      />
    );
  }

  return (

    <div
      style={{
        display: "flex",
        minHeight: "100vh",
      }}
    > 
     <BackgroundEffects />
      <FloatingParticles />

      {/* Sidebar */}

      <div
        style={{
  position: "fixed",
  top: 0,
  left: 0,

  width: "250px",
  height: "100vh",

  overflowY: "auto",

  background:
    "rgba(15,23,42,0.95)",

  backdropFilter:
    "blur(15px)",

  borderRight:
    "1px solid rgba(255,255,255,0.1)",

  color: "white",

  padding: "20px",

  display: "flex",
  flexDirection: "column",
  alignItems: "center",

  zIndex: 1000,

  boxShadow:
    "2px 0 20px rgba(0,0,0,0.4)"
}}
      >

        <h2
          style={{
            textAlign: "center",
            marginBottom: "30px"
          }}
        >
          🛡 Digital Identity Platform
        </h2>
        <button
  onClick={() =>
    setPage("dashboard")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
  🛡 Trust Dashboard
</button>

        <button
  onClick={() =>
    setPage("attendance")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
  📝 Access Logs
</button>

        <button
          onClick={() =>
            setPage("students")
          }
          style={{
            width: "100%",
            padding: "12px",
            marginBottom: "15px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px"
          }}
        >
          🆔 Identity Registry
        </button>
        <button
  onClick={() =>
    setPage("faculty")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
  👥 Roles & Permissions
</button>
 <button
  onClick={() =>
    setPage("subjects")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
  🏢 Services
</button>


        <button
  onClick={() =>
    setPage("assignments")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
    🔗 Service Mapping

</button>
        <button
  onClick={() =>
    setPage("reports")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
  📊 Analytics
</button>
<button
  onClick={() =>
    setPage("verification")
  }
  style={{
    width: "100%",
    padding: "12px",
    marginBottom: "15px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    fontSize: "16px"
  }}
>
  🔍 Verification Center
</button>

        <button
          onClick={() => {

            localStorage.removeItem(
              "loggedIn"
            );

            setLoggedIn(false);

          }}
          style={{
            width: "100%",
            padding: "12px",
            border: "none",
            borderRadius: "8px",
            cursor: "pointer",
            fontSize: "16px",
            backgroundColor: "#e53935",
            color: "white"
          }}
        >
          🚪 Logout
        </button>

      </div>

      {/* Main Content */}

      <div
        style={{
          flex: 1,
           marginLeft: "260px",
          padding: "25px",
          minHeight: "100vh"
        }}
      >
      {selectedStudent ? (

  <StudentProfile
    student={selectedStudent}
    onBack={() =>
      setSelectedStudent(null)
    }
  />

) : (

  <>
    {page === "dashboard" && (
      <Dashboard />
    )}

    {page === "students" && (
      <Students
        onViewProfile={
          setSelectedStudent
        }
      />
      
    )}
    {page === "faculty" && (
  <Faculty />
)}
{page === "subjects" && (
  <Subjects />
)}
    {page === "reports" && (
  <Reports />
)}
{page === "verification" && (
  <VerificationCenter />
)}
    {page === "attendance" && (
  <Attendance />
)}
{page === "assignments" && (
  <Assignment />
)}
  </>

)}

      </div>

    </div>

  );
}

export default App;