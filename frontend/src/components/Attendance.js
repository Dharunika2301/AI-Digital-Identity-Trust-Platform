import { useEffect, useState } from "react";
import axios from "axios";

function Attendance() {

  const [accessLogs,
    setAccessLogs] =
    useState([]);

  useEffect(() => {

    axios
      .get(
        "http://127.0.0.1:5000/attendance"
      )
      .then((response) => {

        setAccessLogs(
          response.data
        );

      });

  }, []);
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

      setAccessLogs(
        accessLogs.filter(
          (item) =>
            item._id !== id
        )
      );

    })
    .catch((error) => {

      console.log(error);

    });

};

  return (

    <div
      style={{
        padding: "20px",
        color: "white"
      }}
    >

      <h1
        style={{
          color: "#60a5fa",
          marginBottom: "25px"
        }}
      >
        🔐 Access Verification Logs
      </h1>

      <div
        style={{

          background:
            "rgba(255,255,255,0.08)",

          backdropFilter:
            "blur(15px)",

          border:
            "1px solid rgba(255,255,255,0.15)",

          borderRadius: "15px",

          overflow: "hidden",

          boxShadow:
            "0 8px 32px rgba(0,0,0,0.3)"
        }}
      >

        <table
          style={{
            width: "100%",
            borderCollapse:
              "collapse",
            color: "white"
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
                  padding: "15px",
                  textAlign:
                    "left"
                }}
              >
                Identity
              </th>

              <th
                style={{
                  padding: "15px",
                  textAlign:
                    "left"
                }}
              >
                Service
              </th>

              <th
                style={{
                  padding: "15px",
                  textAlign:
                    "left"
                }}
              >
                Date
              </th>

              <th
                style={{
                  padding: "15px",
                  textAlign:
                    "left"
                }}
              >
                Time
              </th>

              <th
                style={{
                  padding: "15px",
                  textAlign:
                    "left"
                }}
              >
                Verification Status
              </th>
               <th
                style={{
                  padding: "15px",
                  textAlign:
                    "left"
                }}
              >
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {accessLogs.map(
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
                    {
                      record.identity
                    }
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

                    <span
                      style={{
                        color:
                          "#22c55e",
                        fontWeight:
                          "bold"
                      }}
                    >
                      ✅ Access Granted
                    </span>

                  </td>
                  <td
  style={{
    padding: "15px"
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
                  <td
  style={{
    padding: "15px"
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

              )
            )}

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default Attendance;