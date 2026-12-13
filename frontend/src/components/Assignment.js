import { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function Assignment() {

  const [services, setServices] =
    useState([]);

  const [permissions,
    setPermissions] =
    useState([]);

  const [selectedRole,
    setSelectedRole] =
    useState("");

  const [selectedService,
    setSelectedService] =
    useState("");

  useEffect(() => {

    fetchServices();
    fetchPermissions();

  }, []);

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

  const fetchPermissions = () => {

    axios
      .get(
        `${API_URL}/assignments`
      )
      .then((response) => {

        setPermissions(
          response.data
        );

      });

  };

  const assignPermission = () => {

    if (
      !selectedRole ||
      !selectedService
    ) {

      alert(
        "Please select role and service"
      );

      return;

    }

    axios
      .post(
        `${API_URL}/assign_subject`,
        {
          faculty:
            selectedRole,

          subject:
            selectedService
        }
      )
      .then(() => {

        alert(
          "Permission Assigned Successfully"
        );

        fetchPermissions();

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
        🔗 Service Permission Mapping
      </h1>

      <div
        style={{
          display: "flex",
          gap: "10px",
          flexWrap: "wrap",
          marginBottom: "25px"
        }}
      >

        <select
          value={
            selectedRole
          }
          onChange={(e) =>
            setSelectedRole(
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

          <option value="">
            Select Role
          </option>

          <option value="Student">
            Student
          </option>

          <option value="Faculty">
            Faculty
          </option>

          <option value="Visitor">
            Visitor
          </option>

          <option value="Admin">
            Admin
          </option>

        </select>

        <select
          value={
            selectedService
          }
          onChange={(e) =>
            setSelectedService(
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

          <option value="">
            Select Service
          </option>

          {
            services.map(
              (
                item,
                index
              ) => (

                <option
                  key={index}
                  value={
                    item.subject
                  }
                >
                  {item.subject}
                </option>

              )
            )
          }

        </select>

        <button
          onClick={
            assignPermission
          }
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
          ➕ Assign Permission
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

              <th
                style={{
                  padding: "15px"
                }}
              >
                Role
              </th>

              <th
                style={{
                  padding: "15px"
                }}
              >
                Service
              </th>

            </tr>

          </thead>

          <tbody>

            {
              permissions.map(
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
                        padding:
                          "15px"
                      }}
                    >
                      {item.faculty}
                    </td>

                    <td
                      style={{
                        padding:
                          "15px"
                      }}
                    >
                      {item.subject}
                    </td>

                  </tr>

                )
              )
            }

          </tbody>

        </table>

      </div>

    </div>

  );

}

export default Assignment;