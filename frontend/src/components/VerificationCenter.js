
import { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";
import { simulateVerification } from "../demo/data";

function VerificationCenter() {
  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [scenario, setScenario] = useState("library");

  useEffect(() => {
    let isMounted = true;

    const fetchVerification = async () => {
      try {
        const response = await axios.get(
          `${API_URL}/latest_verification`
        );

        if (isMounted) {
          setVerification(response.data);
          setError("");
          setLoading(false);
        }
      } catch (err) {
        if (isMounted) {
          setError("Unable to connect to the verification service.");
          setLoading(false);
          console.error("Verification fetch error:", err);
        }
      }
    };

    fetchVerification();

    const interval = setInterval(fetchVerification, 3000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, []);

  const hasVerification =
    verification &&
    typeof verification === "object" &&
    !Array.isArray(verification) &&
    Object.keys(verification).length > 0;

  const status = String(
    verification?.status || ""
  ).trim().toLowerCase();

  const isGranted = [
    "access granted",
    "granted",
    "approved"
  ].includes(status);

  const isDenied = [
    "access denied",
    "denied",
    "rejected"
  ].includes(status);

  const statusColor = isGranted
    ? "#22c55e"
    : isDenied
    ? "#ef4444"
    : "#f59e0b";

  const statusLabel = isGranted
    ? "Access Granted"
    : isDenied
    ? "Access Denied"
    : verification?.status || "Status Unknown";

  const cardStyle = {
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(15px)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "15px",
    padding: "25px"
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
        Identity Verification Center
      </h1>

      <div style={{ ...cardStyle, marginBottom: 24 }}>
        <p>Replay a fictional access request and see the resulting decision in Access Logs.</p>
        <label className="form-label" htmlFor="verification-scenario">Sample scenario</label>
        <div className="d-flex flex-wrap gap-2 align-items-center">
          <select id="verification-scenario" className="form-select w-auto"
            value={scenario} onChange={(event) => setScenario(event.target.value)}>
            <option value="library">Student requests Library access</option>
            <option value="lab">Student requests Research Lab access</option>
            <option value="visitor">Unrecognized visitor requests Research Lab access</option>
          </select>
          <button type="button" className="btn btn-primary"
            onClick={() => { setVerification(simulateVerification(scenario)); setLoading(false); }}>
            Run sample verification
          </button>
        </div>
      </div>

      {loading ? (
        <div style={cardStyle}>
          <h2>Loading Verification Details</h2>
          <p>Connecting to the verification service...</p>
        </div>
      ) : error ? (
        <div
          style={{
            ...cardStyle,
            border: "1px solid #ef4444"
          }}
        >
          <h2 style={{ color: "#ef4444" }}>
            Connection Error
          </h2>
          <p>{error}</p>
        </div>
      ) : !hasVerification ? (
        <div style={cardStyle}>
          <h2>Waiting For Verification</h2>
          <p>Run a sample verification to see an access decision.</p>
        </div>
      ) : (
        <>
          {/* Identity Details and Status */}

          <div
            style={{
              display: "flex",
              flexWrap: "wrap",
              gap: "25px",
              marginBottom: "25px"
            }}
          >
            <div
              style={{
                ...cardStyle,
                flex: "2 1 300px"
              }}
            >
              <h2 style={{ color: "#60a5fa" }}>
                Identity Details
              </h2>

              <p>
                <b>Identity:</b>{" "}
                {verification.identity || "Not available"}
              </p>

              <p>
                <b>Role:</b>{" "}
                {verification.role || "Not available"}
              </p>

              <p>
                <b>Requested Service:</b>{" "}
                {verification.service || "Not available"}
              </p>

              <p>
                <b>Date:</b>{" "}
                {verification.date || "Not available"}
              </p>

              <p>
                <b>Time:</b>{" "}
                {verification.time || "Not available"}
              </p>

              <p>
                <b>Verification Status:</b>{" "}
                <span
                  style={{
                    color: statusColor,
                    fontWeight: "bold"
                  }}
                >
                  {statusLabel}
                </span>
              </p>
            </div>

            {/* Actual Status Indicator */}

            <div
              style={{
                ...cardStyle,
                flex: "1 1 220px",
                textAlign: "center"
              }}
            >
              <h2 style={{ color: "#60a5fa" }}>
                Access Status
              </h2>

              <div
                style={{
                  width: "120px",
                  height: "120px",
                  borderRadius: "50%",
                  border: `5px solid ${statusColor}`,
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  margin: "20px auto",
                  fontSize: "17px",
                  fontWeight: "bold",
                  color: statusColor
                }}
              >
                {isGranted
                  ? "GRANTED"
                  : isDenied
                  ? "DENIED"
                  : "UNKNOWN"}
              </div>

              <p style={{ color: statusColor }}>
                {statusLabel}
              </p>

              <p style={{ fontSize: "13px", opacity: 0.8 }}>
                Based on the latest recorded verification status.
              </p>
            </div>
          </div>

          {/* Access Decision */}

          <div
            style={{
              ...cardStyle,
              border: `1px solid ${statusColor}`,
              background: isGranted
                ? "rgba(34,197,94,0.12)"
                : isDenied
                ? "rgba(239,68,68,0.12)"
                : "rgba(245,158,11,0.12)"
            }}
          >
            <h2 style={{ color: "#60a5fa" }}>
              Access Decision
            </h2>
            {verification.reason && <p><b>Reason:</b> {verification.reason}</p>}

            {isGranted ? (
              <>
                <p style={{ color: "#22c55e" }}>
                  Identity verification was recorded as successful.
                </p>
                <p>
                  Access was granted for{" "}
                  <b>{verification.service || "the requested service"}</b>.
                </p>
              </>
            ) : isDenied ? (
              <>
                <p style={{ color: "#ef4444" }}>
                  Identity verification was recorded as denied.
                </p>
                <p>
                  Access was denied for{" "}
                  <b>{verification.service || "the requested service"}</b>.
                </p>
              </>
            ) : (
              <>
                <p style={{ color: "#f59e0b" }}>
                  The recorded verification status is not recognized
                  as a grant or denial.
                </p>
                <p>
                  Do not treat this record as an approved access decision.
                </p>
              </>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default VerificationCenter;
