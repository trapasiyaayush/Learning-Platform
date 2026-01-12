 import React, { useEffect, useState } from "react";
import styles from "./LearningPath.module.css";
import { useNavigate } from "react-router-dom";
import { getDecryptedItem } from "../../utils/secureStorage";
import axiosInstance from "../../api/axiosInstance";
import Loader from "../../pages/Loader/Loader";

const LearningPath = () => {
  const navigate = useNavigate();
  const baseUrl = import.meta.env.VITE_REACT_API_URL;
  const userId = getDecryptedItem("user");

  const [animatedProgress, setAnimatedProgress] = useState([]);
  const [summary, setSummary] = useState({
    inProgress: 0,
    completed: 0,
    totalHours: 0
  });

  const [courses, setCourses] = useState({
    inProgress: [],
    completed: []
  });
  console.log('courses: ', courses);

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);

        const [summaryResponse, coursesResponse] = await Promise.all([
          axiosInstance.get(`${baseUrl}/user-course/summary/${userId}`),
          axiosInstance.get(`${baseUrl}/user-course/courses/${userId}`, {
            params: { page: 1, limit: 10 }
          })
        ]);

        if (summaryResponse.data.success) {
          const data = summaryResponse.data.data;
          console.log('data: ', data);
          setSummary({
            inProgress: data.inProgress ,
            completed: data.completed,
            totalHours: data.totalHours || 0
          });
        }

        if (coursesResponse.data.success) {
          const data = coursesResponse.data.data;
          setCourses({
            inProgress: data.inProgress || [],
            completed: data.completed || []
          });
        }

      } catch (error) {
        console.error("❌ Error fetching data:", error);
        setCourses({
          inProgress: [],
          completed: []
        });
      } finally {
        setLoading(false);
      }
    };

    if (userId) fetchData();
    else setLoading(false);
  }, [userId, baseUrl]);

  // ==== Animate Progress AFTER courses have loaded ====
  useEffect(() => {
    if (courses?.inProgress?.length > 0) {
      setAnimatedProgress(
        courses.inProgress.map((c) => c?.progress || 0)
      );
    }
  }, [courses]);

  if (loading) return <Loader />;

  return (
    <div className={styles.spaceY6}>
      
      {/* ---- Stats Cards ---- */}
      <div className={styles.grid3Col}>
        <div className={styles.card}>
          <div className={styles.cardContent}>
            <div className={styles.flexGap4}>
              <div className={`${styles.iconBox} ${styles.blueBox}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={styles.icon}>
                  <path d="M12 7v14"></path>
                  <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 
                          4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 
                          1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"></path>
                </svg>
              </div>
              <div>
                <p className={styles.textGraySmall}>In Progress</p>
                <p className={styles.text2xl}>{summary.inProgress}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardContent}>
            <div className={styles.flexGap4}>
              <div className={`${styles.iconBox} ${styles.greenBox}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={styles.icon}>
                  <circle cx="12" cy="12" r="10"></circle>
                  <path d="m9 12 2 2 4-4"></path>
                </svg>
              </div>
              <div>
                <p className={styles.textGraySmall}>Completed</p>
                <p className={styles.text2xl}>{summary.completed}</p>
              </div>
            </div>
          </div>
        </div>

        <div className={styles.card}>
          <div className={styles.cardContent}>
            <div className={styles.flexGap4}>
              <div className={`${styles.iconBox} ${styles.purpleBox}`}>
                <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                  viewBox="0 0 24 24" fill="none" stroke="currentColor"
                  strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                  className={styles.icon}>
                  <path d="M12 6v6l4 2"></path>
                  <circle cx="12" cy="12" r="10"></circle>
                </svg>
              </div>
              <div>
                <p className={styles.textGraySmall}>Total Hours</p>
                <p className={styles.text2xl}>{summary.totalHours}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* ---- In Progress Section ---- */}
      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h4 className={styles.cardTitle}>In Progress</h4>
        </div>

        <div className={styles.cardContent}>
          {courses.inProgress.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
              No courses in progress
            </p>
          ) : (
            <div className={styles.spaceY4}>
              {courses.inProgress.map((course, i) => (
                <div key={course._id} className={styles.courseCard}>
                  <div className={styles.courseImageBox}>
                    <img
                      src={course.thumbnailUrl}
                      alt={course.title}
                      style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                      onError={(e) => {
                        e.target.style.display = 'none';
                        e.target.nextSibling.style.display = 'block';
                      }}
                       loading="lazy"
                    />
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
                      className={styles.largeIcon}
                      style={{ display: 'none' }}
                    >
                      <path d="M12 7v14"></path>
                      <path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 
                              1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 
                              4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 
                              1h-6a3 3 0 0 0-3 3 3 3 0 0 
                              0-3-3z"></path>
                    </svg>
                  </div>

                  <div className={styles.courseInfo}>
                    <div className={styles.flexGap2}>
                      <h3 className={styles.courseTitle}>{course.title}</h3>
                      <span className={styles.badge}>{course.categoryName || 'Course'}</span>
                    </div>
                    <p className={styles.textGraySmall}>{course.instructorName}</p>
                    <div className={styles.progressRow}>
                      <div className={styles.progressBar}>
                        <div
                          className={styles.progressIndicator}
                          style={{
                            transform: `translateX(-${100 - (animatedProgress[i] || 0)}%)`
                          }}
                        ></div>
                      </div>
                      <span className={styles.textGraySmall2}>
                        {course.progress || 0}% complete
                      </span>
                    </div>
                  </div>

                  <button
                    className={styles.primaryBtn}
                    onClick={() => navigate(`/employee/CourseDetails/${course._id}`)}
                  >
                    Continue
                  </button>

                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className={styles.card}>
        <div className={styles.cardHeader}>
          <h4 className={styles.cardTitle}>Completed Courses</h4>
        </div>
        <div className={styles.cardContent}>
          {courses.completed.length === 0 ? (
            <p style={{ textAlign: 'center', color: '#666', padding: '20px' }}>
              No completed courses yet
            </p>
          ) : (
            <div className={styles.grid2Col}>
              {courses.completed.map((c) => (
                <div key={c._id} className={styles.completedCard}
                  onClick={() => navigate(`/employee/CourseDetails/${c._id}`)}
                >
                  <div className={styles.completedFlex}>
                    <div className={styles.completedIconBox}>
                      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24"
                        viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
                        className={styles.completedIcon}>
                        <circle cx="12" cy="12" r="10"></circle>
                        <path d="m9 12 2 2 4-4"></path>
                      </svg>
                    </div>
                    <div className={styles.completedInfo}>
                      <h6 className="mb-0">{c.title}</h6>
                      <p className={`${styles.textGraySmall} mt-0 mb-2`}>{c.instructorName}</p>
                      <div className={styles.completedRow}>
                        <span className={styles.completedBadge}>Completed</span>
                        <button className={styles.viewBtn}>View Certificate</button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

    </div>
  );
};

export default LearningPath;
