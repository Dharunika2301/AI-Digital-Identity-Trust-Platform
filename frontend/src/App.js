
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
import BackgroundEffects from "./components/BackgroundEffects";

function App() {

  const [loggedIn, setLoggedIn] = useState(
    localStorage.getItem("loggedIn") === "true"
  );

  const [page, setPage] = useState("dashboard");

  const [selectedStudent, setSelectedStudent] = useState(null);


  // =====================================================
  // NAVIGATION FUNCTION
  // =====================================================

  const navigateTo = (nextPage) => {

    // Clear the previously selected student profile.
    setSelectedStudent(null);

    // Navigate to the requested page.
    setPage(nextPage);

  };


  // =====================================================
  // LOGIN
  // =====================================================

  if (!loggedIn) {

    return (
      <Login
        onLogin={() => {

          localStorage.setItem("loggedIn", "true");

          setLoggedIn(true);

        }}
      />
    );

  }


  // =====================================================
  // MAIN APPLICATION
  // =====================================================

  return (

    <div
      style={{
        display: "flex",
        minHeight: "100vh"
      }}
    >

      <BackgroundEffects />

      <FloatingParticles />


      {/* =================================================
          SIDEBAR
      ================================================= */}

      <div
        style={{

          position: "fixed",

          top: 0,

          left: 0,

          width: "250px",

          height: "100vh",

          overflowY: "auto",

          background: "rgba(15,23,42,0.95)",

          backdropFilter: "blur(15px)",

          borderRight: "1px solid rgba(255,255,255,0.1)",

          color: "white",

          padding: "20px",

          display: "flex",

          flexDirection: "column",

          alignItems: "center",

          zIndex: 1000,

          boxShadow: "2px 0 20px rgba(0,0,0,0.4)"

        }}
      >

        <h2
          style={{
            textAlign: "center",
            marginBottom: "30px"
          }}
        >
          🛡️ Digital Identity Platform
        </h2>


        {/* Dashboard */}

        <button
          onClick={() => navigateTo("dashboard")}
          style={buttonStyle}
        >
          🛡️ Trust Dashboard
        </button>


        {/* Attendance */}

        <button
          onClick={() => navigateTo("attendance")}
          style={buttonStyle}
        >
          📝 Access Logs
        </button>


        {/* Students */}

        <button
          onClick={() => navigateTo("students")}
          style={buttonStyle}
        >
          🆔 Identity Registry
        </button>


        {/* Faculty */}

        <button
          onClick={() => navigateTo("faculty")}
          style={buttonStyle}
        >
          👥 Roles & Permissions
        </button>


        {/* Subjects */}

        <button
          onClick={() => navigateTo("subjects")}
          style={buttonStyle}
        >
          🏢 Services
        </button>


        {/* Assignments */}

        <button
          onClick={() => navigateTo("assignments")}
          style={buttonStyle}
        >
          🔗 Service Mapping
        </button>


        {/* Reports */}

        <button
          onClick={() => navigateTo("reports")}
          style={buttonStyle}
        >
          📊 Analytics
        </button>


        {/* Verification Center */}

        <button
          onClick={() => navigateTo("verification")}
          style={buttonStyle}
        >
          🔎 Verification Center
        </button>


        {/* Logout */}

        <button
          onClick={() => {

            localStorage.removeItem("loggedIn");

            setSelectedStudent(null);

            setLoggedIn(false);

          }}
          style={{
            ...buttonStyle,

            backgroundColor: "#e53935",

            color: "white",

            marginTop: "auto"
          }}
        >
          🚪 Logout
        </button>

      </div>


      {/* =================================================
          MAIN CONTENT
      ================================================= */}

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
            onBack={() => setSelectedStudent(null)}
          />

        ) : (

          <>

            {page === "dashboard" && (
              <Dashboard />
            )}


            {page === "students" && (

              <Students
                onViewProfile={setSelectedStudent}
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


// =========================================================
// SIDEBAR BUTTON STYLE
// =========================================================

const buttonStyle = {

  width: "100%",

  padding: "12px",

  marginBottom: "15px",

  border: "none",

  borderRadius: "8px",

  cursor: "pointer",

  fontSize: "16px"

};


export default App;
