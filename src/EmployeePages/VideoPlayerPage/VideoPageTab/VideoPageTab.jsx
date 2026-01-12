import React, { useEffect, useState } from 'react'
import styles from './VideoPageTab.module.css'
import { BookmarkPlus } from 'lucide-react'
import { FaAngleLeft } from 'react-icons/fa';
import axiosInstance from '../../../api/axiosInstance';
import toast from 'react-hot-toast';
import { FaNoteSticky } from 'react-icons/fa6';
import { MdKeyboardArrowLeft } from 'react-icons/md';
import { useForm } from 'react-hook-form';


export default function VideoPageTab({ isSidebarOpen, handleSidebarToggle, locationState, currentVideoSec = 0, ids, onSeek, scrollToPlayer, getLessonDetails }) {
  const { reset } = useForm()
  const lessonData = locationState.lesson;

  const [activeTab, setActiveTab] = useState("notes");
  const [note, setNote] = useState("");
  const [getnotes, setnotedata] = useState([])

  const hasTranscript = Array.isArray(lessonData?.transcript) && lessonData.transcript.length > 0;

  const transcriptData = Array.isArray(lessonData?.transcript) ? lessonData.transcript : [];


  useEffect(() => {
    // if lessonData changes and transcript not exists but transcript tab active then go to note
    if (activeTab === "transcript" && !hasTranscript) {
      setActiveTab("notes");
    }
  }, [lessonData, hasTranscript, activeTab]);

  // tabs list dynamically
  const tabs = ["notes"];
  if (hasTranscript) tabs.push("transcript");
  tabs.push("discussion");


  const formatTime = (time) => {
    if (time === null || time === undefined) return "00:00";
    const m = Math.floor(time / 60);
    const s = Math.floor(time % 60);
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  };

  const payload = {
    userId: ids?.userId,
    courseId: ids?.courseId,
    moduleId: ids?.moduleId,
    lessonId: ids?.lessonId,
    note: note,
    timestamp: currentVideoSec
  };

  const getnote = {
    userId: ids?.userId,
    courseId: ids?.courseId,
    moduleId: ids?.moduleId,
    lessonId: ids?.lessonId,
  }
  async function sendNote() {
    if (!note || !note.trim()) {
      toast.error("Please enter a note before adding.");
      return;
    }

    try {
      await axiosInstance.post(`/user-course/lesson/add-note`, payload)
      toast.success("Note Added successfully!");
      setNote("");
      // getLessonDetails();
      reset();
      getNote()
    } catch (e) {
      console.error("sendNote error:", e);
      toast.error(e?.response?.data?.message || "Failed to add note");
    }
  }


  async function getNote() {
    try {
      const response = await axiosInstance.get(`/user-course/lesson/notes`, { params: getnote });
      console.log('response: ', response.data.data);
      setnotedata(response.data.data)
    } catch (e) {
      console.log('e: ', e);

    }
  }

  useEffect(() => {
    getNote()
  }, [])

  return (
    <div>
      <div className={styles.container}>
        <div className={styles.wrapper}>
          <div className={styles.leftSection}>
            <div className={styles.badgeContainer}>
              <span className={styles.badge}>Video Lesson</span>
              {
                !isSidebarOpen && <button className={styles.progreessbtn} onClick={handleSidebarToggle}><MdKeyboardArrowLeft size={20} />  Show Progress</button>
              }

            </div>
            <h1 className={styles.title}>{lessonData?.lessonTitle}</h1>
            <p className={styles.subtitle}>{locationState.moduleTitle}</p>
          </div>

          {/* <button className={styles.bookmarkButton}>
            <BookmarkPlus className={styles.bookmarkIcon} />
            <span className={styles.bookmarkText}>Bookmark</span>
          </button> */}
        </div>
      </div>

      <div className={styles.tabcontainer}>
        {/* ---- Tabs Header ---- */}
        <div
          className={`${styles.tabList} ${!hasTranscript ? styles.twoTabsLayout : ""}`} role="tablist" aria-orientation="horizontal">
          {tabs.map((tab) => (
            <button
              key={tab}
              role="tab"
              aria-selected={activeTab === tab}
              className={`${styles.tabButton} ${activeTab === tab ? styles.active : ""
                }`}
              onClick={() => setActiveTab(tab)}
            >
              {tab === "notes" && "My Notes"}
              {tab === "transcript" && "Transcript"}
              {tab === "discussion" && "Discussion"}
            </button>
          ))}
        </div>


        {/* ---- My Notes ---- */}
        {activeTab === "notes" && (

          <div className={styles.tabContent}>

            <div className={styles.addNoteCard}>
              <p className={styles.addNoteTitle}>Add Note</p>
              <textarea
                placeholder="Write your note here..."
                rows="3"
                className={styles.textarea}
                value={note}
                onChange={(e) => setNote(e.target.value)}
              ></textarea>
              <div className={styles.noteFooter}>
                <span className={styles.noteTime}>{formatTime(currentVideoSec)}</span>
                <button className={styles.addNoteButton} onClick={sendNote}>Add Note</button>
              </div>
            </div>

            <div className={styles.notesList}>

              {getnotes.length === 0 && (
                <div className={`${styles.noteItem} text-center fw-bold`}><FaNoteSticky style={{ marginRight: "20px" }} />No notes yet</div>
              )}

              {getnotes.map((n) => (
                <div
                  key={n._id}
                  className={`${styles.noteItem}`}
                  onClick={() => {
                    const ts = Number(n.timestamp || 0);
                    if (typeof onSeek === "function") onSeek(ts);
                    // scroll video into view
                    if (typeof scrollToPlayer === "function") scrollToPlayer();

                  }}
                  style={{ cursor: 'pointer' }}
                >
                  <div className={styles.noteBadgeRow}>
                    <span className={styles.noteBadge}>{formatTime(Number(n.timestamp || 0))}</span>
                  </div>
                  <p className={styles.noteText}>
                    {n.note}
                  </p>
                </div>
              ))}

            </div>
          </div>
        )}
        hello there is some react js
        {/* ---- Transcript ---- */}
        {activeTab === "transcript" && hasTranscript && (
          <div className={styles.transcriptContainer}>
            <div className={styles.header}>
              <p className={styles.transcriptTitle}>Video Transcript</p>
            </div>

            <div className={styles.content}>
              {transcriptData.map((item, index) => (
                <div key={index} className={styles.transcriptItem}>
                  <span className={styles.time}>[{item.timestamp}]</span>
                  <p className={styles.text}>{item.text}</p>
                </div>
              ))}
            </div>

          </div>
        )}

        {/* ---- Discussion ---- */}
        {activeTab === "discussion" && (
          <div className={styles.tabContent}>
            <div className={styles.discussionContainer}>
              <h6 className={styles.sectionTitle}>Discussion Board</h6>

              <div className={styles.commentBox}>
                <textarea
                  className={styles.commentInput}
                  rows="3"
                  placeholder="Ask a question or share your thoughts..."
                ></textarea>
                <button className={styles.postButton}>Post Comment</button>
              </div>

              <div className={styles.commentsList}>
                <div className={styles.commentItem}>
                  <div className={styles.commentHeader}>
                    <span className={styles.commentUser}>Ayush Patel</span>
                    <span className={styles.commentTime}>5 mins ago</span>
                  </div>
                  <p className={styles.commentText}>
                    This part about event loop is really helpful! Thanks
                  </p>
                </div>

                <div className={styles.commentItem}>
                  <div className={styles.commentHeader}>
                    <span className={styles.commentUser}>Riya Sharma</span>
                    <span className={styles.commentTime}>10 mins ago</span>
                  </div>
                  <p className={styles.commentText}>
                    Can anyone explain the difference between synchronous and
                    asynchronous in Node.js?
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  )
}
