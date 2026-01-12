import React, { useEffect, useState } from "react";
import styles from "./CourseDetail.module.css";
import axiosInstance from "../../../api/axiosInstance";
import SimpleLoader from "../../Loader/SimpleLoader/SimpleLoader";
import { AiFillCloseCircle } from "react-icons/ai";

export default function CourseDetail({ id, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("modules");
  const [openModule, setOpenModule] = useState(null);

  useEffect(() => {
    if (id) fetchDetails();
  }, [id]);

  const fetchDetails = async () => {
    try {
      const res = await axiosInstance.get(`/course/details/${id}`);
      setData(res.data.data);
    } catch (err) {
      console.log("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  const toggleModule = (index) => {
    setOpenModule(openModule === index ? null : index);
  };

  if (!id) return null;

  return (
    <div className={styles.overlay}>
      <div className={styles.panel}>
        <button className={styles.closeBtn} onClick={onClose}>
          <AiFillCloseCircle size={26} color="red" />
        </button>

        {loading ? (
          <div className={styles.loader}>
            <SimpleLoader />
          </div>
        ) : (
          <>
            {/* Header */}
            <div className={styles.header}>
              <div>
                <h1 className={styles.title}>{data.title}</h1>

                <p className={styles.subtitle}>
                  <strong>Description:</strong> {data.description}
                </p>

                <div className={styles.meta}>
                  <p><strong>Instructor:</strong> {data.instructorName}</p>
                  <p><strong>Duration:</strong> {data.duration}</p>
                  <p><strong>Status:</strong> {data.status}</p>
                </div>
              </div>

              <img
                src={data.thumbnailUrl}
                alt={data.title}
                className={styles.thumb}
                 loading="lazy"
              />
            </div>

            {/* Tabs */}
            <div className={styles.tabs}>
              <button
                onClick={() => setActiveTab("modules")}
                className={`${styles.tab} ${activeTab === "modules" ? styles.activeTab : ""}`}
              >
                Modules
              </button>
              <button
                onClick={() => setActiveTab("assignments")}
                className={`${styles.tab} ${activeTab === "assignments" ? styles.activeTab : ""}`}
              >
                Assignments
              </button>
              <button
                onClick={() => setActiveTab("info")}
                className={`${styles.tab} ${activeTab === "info" ? styles.activeTab : ""}`}
              >
                Info
              </button>
            </div>

            {/* MODULE TAB */}
            {activeTab === "modules" && (
              <div className={styles.modules}>
                {data.modules?.map((mod, index) => (
                  <div key={index} className={styles.moduleBox}>
                    <div
                      className={styles.moduleHeader}
                      onClick={() => toggleModule(index)}
                    >
                      <h3 className={styles.moduleTitle}>
                        <strong>Module:</strong> {mod.moduleTitle}
                      </h3>
                      <span className={styles.arrow}>
                        {openModule === index ? "▼" : "►"}
                      </span>
                    </div>

                    {openModule === index && (
                      <div className={styles.lessonList}>
                        {mod.lessons?.map((lesson) => (
                          <div key={lesson._id} className={styles.lessonCard}>
                            <div className={styles.lessonHeader}>
                              <span className={styles.lessonName}>
                                <strong>Lesson:</strong> {lesson.lessonTitle}
                              </span>
                              <span className={styles.lessonDuration}>
                                <strong>Duration:</strong> {lesson.duration}
                              </span>
                            </div>

                            {/* Videos */}
                            {lesson.videoUrl?.length > 0 && (
                              <div className={styles.videoSection}>
                                <strong>Videos:</strong>

                                {lesson.videoUrl.map((v, i) => (
                                  <div key={i} className={styles.videoCard}>
                                    <video
                                      controls
                                      preload="metadata"
                                      className={styles.video}
                                    >
                                      <source src={v} type="video/mp4" />
                                    </video>
                                    {/* <p className={styles.videoLabel}>
                                      <strong>Video {i + 1}:</strong> {v}
                                    </p> */}
                                  </div>
                                ))}
                              </div>
                            )}

                            {/* Documents */}
                            {lesson.documentUrl?.length > 0 && (
                              <div className={styles.docSection}>
                                <strong>Documents:</strong>

                                {lesson.documentUrl.map((d) => (
                                  <a
                                    key={d._id}
                                    href={d.url}
                                    target="_blank"
                                    rel="noreferrer"
                                    className={styles.docLink}
                                  >
                                    {d.title}
                                  </a>
                                ))}
                              </div>
                            )}

                            {/* Transcript */}
                            {lesson.transcript?.length > 0 && (
                              <div className={styles.transcriptSection}>
                                <strong>Transcript:</strong>

                                {lesson.transcript.map((t) => (
                                  <p key={t._id} className={styles.transcript}>
                                    <strong>[{t.timestamp}]</strong> {t.text}
                                  </p>
                                ))}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}

            {/* ASSIGNMENT TAB */}
            {activeTab === "assignments" && (
              <div className={styles.assignments}>
                {data.assignments?.length === 0 ? (
                  <p>No assignments available</p>
                ) : (
                  data.assignments.map((a) => (
                    <div key={a._id} className={styles.assignmentCard}>
                      <p><strong>Title:</strong> {a.assignmentTitle}</p>
                      <p><strong>Description:</strong> {a.description}</p>
                      <p><strong>Due Days:</strong> {a.dueDays}</p>
                    </div>
                  ))
                )}
              </div>
            )}

            {/* INFO TAB */}
            {activeTab === "info" && (
              <div className={styles.infoBox}>
                <p><strong>Course Title:</strong> {data.title}</p>
                <p><strong>Instructor:</strong> {data.instructorName}</p>
                <p><strong>Status:</strong> {data.status}</p>
                <p><strong>Created At:</strong> {new Date(data.createdAt).toLocaleString()}</p>
                <p><strong>Updated At:</strong> {new Date(data.updatedAt).toLocaleString()}</p>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
