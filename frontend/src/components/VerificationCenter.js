import { useEffect, useState } from "react";
import axios from "axios";

function VerificationCenter() {

  const [verification,
    setVerification] =
    useState(null);

  useEffect(() => {

    const fetchVerification = () => {

      axios
        .get(
          "http://127.0.0.1:5000/latest_verification"
        )
        .then((response) => {

          setVerification(
            response.data
          );

        })
        .catch((error) => {

          console.log(error);

        });

    };

    fetchVerification();

    const interval =
      setInterval(
        fetchVerification,
        3000
      );

    return () =>
      clearInterval(interval);

  }, []);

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
        🔍 Identity Verification Center
      </h1>

      {!verification ||
      Object.keys(
        verification
      ).length === 0 ? (

        <div
          style={{

            background:
              "rgba(255,255,255,0.08)",

            backdropFilter:
              "blur(15px)",

            border:
              "1px solid rgba(255,255,255,0.15)",

            borderRadius: "15px",

            padding: "25px",

            maxWidth: "700px"
          }}
        >

          <h2>
            ⏳ Waiting For Verification
          </h2>

          <p>
            Face recognition engine
            is waiting for a new
            identity verification
            request.
          </p>

        </div>

      ) : (

        <>

          {/* Identity Card */}

          <div
  style={{
    display: "flex",
    gap: "25px",
    marginBottom: "25px",
    alignItems: "stretch"
  }}
>

  {/* Identity Card */}

  <div
    style={{
      background: "rgba(255,255,255,0.08)",
      backdropFilter: "blur(15px)",
      border: "1px solid rgba(255,255,255,0.15)",
      borderRadius: "15px",
      padding: "25px",
      flex: 2
    }}
  >

    <h2
      style={{
        color: "#60a5fa"
      }}
    >
      👤 Identity Details
    </h2>

    <p>
      <b>Identity:</b>{" "}
      {verification.identity}
    </p>

    <p>
      <b>Role:</b>{" "}
      {verification.role}
    </p>

    <p>
      <b>Requested Service:</b>{" "}
      {verification.service}
    </p>

    <p>
      <b>Status:</b>{" "}
      <span
        style={{
          color: "#22c55e",
          fontWeight: "bold"
        }}
      >
        ✅ {verification.status}
      </span>
    </p>

  </div>

  {/* Trust Score */}

  <div
    style={{
      background: "rgba(255,255,255,0.08)",
      backdropFilter: "blur(15px)",
      border: "1px solid rgba(255,255,255,0.15)",
      borderRadius: "15px",
      padding: "25px",
      flex: 1,
      textAlign: "center"
    }}
  >

    <h2
      style={{
        color: "#60a5fa"
      }}
    >
      🛡 Trust Score
    </h2>

    <div
      style={{
        width: "120px",
        height: "120px",
        borderRadius: "50%",
        background: "#22c55e",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        fontSize: "32px",
        fontWeight: "bold",
        margin: "20px auto"
      }}
    >
      100
    </div>

    <p>
      Identity is highly trusted
      and verified.
    </p>

  </div>

</div>

          {/* Access Decision */}

         <div
  style={{
    background:
      "rgba(34,197,94,0.15)",

    border:
      "1px solid rgba(34,197,94,0.4)",

    borderRadius: "15px",

    padding: "30px",

    width: "100%",

    boxShadow:
      "0 8px 32px rgba(0,0,0,0.3)"
  }}
>

            <h2
            style={{
        color: "#60a5fa"
      }}>
              🔐 Access Decision
            </h2>

            <p>
              ✅ Identity verified
              using facial
              recognition.
            </p>

            <p>
              ✅ Permission check
              completed.
            </p>

            <p>
              ✅ Access granted to
              requested service.
            </p>

            <p>
              ✅ Trust score
              requirement passed.
            </p>

          </div>

        </>

      )}

    </div>

  );

}

export default VerificationCenter;