import { useState } from "react";
import API_URL from "../config/api";

function RegisterStudent() {

  const [name, setName] = useState("");
  const [department, setDepartment] = useState("CSE");
  const [studentClass, setStudentClass] = useState("III IT A");
  const [role, setRole] = useState("Student");

  const registerIdentity = () => {

    fetch(
      `${API_URL}/register_student`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          name,
          department,
          class: studentClass,
          role
        })
      }
    )
      .then((response) => response.json())
      .then((data) => {

        alert(data.message);

        setName("");
        setDepartment("CSE");
        setStudentClass("III IT A");
        setRole("Student");

      })
      .catch((error) => {

        console.log(error);
        alert("Registration Failed");

      });

  };

  const inputStyle = {
    width: "100%",
    padding: "12px",
    borderRadius: "10px",
    border: "none",
    marginTop: "8px",
    fontSize: "16px",
    boxSizing: "border-box"
  };

  return (

    <div
      style={{
        display: "grid",
        gridTemplateColumns: "55% 43%",
        gap: "30px",
        marginTop: "30px",
        alignItems: "start"
      }}
    >

      {/* Registration Form */}

      <div
        style={{
          background: "rgba(255,255,255,0.08)",
          backdropFilter: "blur(15px)",
          border: "1px solid rgba(255,255,255,0.15)",
          borderRadius: "20px",
          padding: "30px",
          color: "white"
        }}
      >

        <h1
          style={{
            marginTop: 0,
            marginBottom: "25px",
            color: "#60a5fa"
          }}
        >
          🆔 Register Digital Identity
        </h1>

        <div style={{ marginBottom: "18px" }}>
          <label>Identity Name</label>
          <input
            type="text"
            placeholder="Enter Identity Name"
            value={name}
            onChange={(e) =>
              setName(e.target.value)
            }
            style={inputStyle}
          />
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Role</label>

          <select
            value={role}
            onChange={(e) =>
              setRole(e.target.value)
            }
            style={inputStyle}
          >
            <option>Student</option>
            <option>Faculty</option>
            <option>Visitor</option>
            <option>Admin</option>
          </select>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Department</label>

          <select
            value={department}
            onChange={(e) =>
              setDepartment(
                e.target.value
              )
            }
            style={inputStyle}
          >
            <option>CSE</option>
            <option>ECE</option>
            <option>EEE</option>
            <option>IT</option>
            <option>MECH</option>
          </select>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Class</label>

          <select
            value={studentClass}
            onChange={(e) =>
              setStudentClass(
                e.target.value
              )
            }
            style={inputStyle}
          >
            <option>III IT A</option>
            <option>III IT B</option>
            <option>III IT C</option>
            <option>III CSE A</option>
            <option>III CSE B</option>
            <option>III AIDS A</option>
            <option>III AIDS B</option>
            <option>III ECE A</option>
            <option>III ECE B</option>
            <option>II EEE A</option>
          </select>
        </div>

        <div style={{ marginBottom: "18px" }}>
          <label>Trust Score</label>

          <input
            value="100"
            readOnly
            style={inputStyle}
          />
        </div>

        <button
          onClick={registerIdentity}
          style={{
            width: "100%",
            padding: "14px",
            background: "#2563eb",
            color: "white",
            border: "none",
            borderRadius: "10px",
            fontSize: "18px",
            fontWeight: "bold",
            cursor: "pointer"
          }}
        >
          Register Identity
        </button>

      </div>

      {/* Security Monitoring */}

      {/* Security Monitoring */}

<div
  style={{
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(15px)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "20px",
    padding: "25px",
    color: "white",

    marginTop: "80px"
  }}
>

        <h2
          style={{
            color: "#60a5fa",
            marginTop: "7px",
            marginBottom: "25px"
          }}
        >
          🛡 Security Monitoring Center
        </h2>

        <div
          style={{
            display: "grid",
            gridTemplateColumns: "1fr 1fr",
            gap: "20px",
            marginTop: "20px"
          }}
        >

          <div
  className="glass-card"
  style={{
    padding: "20px",
    textAlign: "center",
    minHeight: "150px",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center"
  }}
>
  <h4
    style={{
      margin: "0 0 10px 0",
      fontSize: "18px"
    }}
  >
    🟢 System Status
  </h4>

  <div
    style={{
      fontSize: "34px",
      fontWeight: "bold",
      color: "#4ade80"
    }}
  >
    ACTIVE
  </div>
</div>

          <div className="glass-card" style={{ padding: "20px" }}>
            <h3>🔐 Security Level</h3>
            <div
  style={{
    fontSize: "34px",
    fontWeight: "bold",
    color: "#f59e0b"
  }}
>
  HIGH
</div>
          </div>

          <div className="glass-card" style={{ padding: "20px" }}>
            <h3>📡 Monitoring</h3>
            <div
  style={{
    fontSize: "34px",
    fontWeight: "bold",
    color: "#a78bfa"
  }}
>
  24/7
</div>
          </div>

          <div className="glass-card" style={{ padding: "20px" }}>
            <h3>🤖 AI Engine</h3>
            <div
  style={{
    fontSize: "34px",
    fontWeight: "bold",
    color: "#38bdf8"
  }}
>
  ONLINE
</div>
          </div>

        </div>

      </div>

    </div>

  );

}

export default RegisterStudent;