import React from "react";
import API_URL from "../config/api";

function Reports() {

  const cardStyle = {

    background:
      "rgba(255,255,255,0.08)",

    backdropFilter:
      "blur(15px)",

    border:
      "1px solid rgba(255,255,255,0.15)",

    borderRadius: "15px",

    padding: "20px",

    width: "280px",

    color: "white",

    boxShadow:
      "0 8px 32px rgba(0,0,0,0.3)",

    transition: "0.3s"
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
          marginBottom: "30px"
        }}
      >
        📊 Identity Analytics &
        Trust Reports
      </h1>

    <div
  style={{
    display: "flex",
    gap: "20px",
    flexWrap: "wrap",
    justifyContent: "center",
    alignItems: "center"
  }}
>

        {/* Access Logs */}

        <div style={cardStyle}>

          <h3>
            📊 Access Log Analytics
          </h3>

          <p>
            Export complete access
            verification records.
          </p>

          <button
            onClick={() =>
              window.open(
                 `${API_URL}/export_excel`,
                "_blank"
              )
            }
            style={{
              padding:
                "12px 18px",

              backgroundColor:
                "#22c55e",

              color:
                "white",

              border:
                "none",

              borderRadius:
                "10px",

              cursor:
                "pointer",

              fontWeight:
                "bold"
            }}
          >
            Download Excel
          </button>

        </div>

        {/* PDF */}

        <div style={cardStyle}>

          <h3>
            📄 Verification Intelligence
          </h3>

          <p>
            Export verification
            reports in PDF format.
          </p>

          <button
            onClick={() =>
              window.open(
                `${API_URL}/export_pdf`,
                "_blank"
              )
            }
            style={{
              padding:
                "12px 18px",

              backgroundColor:
                "#ef4444",

              color:
                "white",

              border:
                "none",

              borderRadius:
                "10px",

              cursor:
                "pointer",

              fontWeight:
                "bold"
            }}
          >
            Download PDF
          </button>

        </div>

        {/* High Risk */}

        <div style={cardStyle}>

          <h3>
            ⚠ High-Risk Identity Analysis
          </h3>

          <p>
            Detect identities that
            require additional
            verification and review.
          </p>

        </div>

        {/* Trust Score */}

        <div style={cardStyle}>

          <h3>
            🛡 Trust Score Insights
          </h3>

          <p>
            Monitor identity trust
            score trends and
            verification statistics.
          </p>

        </div>

        {/* Unverified */}

        <div style={cardStyle}>

          <h3>
            🚨 Unverified Identity Detection
          </h3>

          <p>
            Review unknown and
            failed identity
            verification attempts.
          </p>

        </div>

        {/* Access Control */}

        <div style={cardStyle}>

          <h3>
            🔐 Access Control Monitoring
          </h3>

          <p>
            Analyze service access
            requests and permission
            usage patterns.
          </p>

        </div>

      </div>

      {/* Summary Section */}

      <div
        style={{

          marginTop: "40px",

          background:
            "rgba(255,255,255,0.08)",

          backdropFilter:
            "blur(15px)",

          border:
            "1px solid rgba(255,255,255,0.15)",

          borderRadius: "15px",

          padding: "25px"
        }}
      >

        <h2
          style={{
            color: "#60a5fa"
          }}
        >
          📈 Analytics Overview
        </h2>

        <p>
          This dashboard provides
          real-time insights into
          identity verification,
          trust scoring, access
          monitoring, and security
          analytics across the
          Digital Identity &
          Trust Platform.
        </p>

      </div>

    </div>

  );

}

export default Reports;