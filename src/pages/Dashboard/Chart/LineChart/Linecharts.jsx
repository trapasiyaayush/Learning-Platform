import React from "react";
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import styles from './Linecharts.module.css'

const BASE_MONTHS = [
  "Jan", "Feb", "Mar", "Apr", "May", "Jun",
  "Jul", "Aug", "Sep", "Oct", "Nov", "Dec",
];


function makeChartData(trendData = []) {
  const n = trendData.length || 0;
  const result = new Array(n).fill(0).map((_, i) => {
    const monthIndex = i % 12;
    const yearSuffix = Math.floor(i / 12); // 0 means first year, 1 means second year
    const base = BASE_MONTHS[monthIndex] || `M${monthIndex + 1}`;
    const name = yearSuffix === 0 ? base : `${base} ${yearSuffix + 1}`; // "Jan", "Feb 2", ...
    return { name, enroll: trendData[i] ?? 0 };
  });
  return result;
}

export default function Linecharts({ trendData = [] }) {
  const data = makeChartData(trendData);
  // console.log("trendData: ", trendData);
  // console.log("chart data: ", data);


  return (
    <div className={styles.lineContainer} >
      <h4 style={{ fontWeight: "600", marginBottom: "5px", fontSize: "1.25rem" }}>Enrollment Trend</h4>
      <p style={{ color: "#64748b", fontSize: "1rem", marginBottom: "25px" }}>
        Monthly course enrollments
      </p>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart data={data} margin={{ top: 5, right: 12, bottom: 5, left: 0 }}>
          <CartesianGrid stroke="#ccc" strokeDasharray="3 3" />
          <Line
            type="monotone"
            dataKey="enroll"
            stroke="#3b82f6"
            strokeWidth={2}
            dot={{ stroke: "#3b82f6", fill: "#fff", r: 3 }}
          />
          <XAxis dataKey="name" />
          <YAxis />
          <Tooltip cursor={{ strokeDasharray: "3 3", stroke: "#aaa" }} />
        </LineChart>
      </ResponsiveContainer>
    </div>
  )
}


