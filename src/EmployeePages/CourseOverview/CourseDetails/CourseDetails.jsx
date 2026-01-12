import React, { useEffect, useState } from "react";
import styles from "./CourseDetails.module.css";
import {
  ArrowLeft,
  Award,
  CirclePlay,
  Clock,
  FileText,
  Users,
  Lock,
} from "lucide-react";
import CurriculumTab from "./CurriculumTab/CurriculumTab";
import AboutTab from "./AboutTab/AboutTab";
import { useNavigate, useParams } from "react-router-dom";
import CertificatePopup from "./CertificatePopup/CertificatePopup";
import axiosInstance from "../../../api/axiosInstance";
import { getDecryptedItem } from "../../../utils/secureStorage";
import { useDispatch } from "react-redux";
import { setHeaderTitle } from "../../../Store/uiSlice";
import Loader from "../../../pages/Loader/Loader"

export default function CourseDetails() {
  const userId = getDecryptedItem("user");
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [courseDetails, setCourseDetails] = useState(null);

  const [activeTab, setActiveTab] = useState("curriculum");
  const [showModal, setShowModal] = useState(false);
  const navigate = useNavigate();
  const dispatch = useDispatch();



  async function getDetails() {
    try {
      setLoading(true);
      let response = await axiosInstance.get(
        `/user-course/employee/details/${userId}/${id}`
      );

      const data = response.data.data;

      if (data?.title) {
        dispatch(setHeaderTitle({ title: data.title }));
      }

      setCourseDetails(data || {});


      if (
        response.data.data?.isCompleted &&
        !response.data.data?.isCloudCompleted
      ) {
        setShowModal(true);
      }
      setLoading(false);
    } catch (e) {
      console.log(e);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (id) getDetails();
  }, [id]);




  //for continue learning button
  function findFirstIncompleteLesson(course) {
    if (!course?.curriculum || !Array.isArray(course.curriculum)) return null;

    for (const module of course.curriculum) {
      if (!module?.lessons || !Array.isArray(module.lessons)) continue;

      for (const lesson of module.lessons) {
        if (lesson?.isCompleted !== true) {
          return {
            moduleId: module._id,
            lessonId: lesson._id,
          };
        }
      }
    }

    return null;
  }

  const handleContinueLearning = () => {
    if (!courseDetails) return;

    const found = findFirstIncompleteLesson(courseDetails);

    if (found) {
      navigate("/employee/Video", {
        state: {
          userId,
          courseId: courseDetails._id,
          moduleId: found.moduleId,
          lessonId: found.lessonId,
        },
      });
    } else {
      //All lessons completed thensend to last lesson
      const firstModule = courseDetails?.curriculum?.[0];
      const firstLesson = firstModule?.lessons?.[0];
      if (firstLesson && firstModule) {
        navigate("/employee/Video", {
          state: {
            userId,
            courseId: courseDetails._id,
            moduleId: firstModule._id,
            lessonId: firstLesson._id,
          },
        });
      } else {
        console.warn("No lesson found to continue.");
      }
    }
  };

  return (
    <>
      <button
        type="button"
        className={styles.backButton}
        onClick={() => navigate("/employee/course")}
      >
        <ArrowLeft className={styles.backicon} />
        Back to Library
      </button>

      <div className={styles.gridContainer}>
        <div className={styles.leftSection}>
          <div className={styles.courseHeader}>
            <div className={styles.badgeWrapper}>
              <span className={`${styles.badge} ${styles.primaryBadge}`}>
                {courseDetails?.categoryName}
              </span>
              <span className={styles.badge}>{courseDetails?.levelName}</span>
            </div>

            <h1 className={styles.title}>{courseDetails?.title}</h1>

            <p className={styles.description}>{courseDetails?.description}</p>

            <div className={styles.metaInfo}>
              <div className={styles.metaItem}>
                <Users strokeWidth={2} className={styles.icon} />
                <span className={styles.boldText}>
                  {courseDetails?.studentsCount} students
                </span>
              </div>
              <div className={styles.metaItem}>
                <Clock className={styles.icon} />
                <span className={styles.boldText}>
                  {courseDetails?.duration}
                </span>
              </div>
            </div>
          </div>

          <div className={styles.tabsContainer}>
            <div
              className={styles.tabList}
              role="tablist"
              aria-orientation="horizontal"
            >
              <button
                role="tab"
                aria-selected={activeTab === "curriculum"}
                className={`${styles.tabButton} ${activeTab === "curriculum" ? styles.active : ""
                  }`}
                onClick={() => setActiveTab("curriculum")}
              >
                Curriculum
              </button>

              <button
                role="tab"
                aria-selected={activeTab === "about"}
                className={`${styles.tabButton} ${activeTab === "about" ? styles.active : ""
                  }`}
                onClick={() => setActiveTab("about")}
              >
                About
              </button>
            </div>

            <div className={styles.tabContent}>
              {activeTab === "curriculum" ? (
                <CurriculumTab data={courseDetails} />
              ) : (
                <AboutTab data={courseDetails} />
              )}
            </div>
          </div>
        </div>
        <div className={styles.rightSection}>
          <div className={styles.card}>
            <div className={styles.cardContent}>


              <div className={styles.progressSection}>
                <div className={styles.progressHeader}>
                  <span className={styles.progressTitle}>
                    Your Progress
                  </span>
                  <span className={styles.progressPercent}>
                    {courseDetails?.progress}%
                  </span>
                </div>
                <div className={styles.progressBar}>
                  <div
                    className={styles.progressFill}
                    style={{
                      "--progress": `${courseDetails?.progress}%`,
                      "--barColor": "#532076",
                    }}
                  >
                    <div className={styles.glow}></div>
                  </div>
                </div>
              </div>

              <button
                className={`${styles.btn} ${styles.btnPrimary}`}
                onClick={handleContinueLearning}
                disabled={!courseDetails}
              >
                Continue Learning
              </button>

              <div className={styles.tooltipWrapper}>
                <button
                  className={`${styles.btn} ${styles.btnOutline} ${courseDetails?.progress === 100 ? "" : styles.disabled
                    }`}
                  onClick={() => setShowModal(true)}
                >
                  {courseDetails?.progress === 100 ? (
                    <Award size={16} className={styles.cerificateicon} />
                  ) : (
                    <Lock size={16} className={styles.cerificateicon} />
                  )}
                  View Certificate
                </button>

                {courseDetails?.progress !== 100 && (
                  <span className={styles.tooltip}>
                    Complete all lessons to unlock your certificate
                  </span>
                )}
              </div>



              {showModal && (
                <CertificatePopup
                  handleContinueLearning={handleContinueLearning}
                  courseDetails={courseDetails}
                  progress={courseDetails?.progress}
                  onClose={() => setShowModal(false)}
                />
              )}
            </div>
          </div>

          {/* Course Includes Card */}
          <div className={styles.bottomcard}>
            <div className={styles.cardHeader}>
              <h6 className={styles.cardTitle}>Course Includes</h6>
            </div>

            <div className={styles.bottomcardContent}>
              <div className={styles.feature}>
                <CirclePlay className={styles.featureIcon} size={20} />
                <span>
                  {courseDetails?.curriculum?.reduce(
                    (total, module) => total + (module.lessons?.length || 0),
                    0
                  ) || 0}{" "}
                  video lessons
                </span>
              </div>

              <div className={styles.feature}>
                <FileText className={styles.featureIcon} size={20} />
                <span>{courseDetails?.assignments?.length} assignment</span>
              </div>

              <div className={styles.feature}>
                <Award className={styles.featureIcon} size={20} />
                <span>Certificate of completion</span>
              </div>

              <div className={styles.feature}>
                <Clock className={styles.featureIcon} size={20} />
                <span>Lifetime access</span>
              </div>
            </div>
          </div>
        </div>
        {loading && <Loader/>}
      </div>

  

    </>
  );
}
