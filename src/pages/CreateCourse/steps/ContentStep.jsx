import React, { useState, useEffect } from "react";
import styles from "./ContentStep.module.css";
import { MdDelete, MdOutlineFileUpload } from "react-icons/md";
import { LuTrash2, LuVideo } from "react-icons/lu";
import { FiPlus } from "react-icons/fi";
import axiosInstance from "../../../api/axiosInstance";
import toast from "react-hot-toast";

const ContentStep = ({ modules, setModules }) => {
  const [localModules, setLocalModules] = useState(
    modules && modules.length
      ? modules
      : [
        {
          title: "",
          lessons: [
            {
              title: "",
              duration: "",
              video: null,
              videoUrl: "",
              documentUrl: [],
              link: [""],
              transcripts: [{ text: "", time: "" }],
              activeTab: "Video",
            },
          ],
        },
      ]
  );
  useEffect(() => {
    //  Sync local state changes up to parent (StepForm)
    if (Array.isArray(localModules) && JSON.stringify(modules) !== JSON.stringify(localModules)) {
      setModules(localModules);
    }
  }, [localModules]);
  useEffect(() => {
    const normalized = (modules && modules.length ? modules : localModules).map((m) => ({
      ...m,
      lessons: m.lessons.map((l) => ({
        ...l,
        activeTab: l.activeTab || "Video",
        transcripts: l.transcripts || [{ text: "", timestamp: "" }],
        // Normalize documentUrl into array of objects { title, url }
        documentUrl: (l.documentUrl || []).map((d) =>
          typeof d === "string" ? { title: "", url: d } : { title: d.title || "", url: d.url || "" }
        ),
        link: l.link || [""],
      })),
    }));


    // Avoid infinite loop
    if (JSON.stringify(localModules) !== JSON.stringify(normalized)) {
      setLocalModules(normalized);
    }
  }, [modules]);

  const addModule = () => {
    const newModules = [
      ...localModules,
      {
        title: "",
        lessons: [
          {
            title: "",
            duration: "",
            video: null,
            videoUrl: "",
            documentUrl: [],
            link: [""],
            transcripts: [{ text: "", time: "" }],
            activeTab: "Video",
          },
        ],
      },
    ];
    setLocalModules(newModules);
  };

  // Remove Module
  const removeModule = (moduleIndex) => {
    const newModules = localModules.filter((_, i) => i !== moduleIndex);
    setLocalModules(newModules);
  };

  // Add Lesson
  const addLesson = (moduleIndex) => {
    const newModules = [...localModules];
    newModules[moduleIndex].lessons.push({
      title: "",
      duration: "",
      video: null,
      videoUrl: "",
      documentUrl: [],
      link: [""],
      transcripts: [{ text: "", time: "" }],
      activeTab: "Video",
    });
    setLocalModules(newModules);
  };

  // Remove Lesson
  const removeLesson = (moduleIndex, lessonIndex) => {
    const newModules = [...localModules];
    newModules[moduleIndex].lessons = newModules[moduleIndex].lessons.filter(
      (_, i) => i !== lessonIndex
    );
    setLocalModules(newModules);
  };

  // General Change Handler
  const handleChange = (moduleIndex, lessonIndex, field, value) => {
    const newModules = [...localModules];
    if (lessonIndex !== null) {
      newModules[moduleIndex].lessons[lessonIndex][field] = value;
    } else {
      newModules[moduleIndex][field] = value;
    }
    setLocalModules(newModules);
  };

  //   Upload Handlers
  const uploadFile = async (file, placeName) => {
    const formData = new FormData();
    formData.append("files", file);
    formData.append("placeName", placeName);
    const res = await axiosInstance.post("/media/upload", formData);
    return res.data?.data?.[0] || "";
  };

  // const handleVideoUpload = async (moduleIndex, lessonIndex, file) => {
  //   if (!file) return;
  //   toast.loading("Uploading video...", { id: "upload" });
  //   try {
  //     const url = await uploadFile(file, "/form/videos");
  //     if (url) {
  //       const newModules = [...localModules];
  //       newModules[moduleIndex].lessons[lessonIndex].video = file;
  //       newModules[moduleIndex].lessons[lessonIndex].videoUrl = url;
  //       setLocalModules(newModules);
  //       toast.success("Video uploaded successfully!", { id: "upload" });
  //     }
  //   } catch {
  //     toast.error("Video upload failed!", { id: "upload" });
  //   }
  // };


  const handleVideoUpload = async (moduleIndex, lessonIndex, file) => {
  if (!file) return;
  toast.loading("Uploading video...", { id: "upload" });

  try {
    const url = await uploadFile(file, "/form/videos");

    // get duration
    const seconds = await getVideoDuration(file);

    const newModules = [...localModules];
    const lesson = newModules[moduleIndex].lessons[lessonIndex];

    lesson.video = file;
    lesson.videoUrl = url;
    lesson.duration = formatDuration(seconds); // << storing HH:MM:SS
    console.log('formatDuration(seconds): ', formatDuration(seconds));

    setLocalModules(newModules);
    toast.success("Video uploaded successfully!", { id: "upload" });
  } catch {
    toast.error("Video upload failed!", { id: "upload" });
  }
};
const getVideoDuration = (file) => {
  return new Promise((resolve, reject) => {
    const video = document.createElement("video");
    video.preload = "metadata";

    video.onloadedmetadata = function () {
      window.URL.revokeObjectURL(video.src);
      resolve(video.duration); // in seconds
    };

    video.onerror = function () {
      reject("Error loading video");
    };

    video.src = URL.createObjectURL(file);
  });
};

  const handleDocumentUpload = async (moduleIndex, lessonIndex, file, docIndex = null) => {
    if (!file) return;
    toast.loading("Uploading document...", { id: "upload" });
    try {
      const url = await uploadFile(file, "/form/documents");
      if (url) {
        const newModules = [...localModules];
        const lesson = newModules[moduleIndex].lessons[lessonIndex];
        lesson.documentUrl = lesson.documentUrl || [];


        if (docIndex !== null && lesson.documentUrl[docIndex]) {
          // Update existing document object
          lesson.documentUrl[docIndex] = { ...lesson.documentUrl[docIndex], url };
        } else {
          // Push new document object
          lesson.documentUrl.push({ title: "", url });
        }


        setLocalModules(newModules);
        toast.success("Document uploaded successfully!", { id: "upload" });
      }
    } catch {
      toast.error("Document upload failed!", { id: "upload" });
    }
  };


  //   Transcript Handlers
  const addTranscript = (moduleIndex, lessonIndex) => {
    const newModules = [...localModules];
    const lesson = newModules[moduleIndex].lessons[lessonIndex];
    lesson.transcripts = lesson.transcripts || [];
    lesson.transcripts.push({ text: "", time: "" });
    setLocalModules(newModules);
  };

  const removeTranscript = (moduleIndex, lessonIndex, tIndex) => {
    const newModules = [...localModules];
    newModules[moduleIndex].lessons[lessonIndex].transcripts = newModules[
      moduleIndex
    ].lessons[lessonIndex].transcripts.filter((_, i) => i !== tIndex);
    setLocalModules(newModules);
  };

  const updateTranscript = (moduleIndex, lessonIndex, tIndex, field, value) => {
    const newModules = [...localModules];
    newModules[moduleIndex].lessons[lessonIndex].transcripts[tIndex][field] =
      value;
    console.log(
      " Updated transcript:",
      newModules[moduleIndex].lessons[lessonIndex].transcripts
    );
    setLocalModules(newModules);
  };

  const addEmptyDocument = (moduleIndex, lessonIndex) => {
    const newModules = [...localModules];
    const lesson = newModules[moduleIndex].lessons[lessonIndex];
    lesson.documentUrl = lesson.documentUrl || [];
    lesson.documentUrl.push({ title: "", url: "" });
    setLocalModules(newModules);
  };


  const removeDocument = (moduleIndex, lessonIndex, docIndex) => {
    const newModules = [...localModules];
    const lesson = newModules[moduleIndex].lessons[lessonIndex];
    lesson.documentUrl = (lesson.documentUrl || []).filter((_, i) => i !== docIndex);
    setLocalModules(newModules);
  };


  const updateDocumentTitle = (moduleIndex, lessonIndex, docIndex, title) => {
    const newModules = [...localModules];
    newModules[moduleIndex].lessons[lessonIndex].documentUrl[docIndex].title = title;
    setLocalModules(newModules);
  };
  const formatDuration = (seconds) => {
  const hrs = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  const secs = Math.floor(seconds % 60);

  return (
    (hrs < 10 ? "0" + hrs : hrs) + ":" +
    (mins < 10 ? "0" + mins : mins) + ":" +
    (secs < 10 ? "0" + secs : secs)
  );
};

  return (
    <div className={styles.wrapper}>
      <h4 className={styles.heading}>Course Content</h4>
      <p className={styles.subheading}>
        Add modules and lessons to your course
      </p>

      {localModules.map((module, moduleIndex) => (
        <div key={moduleIndex} className={styles.moduleCard}>
          <div className={styles.moduleHeader}>
            <label>Module {moduleIndex + 1} Title</label>
            <div className={styles.inputRow}>
              <input
                type="text"
                placeholder="e.g., Introduction to React"
                value={module.title}
                onChange={(e) =>
                  handleChange(moduleIndex, null, "title", e.target.value)
                }
              />
              <button
                className={styles.deleteBtn}
                onClick={() => removeModule(moduleIndex)}
              >
                <LuTrash2 size={18} />
              </button>
            </div>
          </div>

          {module.lessons.map((lesson, lessonIndex) => (
            <div key={lessonIndex} className={styles.lessonCard}>
              <div className={styles.lessonHeader}>
                <h5>Lesson {lessonIndex + 1}</h5>
                {module.lessons.length > 1 && (
                  <button
                    className={styles.deleteBtn}
                    onClick={() => removeLesson(moduleIndex, lessonIndex)}
                  >
                    <MdDelete size={20} />
                  </button>
                )}
              </div>

              <div className={styles.lessonRow}>
                <div className={styles.inputGroup}>
                  <label>Lesson Title</label>
                  <input
                    type="text"
                    placeholder="e.g., Understanding Components"
                    value={lesson.title}
                    onChange={(e) =>
                      handleChange(
                        moduleIndex,
                        lessonIndex,
                        "title",
                        e.target.value
                      )
                    }
                  />
                </div>
                <div className={styles.inputGroup}>
                  <label>Duration</label>
                  <input
                    type="text"
                    placeholder="e.g., 15 min"
                    value={lesson.duration}
                    onChange={(e) =>
                      handleChange(
                        moduleIndex,
                        lessonIndex,
                        "duration",
                        e.target.value
                      )
                    }
                  />
                </div>
              </div>

              <div className={styles.uploadBox}>
                <label>Lesson Resources</label>
                <div className={styles.tabHeader}>
                  {["Video", "Documents", "Links"].map((tab) => (
                    <div
                      key={tab}
                      className={`${styles.tab} ${lesson.activeTab === tab ? styles.activeTab : ""
                        }`}
                      onClick={() =>
                        handleChange(moduleIndex, lessonIndex, "activeTab", tab)
                      }
                    >
                      {tab}
                    </div>
                  ))}
                </div>

                {lesson.activeTab === "Video" && (
                  <div className={styles.tabContent}>
                    <div className={styles.uploadRow}>
                      <span>
                        {lesson.videoUrl
                          ? "Video Uploaded"
                          : "No video uploaded"}
                      </span>
                      <label className={styles.uploadBtn}>
                        <MdOutlineFileUpload size={18} /> Upload Video
                        <input
                          type="file"
                          hidden
                          accept="video/*"
                          onChange={(e) =>
                            handleVideoUpload(
                              moduleIndex,
                              lessonIndex,
                              e.target.files[0]
                            )
                          }
                        />
                      </label>
                    </div>
                  </div>
                )}

                {lesson.activeTab === "Documents" && (
                  <div className={styles.tabContent}>
                    {/* List existing documents (title + upload/change file + remove) */}
                    {(lesson.documentUrl || []).map((doc, dIndex) => (
                      <div key={dIndex} className={styles.documentRow}>
                        <div className={styles.inputGroup}>
                          <label htmlFor="">Document title</label>
                          <input
                            type="text"
                            className={`${styles.documentTitle}`}
                            placeholder="Document title"
                            value={doc.title}
                            onChange={(e) => updateDocumentTitle(moduleIndex, lessonIndex, dIndex, e.target.value)}
                          />
                        </div>

                        <div className={styles.uploadRow}>
                          <span>{doc.url ? "Document uploaded" : "No document"}</span>
                          <label className={styles.uploadBtn}>
                            <MdOutlineFileUpload size={18} /> {doc.url ? "Change" : "Upload"}
                            <input
                              type="file"
                              hidden
                              accept=".pdf,.doc,.docx,.ppt,.pptx"
                              onChange={(e) =>
                                handleDocumentUpload(moduleIndex, lessonIndex, e.target.files[0], dIndex)
                              }
                            />
                          </label>
                        </div>
                        <button className={styles.deleteBtn1} onClick={() => removeDocument(moduleIndex, lessonIndex, dIndex)}>
                          <LuTrash2 size={16} />
                        </button>
                      </div>
                    ))}


                    <div style={{ marginTop: 8 }}>
                      <button className={styles.addSmall} onClick={() => addEmptyDocument(moduleIndex, lessonIndex)}>
                        + Add document
                      </button>
                    </div>
                  </div>
                )}

                {lesson.activeTab === "Links" && (
                  <div className={styles.tabContent}>
                    <div className={styles.linkRow}>
                      <input
                        type="text"
                        placeholder="https://example.com"
                        value={lesson.link?.[0] || ""}
                        onChange={(e) =>
                          handleChange(moduleIndex, lessonIndex, "link", [
                            e.target.value,
                          ])
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              <div className={styles.uploadBox}>
                <label>Transcript</label>
                {(lesson.transcripts).map((t, i) => (
                  <div key={i} className={styles.transcriptRow}>
                    <input
                      type="text"
                      placeholder="Transcript Text"
                      value={t.text}
                      onChange={(e) =>
                        updateTranscript(
                          moduleIndex,
                          lessonIndex,
                          i,
                          "text",
                          e.target.value
                        )
                      }
                    />
                    <input
                      type="text"
                      placeholder="Time (e.g., 00:30)"
                      value={t.timestamp}
                      onChange={(e) => {
                        updateTranscript(
                          moduleIndex,
                          lessonIndex,
                          i,
                          "timestamp",
                          e.target.value
                        );
                      }}
                    />
                    {lesson.transcripts.length > 0 && (
                      <button
                        className={styles.removeSmall}
                        onClick={() =>
                          removeTranscript(moduleIndex, lessonIndex, i)
                        }
                      >
                        <LuTrash2 size={18} />
                      </button>
                    )}
                  </div>
                ))}
                <button
                  className={styles.addSmall}
                  onClick={() => addTranscript(moduleIndex, lessonIndex)}
                >
                  + Add Transcript
                </button>
              </div>
            </div>
          ))}

          <button
            className={styles.addLessonBtn}
            onClick={() => addLesson(moduleIndex)}
          >
            <FiPlus size={16} /> Add Lesson
          </button>
        </div>
      ))}

      <button className={styles.addModuleBtn} onClick={addModule}>
        <FiPlus size={16} /> Add Module
      </button>
    </div>
  );
};

export default ContentStep;