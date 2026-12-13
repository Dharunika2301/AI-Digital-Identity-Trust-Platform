import { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function StudentProfile({
  student,
  onBack
}) {

  const [accessLogs,
    setAccessLogs] =
    useState([]);

  useEffect(() => {

    if (!student) return;

    axios
      .get(
        `${API_URL}/student_attendance/${encodeURIComponent(student.name)}`
      )
      .then((response) => {

        setAccessLogs(
          response.data
        );

      })
      .catch((error) => {

        console.log(error);

      });

  }, [student]);

  if (!student) {

    return null;

  }

  const trustScore =
    accessLogs.length > 0
      ? 100
      : 80;

  return (

    <div
      style={{
        padding: "20px",
        color: "white"
      }}
    >

      {/* Back Button */}

      <button
        onClick={onBack}
        style={{

          background:
            "#3b82f6",

          color:
            "white",

          border:
            "none",

          padding:
            "12px 20px",

          borderRadius:
            "10px",

          cursor:
            "pointer",

          marginBottom:
            "25px"
        }}
      >
        ← Back
      </button>

      <h1
        style={{
          color: "#60a5fa",
          marginBottom: "25px"
        }}
      >
        🆔 Digital Identity Profile
      </h1>

      {/* Profile Card */}

      <div
        style={{

          background:
            "rgba(255,255,255,0.08)",

          backdropFilter:
            "blur(15px)",

          border:
            "1px solid rgba(255,255,255,0.15)",

          borderRadius:
            "15px",

          padding:
            "25px",

          marginBottom:
            "25px",

          display:
            "flex",

          justifyContent:
            "space-between",

          flexWrap:
            "wrap"
        }}
      >

        <div>

          <h2
            style={{
              color: "#ffffff"
            }}
          >
            {student.name}
          </h2>

          <p>
            <b>Identity ID:</b>{" "}
            ID
            {Math.floor(
              Math.random() * 1000
            )}
          </p>

          <p>
            <b>Role:</b> Student
          </p>

          <p>
            <b>Department:</b>{" "}
            {student.department}
          </p>

          <p>
            <b>Class:</b>{" "}
            {student.class}
          </p>

          <p>
            <b>Total Access Events:</b>{" "}
            {accessLogs.length}
          </p>

        </div>

        {/* Trust Score Circle */}

        <div
          style={{
            textAlign:
              "center"
          }}
        >

          <div
            style={{

              width:
                "140px",

              height:
                "140px",

              borderRadius:
                "50%",

              background:
                "#22c55e",

              display:
                "flex",

              justifyContent:
                "center",

              alignItems:
                "center",

              fontSize:
                "35px",

              fontWeight:
                "bold",

              margin:
                "auto"
            }}
          >
            {trustScore}
          </div>

          <h3
            style={{
              marginTop:
                "15px"
            }}
          >
            Trust Score
          </h3>

          <p
            style={{
              color:
                "#22c55e"
            }}
          >
            ✅ Verified
          </p>

        </div>

      </div>

      {/* Access History */}

      <h2
        style={{
          color: "#60a5fa",
          marginBottom: "15px"
        }}
      >
        🔐 Access History
      </h2>

      <div
        style={{

          background:
            "rgba(255,255,255,0.08)",

          backdropFilter:
            "blur(15px)",

          border:
            "1px solid rgba(255,255,255,0.15)",

          borderRadius:
            "15px",

          overflow:
            "hidden"
        }}
      >

        <table
          style={{
            width:
              "100%",

            borderCollapse:
              "collapse",

            color:
              "white"
          }}
        >

          <thead>

            <tr
              style={{
                background:
                  "rgba(59,130,246,0.8)"
              }}
            >

              <th
                style={{
                  padding:
                    "15px"
                }}
              >
                Date
              </th>

              <th
                style={{
                  padding:
                    "15px"
                }}
              >
                Time
              </th>

              <th
                style={{
                  padding:
                    "15px"
                }}
              >
                Service
              </th>

              <th
                style={{
                  padding:
                    "15px"
                }}
              >
                Status
              </th>

            </tr>

          </thead>

          <tbody>

            {accessLogs.length === 0 ? (

              <tr>

                <td
                  colSpan="4"
                  style={{
                    textAlign:
                      "center",

                    padding:
                      "25px"
                  }}
                >
                  No Access Records Found
                </td>

              </tr>

            ) : (

              accessLogs.map(
                (
                  record,
                  index
                ) => (

                  <tr
                    key={index}
                    style={{
                      borderBottom:
                        "1px solid rgba(255,255,255,0.08)"
                    }}
                  >

                    <td
                      style={{
                        padding:
                          "15px"
                      }}
                    >
                      {record.date}
                    </td>

                    <td
                      style={{
                        padding:
                          "15px"
                      }}
                    >
                      {record.time}
                    </td>

                    <td
                      style={{
                        padding:
                          "15px"
                      }}
                    >
                      {
                        record.service ||
                        "Library"
                      }
                    </td>

                    <td
                      style={{
                        padding:
                          "15px"
                      }}
                    >

                      <span
                        style={{

                          background:
                            "#22c55e",

                          padding:
                            "6px 12px",

                          borderRadius:
                            "20px",

                          fontWeight:
                            "bold"
                        }}
                      >
                        ✅ Access Granted
                      </span>

                    </td>

                  </tr>

                )
              )

            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default StudentProfile;