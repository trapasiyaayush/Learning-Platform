import React, { useEffect, useState } from "react";
import styles from "./StepForm.module.css";
import StepSidebar from "./StepSidebar";
import ContentStep from "./steps/ContentStep";
import AssignmentStep from "./steps/AssignmentStep";
import ReviewStep from "./steps/ReviewStep";
import BasicInfoStep from "./steps/BasicInfoStep";
import axiosInstance from "../../api/axiosInstance";
import toast from "react-hot-toast";
import { useNavigate, useParams } from "react-router-dom";
import Loader from "../Loader/Loader";

const steps = [
  { title: "Basic Info", subtitle: "Course details" },
  { title: "Content", subtitle: "Modules & lessons" },
  { title: "Assignments", subtitle: "Add assignments" },
  { title: "Review", subtitle: "Review & publish" },
];

const StepForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = Boolean(id);

  const [currentStep, setCurrentStep] = useState(0);
  const [direction, setDirection] = useState("next");
  const [loading, setLoading] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    categoryId: "",
    levelId: "",
    duration: "",
    instructorName: "",
    thumbnail: null,
    thumbnailUrl: "",
  });

  const [contentData, setContentData] = useState([
    {
      title: "",
      lessons: [
        {
          title: "",
          duration: "",
          video: null,
          videoUrl: "",
          documentUrl: [],
          link: [],
          transcripts: [],
        },
      ],
    },
  ]);

  const [assignmentData, setAssignmentData] = useState([
    { title: "", description: "", dueDate: "" },
  ]);

  useEffect(() => {
    if (isEditMode) {
      fetchCourseDetails();
    } else {
      setFormData({
        title: "",
        description: "",
        categoryId: "",
        levelId: "",
        duration: "",
        instructorName: "",
        thumbnail: null,
        thumbnailUrl: "",
      });

      setContentData([
        {
          title: "",
          lessons: [
            {
              title: "",
              duration: "",
              video: null,
              videoUrl: "",
              documentUrl: [],
              link: [],
              transcripts: [],
            },
          ],
        },
      ]);

      setAssignmentData([
        { title: "", description: "", dueDate: "" },
      ]);

      setCurrentStep(0);
      setDirection("next");
      console.log("Form cleared for new course creation");

    }
  }, [id]);

  const fetchCourseDetails = async () => {
    try {
      setLoading(true);
      const res = await axiosInstance.get(`/course/details/${id}`);
      if (res.data?.success && res.data?.data) {
        const c = res.data.data;

        setFormData({
          title: c.title || "",
          description: c.description || "",
          categoryId: c.categoryId || "",
          levelId: c.levelId || "",
          duration: c.duration || "",
          instructorName: c.instructorName || "",
          thumbnailUrl: c.thumbnailUrl || "",
          thumbnail: null,
        });

        setContentData(
          c.modules?.map((m) => ({
            title: m.moduleTitle,
            lessons:
              m.lessons?.map((l) => ({
                title: l.lessonTitle,
                duration: l.duration,
                videoUrl: Array.isArray(l.videoUrl)
                  ? l.videoUrl[0]
                  : l.videoUrl || "",
                documentUrl: Array.isArray(l.documentUrl)
                  ? l.documentUrl
                  : [],
                link: Array.isArray(l.link) ? l.link : [],
                transcripts: Array.isArray(l.transcript)
                  ? l.transcript.map((t) => ({
                    text: t.text || "",
                    timestamp: t.timestamp || "",
                  }))
                  : [],
                video: null,
              })) || [],
          })) || []
        );

        setAssignmentData(
          c.assignments?.map((a) => ({
            title: a.assignmentTitle,
            description: a.description,
            dueDate: a.dueDays ? `${a.dueDays} days` : "",
          })) || []
        );

        toast.success("Course details loaded successfully!");
      } else {
        toast.error("Failed to fetch course details!");
      }
    } catch (error) {
      console.error(" Error fetching course details:", error);
      toast.error("Error fetching course details!");
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (name, value) => {
    setFormData({ ...formData, [name]: value });
  };

  const handleNext = async () => {
    if (currentStep < steps.length - 1) {
      setDirection("next");
      setCurrentStep((p) => p + 1);
    } else {
      await handlePublish();
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      setDirection("prev");
      setCurrentStep((p) => p - 1);
    }
  };

  //  Create or Update logic
  const handlePublish = async (draft) => {
    try {
      setLoading(true);

      const payload = {
        title: formData.title,
        description: formData.description,
        categoryId: formData.categoryId,
        levelId: formData.levelId,
        duration: formData.duration,
        instructorName: formData.instructorName,
        thumbnailUrl: formData.thumbnailUrl || "",
        modules: contentData.map((module) => ({
          moduleTitle: module.title,
          lessons: module.lessons.map((lesson) => ({
            lessonTitle: lesson.title,
            duration: lesson.duration,
            videoUrl: lesson.videoUrl ? [lesson.videoUrl] : [],
            documentUrl: lesson.documentUrl || [],
            link: lesson.link || [],
            transcript:
              lesson.transcripts?.map((t) => ({
                text: t.text || "",
                timestamp: t.timestamp,
              })) || [],
          })),
        })),
        assignments: assignmentData.map((a) => ({
          assignmentTitle: a.title,
          description: a.description,
          dueDays: parseInt(a.dueDate.replace(/\D/g, "")) || 0,
        })),
        status: draft === "draft" ? "draft" : "published",
        isActive: true,
      };
      let res;
      if (isEditMode) {
        res = await axiosInstance.put(`/course/update/${id}`, payload);
        toast.success("Course updated successfully!");
      } else {
        res = await axiosInstance.post(`/course/create`, payload);
        console.log('payload: ', payload);
        toast.success(" Course created successfully!");
      }

      navigate("/content");
    } catch (error) {
      console.error("Error saving course:", error);
      toast.error(error.response?.data?.message || "Failed to save course!");
    } finally {
      setLoading(false);
    }
  };

  // Render Step
  const renderStep = () => {
    switch (currentStep) {
      case 0:
        return <BasicInfoStep data={formData} onChange={handleChange} />;
      case 1:
        return (
          <ContentStep
            modules={contentData}
            setModules={setContentData}
            data={formData}
          />
        );
      case 2:
        return (
          <AssignmentStep
            assignments={assignmentData}
            setAssignments={setAssignmentData}
          />
        );
      case 3:
        return <ReviewStep data={formData} />;
      default:
        return null;
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.formBox}>
        <StepSidebar steps={steps} currentStep={currentStep} />

        <div className={styles.rightContent}>
          {isEditMode && (
            <div className={styles.editBanner}>Editing Existing Course</div>
          )}

          <p className={styles.stepCount}>
            Step {currentStep + 1}/{steps.length}
          </p>

          <div
            key={currentStep}
            className={`${styles.stepContent} ${direction === "next" ? styles.slideInLeft : styles.slideInRight
              }`}
          >
            {loading ? <p>Loading...</p> : renderStep()}
          </div>

          <div className={styles.buttonGroup}>
            <div className={styles.leftButtons}>
              <button
                onClick={handlePrev}
                className={`${styles.prevBtn} ${currentStep === 0 ? styles.disabledBtn : ""
                  }`}
                disabled={currentStep === 0}
              >
                Previous
              </button>
            </div>

            <div className={styles.rightButtons}>
              <button className={styles.saveBtn} onClick={()=>handlePublish("draft")}>Save Draft</button>
              <button
                onClick={handleNext}
                className={styles.nextBtn}
                disabled={loading}
              >
                {currentStep === steps.length - 1
                  ? isEditMode
                    ? "Update Course"
                    : "Publish Course"
                  : "Next"}
              </button>
            </div>
          </div>
        </div>
      </div>
      {loading && <Loader />}
    </div>
  );
};

export default StepForm;
