// UserProgress.jsx
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import styles from '../Department/Department.module.css';
import Table from '../../Table/Table';
import Loader from '../../Loader/Loader';

const defaultData = [
    {
        name: 'John Doe',
        avatar: 'J',
        department: 'Engineering',
        enrolled: 5,
        completed: 3,
        avgScore: 85,
        totalHours: '24h'
    },
    {
        name: 'Alice Smith',
        avatar: 'A',
        department: 'Marketing',
        enrolled: 4,
        completed: 4,
        avgScore: 92,
        totalHours: '18h'
    },
    {
        name: 'Bob Johnson',
        avatar: 'B',
        department: 'Sales',
        enrolled: 6,
        completed: 2,
        avgScore: 78,
        totalHours: '32h'
    },
    {
        name: 'Carol White',
        avatar: 'C',
        department: 'Engineering',
        enrolled: 3,
        completed: 2,
        avgScore: 88,
        totalHours: '15h'
    },
    {
        name: 'David Lee',
        avatar: 'D',
        department: 'Finance',
        enrolled: 4,
        completed: 3,
        avgScore: 81,
        totalHours: '20h'
    },
    {
        name: 'Emma Wilson',
        avatar: 'E',
        department: 'HR',
        enrolled: 5,
        completed: 4,
        avgScore: 40,
        totalHours: '22h'
    }
];

const UserProgress = () => {
    const [data, setData] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            setLoading(true);

            // Replace with your actual API endpoint
            const response = await axios.get('/api/user-progress');

            if (Array.isArray(response.data)) {
                setData(response.data);
            } else if (response.data && Array.isArray(response.data.data)) {
                setData(response.data.data);
            } else {
                console.warn('Invalid data format from API, using default data');
                setData(defaultData);
            }

            setLoading(false);
        } catch (err) {
            console.error('Error fetching data:', err);
            setData(defaultData);
            setLoading(false);
        }
    };

    // Function to get score badge class based on score value
    const getScoreBadgeClass = (score) => {
        if (score >= 90) return styles.scoreHigh;      // 90-100: Dark purple
        if (score >= 85) return styles.scoreMediumHigh; // 85-89: Medium purple
        if (score >= 75) return styles.scoreMedium;    // 75-84: Cyan/Teal
        return styles.scoreLow;                        // Below 75: Light color
    };

    // Define table headers
    const headers = ['Name', 'Department', 'Enrolled', 'Completed', 'Avg Score', 'Total Hours'];

    // Define how each row should be rendered
    const renderRow = (user) => (
        <>
            <td>
                <div className={styles.nameCell}>
                    <div className={styles.avatar}>{user.avatar}</div>
                    <span>{user.name}</span>
                </div>
            </td>
            <td>{user.department}</td>
            <td>{user.enrolled}</td>
            <td>{user.completed}</td>
            <td>
                <span className={`${styles.scoreBadge} ${getScoreBadgeClass(user.avgScore)}`}>
                    {user.avgScore}%
                </span>
            </td>
            <td>{user.totalHours}</td>
        </>
    );

    if (loading) {
        return <Loader />;
    }

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>User Progress Report</h1>
                <p className={styles.subtitle}>Detailed progress for all users</p>
            </div>

            <Table
                headers={headers}
                data={data}
                renderRow={renderRow}
            />
        </div>
    );
};

export default UserProgress;