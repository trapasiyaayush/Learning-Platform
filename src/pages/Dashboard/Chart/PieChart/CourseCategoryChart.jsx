import React, { useMemo, useCallback } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer } from "recharts";
import styles from "./CourseCategoryChart.module.css";

export default function CourseCategoryChart({ categoryData = [] }) {
  // random colors generators
  const generateRandomColors = (count) => {
    const colors = new Set();
    while (colors.size < count) {
      const color = `hsl(${Math.floor(Math.random() * 360)}, 70%, 55%)`;
      colors.add(color);
    }
    return Array.from(colors);
  };

  const { data, total } = useMemo(() => {
    const arr = Array.isArray(categoryData) ? categoryData : [];
    const totalCount = arr.reduce((s, it) => s + (Number(it.count) || 0), 0);

    //generate random colors on mount
    const colors = generateRandomColors(Math.max(1, arr.length));

    const formatted = arr.map((item, idx) => {
      const count = Number(item.count) || 0;
      const percent = totalCount === 0 ? 0 : (count / totalCount) * 100;
      return {
        name: item._id ?? "Unknown",
        value: count,
        percentage: percent,
        color: colors[idx],
      };
    });

    return { data: formatted, total: totalCount };
  }, [categoryData]);

  // Tooltip formatter: show "count (xx.x%)"
  const tooltipFormatter = useCallback(
    (value, name) => {
      const pct = total === 0 ? 0 : (Number(value) / total) * 100;
      return [`${value} (${pct.toFixed(1)}%)`, name];
    },
    [total]
  );

  // label renderer: show "Name 34.5%"
  const labelRenderer = useCallback(({ name, percent }) => {
    const pct = (percent || 0) * 100;
    return `${name} ${pct.toFixed(1)}%`;
  }, []);

  // If no data, render a small placeholder to avoid empty chart
  if (!data || data.length === 0) {
    return (
      <div className={styles.chartCard}>
        <h4 className={styles.title}>Course Categories</h4>
        <p className={styles.subtitle}>Distribution by category</p>
        <div className={styles.chartContainer} style={{ padding: 40, textAlign: "center", fontWeight: "500" }}>
          No Category Found
        </div>
      </div>
    );
  }

  return (
    <div className={styles.chartCard}>
      <h4 className={styles.title}>Course Categories</h4>
      <p className={styles.subtitle}>Distribution by category</p>

      <div className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={data}
              dataKey="value"
              outerRadius={90}
              nameKey="name"
              labelLine={false}
              label={labelRenderer}
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip formatter={tooltipFormatter} />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
