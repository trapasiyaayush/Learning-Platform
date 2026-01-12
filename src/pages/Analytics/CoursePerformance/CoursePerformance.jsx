// CoursePerformance.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from '../Department/Department.module.css';
import Table from '../../Table/Table';
import Loader from '../../Loader/Loader';

const defaultData = [
    {
        course: 'Advanced React Development',
        enrolled: 45,
        completed: 32,
        completionRate: 71,
        avgTime: '8.5h'
    },
    {
        course: 'Leadership Fundamentals',
        enrolled: 38,
        completed: 28,
        completionRate: 74,
        avgTime: '6.2h'
    },
    {
        course: 'UX Design Principles',
        enrolled: 36,
        completed: 25,
        completionRate: 69,
        avgTime: '7.8h'
    },
    {
        course: 'Data Analysis',
        enrolled: 32,
        completed: 22,
        completionRate: 69,
        avgTime: '9.1h'
    },
    {
        course: 'Project Management',
        enrolled: 28,
        completed: 20,
        completionRate: 71,
        avgTime: '5.5h'
    }
];

const CoursePerformance = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [animate, setAnimate] = useState(false);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Replace with your actual API endpoint
            const response = await axios.get('/api/course-performance');

            if (Array.isArray(response.data)) {
                setData(response.data);
            } else if (response.data && Array.isArray(response.data.data)) {
                setData(response.data.data);
            } else {
                console.warn('Invalid data format from API, using default data');
                setData(defaultData);
            }

            setLoading(false);
            setTimeout(() => setAnimate(true), 100);
        } catch (err) {
            console.error('Error fetching data:', err);
            setData(defaultData);
            setLoading(false);
            setTimeout(() => setAnimate(true), 100);
        }
    };

    // Define table headers
    const headers = ['Course', 'Enrolled', 'Completed', 'Completion Rate', 'Avg Time'];

    // Define how each row should be rendered
    const renderRow = (course) => (
        <>
            <td className={styles.departmentName}>{course.course}</td>
            <td>{course.enrolled}</td>
            <td>{course.completed}</td>
            <td>
                <div className={styles.progressCell}>
                    <div className={styles.progressBar}>
                        <div
                            className={`${styles.progressFill} ${animate ? styles.animate : ''}`}
                            style={{ '--progress-width': `${course.completionRate}%` }}
                        />
                    </div>
                    <span className={styles.progressText}>{course.completionRate}%</span>
                </div>
            </td>
            <td>{course.avgTime}</td>
        </>
    );

    if (loading) {
        return <Loader />;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Course Performance</h1>
                <p className={styles.subtitle}>Engagement metrics for all courses</p>
            </div>

            {/* Use reusable Table component */}
            <Table
                headers={headers}
                data={data}
                renderRow={renderRow}
            />
        </div>
    );
};

export default CoursePerformance;