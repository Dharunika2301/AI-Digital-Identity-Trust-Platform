import { useState } from "react";

import {
  LineChart,
  Line,
  BarChart,
  Bar,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer
} from "recharts";

function AttendanceTrend({
  attendance
}) {

  const [range,
    setRange] =
    useState("7");

  const filteredAttendance =
    attendance.filter(
      (record) => {

        const attendanceDate =
          new Date(
            record.date
          );

        const today =
          new Date();

        const difference =
          (today -
            attendanceDate) /
          (
            1000 *
            60 *
            60 *
            24
          );

        return (
          difference <=
          Number(range)
        );

      }
    );

  // Daily

  const dailyData = {};

  filteredAttendance.forEach(
    (record) => {

      const date =
        record.date;

      if (
        !dailyData[date]
      ) {
        dailyData[date] = 0;
      }

      dailyData[date]++;

    }
  );

  const dailyChartData =
    Object.keys(
      dailyData
    ).map((date) => ({
      date,
      count:
        dailyData[date]
    }));

  // Weekly

  const weeklyData = {};

  filteredAttendance.forEach(
    (record) => {

      const week =
        "Week " +
        Math.ceil(
          new Date(
            record.date
          ).getDate() / 7
        );

      if (
        !weeklyData[week]
      ) {
        weeklyData[week] = 0;
      }

      weeklyData[week]++;

    }
  );

  const weeklyChartData =
    Object.keys(
      weeklyData
    ).map((week) => ({
      week,
      count:
        weeklyData[week]
    }));

  // Monthly

  const monthlyData = {};

  filteredAttendance.forEach(
    (record) => {

      const month =
        new Date(
          record.date
        ).toLocaleString(
          "default",
          {
            month:
              "short"
          }
        );

      if (
        !monthlyData[
          month
        ]
      ) {
        monthlyData[
          month
        ] = 0;
      }

      monthlyData[
        month
      ]++;

    }
  );

  const monthlyChartData =
    Object.keys(
      monthlyData
    ).map((month) => ({
      month,
      count:
        monthlyData[
          month
        ]
    }));

  const cardStyle = {

    background:
      "rgba(255,255,255,0.08)",

    backdropFilter:
      "blur(15px)",

    border:
      "1px solid rgba(255,255,255,0.15)",

    borderRadius:
      "15px",

    padding:
      "20px",

    marginBottom:
      "30px",

    boxShadow:
      "0 8px 32px rgba(0,0,0,0.3)"
  };

  return (

    <div
      style={{
        marginTop:
          "40px",
        color:
          "white"
      }}
    >

      <h2
        style={{
          color:
            "#60a5fa",
          marginBottom:
            "20px"
        }}
      >
        📈 Attendance Trends
      </h2>

      <p>
        Showing data
        for last{" "}
        {range}
        {" "}
        days
      </p>

      <div
        style={{
          marginBottom:
            "25px"
        }}
      >

        <button
          onClick={() =>
            setRange(
              "7"
            )
          }
          style={{
            marginRight:
              "10px",
            padding:
              "10px 15px",
            border:
              "none",
            borderRadius:
              "10px",
            background:
              "#3b82f6",
            color:
              "white",
            cursor:
              "pointer"
          }}
        >
          Last 7 Days
        </button>

        <button
          onClick={() =>
            setRange(
              "30"
            )
          }
          style={{
            marginRight:
              "10px",
            padding:
              "10px 15px",
            border:
              "none",
            borderRadius:
              "10px",
            background:
              "#3b82f6",
            color:
              "white",
            cursor:
              "pointer"
          }}
        >
          Last 30 Days
        </button>

        <button
          onClick={() =>
            setRange(
              "180"
            )
          }
          style={{
            padding:
              "10px 15px",
            border:
              "none",
            borderRadius:
              "10px",
            background:
              "#3b82f6",
            color:
              "white",
            cursor:
              "pointer"
          }}
        >
          Last 6 Months
        </button>

      </div>

      {/* Daily */}

      <div
  style={{
    display: "grid",
    gridTemplateColumns:
      "1fr 1fr",
    gap: "20px",
    marginBottom: "30px"
  }}
>
  {/* Daily */}

  <div style={cardStyle}>

    <h3
      style={{
        color: "#60a5fa"
      }}
    >
      📅 Daily Attendance
    </h3>

    <ResponsiveContainer
      width="100%"
      height={300}
    >
      <LineChart
        data={dailyChartData}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#334155"
        />

        <XAxis
          dataKey="date"
          tick={{
            fill: "#ffffff"
          }}
        />

        <YAxis
          tick={{
            fill: "#ffffff"
          }}
        />

        <Tooltip />

        <Line
          type="monotone"
          dataKey="count"
          stroke="#60a5fa"
          strokeWidth={3}
        />
      </LineChart>
    </ResponsiveContainer>

  </div>

  {/* Weekly */}

  <div style={cardStyle}>

    <h3
      style={{
        color: "#60a5fa"
      }}
    >
      📊 Weekly Attendance
    </h3>

    <ResponsiveContainer
      width="100%"
      height={300}
    >
      <BarChart
        data={weeklyChartData}
      >
        <CartesianGrid
          strokeDasharray="3 3"
          stroke="#334155"
        />

        <XAxis
          dataKey="week"
          tick={{
            fill: "#ffffff"
          }}
        />

        <YAxis
          tick={{
            fill: "#ffffff"
          }}
        />

        <Tooltip />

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

</div>

      {/* Monthly */}

      <div
        style={
          cardStyle
        }
      >

        <h3
          style={{
            color:
              "#60a5fa"
          }}
        >
          📈 Monthly Attendance
        </h3>

        <ResponsiveContainer
          width="100%"
          height={300}
        >

          <AreaChart
            data={
              monthlyChartData
            }
          >

            <CartesianGrid
              strokeDasharray="3 3"
              stroke="#334155"
            />

            <XAxis
              dataKey="month"
              tick={{
                fill:
                  "#ffffff"
              }}
            />

            <YAxis
              tick={{
                fill:
                  "#ffffff"
              }}
            />

            <Tooltip />

            <Area
              type="monotone"
              dataKey="count"
              stroke="#22c55e"
              fill="#22c55e"
            />

          </AreaChart>

        </ResponsiveContainer>

      </div>

    </div>

  );

}

export default AttendanceTrend;