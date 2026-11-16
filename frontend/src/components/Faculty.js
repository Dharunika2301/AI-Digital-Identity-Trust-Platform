import { useEffect, useState } from "react";
import axios from "axios";

function Faculty() {

  const [roles, setRoles] =
    useState([]);

  const [roleName, setRoleName] =
    useState("");

  const [accessLevel,
    setAccessLevel] =
    useState("Basic");

  const [service,
    setService] =
    useState("");

  const fetchRoles = () => {

    axios
      .get(
        "http://127.0.0.1:5000/faculty"
      )
      .then((response) => {

        setRoles(
          response.data
        );

      });

  };

  useEffect(() => {

    fetchRoles();

  }, []);

  const addRole = () => {

    axios
      .post(
        "http://127.0.0.1:5000/add_faculty",
        {
          name: roleName,
          department: accessLevel,
          subject: service
        }
      )
      .then(() => {

        setRoleName("");
        setService("");

        fetchRoles();

      });

  };

  const getAccessColor = (
    level
  ) => {

    switch (level) {

      case "Basic":
        return "#22c55e";

      case "Medium":
        return "#eab308";

      case "High":
        return "#f97316";

      case "Critical":
        return "#ef4444";

      default:
        return "#3b82f6";

    }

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
        👥 Roles & Permissions
      </h1>

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "25px"
        }}
      >

        <input
          placeholder="Role Name"
          value={roleName}
          onChange={(e) =>
            setRoleName(
              e.target.value
            )
          }
          style={{
            padding: "12px",
            borderRadius: "10px",
            border:
              "1px solid rgba(255,255,255,0.2)",
            background:
              "rgba(255,255,255,0.08)",
            color: "white"
          }}
        />

        <select
          value={accessLevel}
          onChange={(e) =>
            setAccessLevel(
              e.target.value
            )
          }
          style={{
            padding: "12px",
            borderRadius: "10px",
            background: "#1e293b",
            color: "white",
            border:
              "1px solid #60a5fa"
          }}
        >

          <option>Basic</option>
          <option>Medium</option>
          <option>High</option>
          <option>Critical</option>

        </select>

        <input
          placeholder="Allowed Service"
          value={service}
          onChange={(e) =>
            setService(
              e.target.value
            )
          }
          style={{
            padding: "12px",
            borderRadius: "10px",
            border:
              "1px solid rgba(255,255,255,0.2)",
            background:
              "rgba(255,255,255,0.08)",
            color: "white"
          }}
        />

        <button
          onClick={addRole}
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

            fontWeight:
              "bold"
          }}
        >
          ➕ Add Role
        </button>

      </div>

      <div
        style={{

          background:
            "rgba(255,255,255,0.08)",

          backdropFilter:
            "blur(15px)",

          border:
            "1px solid rgba(255,255,255,0.15)",

          borderRadius: "15px",

          overflow: "hidden"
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

              <th style={{ padding: "15px" }}>
                Role
              </th>

              <th style={{ padding: "15px" }}>
                Access Level
              </th>

              <th style={{ padding: "15px" }}>
                Allowed Service
              </th>

            </tr>

          </thead>

          <tbody>

            {roles.map(
              (
                item,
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
                      padding: "15px"
                    }}
                  >
                    {item.name}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >

                    <span
                      style={{
                        background:
                          getAccessColor(
                            item.department
                          ),

                        padding:
                          "6px 12px",

                        borderRadius:
                          "20px",

                        fontWeight:
                          "bold"
                      }}
                    >
                      {item.department}
                    </span>

                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {item.subject}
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

export default Faculty;