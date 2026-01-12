import React, { useEffect, useMemo, useState } from "react";
import CountUp from "react-countup";
import { FiUsers, FiBookOpen, FiAward, FiTrendingUp } from "react-icons/fi";
import styles from "./Dashboard.module.css";
import CourseProgressChart from "./Chart/CourseProgressChart/CourseProgressChart";
import { LuBookOpen } from "react-icons/lu";
import Linechart from "./Chart/LineChart/Linecharts";
import CourseCategoryChart from "./Chart/PieChart/CourseCategoryChart";
import RecentActivity from "./RecentActivity/RecentActivity";
import Loader from "../Loader/Loader";
import axiosInstance from "../../api/axiosInstance";

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [data, setData] = useState([])
  // console.log('data: ', data);
  const summarycard = data?.summaryCards ?? {};
  const [InsightData, setInsightData] = useState([])
  // console.log('InsightData: ', InsightData);

  async function fetchdata() {
    try {
      setLoading(true)
      let response = await axiosInstance.get("/dashboard/overview")
      console.log('response: ', response.data.data);
      setData(response.data.data || {})
      setLoading(false)
    } catch (error) {
      console.log('error: ', error);
    } finally {
      setLoading(false)

    }
  }

  useEffect(() => {
    fetchdata()
  }, [])


  async function fetchInsightData() {
    try {
      setLoading(true)

      let response = await axiosInstance.get("/dashboard/insights");
      // console.log('response: ', response.data.data)
      setInsightData(response.data.data)
      setLoading(false)
    } catch (error) {
      console.log('error: ', error);
    } finally {
      setLoading(false)

    }
  }

  useEffect(() => {
    fetchInsightData()
  }, [])


  const stats = useMemo(() => {
    const safe = (val) => {
      if (val === null || val === undefined) return 0;
      const num = parseFloat(String(val).replace(/[^\d.-]+/g, ""));
      return Number.isNaN(num) ? 0 : num;
    };

    const activeCoursesValue = safe(summarycard?.activeCourses?.value);
    const activeCoursesGrowth = safe(summarycard?.activeCourses?.growth);

    const totalUsersValue = safe(summarycard?.totalUsers?.value);
    const totalUsersGrowth = safe(summarycard?.totalUsers?.growth);

    const certificatesValue = safe(summarycard?.certificatesIssued?.value);
    const certificatesGrowth = safe(summarycard?.certificatesIssued?.growth);

    const completionRateValue = safe(summarycard?.avgCompletionRate?.value);
    const completionRateGrowth = safe(summarycard?.avgCompletionRate?.growth);

    return [
      {
        id: 1,
        title: "Total Users",
        value: totalUsersValue || activeCoursesValue,
        percent: totalUsersGrowth || activeCoursesGrowth,
        isPercentage: false,
        icon: <FiUsers strokeWidth={2} />,
        iconBg: "#eff6ff",
        iconColor: "#155dfc",
      },
      {
        id: 2,
        title: "Active Courses",
        value: activeCoursesValue,
        percent: activeCoursesGrowth,
        isPercentage: false,
        icon: <LuBookOpen />,
        iconBg: "#f0fdf4",
        iconColor: "#00a63e",
      },
      {
        id: 3,
        title: "Certificates Issued",
        value: certificatesValue,
        percent: certificatesGrowth,
        isPercentage: false,
        icon: (
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="24"
            height="24"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="lucide lucide-award h-6 w-6"
            aria-hidden="true"
          >
            <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"></path>
            <circle cx="12" cy="8" r="6"></circle>
          </svg>
        ),
        iconBg: "#faf5ff",
        iconColor: "#9810fa",
      },
      {
        id: 4,
        title: "Avg. Completion Rate",
        value: completionRateValue,
        percent: completionRateGrowth,
        isPercentage: true,
        icon: <FiTrendingUp />,
        iconBg: "#fff7ed",
        iconColor: "#f54a00",
      },
    ];
  }, [summarycard]);

  return (
    <div className={styles.dashboardContainer}>

      <div className={styles.statsGrid}>

        {stats.map((item) => {
          const isPositive = Number(item.percent) >= 0;
          return (
            <div className={`${styles.card}`} key={item.id}>
              <div className={styles.cardTop}>
                <div
                  className={styles.iconBox}
                  style={{
                    backgroundColor: item.iconBg,
                    color: item.iconColor,
                  }}
                >
                  {item.icon}
                </div>
                <span
                  className={`${styles.percent} ${isPositive ? styles.positive : styles.negative
                    }`}
                >
                  {isPositive ? "+" : ""}
                  {item.percent}%
                </span>
              </div>
              <div className={styles.cardBottom}>
                <p className={styles.Cardtitle}>{item.title}</p>
                <h3 className={styles.value}>
                  <CountUp
                    start={0}
                    end={Number(item.value) || 0}
                    duration={2}
                    separator=","
                  />
                  {item.isPercentage && "%"}
                </h3>
              </div>
            </div>
          );
        })}
      </div>

      <div className={styles.ChartSection}>
        <Linechart trendData={data.enrollmentTrend} />
        <CourseProgressChart progressData={data.courseProgress} />
      </div>

      <div className={styles.courseSection}>
        <CourseCategoryChart categoryData={InsightData.courseCategories} />


        <div className={styles.topCourses}>
          <h4 className={styles.title}>Top Performing Courses</h4>
          <p className={styles.subtitle}>
            Based on enrollment and completion
          </p>

          {loading ? (
            <Loader />
          ) : InsightData?.topCourses?.length === 0 ? (
            <p style={{ padding: 40, textAlign: "center", fontWeight: "500"}}>No Data Found</p>
          ) : (
            <ul className={styles.courseList}>
              {InsightData?.topCourses?.map((course, index) => (
                <li key={index} className={styles.courseItem}>
                  <div>
                    <p className={styles.courseName}>{course.title}</p>

                    <div className={styles.courseStats}>
                      <span>{course.enrolled} enrolled</span>
                      <span>{course.completed} completed</span>
                    </div>
                  </div>

                  <span className={styles.coursePercent}>
                    {course.completionRate}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>

      </div>

      <RecentActivity ActivityData={InsightData.recentActivity} />

      {loading && <Loader />}
    </div>
  );
}


