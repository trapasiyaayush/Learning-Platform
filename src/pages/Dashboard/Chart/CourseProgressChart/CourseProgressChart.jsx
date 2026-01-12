import React from "react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";


const BASE_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];

function makeProgressChartData(progressData = {}) {
  const completed = Array.isArray(progressData.completed) ? progressData.completed : [];
  const inProgress = Array.isArray(progressData.inProgress) ? progressData.inProgress : [];

  const n = Math.max(completed.length, inProgress.length);

  return new Array(n).fill(0).map((_, i) => {
    const monthIndex = i % 12;
    const yearSuffix = Math.floor(i / 12); // 0 -> first year, 1 -> second year
    const base = BASE_MONTHS[monthIndex] || `M${monthIndex + 1}`;
    const name = yearSuffix === 0 ? base : `${base} ${yearSuffix + 1}`;

    return {
      name,
      completed: completed[i] ?? 0,
      inProgress: inProgress[i] ?? 0,
    };
  });
}



export default function CourseProgressChart({ progressData = {} }) {

  const chartData = makeProgressChartData(progressData);

  // console.log("progressData: ", progressData);
  // console.log("chartData: ", chartData);
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e2e8f0",
        borderRadius: "10px",
        padding: "20px",
        flex: 1,
      }}
    >
      <h4 style={{ fontWeight: "600", marginBottom: "5px", fontSize: "1.25rem" }}>Course Progress</h4>
      <p style={{ color: "#64748b", fontSize: "1rem", marginBottom: "25px" }}>
        Completed vs In Progress
      </p>

      <ResponsiveContainer width="100%" height={300}>
        <BarChart data={chartData}>
          <CartesianGrid strokeDasharray="3 3" stroke="#ccc" />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip />
          <Legend
            wrapperStyle={{
              fontSize: "15px",
              marginTop: "15px",
            }}
          />


          <Bar dataKey="completed" fill="#10b981" barSize={20} />
          <Bar dataKey="inProgress" fill="#f59e0b" barSize={20} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
