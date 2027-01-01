import { useEffect, useState, useCallback } from "react";
import axios from "axios";
import API_URL from "../config/api";

function Attendance() {
  const [accessLogs, setAccessLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [filter, setFilter] = useState("All");

  // =====================================================
  // FETCH ACCESS HISTORY
  // =====================================================

  const fetchAccessLogs = useCallback(async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/access_logs`
      );

      setAccessLogs(
        Array.isArray(response.data) ? response.data : []
      );

      setError("");
    } catch (err) {
      console.error("Access history error:", err);

      setError(
        "Unable to load access history. Check Flask backend."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAccessLogs();

    const interval = setInterval(fetchAccessLogs, 5000);

    return () => clearInterval(interval);
  }, [fetchAccessLogs]);

  // =====================================================
  // DELETE ACCESS HISTORY
  // =====================================================

  const deleteAccessLog = async (id) => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this access history record?"
    );

    if (!confirmed) return;

    try {
      setDeletingId(id);

      await axios.delete(
        `${API_URL}/delete_access_log/${id}`
      );

      setAccessLogs((previousLogs) =>
        previousLogs.filter((item) => item._id !== id)
      );
    } catch (err) {
      console.error("Delete access history error:", err);

      alert(
        err.response?.data?.message ||
        "Unable to delete access history record."
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // FILTER ACCESS HISTORY
  // =====================================================

  const filteredLogs = accessLogs.filter((record) => {
    if (filter === "All") return true;

    return record.status === filter;
  });

  // =====================================================
  // SUMMARY COUNTS
  // =====================================================

  const totalLogs = accessLogs.length;

  const grantedCount = accessLogs.filter(
    (record) => record.status === "Access Granted"
  ).length;

  const deniedCount = accessLogs.filter(
    (record) => record.status === "Access Denied"
  ).length;

  // =====================================================
  // REUSABLE STYLES
  // =====================================================

  const cardStyle = {
    background: "rgba(255,255,255,0.08)",
    backdropFilter: "blur(15px)",
    border: "1px solid rgba(255,255,255,0.15)",
    borderRadius: "15px",
    padding: "20px"
  };

  const cellStyle = {
    padding: "15px",
    textAlign: "left",
    borderBottom: "1px solid rgba(255,255,255,0.08)"
  };

  // =====================================================
  // DASHBOARD
  // =====================================================

  return (
    <div style={{ padding: "20px", color: "white" }}>

      {/* HEADER */}

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: "15px",
          marginBottom: "25px"
        }}
      >
        <div>
          <h1 style={{ color: "#60a5fa" }}>
            🔐 Access Verification Logs
          </h1>

          <p style={{ color: "#94a3b8" }}>
            Monitor all granted and denied access attempts.
          </p>
        </div>

        <button
          onClick={fetchAccessLogs}
          disabled={loading}
          style={{
            background: "#3b82f6",
            color: "white",
            border: "none",
            padding: "11px 18px",
            borderRadius: "9px",
            cursor: "pointer"
          }}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "15px",
          marginBottom: "25px"
        }}
      >
        <div style={cardStyle}>
          <h2 style={{ color: "#60a5fa" }}>{totalLogs}</h2>
          <p>Total Attempts</p>
        </div>

        <div style={cardStyle}>
          <h2 style={{ color: "#22c55e" }}>{grantedCount}</h2>
          <p>Access Granted</p>
        </div>

        <div style={cardStyle}>
          <h2 style={{ color: "#ef4444" }}>{deniedCount}</h2>
          <p>Access Denied</p>
        </div>
      </div>

      {/* FILTERS */}

      <div
        style={{
          ...cardStyle,
          marginBottom: "20px",
          display: "flex",
          alignItems: "center",
          gap: "12px",
          flexWrap: "wrap"
        }}
      >
        <strong>Filter:</strong>

        {["All", "Access Granted", "Access Denied"].map(
          (option) => (
            <button
              key={option}
              onClick={() => setFilter(option)}
              style={{
                padding: "9px 15px",
                borderRadius: "8px",
                border: "none",
                cursor: "pointer",
                background:
                  filter === option ? "#3b82f6" : "#334155",
                color: "white"
              }}
            >
              {option}
            </button>
          )
        )}
      </div>

      {/* ERROR */}

      {error && (
        <div
          style={{
            ...cardStyle,
            border: "1px solid #ef4444",
            color: "#fca5a5",
            marginBottom: "20px"
          }}
        >
          {error}
        </div>
      )}

      {/* ACCESS HISTORY TABLE */}

      <div
        style={{
          ...cardStyle,
          overflowX: "auto"
        }}
      >
        <h2 style={{ color: "#60a5fa", marginBottom: "20px" }}>
          Access History
        </h2>

        <table
          style={{
            width: "100%",
            minWidth: "1050px",
            borderCollapse: "collapse",
            color: "white"
          }}
        >
          <thead>
            <tr style={{ background: "rgba(59,130,246,0.8)" }}>
              {[
                "Identity",
                "Role",
                "Service",
                "Date",
                "Time",
                "Status",
                "Reason",
                "Action"
              ].map((heading) => (
                <th key={heading} style={cellStyle}>
                  {heading}
                </th>
              ))}
            </tr>
          </thead>

          <tbody>
            {loading && accessLogs.length === 0 ? (
              <tr>
                <td colSpan="8" style={cellStyle}>
                  Loading access history...
                </td>
              </tr>
            ) : filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="8" style={cellStyle}>
                  No access history records found.
                </td>
              </tr>
            ) : (
              filteredLogs.map((record) => {
                const granted =
                  record.status === "Access Granted";

                return (
                  <tr key={record._id}>
                    <td style={cellStyle}>
                      {record.identity || "Unknown"}
                    </td>

                    <td style={cellStyle}>
                      {record.role || "Unknown"}
                    </td>

                    <td style={cellStyle}>
                      {record.service || "--"}
                    </td>

                    <td style={cellStyle}>
                      {record.date || "--"}
                    </td>

                    <td style={cellStyle}>
                      {record.time || "--"}
                    </td>

                    <td style={cellStyle}>
                      <span
                        style={{
                          color: granted ? "#4ade80" : "#f87171",
                          fontWeight: "bold",
                          whiteSpace: "nowrap"
                        }}
                      >
                        {granted ? "✓ GRANTED" : "✕ DENIED"}
                      </span>
                    </td>

                    <td style={cellStyle}>
                      {record.reason || "--"}
                    </td>

                    <td style={cellStyle}>
                      <button
                        onClick={() =>
                          deleteAccessLog(record._id)
                        }
                        disabled={deletingId === record._id}
                        style={{
                          background: "#ef4444",
                          color: "white",
                          border: "none",
                          padding: "8px 12px",
                          borderRadius: "8px",
                          cursor: "pointer"
                        }}
                      >
                        {deletingId === record._id
                          ? "Deleting..."
                          : "🗑 Delete"}
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      <p
        style={{
          color: "#94a3b8",
          fontSize: "12px",
          marginTop: "15px"
        }}
      >
        Automatically refreshes every 5 seconds.
      </p>

    </div>
  );
}

export default Attendance;
