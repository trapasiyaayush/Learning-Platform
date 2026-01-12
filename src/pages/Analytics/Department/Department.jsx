// Department.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from './Department.module.css';
import Table from '../../Table/Table';
import Loader from '../../Loader/Loader';

const defaultData = [
    {
        department: 'Engineering',
        enrolled: 85,
        completed: 62,
        avgProgress: 73,
        status: 'Needs Attention'
    },
    {
        department: 'Sales',
        enrolled: 64,
        completed: 48,
        avgProgress: 75,
        status: 'On Track'
    },
    {
        department: 'Marketing',
        enrolled: 52,
        completed: 41,
        avgProgress: 79,
        status: 'On Track'
    },
    {
        department: 'HR',
        enrolled: 28,
        completed: 24,
        avgProgress: 86,
        status: 'On Track'
    },
    {
        department: 'Finance',
        enrolled: 19,
        completed: 11,
        avgProgress: 58,
        status: 'Needs Attention'
    }
];

const Department = () => {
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
            const response = await axios.get('/api/department-statistics');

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
    const headers = ['Department', 'Enrolled', 'Completed', 'Avg Progress', 'Status'];

    // Define how each row should be rendered
    const renderRow = (dept) => (
        <>
            <td className={styles.departmentName}>{dept.department}</td>
            <td>{dept.enrolled}</td>
            <td>{dept.completed}</td>
            <td>
                <div className={styles.progressCell}>
                    <div className={styles.progressBar}>
                        <div
                            className={`${styles.progressFill} ${animate ? styles.animate : ''}`}
                            style={{ '--progress-width': `${dept.avgProgress}%` }}
                        />
                    </div>
                    <span className={styles.progressText}>{dept.avgProgress}%</span>
                </div>
            </td>
            <td>
                <span
                    className={`${styles.statusBadge} ${dept.status === 'On Track' ? styles.onTrack : styles.needsAttention
                        }`}
                >
                    {dept.status}
                </span>
            </td>
        </>
    );

    if (loading) {
        return <Loader />;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Department Statistics</h1>
                <p className={styles.subtitle}>Learning metrics by department</p>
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

export default Department;