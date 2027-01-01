import { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function Subjects() {

  const [services, setServices] =
    useState([]);

  const [service, setService] =
    useState("");

  const [accessLevel,
    setAccessLevel] =
    useState("Student");

  const [location,
    setLocation] =
    useState("Main Campus");

  const fetchServices = () => {

    axios
      .get(
        `${API_URL}/subjects`
      )
      .then((response) => {

        setServices(
          response.data
        );

      });

  };

  useEffect(() => {

    fetchServices();

  }, []);

  const addService = () => {

    axios
      .post(
        `${API_URL}/add_subject`,
        {
          subject: service,
          department: accessLevel,
          class: location
        }
      )
      .then(() => {

        setService("");

        fetchServices();

      });

  };

  const deleteService = (
    serviceName
  ) => {

    axios
      .delete(
        `${API_URL}/delete_subject/${encodeURIComponent(serviceName)}`
      )
      .then(() => {

        fetchServices();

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
        🏢 Service Management
      </h1>

      <div
        style={{
          marginBottom: "25px",
          display: "flex",
          gap: "10px",
          flexWrap: "wrap"
        }}
      >

        <input
          type="text"
          placeholder="Service Name"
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

          <option>Student</option>
          <option>Faculty</option>
          <option>Visitor</option>
          <option>Admin</option>

        </select>

        <select
          value={location}
          onChange={(e) =>
            setLocation(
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

          <option>Main Campus</option>
          <option>Library Block</option>
          <option>Laboratory Block</option>
          <option>Hostel Block</option>
          <option>Event Hall</option>

        </select>

        <button
          onClick={addService}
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
          ➕ Add Service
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
                Service
              </th>

              <th style={{ padding: "15px" }}>
                Access Role
              </th>

              <th style={{ padding: "15px" }}>
                Location
              </th>

              <th style={{ padding: "15px" }}>
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {services.map(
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
                    {item.subject}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {item.department}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {item.class}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >

                    <button
                      onClick={() =>
                        deleteService(
                          item.subject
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
                          "pointer"
                      }}
                    >
                      Delete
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

export default Subjects;