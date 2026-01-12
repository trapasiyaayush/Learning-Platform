import React, { useState, useEffect } from "react";
import styles from "./AssignCourses.module.css";
import axiosInstance from "../../../api/axiosInstance";

const AssignCourses = ({ onClose, selectedUsers, onAssign }) => {
    console.log('selectedUsers: ', selectedUsers);
    const [selectedCourses, setSelectedCourses] = useState([]);
    console.log('selectedCourses: ', selectedCourses);
    const [courses, setCourses] = useState([]);
    console.log('courses: ', courses);

    const handleCourseToggle = (courseId) => {
        setSelectedCourses((prev) =>
            prev.includes(courseId)
                ? prev.filter((id) => id !== courseId)
                : [...prev, courseId]
        );
    };

    const handleAssign = () => {
        if (selectedCourses.length === 0) {
            alert("Please select at least one course");
            return;
        }
        onAssign(selectedCourses);
        onClose();
    };
    const handleOverlayClick = (e) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

const GetCourseList = async()=>{
try {
    const GetCourse = await axiosInstance.get('/course/getCourses')
    const data = GetCourse.data.data
   setCourses(data.map((v,i)=>({
    id:v._id,
    name :v.title
   })))
} catch (error) {
    console.log('error: ', error);
}
}
useEffect(()=>{
    GetCourseList()
},[])
    return (
        <div className={styles.overlay} onClick={handleOverlayClick}>
            <div className={styles.modal} >
                <div className={styles.header}>
                    <div>
                        <h2 className={styles.title}>Assign Courses</h2>
                        <p className={styles.subtitle}>
                            Select courses to assign to {selectedUsers.length} selected user(s)
                        </p>
                    </div>
                    <button className={styles.closeButton} onClick={onClose}>
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="18"
                            height="18"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                        >
                            <line x1="18" y1="6" x2="6" y2="18"></line>
                            <line x1="6" y1="6" x2="18" y2="18"></line>
                        </svg>
                    </button>
                </div>

                <div className={styles.content}>
                    {courses.map((course) => (
                        <div key={course.id} className={styles.courseItem}>
                            <input
                                type="checkbox"
                                id={`course-${course.id}`}
                                className={styles.checkbox}
                                checked={selectedCourses.includes(course.id)}
                                onChange={() => handleCourseToggle(course.id)}
                            />
                            <label htmlFor={`course-${course.id}`} className={styles.courseLabel}>
                                {course.name}
                            </label>
                        </div>
                    ))}
                </div>

                <div className={styles.footer}>
                    <button className={styles.cancelButton} onClick={onClose}>
                        Cancel
                    </button>
                    <button className={styles.assignButton} onClick={handleAssign}>
                        Assign Courses
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AssignCourses;