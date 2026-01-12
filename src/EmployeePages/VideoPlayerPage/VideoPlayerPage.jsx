import React, { useEffect, useRef, useState } from "react";
import styles from "./VideoPlayerPage.module.css";
import VideoPlayer from "./VideoPlayer/VideoPlayer";
import VideoPageTab from "./VideoPageTab/VideoPageTab";
import VideoPageSidebar from "./VideoPageSidebar/VideoPageSidebar";
import { LuArrowLeft } from "react-icons/lu";
import { useLocation, useNavigate } from "react-router-dom";
import axiosInstance from "../../api/axiosInstance";
import { setEncryptedItem } from "../../utils/secureStorage";
import SimpleLoader from "../../pages/Loader/SimpleLoader/SimpleLoader";
import Loader from "../../pages/Loader/Loader";
import { useDispatch } from "react-redux";
import { setHeaderTitle } from "../../Store/uiSlice";

export default function VideoPlayerPage() {
  const navigate = useNavigate();
  const videoPlayerRef = useRef(null); //pause video when click back to course button

  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [lessonDetails, setLessonDetails] = useState(null);
  const dispatch = useDispatch();


  const [currentVideoSec, setCurrentVideoSec] = useState(0); //for currentsecond of the video and pass data to the videoplayertab
  const [seekTo, setSeekTo] = useState(null); //for addnote click go to that minute in video
  // ref to video container for scroll & focus it
  const videoContainerRef = useRef(null);

  const location = useLocation();
  // ids come from route state in CurriculumTab
  const { userId, courseId, moduleId, lessonId, lessonName } = location?.state || {};

  const scrollToVideoPlayer = () => {
    if (videoContainerRef.current) {
      videoContainerRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      });

      // delay before focusing
      setTimeout(() => {
        videoContainerRef.current?.focus?.();
      }, 250);
    }
  };

  const handleSidebarToggle = () => setIsSidebarOpen((prev) => !prev);

  //for te progress id in update progress api in videoplayer 
  async function getId() {
    try {
      const response = await axiosInstance.get("/user-course/lesson/details", {
        params: { userId, courseId, moduleId, lessonId },
      });
      setEncryptedItem("progressId", response.data.data.progress._id);
    } catch (error) {
      console.log("error: ", error);
    }
  }

  const getLessonDetails = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axiosInstance.get("/user-course/lesson/details", {
        params: { userId, courseId, moduleId, lessonId },
      });


      const data = response?.data?.data;
      console.log('data: ', data);

      setLessonDetails(data || null);


      const lessonTitle = data?.lesson?.lessonTitle;
  

      if (lessonTitle) {
        dispatch(setHeaderTitle({ title: lessonTitle }));
      } else {
        console.warn("No lesson title found in payload:", lessonTitle);
      }

    } catch (error) {
      setError(
        error?.response?.data?.message || "Failed to load lesson details"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getLessonDetails();
  }, [userId, courseId, moduleId, lessonId]);



  if (error || !lessonDetails) {
    return (
      <div className={styles.background}>
        <div className={styles.spaceY4}>
          <button className={styles.backbutton} onClick={() => navigate(-1)}>
            <LuArrowLeft /> Back to Course
          </button>
          <p className={styles.errorText}>{error || "No details found"}</p>
        </div>
      </div>
    );
  }

  const videoUrl = lessonDetails?.lesson?.videoUrl?.[0] || "";
  const savedWatchSeconds = Number(lessonDetails?.progress?.watchSeconds || 0);
  const isCompleted = Boolean(lessonDetails?.progress?.isCompleted);

  return (
    <div>
      <div className={styles.background}>
        <div className={styles.spaceY4}>
          <button
            className={styles.backbutton}
            onClick={async () => {
              if (videoPlayerRef.current?.pauseAndSaveProgress) {
                await videoPlayerRef.current.pauseAndSaveProgress();
              }
              navigate(-1);
            }}
          >
            <LuArrowLeft /> Back to Course
          </button>

          <div className={`${isSidebarOpen && styles.gridContainer}`}>
            <div className={styles.leftSection}>
              <VideoPlayer
                videoUrl={videoUrl}
                ref={videoPlayerRef}
                ids={{ userId, courseId, moduleId, lessonId }}
                savedWatchSeconds={savedWatchSeconds}
                isCompleted={isCompleted}
                lessonDurationStr={lessonDetails?.lesson?.duration}
                onTimeChange={(sec) => setCurrentVideoSec(sec)}
                seekTo={seekTo}
                onSeekDone={() => setSeekTo(null)}
                videoContainerRef={videoContainerRef}
                getId={getId}
              />

              <VideoPageTab
                isSidebarOpen={isSidebarOpen}
                handleSidebarToggle={handleSidebarToggle}
                ids={{ userId, courseId, moduleId, lessonId }}
                onSeek={(sec) => setSeekTo(sec)}
                currentVideoSec={currentVideoSec}
                scrollToPlayer={scrollToVideoPlayer}
                getLessonDetails={getLessonDetails}
                locationState={{
                  moduleTitle: lessonDetails?.moduleTitle,
                  lesson: lessonDetails?.lesson,
                  notes: lessonDetails?.notes,
                }}
              />
            </div>

            {isSidebarOpen && (
              <VideoPageSidebar
                onClose={handleSidebarToggle}
                locationState={{
                  lesson: lessonDetails?.lesson,
                  nextLesson: lessonDetails?.nextLesson,
                  progress: lessonDetails?.courseProgress,
                }}
              />
            )}
          </div>
        </div>
      </div>

      {loading && <Loader />}
    </div>
  );
}
