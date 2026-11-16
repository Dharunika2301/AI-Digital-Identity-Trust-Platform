import { useEffect, useState } from "react";
import axios from "axios";
import AttendanceChart from "./AttendanceChart";
import RegisterStudent from "./RegisterStudent";
import AttendanceTrend from "./AttendanceTrend";
import { motion } from "framer-motion";

function Dashboard() {

  const [attendance, setAttendance] = useState([]);
  const deleteAttendance = (id) => {

  if (
    !window.confirm(
      "Delete this log?"
    )
  ) {
    return;
  }

  axios
    .delete(
      `http://127.0.0.1:5000/delete_attendance/${id}`
    )
    .then(() => {

      setAttendance(
        attendance.filter(
          (item) =>
            item._id !== id
        )
      );

    })
    .catch((error) => {

      console.log(error);

    });

};
  const [unknownFaces, setUnknownFaces] = useState([]);
  const deleteUnknown = (
    filename
  ) => {

    if (
      !window.confirm(
        "Delete this alert?"
      )
    ) {
      return;
    }

    axios
      .delete(
        `http://127.0.0.1:5000/delete_unknown/${filename}`
      )
      .then(() => {

        setUnknownFaces(
          unknownFaces.filter(
            (item) =>
              item.image !== filename
          )
        );

      })
      .catch((error) => {

        console.log(error);

      });

  };

  const [search, setSearch] = useState("");
  const [students, setStudents] = useState([]);
  const [departmentFilter, setDepartmentFilter] =useState("All");
  const [lowAttendance,setLowAttendance] = useState([]);
  const [selectedService,setSelectedService] = useState("Library");
  const cardStyle = {
  background:
    "rgba(255,255,255,0.08)",
  backdropFilter:
    "blur(15px)",
  border:
    "1px solid rgba(59,130,246,0.3)",
  borderRadius: "15px",
  padding: "20px",
  width: "220px",
  color: "white",
  boxShadow:
    "0 0 20px rgba(59,130,246,0.2)"
};

useEffect(() => {

  const fetchData = () => {

    axios
      .get(
        "http://127.0.0.1:5000/attendance"
      )
      .then((response) => {
        setAttendance(
          response.data
        );
      });

  };

  fetchData();

  const interval =
    setInterval(
      fetchData,
      5000
    );

  return () =>
    clearInterval(interval);

}, []);

useEffect(() => {

    const fetchData = () => {

      axios
        .get("http://127.0.0.1:5000/attendance")
        .then((response) => {
          setAttendance(response.data);
        })
        .catch((error) => {
          console.log(error);
        });
        axios
  .get(
    "http://127.0.0.1:5000/low_attendance"
  )
  .then((response) => {
    setLowAttendance(
      response.data
    );
  })
  .catch((error) => {
    console.log(error);
  });

      axios
        .get("http://127.0.0.1:5000/unknown_faces")
        .then((response) => {
          setUnknownFaces(response.data);
        })
        .catch((error) => {
          console.log(error);
        });
        axios
  .get("http://127.0.0.1:5000/students")
  .then((response) => {
    setStudents(response.data);
  })
  .catch((error) => {
    console.log(error);
  });

    };

    fetchData();

    const interval = setInterval(
      fetchData,
      5000
    );

    return () => clearInterval(interval);

  }, []);

  const filteredAttendance =
  attendance.filter((record) => {

    const studentInfo =
      students.find(
        (student) =>
          student.name ===
(
  record.name ||
  record.identity
)
      );

    const departmentMatch =
      departmentFilter === "All" ||
      (
        studentInfo &&
        studentInfo.department ===
        departmentFilter
      );

    const searchMatch =
  (record.name ||
   record.identity ||
   "")
    .toLowerCase()
    .includes(
      search.toLowerCase()
    );
    

    return (
      departmentMatch &&
      searchMatch
    );

  });

  const totalStudents = [
    ...new Set(
      attendance.map(
  (record) =>
    record.name ||
    record.identity
)
    )
  ].length;

  const todayAttendance = attendance.length;
  const cseCount = students.filter(
  (student) =>
    student.department === "CSE"
).length;
const ITCount = students.filter(
  (student) =>
    student.department === "IT"
).length;
const AIDSCount = students.filter(
  (student) =>
    student.department === "AIDS"
).length;
const eceCount = students.filter(
  (student) =>
    student.department === "ECE"
).length;

const eeeCount = students.filter(
  (student) =>
    student.department === "EEE"
).length;

const totalRegisteredStudents =
  students.length;
  const totalUnknownFaces = unknownFaces.length;
  const attendancePercentage =
  totalStudents > 0
    ? (
        (todayAttendance / totalStudents) * 100
      ).toFixed(1)
    : 0;

  return (
     <div
  style={{
    padding: "20px",
    color: "white"
  }}
>

      <div
  style={{
    textAlign: "center",
    marginBottom: "30px"
  }}
>

  <h1
    style={{
      color: "#60a5fa",
      fontSize: "42px"
    }}
  >
    🛡 AI Digital Identity &
    Trust Platform
  </h1>

  <p
    style={{
      color: "#cbd5e1",
      fontSize: "18px"
    }}
  >
    Secure • Intelligent •
    Real-Time Verification
  </p>

</div>

      <div
  style={{
    display: "flex",
    gap: "20px",
    marginBottom: "30px",
    flexWrap: "wrap"
  }}
>
  <button
    onClick={() =>
      window.open(
        "http://127.0.0.1:5000/export_excel",
        "_blank"
      )
    }
    style={{
      ...cardStyle,
      width: "250px",
      height: "60px",
      fontSize: "18px",
      fontWeight: "bold",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer"
    }}
  >
    📊 Export Verification Logs
  </button>

  <button
    onClick={() =>
      window.open(
        "http://127.0.0.1:5000/export_pdf",
        "_blank"
      )
    }
    style={{
      ...cardStyle,
      width: "250px",
      height: "60px",
      fontSize: "18px",
      fontWeight: "bold",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer"
    }}
  >
    📄 Export PDF
  </button>
</div>
      <div
  style={{
    display: "grid",
    gridTemplateColumns:
      "repeat(5, 1fr)",
    gap: "25px",
    marginTop: "20px"
  }}
  >

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>Verified Identities</h3>
    <h1>{totalStudents}</h1>
  </motion.div>

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>Access Requests Today</h3>
    <h1>{todayAttendance}</h1>
  </motion.div>

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>Unverified Identities</h3>
    <h1>{totalUnknownFaces}</h1>
  </motion.div>

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>Trust Score</h3>
    <h1>{attendancePercentage}%</h1>
  </motion.div>

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>Registered Identities</h3>
    <h1>{totalRegisteredStudents}</h1>
  </motion.div>

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>CSE Students</h3>
    <h1>{cseCount}</h1>
  </motion.div>
  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>IT Students</h3>
    <h1>{ITCount}</h1>
    </motion.div>
    <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>AIDS Students</h3>
    <h1>{AIDSCount}</h1>
    </motion.div>

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>ECE Students</h3>
    <h1>{eceCount}</h1>
    </motion.div>
  

  <motion.div
  initial={{
    opacity: 0,
    y: 50
  }}
  animate={{
    opacity: 1,
    y: 0
  }}
  transition={{
    duration: 0.8
  }}
    style={cardStyle}
  >
    <h3>EEE Students</h3>
    <h1>{eeeCount}</h1>
  </motion.div>

</div>
<div style={{ marginBottom: "20px", marginTop: "30px" }}>
  <input
    type="text"
    placeholder="🔍 Search Student..."
    value={search}
    onChange={(e) =>
      setSearch(e.target.value)
    }
    style={{
  padding: "12px",
  width: "350px",
  fontSize: "16px",
  borderRadius: "10px",

  background:
    "rgba(255,255,255,0.08)",

  color: "white",

  border:
    "1px solid rgba(255,255,255,0.2)"
}}
  />
</div>
<div
  style={{
    display: "flex",
    alignItems: "center",
    gap: "40px",
    marginBottom: "25px",
    marginTop: "20px",
    flexWrap: "wrap"
  }}
>
  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "10px"
    }}
  >
    <label
      style={{
        color: "white",
        fontWeight: "bold",
        minWidth: "110px"
      }}
    >
      Department:
    </label>

    <select
      value={departmentFilter}
      onChange={(e) =>
        setDepartmentFilter(e.target.value)
      }
      style={{
        padding: "10px",
        borderRadius: "8px",
        minWidth: "140px"
      }}
    >
      <option value="All">All</option>
      <option value="CSE">CSE</option>
      <option value="IT">IT</option>
      <option value="AIDS">AIDS</option>
      <option value="EEE">EEE</option>
      <option value="ECE">ECE</option>
      <option value="MECH">MECH</option>
    </select>
  </div>

  <div
    style={{
      display: "flex",
      alignItems: "center",
      gap: "10px"
    }}
  >
    <label
      style={{
        color: "white",
        fontWeight: "bold",
        minWidth: "80px"
      }}
    >
      Service:
    </label>

    <select
      value={selectedService}
      onChange={(e) =>
        setSelectedService(e.target.value)
      }
      style={{
        padding: "10px",
        borderRadius: "8px",
        minWidth: "260px"
      }}
    >
      <option>Library</option>
      <option>Laboratory</option>
      <option>Hostel</option>
      <option>Event Hall</option>
      <option>Attendance Verification</option>
    </select>
  </div>
