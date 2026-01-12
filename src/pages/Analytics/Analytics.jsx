import React, { useState, useEffect } from 'react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, BarChart, Bar, } from 'recharts';
import styles from './Analytics.module.css';
import { Download } from 'lucide-react';
import Department from './Department/Department';
import UserProgress from './UserProgress/UserProgress';
import CoursePerformance from './CoursePerformance/CoursePerformance';
import Loader from '../Loader/Loader';
import axiosInstance from '../../api/axiosInstance';
const Analytics = () => {
    const [topPerformers, setTopPerformers] = useState([]);
    const [departmentData, setDepartmentData] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedPeriod, setSelectedPeriod] = useState('Last 30 days');
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const [activeTab, setActiveTab] = useState('Overview');
    const [analyticsData, setAnalyticsData] = useState({
        totalLearningHours: 680,
        totalLearningHoursChange: 12,
        avgCompletionRate: 73,
        avgCompletionRateChange: 5,
        activeLearnersCount1: 186,
        activeLearnersCount1Change: 8,
        activeLearnersCount2: 127,
        activeLearnersCount2Change: 12,
        chartData: {
            labels: ['Week 1', 'Week 2', 'Week 3', 'Week 4'],
            data: [145, 160, 175, 195]
        }
    });

    const periods = [
        'Last 7 days',
        'Last 30 days',
        'Last 90 days',
        'This year'
    ];

    const tabs = ['Overview', 'By Department', 'User Progress', 'Course Performance'];
    //Default Metrics data
    const metrics = [
        {
            label: 'Total Learning Hours',
            value: analyticsData.totalLearningHours,
            change: analyticsData.totalLearningHoursChange,
            suffix: ''
        },
        {
            label: 'Avg. Completion Rate',
            value: analyticsData.avgCompletionRate,
            change: analyticsData.avgCompletionRateChange,
            suffix: '%'
        },
        {
            label: 'Active Learners',
            value: analyticsData.activeLearnersCount1,
            change: analyticsData.activeLearnersCount1Change,
            suffix: ''
        },
        {
            label: 'Active Learners',
            value: analyticsData.activeLearnersCount2,
            change: analyticsData.activeLearnersCount2Change,
            suffix: ''
        }
    ];
    // Default Performers data
    const defaultPerformers = [
        { id: '1', name: 'John Doe', department: 'Engineering', completed: 3, total: 5, initial: 'J' },
        { id: '2', name: 'Alice Smith', department: 'Marketing', completed: 4, total: 4, initial: 'A' },
        { id: '3', name: 'Bob Johnson', department: 'Sales', completed: 2, total: 6, initial: 'B' },
        { id: '4', name: 'Carol White', department: 'Engineering', completed: 2, total: 3, initial: 'C' },
        { id: '5', name: 'David Lee', department: 'Finance', completed: 3, total: 4, initial: 'D' }
    ];
    // Default Departments data
    const defaultDepartments = [
        { department: 'Engineering', completion: 75 },
        { department: 'Sales', completion: 78 },
        { department: 'Marketing', completion: 82 },
        { department: 'HR', completion: 90 },
        { department: 'Finance', completion: 60 }
    ];

    useEffect(() => {
        fetchData();
    }, []);

    const fetchData = async () => {
        try {
            // Fetch top performers
            const performersResponse = await axiosInstance.get('/api/top-performers');
            const departmentsResponse = await axiosInstance.get('/api/department-engagement');
            setTopPerformers(performersResponse.data);
            setDepartmentData(departmentsResponse.data);
        } catch (error) {
            console.error('Error fetching top performers:', error);
            console.error('Error fetching department data:', error);
            setTopPerformers(defaultPerformers);
            setDepartmentData(defaultDepartments);
        }
       
    };

    const getInitial = (name) => {
        return name.charAt(0).toUpperCase();
    };

    useEffect(() => {
        fetchAnalyticsData();
    }, [selectedPeriod]);

    const fetchAnalyticsData = async () => {
        setLoading(true);
        try {
            // Replace with your actual API endpoint
            const response = await fetch(`/api/analytics?period=${encodeURIComponent(selectedPeriod)}`);

            if (!response.ok) {
                throw new Error('API request failed');
            }

            const data = await response.json();
            setAnalyticsData(data);
        } catch (error) {
            console.error('Error fetching analytics data:', error);
            // Keep default values if API fails
        } finally {
            setLoading(false);
        }
    };

    // Transform data for recharts
    const chartData = analyticsData.chartData.labels.map((label, index) => ({
        name: label,
        'Learning Hours': analyticsData.chartData.data[index]
    }));

    // Custom Legend with rectangle markers
    const CustomLegend = (props) => {
        const { payload } = props;
        return (
            <div style={{
                display: 'flex',
                justifyContent: 'center',
                alignItems: 'center',
                marginTop: '20px',
                gap: '8px'
            }}>
                {payload.map((entry, index) => (
                    <div key={`legend-${index}`} style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px'
                    }}>
                        <div style={{
                            width: '12px',
                            height: '12px',
                            backgroundColor: entry.color,
                            borderRadius: '2px'
                        }} />
                        <span style={{
                            color: '#64748b',
                            fontSize: '14px'
                        }}>
                            {entry.value}
                        </span>
                    </div>
                ))}
            </div>
        );
    };

    const renderTabContent = () => {
        switch (activeTab) {
            case 'Overview':
                return null; // Overview content is shown by default (chart)
            // Uncomment and use your actual components
            case 'By Department':
                return <Department />;
            case 'User Progress':
              return <UserProgress />;
            case 'Course Performance':
              return <CoursePerformance />;
            default:
                return <div className={styles.tabPlaceholder}>Content for {activeTab}</div>;
        }
    };

    if (loading) {
        return <Loader />;
    }

    return (
        <div className={styles.analyticsContainer}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    {/* <h1 className={styles.title}>Analytics & Reports</h1>
                    <p className={styles.subtitle}>Detailed insights into learning progress and engagement</p> */}
                </div>
                <div className={styles.headerRight}>
                    <div className={styles.dropdownContainer}>
                        <button
                            className={styles.dropdownButton}
                            onClick={() => setDropdownOpen(!dropdownOpen)}
                        >
                            {selectedPeriod}
                            <svg
                                className={`${styles.dropdownIcon} ${dropdownOpen ? styles.dropdownIconOpen : ''}`}
                                width="20"
                                height="20"
                                viewBox="0 0 20 20"
                                fill="none"
                            >
                                <path
                                    d="M5 7.5L10 12.5L15 7.5"
                                    stroke=" #64748b"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                />
                            </svg>
                        </button>
                        {dropdownOpen && (
                            <div className={styles.dropdownMenu}>
                                {periods.map((period) => (
                                    <button
                                        key={period}
                                        className={`${styles.dropdownItem} ${selectedPeriod === period ? styles.dropdownItemActive : ''
                                            }`}
                                        onClick={() => {
                                            setSelectedPeriod(period);
                                            setDropdownOpen(false);
                                        }}
                                    >
                                        {period}
                                        {selectedPeriod === period && (
                                            <svg
                                                className={styles.checkIcon}
                                                width="16"
                                                height="16"
                                                viewBox="0 0 16 16"
                                                fill="none"
                                            >
                                                <path
                                                    d="M13.3333 4L6 11.3333L2.66667 8"
                                                    stroke=" #64748b"
                                                    strokeWidth="2"
                                                    strokeLinecap="round"
                                                    strokeLinejoin="round"
                                                />
                                            </svg>
                                        )}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                    <button className={styles.exportButton}>
                        <Download size={18} />
                        Export Report
                    </button>
                </div>
            </div>

            <div className={styles.metricsGrid}>
                {metrics.map((metric, idx) => (
                    <div key={idx} className={styles.metricCard}>
                        <div className={styles.metricHeader}>
                            <span className={styles.metricLabel}>{metric.label}</span>
                            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-trending-up h-4 w-4 text-green-600" aria-hidden="true">
                                <path d="M16 7h6v6" stroke='#00a63e'>
                                </path>
                                <path d="m22 7-8.5 8.5-5-5L2 17" stroke='#00a63e'>
                                </path>
                            </svg>
                        </div>
                        <div className={styles.metricValue}>
                            {metric.value}{metric.suffix}
                        </div>
                        <div className={styles.metricChange}>
                            +{metric.change}{idx === 3 ? '' : '%'} from last month
                        </div>
                    </div>
                ))}
            </div>

            <div className={styles.tabsContainer}>
                {tabs.map((tab) => (
                    <button
                        key={tab}
                        className={`${styles.tab} ${activeTab === tab ? styles.tabActive : ''}`}
                        onClick={() => setActiveTab(tab)}
                    >
                        {tab}
                    </button>
                ))}
            </div>

            {activeTab === 'Overview' ? (
                <>
                    <div className={styles.chartContainer}>
                        <h4 className={styles.chartTitle}>Learning Hours Trend</h4>
                        <p className={styles.chartSubtitle}>Total learning hours over time</p>
                        <div className={styles.chartWrapper}>
                            <ResponsiveContainer width="100%" height="100%">
                                <LineChart
                                    data={chartData}
                                    margin={{ top: 20, right: 30, left: 20, bottom: 20 }}
                                >
                                    <CartesianGrid
                                        strokeDasharray="4 4"
                                        stroke="#64748b"
                                        vertical={true}
                                    />
                                    <XAxis
                                        dataKey="name"
                                        axisLine={true}
                                        tickLine={true}
                                        tick={{ fill: '#0f172a', fontSize: 12 }}
                                        dy={6}
                                    />
                                    <YAxis
                                        domain={[0, 200]}
                                        ticks={[0, 50, 100, 150, 200]}
                                        axisLine={true}
                                        tickLine={true}
                                        tick={{ fill: '#0f172a', fontSize: 12 }}
                                        dx={-6}
                                    />
                                    <Tooltip
                                        contentStyle={{
                                            backgroundColor: 'rgba(0, 0, 0, 0.8)',
                                            border: 'none',
                                            borderRadius: '4px',
                                            color: '#fff'
                                        }}
                                    />
                                    <Legend content={<CustomLegend />} />
                                    <Line
                                        type="monotone"
                                        dataKey="Learning Hours"
                                        stroke="#3b82f6"
                                        strokeWidth={1.8}
                                        dot={{
                                            fill: '#3b82f6',
                                            r: 5,
                                            strokeWidth: 2,
                                            stroke: '#fff'
                                        }}
                                        activeDot={{ r: 8 }}
                                    />
                                </LineChart>
                            </ResponsiveContainer>
                        </div>
                    </div>
                    <div className={styles.container}>
                        {/* Top Performers Card */}
                        <div className={styles.card}>
                            <div className={styles.cardHeader}>
                                <h4 className={styles.cardTitle}>Top Performers</h4>
                                <p className={styles.cardSubtitle}>Users with highest completion rates</p>
                            </div>
                            <div className={styles.performersList}>
                                {topPerformers.map((performer) => (
                                    <div key={performer.id} className={styles.performerItem}>
                                        <div className={styles.performerLeft}>
                                            <div className={styles.avatar}>
                                                {performer.initial || getInitial(performer.name)}
                                            </div>
                                            <div className={styles.performerInfo}>
                                                <p className={styles.performerName}>{performer.name}</p>
                                                <p className={styles.performerDept}>{performer.department}</p>
                                            </div>
                                        </div>
                                        <div className={styles.performerRight}>
                                            <div className={styles.completionScore}>
                                                {performer.completed}/{performer.total}
                                            </div>
                                            <div className={styles.completionLabel}>completed</div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Department Engagement Card */}
                        <div className={styles.card}>
                            <div className={styles.cardHeader}>
                                <h4 className={styles.cardTitle}>Department Engagement</h4>
                                <p className={styles.cardSubtitle}>Average completion by department</p>
                            </div>
                            <div className={styles.chartContainers}>
                                <ResponsiveContainer width="100%" height={369}>
                                    <BarChart data={departmentData} margin={{ top: 20, right: 20, bottom: 20, left: 0 }}>
                                        <CartesianGrid strokeDasharray="3 3" stroke="#64748be2" />
                                        <XAxis
                                            dataKey="department"
                                            tick={{ fontSize: 14 }}
                                            axisLine={true}
                                            tickLine={true}
                                        />
                                        <YAxis
                                            domain={[0, 100]}
                                            ticks={[0, 25, 50, 75, 100]}
                                            tick={{ fontSize: 14 }}
                                            axisLine={true}
                                            tickLine={true}
                                        />
                                        <Bar dataKey="completion" fill="#4C8BFF" radius={[4, 4, 0, 0]} />
                                    </BarChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    </div>
                </>
            ) : (
                // <></>
                <div className={styles.tabContent}>{renderTabContent()}</div>
            )}
        </div>
    );
};

export default Analytics;