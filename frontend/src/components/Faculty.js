import { useEffect, useState } from "react";
import axios from "axios";
import API_URL from "../config/api";

function Faculty() {
  const [permissions, setPermissions] = useState([]);
  const [role, setRole] = useState("Student");
  const [service, setService] = useState("Library");
  const [allowed, setAllowed] = useState(true);

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [updatingId, setUpdatingId] = useState(null);
  const [deletingId, setDeletingId] = useState(null);

  const [message, setMessage] = useState("");
  const [messageType, setMessageType] = useState("success");

  // =====================================================
  // DISPLAY MESSAGE
  // =====================================================

  const showMessage = (text, type = "success") => {
    setMessage(text);
    setMessageType(type);
  };

  // =====================================================
  // FETCH PERMISSIONS
  // =====================================================

  const fetchPermissions = async () => {
    try {
      setLoading(true);

      const response = await axios.get(
        `${API_URL}/permissions`
      );

      if (!Array.isArray(response.data)) {
        throw new Error("Invalid permissions response.");
      }

      setPermissions(response.data);
    } catch (error) {
      console.error("Error fetching permissions:", error);

      showMessage(
        "Unable to load permissions. Check Flask backend.",
        "error"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPermissions();
  }, []);

  // =====================================================
  // ADD OR UPDATE PERMISSION
  // =====================================================

  const addPermission = async () => {
    if (!role.trim() || !service.trim()) {
      showMessage(
        "Please enter both role and service.",
        "error"
      );
      return;
    }

    try {
      setSaving(true);
      setMessage("");

      // Find an existing role-service combination
      const existingPermission = permissions.find(
        (permission) =>
          permission.role?.trim().toLowerCase() ===
            role.trim().toLowerCase() &&
          permission.service?.trim().toLowerCase() ===
            service.trim().toLowerCase()
      );

      if (existingPermission) {
        // Update the existing permission
        await axios.put(
          `${API_URL}/permissions/${existingPermission._id}`,
          {
            allowed: Boolean(allowed)
          }
        );

        showMessage(
          `${role} → ${service} updated successfully: ${
            allowed ? "Access Allowed" : "Access Denied"
          }.`,
          "success"
        );
      } else {
        // Create a new permission
        await axios.post(
          `${API_URL}/permissions`,
          {
            role: role.trim(),
            service: service.trim(),
            allowed: Boolean(allowed)
          }
        );

        showMessage(
          `${role} → ${service} permission added successfully.`,
          "success"
        );
      }

      // Fetch the latest database records
      await fetchPermissions();

    } catch (error) {
      console.error("Permission save error:", error);

      showMessage(
        error.response?.data?.message ||
          "Failed to save permission. Check Flask backend.",
        "error"
      );
    } finally {
      setSaving(false);
    }
  };

  // =====================================================
  // TOGGLE EXISTING PERMISSION
  // =====================================================

  const togglePermission = async (permission) => {
    const newStatus = !permission.allowed;

    try {
      setUpdatingId(permission._id);
      setMessage("");

      await axios.put(
        `${API_URL}/permissions/${permission._id}`,
        {
          allowed: newStatus
        }
      );

      showMessage(
        `${permission.role} → ${permission.service}: ${
          newStatus ? "Access Allowed" : "Access Denied"
        }.`,
        "success"
      );

      await fetchPermissions();

    } catch (error) {
      console.error("Error updating permission:", error);

      showMessage(
        error.response?.data?.message ||
          "Failed to update permission.",
        "error"
      );
    } finally {
      setUpdatingId(null);
    }
  };

  // =====================================================
  // DELETE PERMISSION
  // =====================================================

  const deletePermission = async (permission) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete ${permission.role} permission for ${permission.service}?`
    );

    if (!confirmed) return;

    try {
      setDeletingId(permission._id);
      setMessage("");

      await axios.delete(
        `${API_URL}/permissions/${permission._id}`
      );

      showMessage(
        "Permission deleted successfully.",
        "success"
      );

      await fetchPermissions();

    } catch (error) {
      console.error("Error deleting permission:", error);

      showMessage(
        error.response?.data?.message ||
          "Failed to delete permission.",
        "error"
      );
    } finally {
      setDeletingId(null);
    }
  };

  // =====================================================
  // SUMMARY COUNTS
  // =====================================================

  const allowedCount = permissions.filter(
    (permission) => permission.allowed === true
  ).length;

  const deniedCount = permissions.filter(
    (permission) => permission.allowed === false
  ).length;

  const configuredRoles = new Set(
    permissions.map((permission) => permission.role)
  ).size;

  // =====================================================
  // STYLING HELPERS
  // =====================================================

  const inputStyle = {
    padding: "12px",
    borderRadius: "10px",
    border: "1px solid rgba(255,255,255,0.2)",
    background: "rgba(255,255,255,0.08)",
    color: "white",
    outline: "none",
    minWidth: "150px"
  };

  const buttonStyle = {
    background: "#3b82f6",
    color: "white",
    border: "none",
    padding: "12px 20px",
    borderRadius: "10px",
    cursor: "pointer",
    fontWeight: "bold"
  };

  // =====================================================
  // DASHBOARD UI
  // =====================================================

  return (
    <div
      style={{
        padding: "20px",
        color: "white"
      }}
    >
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
          <h1
            style={{
              color: "#60a5fa",
              marginBottom: "8px"
            }}
          >
            👥 Roles & Permissions
          </h1>

          <p style={{ color: "#94a3b8" }}>
            Manage role-based access to TrustID services.
          </p>
        </div>

        <button
          onClick={fetchPermissions}
          disabled={loading}
          style={{
            ...buttonStyle,
            opacity: loading ? 0.6 : 1
          }}
        >
          {loading ? "Refreshing..." : "↻ Refresh"}
        </button>
      </div>

      {/* SUMMARY CARDS */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit, minmax(170px, 1fr))",
          gap: "15px",
          marginBottom: "25px"
        }}
      >
        <div style={summaryCardStyle}>
          <h2 style={{ color: "#60a5fa" }}>
            {permissions.length}
          </h2>
          <p>Total Permissions</p>
        </div>

        <div style={summaryCardStyle}>
          <h2 style={{ color: "#22c55e" }}>
            {allowedCount}
          </h2>
          <p>Allowed Permissions</p>
        </div>

        <div style={summaryCardStyle}>
          <h2 style={{ color: "#ef4444" }}>
            {deniedCount}
          </h2>
          <p>Denied Permissions</p>
        </div>

        <div style={summaryCardStyle}>
          <h2 style={{ color: "#a78bfa" }}>
            {configuredRoles}
          </h2>
          <p>Configured Roles</p>
        </div>
      </div>

      {/* MESSAGE */}

      {message && (
        <div
          style={{
            padding: "12px",
            marginBottom: "20px",
            borderRadius: "10px",
            background:
              messageType === "error"
                ? "rgba(239,68,68,0.15)"
                : "rgba(34,197,94,0.15)",
            border:
              messageType === "error"
                ? "1px solid #ef4444"
                : "1px solid #22c55e",
            color:
              messageType === "error"
                ? "#fca5a5"
                : "#86efac"
          }}
        >
          {message}
        </div>
      )}

      {/* ADD OR UPDATE PERMISSION */}

      <div style={glassCardStyle}>
        <h2
          style={{
            color: "#60a5fa",
            marginBottom: "20px"
          }}
        >
          ➕ Configure Permission
        </h2>

        <div
          style={{
            display: "flex",
            gap: "12px",
            flexWrap: "wrap",
            alignItems: "center"
          }}
        >
          {/* ROLE */}

          <select
            value={role}
            onChange={(e) => setRole(e.target.value)}
            style={{
              ...inputStyle,
              background: "#1e293b"
            }}
          >
            <option value="Student">Student</option>
            <option value="Faculty">Faculty</option>
            <option value="Admin">Admin</option>
          </select>

          {/* SERVICE */}

          <input
            placeholder="Enter service name"
            value={service}
            onChange={(e) => setService(e.target.value)}
            style={inputStyle}
          />

          {/* ACCESS STATUS */}

          <select
            value={String(allowed)}
            onChange={(e) =>
              setAllowed(e.target.value === "true")
            }
            style={{
              ...inputStyle,
              background: "#1e293b"
            }}
          >
            <option value="true">Allow Access</option>
            <option value="false">Deny Access</option>
          </select>

          {/* SAVE BUTTON */}

          <button
            onClick={addPermission}
            disabled={saving}
            style={{
              ...buttonStyle,
              opacity: saving ? 0.6 : 1,
              cursor: saving ? "not-allowed" : "pointer"
            }}
          >
            {saving ? "Saving..." : "➕ Save Permission"}
          </button>
        </div>

        <p
          style={{
            color: "#94a3b8",
            fontSize: "13px",
            marginTop: "12px"
          }}
        >
          Existing role-service permissions will be updated.
          New combinations will be added.
        </p>
      </div>

      {/* PERMISSIONS TABLE */}

      <div
        style={{
          ...glassCardStyle,
          marginTop: "25px",
          overflowX: "auto"
        }}
      >
        <h2
          style={{
            color: "#60a5fa",
            marginBottom: "20px"
          }}
        >
          🔐 Configured Access Permissions
        </h2>

        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            color: "white",
            minWidth: "650px"
          }}
        >
          <thead>
            <tr
              style={{
                background: "rgba(59,130,246,0.8)"
              }}
            >
              <th style={tableHeaderStyle}>Role</th>
              <th style={tableHeaderStyle}>Service</th>
              <th style={tableHeaderStyle}>Access Status</th>
              <th style={tableHeaderStyle}>Action</th>
            </tr>
          </thead>

          <tbody>
            {loading && permissions.length === 0 ? (
              <tr>
                <td colSpan="4" style={emptyCellStyle}>
                  Loading permissions...
                </td>
              </tr>
            ) : permissions.length === 0 ? (
              <tr>
                <td colSpan="4" style={emptyCellStyle}>
                  No permissions configured yet.
                </td>
              </tr>
            ) : (
              permissions.map((permission) => (
                <tr
                  key={permission._id}
                  style={{
                    borderBottom:
                      "1px solid rgba(255,255,255,0.08)"
                  }}
                >
                  <td style={tableCellStyle}>
                    {permission.role}
                  </td>

                  <td style={tableCellStyle}>
                    {permission.service}
                  </td>

                  <td style={tableCellStyle}>
                    <span
                      style={{
                        background: permission.allowed
                          ? "rgba(34,197,94,0.18)"
                          : "rgba(239,68,68,0.18)",
                        color: permission.allowed
                          ? "#4ade80"
                          : "#f87171",
                        padding: "7px 14px",
                        borderRadius: "20px",
                        fontWeight: "bold",
                        display: "inline-block"
                      }}
                    >
                      {permission.allowed
                        ? "✓ ALLOWED"
                        : "✕ DENIED"}
                    </span>
                  </td>

                  <td
                    style={{
                      ...tableCellStyle,
                      display: "flex",
                      gap: "8px",
                      flexWrap: "wrap"
                    }}
                  >
                    {/* ALLOW / DENY BUTTON */}

                    <button
                      onClick={() =>
                        togglePermission(permission)
                      }
                      disabled={
                        updatingId === permission._id ||
                        deletingId === permission._id
                      }
                      style={{
                        background: permission.allowed
                          ? "#dc2626"
                          : "#16a34a",
                        color: "white",
                        border: "none",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        fontWeight: "bold",
                        opacity:
                          updatingId === permission._id
                            ? 0.6
                            : 1
                      }}
                    >
                      {updatingId === permission._id
                        ? "Updating..."
                        : permission.allowed
                        ? "Deny"
                        : "Allow"}
                    </button>

                    {/* DELETE BUTTON */}

                    <button
                      onClick={() =>
                        deletePermission(permission)
                      }
                      disabled={
                        deletingId === permission._id ||
                        updatingId === permission._id
                      }
                      style={{
                        background: "#475569",
                        color: "white",
                        border: "none",
                        padding: "8px 12px",
                        borderRadius: "8px",
                        cursor: "pointer",
                        opacity:
                          deletingId === permission._id
                            ? 0.6
                            : 1
                      }}
                    >
                      {deletingId === permission._id
                        ? "Deleting..."
                        : "🗑 Delete"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* SECURITY INFORMATION */}

      <div
        style={{
          marginTop: "20px",
          padding: "15px",
          background: "rgba(59,130,246,0.10)",
          border: "1px solid rgba(96,165,250,0.25)",
          borderRadius: "12px",
          color: "#bfdbfe"
        }}
      >
        <strong>🛡️ Access Control Information</strong>

        <p
          style={{
            marginBottom: 0,
            lineHeight: 1.7
          }}
        >
          Access is determined by the configured role and
          service permission. Missing permissions must be
          treated as denied. Changes made here are saved
          in MongoDB.
        </p>
      </div>
    </div>
  );
}

// =====================================================
// REUSABLE STYLES
// =====================================================

const glassCardStyle = {
  background: "rgba(255,255,255,0.08)",
  backdropFilter: "blur(15px)",
  border: "1px solid rgba(255,255,255,0.15)",
  borderRadius: "15px",
  padding: "20px"
};

const summaryCardStyle = {
  ...glassCardStyle,
  textAlign: "center"
};

const tableHeaderStyle = {
  padding: "15px",
  textAlign: "left"
};

const tableCellStyle = {
  padding: "15px",
  verticalAlign: "middle"
};

const emptyCellStyle = {
  padding: "25px",
  textAlign: "center",
  color: "#94a3b8"
};

export default Faculty;
