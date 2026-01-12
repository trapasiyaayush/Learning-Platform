import React from "react";
import styles from "./CurriculumTab.module.css";
import { CheckCircle2, Clock, Eye } from "lucide-react";
import { PiPlay } from "react-icons/pi";
import { useNavigate } from "react-router-dom";
import { getDecryptedItem } from "../../../../utils/secureStorage";
import toast from "react-hot-toast";
import { HiOutlinePlayCircle } from "react-icons/hi2";
import { head } from "framer-motion/client";

export default function CurriculumTab({ data }) {
  const navigate = useNavigate();

  const modules = data?.curriculum || [];
  console.log('modules: ', modules);
  const overallProgress = data?.progress ?? 0;

  const visibleUsers = [
    "https://zevlo.figma.site/_assets/v11/aac6b1b18acee54880feb3c84cfacdb2ff89076d.png",
    "https://zevlo.figma.site/_assets/v11/023b8514e05a29117f529525d01125444010617c.png",
    "https://zevlo.figma.site/_assets/v11/08e455fe112b5aa889f8276e41832a747a9bda45.png",
    "https://zevlo.figma.site/_assets/v11/8cac66edac7e9cc006e377a554341d67f0d9b385.png",
  ];

  const handleLessonClick = (lessonId, moduleId, lessonName) => {
    const courseId = data?._id || "";
    const userId = getDecryptedItem("user");

    if (!courseId || !moduleId || !lessonId || !userId) {
      console.error({ courseId, moduleId, lessonId, userId });
      toast.error("Invalid or missing IDs — please check data or auth.");
      return;
    }

    navigate("/employee/video", {
      state: { userId, courseId, moduleId, lessonId, lessonName },
    });
  };

  // common duration formats into seconds
  const parseDurationToSeconds = (duration) => {
    if (!duration && duration !== 0) return 0;
    let d = String(duration).trim().toLowerCase();

    // If it contains : treat as HH:MM:SS or MM:SS
    if (d.includes(":")) {
      // remove words like "sec"
      d = d.replace(/[^0-9:]/g, "");
      const parts = d.split(":").map((p) => parseInt(p, 10) || 0);
      // parts could be [ss], [mm,ss], [hh,mm,ss]
      if (parts.length === 1) return parts[0];
      if (parts.length === 2) return parts[0] * 60 + parts[1];
      if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2];
      return 0;
    }

    // If it contains words like 'sec'
    if (/\bsec(?:ond)?s?\b|\bs\b/.test(d)) {
      const num = d.match(/[\d]+/);
      return num ? parseInt(num[0], 10) : 0;
    }

    // If it contains 'min' 
    if (/\bmin(?:ute)?s?\b|\bm\b/.test(d)) {
      const num = d.match(/[\d]+/);
      return num ? parseInt(num[0], 10) * 60 : 0;
    }

    // If plain number like "15" — assume minutes 
    const onlyNum = d.match(/^\d+$/);
    if (onlyNum) {
      return parseInt(onlyNum[0], 10) * 60;
    }

    // If nothing matched, try to extract any digits and assume seconds
    const anyNum = d.match(/[\d]+/);
    return anyNum ? parseInt(anyNum[0], 10) : 0;
  };

  const computePercentage = (watchedSeconds, totalSeconds) => {
    const w = Number(watchedSeconds) || 0;
    const t = Number(totalSeconds) || 0;
    if (!t || t <= 0) return 0;
    // round to nearest integer percent
    return Math.min(100, Math.max(0, Math.round((w / t) * 100)));
  };

  return (
    <div className={styles.container}>
      {modules.map((v) => {
        const lessons = Array.isArray(v?.lessons) ? v.lessons : [];
        return (
          <div key={v._id} className={styles.moduleSection}>
            <div className={styles.cardContent}>
              <div className={styles.leftSection}>
                <div className={styles.topRow}>
                  <h4 className={styles.courseTitle}>{v?.moduleTitle}</h4>
                  <span className={styles.badge}>
                    <Eye size={14} className={styles.eyeIcon} /> Must Watch
                  </span>
                </div>

                <div className={styles.bottomRow}>
                  <div className={styles.courseInfo}>
                    <span>{lessons.length} Chapters</span>
                    <span className={styles.divider}>|</span>
                    <span>Enrolled</span>
                    <div className={styles.userImages}>
                      {visibleUsers.map((img, index) => (
                        <img key={index} src={img} alt="user" className={styles.userAvatar} />
                      ))}
                      {visibleUsers.length > 4 && (
                        <div className={styles.extraCircle}>+{v.extraCount}</div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT SIDE - PROGRESS CIRCLE */}
              <div className={styles.progressCircle}>
                <svg width="64" height="64" className={styles.progressSvg}>
                  <circle cx="32" cy="32" r="28" stroke="#E5E7EB" strokeWidth="4" fill="none" />
                  <circle
                    cx="32"
                    cy="32"
                    r="28"
                    stroke="#7C3AED"
                    strokeWidth="4"
                    fill="none"
                    strokeDasharray={`${(overallProgress / 100) * 176} ${176 - (overallProgress / 100) * 176}`}
                    strokeLinecap="round"
                  />
                </svg>
                <div className={styles.progressText}>{overallProgress}%</div>
              </div>
            </div>

            {/* ---------- LESSONS SECTION ---------- */}
            <div className={styles.curriculumWrapper}>
              {lessons?.map((lesson) => {
                const totalSeconds = parseDurationToSeconds(lesson.duration);
                const watchedSeconds = Number(lesson.videoProgress) || 0;
                const percent = computePercentage(watchedSeconds, totalSeconds);


                let statusKey = "start";
                if (lesson.isCompleted === true) {
                  statusKey = "completed";
                } else if (watchedSeconds > 0) {
                  statusKey = "resume";
                } else {
                  statusKey = "start";
                }

                return (
                  <div
                    key={lesson._id}
                    className={styles.lessonCard}
                    onClick={() => handleLessonClick(lesson?._id, v?._id, lesson?.lessonTitle)}
                  >
                    <div className={styles.lessonCardLeft}>
                      <div
                        className={`${styles.iconBox} ${lesson.isCompleted ? styles.completedIcon : styles.playIcon
                          }`}
                      >
                        {lesson.isCompleted ? (
                          <CheckCircle2 size={24} strokeWidth={2} style={{ color: "#00A63E" }} />
                        ) : (
                          <PiPlay size={24} strokeWidth={5} style={{ color: "#532076" }} />
                        )}
                      </div>

                      <div className={styles.lessonInfo}>
                        <h4>{lesson.lessonTitle}</h4>
                        <div className={styles.meta}>
                          <div className={styles.duration}>
                            <Clock size={14} />
                            <span>{lesson.duration}</span>
                          </div>
                          <span className={styles.videoTag}>Video</span>
                        </div>
                      </div>
                    </div>


                    <div className={styles.lessonCardRight}>
                      {statusKey === "completed" && (
                        <div className={styles.completedWrap}>
                          <div className={styles.completedBadge}>
                            <CheckCircle2 size={12} />
                            <span>Completed</span>
                          </div>
                        </div>
                      )}

                      {statusKey === "start" && (
                        <div className={styles.startWrap}>
                          <button className={styles.startBtnSmall}>
                            <PiPlay size={12} strokeWidth={4} />
                            <span>Start</span>
                          </button>
                        </div>
                      )}

                      {statusKey === "resume" && (
                        <div className={styles.resumeWrap}>

                          <button
                            className={styles.resumeBadge}
                            onClick={() => handleLessonClick(lesson._id, v._id, lesson?.lessonTitle)}
                          >
                            <HiOutlinePlayCircle size={14} strokeWidth={2} />
                            <span>Resume</span>
                          </button>

                          <div className={styles.resumeProgressRow}>
                            <div className={styles.progressBar}>
                              <div
                                className={styles.progressFill}
                                style={{
                                  "--progress": `${percent}%`,
                                  "--barColor": "#532076",
                                }}
                              >
                                <div className={styles.glow}></div>
                              </div>
                            </div>
                            <span className={styles.percentLabel}>{percent}%</span>
                          </div>
                        </div>
                      )}
                    </div>

                  </div>
                );
              })}
            </div>
          </div>
        );
      })}
    </div>
  );
}
