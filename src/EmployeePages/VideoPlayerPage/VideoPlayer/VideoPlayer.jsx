import React, { useRef, useState, useEffect, useCallback, useImperativeHandle, forwardRef, useMemo } from "react";
import styles from "./VideoPlayer.module.css";
import axiosInstance from "../../../api/axiosInstance";
import { getDecryptedItem } from "../../../utils/secureStorage";
import { HydratedRouter } from "react-router-dom";
export default forwardRef(function VideoPlayer(
  {
    videoUrl,
    ids,
    savedWatchSeconds = 0,
    isCompleted = false,
    onTimeChange,
    seekTo = null,
    onSeekDone,
    videoContainerRef = null,
    getId,
  },
  ref
) {
  const progressid = getDecryptedItem("progressId");
  const videoRef = useRef(null);
  const [playerHighlight, setPlayerHighlight] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false); //for pause and start button
  const [progress, setProgress] = useState(0); // slider position 1 to 100%

  const [currentTime, setCurrentTime] = useState("00:00"); //current time of video
  const [duration, setDuration] = useState("00:00"); //total length of the video


  const [isMuted, setIsMuted] = useState(false);

  const [watchedPercent, setWatchedPercent] = useState(0); //always stay 100

  const [maxWatchedSec, setMaxWatchedSec] = useState(0); // total kitni sec he video me
  const [resetRequested, setResetRequested] = useState(false); // when user bring progress bar at 0

  const [hasCreatedProgress, setHasCreatedProgress] = useState(false); // ensure single create

  const [videoDurationSec, setVideoDurationSec] = useState(0); // numeric seco
  const [isHovered, setIsHovered] = useState(false);

  const formatTime = useCallback((time) => {
  if (!time && time !== 0) return "00:00";
  const minutes = Math.floor(time / 60);
  const seconds = Math.floor(time % 60);
  return `${minutes.toString().padStart(2, "0")}:${seconds
    .toString()
    .padStart(2, "0")}`;
}, []);

  // --- ids ---  
const payload = useMemo(() => ({
  userId: ids?.userId,
  courseId: ids?.courseId,
  moduleId: ids?.moduleId,
  lessonId: ids?.lessonId,
}), [ids]);

  const createProgress = useCallback(
    async (watchSeconds) => {
      try {
        await axiosInstance.post("/user-course/lesson/create-progress", {
          ...payload,
          isCompleted: false,
          watchSeconds: Math.floor(watchSeconds || 0),
        });
        setHasCreatedProgress(true);
        getId();
      } catch (e) {
        console.log(e);
      }
    },
    [payload]
  );

  const updateProgress = useCallback(
    async (watchSeconds, isCompletedFlag = false) => {
      try {
        await axiosInstance.post("/user-course/lesson/update-progress", {
          ...payload,
          id: progressid,
          isCompleted: Boolean(isCompletedFlag),
          watchSeconds: Math.floor(watchSeconds || 0),
        });
      } catch (e) {
        console.log("e:", e);
      }
    },
    [payload]
  );

  const completeLesson = useCallback(
    async (finalSeconds) => {
      try {
        await updateProgress(finalSeconds, true);

        await axiosInstance.post("/user-course/lesson/complete", {
          ...payload,
          isCompleted: true,
          watchSeconds: Math.floor(finalSeconds || 0),
        });
      } catch (e) {
        console.log("e: ", e);
      }
    },
    [payload, updateProgress]
  );
  // set duration and  resume from savedWatchSeconds
  const handleLoadedMetadata = () => {
    const video = videoRef.current;
    if (!video) return;

    setVideoDurationSec(video.duration || 0);
    setDuration(formatTime(video.duration));
    //agar watched second 0 se badi ho and total duration se kam ho
    if (savedWatchSeconds > 0 && savedWatchSeconds < video.duration) {
      video.currentTime = savedWatchSeconds;

      //calculate how much video are watched
      const startPercent = (savedWatchSeconds / video.duration) * 100;
      setProgress(startPercent); //UI me progress bar move karne ke liye
      setWatchedPercent(startPercent); //Watched line (purple filled)
      setHasCreatedProgress(true);
      setMaxWatchedSec(savedWatchSeconds);
      setCurrentTime(formatTime(savedWatchSeconds));

      if (typeof onTimeChange === "function")
        onTimeChange(video.currentTime || 0);
    } else {
      setProgress(0);
      setWatchedPercent(0);
      setMaxWatchedSec(0);
      setCurrentTime(formatTime(0));
    }
  };

  // time update
  const handleTimeUpdate = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    //calculate progress-percentage   (currenttime=50,duration=200)=50/200*100=25%
    const progressPercent = (video.currentTime / video.duration) * 100;
    setProgress(progressPercent);
    setWatchedPercent((prev) => Math.max(prev, progressPercent));

    // boundary ko aage le jaye natural playback se
    setMaxWatchedSec((prev) => Math.max(prev, video.currentTime));

    setCurrentTime(formatTime(video.currentTime));
    if (typeof onTimeChange === "function") onTimeChange(video.currentTime);
  };

  // Create-progress ONLY if playback starts exactly at 0:00
  const maybeCreateOnPlay = async () => {
    const video = videoRef.current;
    if (!video) return;
    const atStart = Math.floor(video.currentTime) === 0;

    //pehli baar 0 se start
    if (!hasCreatedProgress && atStart) {
      await createProgress(0);
      return;
    }

    // progress bar ko 0 par laakar reset
    if (resetRequested && atStart) {
      await createProgress(0);
      setResetRequested(false);
    }
  };

  // apply external seek requests
  useEffect(() => {
    const video = videoRef.current;
    if (seekTo == null || !video || !video.duration) return;

    const safeSeek = Math.max(
      0,
      Math.min(Number(seekTo), video.duration || Number(seekTo))
    );
    video.currentTime = safeSeek;

    // update UI states
    setCurrentTime(formatTime(safeSeek));
    setProgress((safeSeek / (video.duration || 1)) * 100);
    setWatchedPercent((prev) =>
      Math.max(prev, (safeSeek / (video.duration || 1)) * 100)
    );
    setMaxWatchedSec((prev) => Math.max(prev, safeSeek));

    if (typeof onTimeChange === "function") onTimeChange(safeSeek);

    // focus + highlight the container
    const container = videoContainerRef?.current || videoRef.current;
    if (container) {
      // ensure container is focusable
      try {
        container.focus();
      } catch (e) { }

      // add highlight class for brief animation
      setPlayerHighlight(true);
      setTimeout(() => setPlayerHighlight(false), 700);
    }

    if (typeof onSeekDone === "function") onSeekDone();
  }, [seekTo, onSeekDone, onTimeChange, videoContainerRef]);

  const togglePlay = async () => {
    const video = videoRef.current;
    if (!video) return;

    //  Prevent updateProgress at exact 0 seconds
    if (Math.floor(video.currentTime) === 0) {
      if (!isPlaying) {
        await maybeCreateOnPlay();
        try {
          await video.play();
          setIsPlaying(true);
        } catch (err) {
          console.log("play failed", err);
        }
      } else {
        video.pause();
        setIsPlaying(false);
      }
      return;
    }

    if (isPlaying) {
      video.pause();
      setIsPlaying(false);
      await updateProgress(video.currentTime, false);
    } else {
      await maybeCreateOnPlay();
      try {
        await video.play();
        setIsPlaying(true);
      } catch (err) {
        console.log("play failed", err);
      }

      await updateProgress(video.currentTime, false);
    }
  };

  // Mute
  const toggleMute = () => {
    const video = videoRef.current;
    video.muted = !isMuted;
    setIsMuted(!isMuted);
  };

  // Skip
  const skipForward = () => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    // const desired = Math.min(video.currentTime + 10, video.duration);
    // const clamped = Math.min(
    //   desired,
    //   Math.max(maxWatchedSec, video.currentTime)
    // );
    // // clamped ensures we don't jump beyond maxWatchedSec unless maxWatchedSec already beyond
    // video.currentTime = clamped;
    const desired = Math.min(video.currentTime + 10, video.duration);
    const finalTime = isCompleted ? desired : Math.min(desired, Math.max(maxWatchedSec, video.currentTime));
    video.currentTime = finalTime;

    if (typeof onTimeChange === "function") onTimeChange(clamped);

    setProgress((clamped / video.duration) * 100);
  };

  const skipBackward = () => {
    const video = videoRef.current;
    if (!video) return;
    const newTime = Math.max(0, video.currentTime - 10);
    video.currentTime = newTime;
    if (typeof onTimeChange === "function") onTimeChange(newTime);

    setProgress((newTime / (video.duration || 1)) * 100);
  };

  // Fullscreen
  const toggleFullscreen = () => {
    const player = videoRef.current.parentElement;
    if (document.fullscreenElement) document.exitFullscreen();
    else player.requestFullscreen();
  };

  // Seek by dragging
  const handleSeek = (e) => {
    const video = videoRef.current;
    if (!video || !video.duration) return;

    const requestedPercent = Number(e.target.value); // 0..100

    // clamp forward to watchedPercent
    // const clampedPercent = Math.min(requestedPercent, watchedPercent);
    // IF completed → allow full seek
    const clampedPercent = isCompleted
      ? requestedPercent
      : Math.min(requestedPercent, watchedPercent);


    const requestedTime = (clampedPercent / 100) * video.duration;

    video.currentTime = requestedTime;

    if (typeof onTimeChange === "function") onTimeChange(requestedTime);

    setProgress(clampedPercent);

    // agar bilkul start par laaye ho to next play par CREATE karenge
    if (requestedTime <= 0.25) {
      setResetRequested(true);
      setHasCreatedProgress(false);
    } else {
      setResetRequested(false);
    }
  };

  // Video ended -> mark complete
  const handleEnded = async () => {
    const video = videoRef.current;
    setIsPlaying(false);
    setProgress(100);
    setWatchedPercent(100);
    setMaxWatchedSec(video.duration);
    await completeLesson(video.duration);
  };

  // If lesson marked completed from backend, ensure UI reflects it
  useEffect(() => {
    if (isCompleted) {
      setWatchedPercent(100);
    }
  }, [isCompleted]);

  // for the back to course button where pause + update progress
  const pauseAndSaveProgress = async () => {
    const video = videoRef.current;
    if (!video) return;

    if (!video.paused) {
      video.pause();
      setIsPlaying(false);
      await updateProgress(video.currentTime, false);
    }
  };

  useImperativeHandle(ref, () => ({
    pauseAndSaveProgress,
  }));

  const videoSrc = useMemo(
  () => videoUrl || "No Video In this course",
  [videoUrl]
);

  return (
    <div
      className={`${styles.videoContainer} ${playerHighlight ? styles.playerHighlight : ""
        }`}
      ref={videoContainerRef || undefined}
      tabIndex={-1}
      onMouseEnter={() => { setIsHovered(true) }}
      onMouseLeave={() => { setIsHovered(false) }}
    >
      <video
        ref={videoRef}
        className={styles.videoElement}
        src={videoSrc}
        onTimeUpdate={handleTimeUpdate}
        onLoadedMetadata={handleLoadedMetadata}
        onEnded={handleEnded}
      />


      {isHovered && (
        <div className={styles.centerWrapper}>
          <button onClick={togglePlay} className={styles.playButton}>
            {isPlaying ? (
              // Pause Icon
              < svg
                xmlns="http://www.w3.org/2000/svg"
                width="24"
                height="24"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={`${styles.icon} lucide lucide-pause`}
              >
                <rect x="6" y="4" width="4" height="16"></rect>
                <rect x="14" y="4" width="4" height="16"></rect>
              </svg >
            ) : (
              // Play Icon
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
                className={`${styles.icon} lucide lucide-circle-play`}
              >
                <path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"></path>
                <circle cx="12" cy="12" r="10"></circle>
              </svg>
            )}
          </button>
        </div>
      )
      }



      <div className={styles.controlsOverlay}>
        <div className={styles.controlWrapper}>
          <div className={styles.progressWrapper}>
            {/* Progress bar shows current + watched (saved) */}
            <input
              type="range"
              className={styles.progressBar}
              min={0}
              max={100}
              step={0.1}
              value={progress}
              onChange={handleSeek}
              onMouseDown={() => setIsPlaying(false)}
              onMouseUp={() => { }}
              style={{
                "--progress-percent": `${progress}%`,
                "--watched-percent": `${watchedPercent}%`,
              }}
            />
          </div>

          <div className={styles.controls}>
            <div className={styles.leftControls}>
              {/* Play/Pause */}
              <button onClick={togglePlay} className={styles.controlButton}>
                {isPlaying ? (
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
                    className={`${styles.smallIcon} lucide lucide-pause`}
                  >
                    <rect x="6" y="4" width="4" height="16"></rect>
                    <rect x="14" y="4" width="4" height="16"></rect>
                  </svg>
                ) : (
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
                    className={`${styles.smallIcon} lucide lucide-circle-play`}
                  >
                    <path d="M9 9.003a1 1 0 0 1 1.517-.859l4.997 2.997a1 1 0 0 1 0 1.718l-4.997 2.997A1 1 0 0 1 9 14.996z"></path>
                    <circle cx="12" cy="12" r="10"></circle>
                  </svg>
                )}
              </button>

              {/* Skip Back */}
              <button onClick={skipBackward} className={styles.controlButton}>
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
                  className={`${styles.smallIcon} lucide lucide-skip-back`}
                >
                  <path d="M17.971 4.285A2 2 0 0 1 21 6v12a2 2 0 0 1-3.029 1.715l-9.997-5.998a2 2 0 0 1-.003-3.432z"></path>
                  <path d="M3 20V4"></path>
                </svg>
              </button>
              {/* Skip Forward */}
              <button onClick={skipForward} className={styles.controlButton}>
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
                  className={`${styles.smallIcon} lucide lucide-skip-forward`}
                >
                  <path d="M21 4v16"></path>
                  <path d="M6.029 4.285A2 2 0 0 0 3 6v12a2 2 0 0 0 3.029 1.715l9.997-5.998a2 2 0 0 0 .003-3.432z"></path>
                </svg>
              </button>

              {/* Mute */}
              <button onClick={toggleMute} className={styles.controlButton}>
                {isMuted ? (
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
                    className={`${styles.smallIcon} lucide lucide-volume-x`}
                  >
                    <path d="M11 5L6 9H2v6h4l5 4V5z"></path>
                    <line x1="23" y1="9" x2="17" y2="15"></line>
                    <line x1="17" y1="9" x2="23" y2="15"></line>
                  </svg>
                ) : (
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
                    className={`${styles.smallIcon} lucide lucide-volume-2`}
                  >
                    <path d="M11 4.702a.705.705 0 0 0-1.203-.498L6.413 7.587A1.4 1.4 0 0 1 5.416 8H3a1 1 0 0 0-1 1v6a1 1 0 0 0 1 1h2.416a1.4 1.4 0 0 1 .997.413l3.383 3.384A.705.705 0 0 0 11 19.298z"></path>
                    <path d="M16 9a5 5 0 0 1 0 6"></path>
                    <path d="M19.364 18.364a9 9 0 0 0 0-12.728"></path>
                  </svg>
                )}
              </button>

              {/* Time */}
              <span className={styles.timeText}>
                {currentTime} / {duration}
              </span>
            </div>
            {/* Fullscreen */}
            <button onClick={toggleFullscreen} className={styles.controlButton}>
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
                className={`${styles.smallIcon} lucide lucide-maximize`}
              >
                <path d="M8 3H5a2 2 0 0 0-2 2v3"></path>
                <path d="M21 8V5a2 2 0 0 0-2-2h-3"></path>
                <path d="M3 16v3a2 2 0 0 0 2 2h3"></path>
                <path d="M16 21h3a2 2 0 0 0 2-2v-3"></path>
              </svg>
            </button>
          </div>
        </div>
      </div>

      <div className={styles.borderOverlay} aria-hidden="true"></div>
    </div >
  );
})
