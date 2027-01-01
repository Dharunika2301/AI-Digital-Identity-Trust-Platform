import { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function Students({ onViewProfile }) {

  const [identities, setIdentities] =
    useState([]);

  const fetchIdentities = () => {

    axios
      .get(
        `${API_URL}/students`
      )
      .then((response) => {

        setIdentities(
          response.data
        );

      })
      .catch((error) => {

        console.log(error);

      });

  };

  useEffect(() => {

    fetchIdentities();

  }, []);

  const deleteIdentity = (
    identityName
  ) => {

    if (
      !window.confirm(
        `Delete identity: ${identityName}?`
      )
    ) {
      return;
    }

    axios
      .delete(
         `${API_URL}/delete_student/${encodeURIComponent(identityName)}`
      )
      .then(() => {

        fetchIdentities();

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
        🆔 Identity Registry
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

              <th style={{ padding: "15px" }}>
                Identity ID
              </th>

              <th style={{ padding: "15px" }}>
                Name
              </th>

              <th style={{ padding: "15px" }}>
                Role
              </th>

              <th style={{ padding: "15px" }}>
                Department
              </th>

              <th style={{ padding: "15px" }}>
                Class
              </th>

              <th style={{ padding: "15px" }}>
                Trust Score
              </th>

              <th style={{ padding: "15px" }}>
                Status
              </th>

              <th style={{ padding: "15px" }}>
                Action
              </th>

            </tr>

          </thead>

          <tbody>

            {identities.map(
              (
                identity,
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
                    ID
                    {String(
                      index + 1
                    ).padStart(
                      3,
                      "0"
                    )}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {identity.name}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {identity.role}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {identity.department}
                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >
                    {identity.class}
                  </td>

                  <td
                    style={{
                      padding: "15px"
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
                      {identity.trustScore}
                    </span>

                  </td>

                  <td
                    style={{
                      padding: "15px"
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
                      {identity.trustScore > 0 ? "Verified" : "Pending verification"}
                    </span>

                  </td>

                  <td
                    style={{
                      padding: "15px"
                    }}
                  >

                    <button
                      onClick={() =>
                        onViewProfile(
                          identity
                        )
                      }
                      style={{

                        background:
                          "#3b82f6",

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

                        marginRight:
                          "10px"
                      }}
                    >
                      View Identity
                    </button>

                    <button
                      onClick={() =>
                        deleteIdentity(
                          identity.name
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

export default Students;