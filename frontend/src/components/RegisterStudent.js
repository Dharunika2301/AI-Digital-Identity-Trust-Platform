import { useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function RegisterStudent() {

  const [name, setName] = useState("");
  const [department, setDepartment] = useState("CSE");
  const [studentClass, setStudentClass] = useState("III IT A");
  const [role, setRole] = useState("Student");

  const registerIdentity = () => {

    axios.post(`${API_URL}/register_student`, {
      name,
      department,
      class: studentClass,
      role
    })
      .then(({ data }) => {
        alert(data.message);

        setName("");
        setDepartment("CSE");
        setStudentClass("III IT A");
        setRole("Student");

      })
      .catch((error) => {

        console.log(error);
        alert(error.response?.data?.message || "Registration failed.");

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
        maxWidth: "620px",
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
          <label htmlFor="identity-name">Fictional identity name</label>
          <input
            type="text"
            id="identity-name"
            placeholder="Example: Taylor Park"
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
            value="0"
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
          Register Sample Identity
        </button>

      </div>

    </div>
  );
}

export default RegisterStudent;