</div>

      <h2
  style={{
    color: "#60a5fa"
  }}
>
  Access Verification Logs
</h2>

      <table
        style={{
          width: "100%",
          borderCollapse: "collapse",
          color: "white",
          marginTop: "20px"
        }}
        border="1"
      >
        <thead>
          <tr>
            <th style={{ padding: "12px", background: "rgba(59,130,246,0.8)", color: "white" }}>Identity</th>
            <th style={{ padding: "12px", background: "rgba(59,130,246,0.8)", color: "white" }}>Date</th>
            <th style={{ padding: "12px", background: "rgba(59,130,246,0.8)", color: "white" }}>Time</th>
            <th style={{ padding: "12px", background: "rgba(59,130,246,0.8)", color: "white" }}>VerificationStatus</th>
            <th style={{ padding: "12px", background: "rgba(59,130,246,0.8)", color: "white" }}>Action</th>
          </tr>
        </thead>

        <tbody>
          {filteredAttendance.map((record, index) => (
            <tr key={index}>
              <td
  style={{
    padding: "10px",
    color: "white"
  }}
>
  {
    record.name ||
    record.identity
  }
</td>
              <td
  style={{
    padding: "10px",
    color: "white"
  }}
>
  {record.date}
</td>

<td
  style={{
    padding: "10px",
    color: "white"
  }}
>
  {record.time}
</td>

<td
  style={{
    padding: "10px",
    color: "#22c55e",
    fontWeight: "bold"
  }}
>
  {record.status}
</td>
<td
  style={{
    padding: "10px"
  }}
>
  <button
    onClick={() =>
      deleteAttendance(record._id)
    }
    style={{
      background: "#ef4444",
      color: "white",
      border: "none",
      padding: "8px 15px",
      borderRadius: "8px",
      cursor: "pointer",
      fontWeight: "bold"
    }}
  >
    🗑 Delete
  </button>
</td>
            </tr>
          ))}
        </tbody>
      </table>

      <RegisterStudent />

      <AttendanceChart attendance={attendance} />
      <AttendanceTrend
        attendance={attendance}
      />
      <h2
  style={{
    marginTop: "40px",
    color: "red"
  }}
