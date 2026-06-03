import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function AttendanceChart({ attendance }) {

  const presentCount =
    attendance.filter(
      (record) =>
        record.status === "Present" ||
        record.status ===
          "Access Granted"
    ).length;

  const unknownCount =
    attendance.filter(
      (record) =>
        record.name === "Unknown" ||
        record.identity ===
          "Unknown"
    ).length;

  const data = [
    {
      name: "Verified",
      count: presentCount
    },
    {
      name: "Unknown",
      count: unknownCount
    }
  ];

  return (

    <div
      style={{

        marginTop: "40px",

        width: "100%",

        height: "280px",

        background:
          "rgba(255,255,255,0.08)",

        backdropFilter:
          "blur(15px)",

        border:
          "1px solid rgba(255,255,255,0.15)",

        borderRadius: "15px",

        padding: "15px",

        boxShadow:
          "0 8px 32px rgba(0,0,0,0.3)"
      }}
    >

      <h2
        style={{
          color: "#60a5fa",
          marginBottom: "20px",
          fontSize: "18px"
        }}
      >
        📊 Identity Verification Analytics
      </h2>

      <ResponsiveContainer
        width="100%"
        height="80%"
      >

        <BarChart data={data}>

          <CartesianGrid
            stroke="#334155"
            strokeDasharray="3 3"
          />

          <XAxis
            dataKey="name"
            tick={{
              fill: "#ffffff"
            }}
          />

          <YAxis
            tick={{
              fill: "#ffffff"
            }}
          />

          <Tooltip
            contentStyle={{
              background:
                "#0f172a",
              border:
                "1px solid #3b82f6",
              color:
                "#ffffff"
            }}
          />

          <Bar
            dataKey="count"
            fill="#3b82f6"
            radius={[
              10,
              10,
              0,
              0
            ]}
          />

        </BarChart>

      </ResponsiveContainer>

    </div>

  );

}

export default AttendanceChart;