>
  ⚠ High Risk Identities
</h2>

<table
  border="1"
  cellPadding="10"
  style={{
    width: "100%",
    marginBottom: "30px"
  }}
>
  <thead>
    <tr>
      <th>Identity</th>
      <th>Attendance %</th>
      <th>Time</th>
      <th>Subject</th>
      <th>Status</th>
    </tr>
  </thead>

  <tbody>

    {lowAttendance.length === 0 ? (

      <tr>
        <td
          colSpan="2"
          style={{
            textAlign: "center"
          }}
        >
          No High Risk Identities Found
        </td>
      </tr>

    ) : (

      lowAttendance.map(
        (student, index) => (

          <tr key={index}>

  <td
  style={{
    color: "white"
  }}
>
  {student.name}
</td>

<td
  style={{
    color: "#f87171",
    fontWeight: "bold"
  }}
>
  {student.percentage}%
</td>

</tr>
        )
      )

    )}

  </tbody>
</table>
<h2
  style={{
    color: "#60a5fa",
    marginTop: "40px"
  }}
>
  Unverified Identity Alerts
</h2>


      <table
        style={{
          width: "100%",
          borderCollapse: "collapse"
        }}
        border="1"
      >
        <thead>
  <tr>

    <th
      style={{
        padding: "12px",
        color: "white"
      }}
    >
      Image
    </th>

    <th
      style={{
        padding: "12px",
        color: "white"
      }}
    >
      Date
    </th>

    <th
      style={{
        padding: "12px",
        color: "white"
      }}
    >
      Time
    </th>

    <th
      style={{
        padding: "12px",
        color: "white"
      }}
    >
      Action
    </th>

  </tr>
</thead>

        <tbody>
          {unknownFaces.map((item, index) => (
            <tr key={index}>
              <td style={{ padding: "10px" }}>
  <img
    src={
      "http://127.0.0.1:5000/unknown_image/" +
      item.image.split("/").pop()
    }
    alt="Unknown Face"
    width="120"
    height="120"
    style={{
      borderRadius: "10px",
      objectFit: "cover"
    }}
  />
</td>
              <td
  style={{
    padding: "10px",
    color: "white"
  }}
>
  {item.date}
</td>

<td
  style={{
    padding: "10px",
    color: "white"
  }}
>
  {item.time}
</td>
<td
  style={{
    padding: "10px"
  }}
>

  <button
    onClick={() =>
      deleteUnknown(
        item.image
      )
    }
    style={{

      background:
        "#ef4444",

      color:
        "white",

      border:
        "none",

      padding:
        "10px 15px",

      borderRadius:
        "8px",

      cursor:
        "pointer",

      fontWeight:
        "bold"
    }}
  >
    🗑 Delete
  </button>

</td>
            </tr>
          ))}
        </tbody>
      </table>

    </div>
  );
}

export default Dashboard;