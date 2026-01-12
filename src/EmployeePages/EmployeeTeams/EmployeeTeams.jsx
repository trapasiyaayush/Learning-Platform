import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import toast from 'react-hot-toast';
import styles from './EmployeeTeams.module.css';
import HierarchyView from './HierarchyView/HierarchyView';

const EmployeeTeams = () => {
    const navigate = useNavigate();
    const [activeView, setActiveView] = useState('grid');
    const [selectedDepartment, setSelectedDepartment] = useState('All');
    const [members, setMembers] = useState([]);
    const [stats, setStats] = useState({ members: 0, certificates: 0, completed: 0 });
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);

    // Default data
    const defaultMembers = [
        {
            id: 1,
            name: 'Rasik Kanzariya',
            role: 'Chief Executive Officer',
            department: 'Leadership',
            email: 'rasik.k@company.com',
            certificates: 12,
            coursesCompleted: 45,
            avatar: 'RK',
            color: '#8200db'
        },
        {
            id: 2,
            name: 'Sarah Johnson',
            role: 'VP of Engineering',
            department: 'Engineering',
            email: 'sarah.j@company.com',
            certificates: 8,
            coursesCompleted: 24,
            avatar: 'SJ',
            color: '#3B82F6'
        },
        {
            id: 3,
            name: 'Michael Chen',
            role: 'VP of Design',
            department: 'Design',
            email: 'michael.c@company.com',
            certificates: 9,
            coursesCompleted: 28,
            avatar: 'MC',
            color: '#10B981'
        },
        {
            id: 4,
            name: 'Jennifer Lee',
            role: 'VP of Marketing',
            department: 'Marketing',
            email: 'jennifer.l@company.com',
            certificates: 7,
            coursesCompleted: 32,
            avatar: 'JL',
            color: '#F97316'
        },
        {
            id: 5,
            name: 'Carol White',
            role: 'Engineering Manager',
            department: 'Engineering',
            email: 'carol.w@company.com',
            certificates: 6,
            coursesCompleted: 19,
            avatar: 'CW',
            color: '#EC4899'
        },
        {
            id: 6,
            name: 'Alex Turner',
            role: 'Senior Engineer',
            department: 'Engineering',
            email: 'alex.t@company.com',
            certificates: 5,
            coursesCompleted: 15,
            avatar: 'AT',
            color: '#6366F1'
        },
        {
            id: 7,
            name: 'Rasik Kanzariya',
            role: 'Chief Executive Officer',
            department: 'Leadership',
            email: 'rasik.k@company.com',
            certificates: 12,
            coursesCompleted: 45,
            avatar: 'RK',
            color: '#8B5CF6'
        },
        {
            id: 8,
            name: 'Sarah Johnson',
            role: 'VP of Engineering',
            department: 'Engineering',
            email: 'sarah.j@company.com',
            certificates: 8,
            coursesCompleted: 24,
            avatar: 'SJ',
            color: '#3B82F6'
        },
        {
            id: 9,
            name: 'Michael Chen',
            role: 'VP of Design',
            department: 'Design',
            email: 'michael.c@company.com',
            certificates: 9,
            coursesCompleted: 28,
            avatar: 'MC',
            color: '#10B981'
        },
        {
            id: 10,
            name: 'Jennifer Lee',
            role: 'VP of Marketing',
            department: 'Marketing',
            email: 'jennifer.l@company.com',
            certificates: 7,
            coursesCompleted: 32,
            avatar: 'JL',
            color: '#F97316'
        },
        {
            id: 11,
            name: 'Carol White',
            role: 'Engineering Manager',
            department: 'Engineering',
            email: 'carol.w@company.com',
            certificates: 6,
            coursesCompleted: 19,
            avatar: 'CW',
            color: '#EC4899'
        },
        {
            id: 12,
            name: 'Alex Turner',
            role: 'Senior Engineer',
            department: 'Engineering',
            email: 'alex.t@company.com',
            certificates: 5,
            coursesCompleted: 15,
            avatar: 'AT',
            color: '#6366F1'
        }
    ];

    useEffect(() => {
        fetchOrganizationData();
    }, []);

    const fetchOrganizationData = async () => {
        try {
            setLoading(true);
            // Replace with your actual API endpoint
            const response = await axios.get('/api/organization/members');
            setMembers(response.data.members || defaultMembers);
            setStats(response.data.stats || { members: 12, certificates: 72, completed: 238 });
            toast.success('Data loaded successfully');
        } catch (error) {
            console.error('Error fetching data:', error);
            // Use default data on error
            setMembers(defaultMembers);
            setStats({ members: 12, certificates: 72, completed: 238 });
            toast.error('Using default data');
        } finally {
            setLoading(false);
        }
    };

    const departments = ['All', 'Leadership', 'Engineering', 'Design', 'Marketing'];

    const filteredMembers = members.filter(member => {
        const matchesDepartment = selectedDepartment === 'All' || member.department === selectedDepartment;
        const matchesSearch = member.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.role.toLowerCase().includes(searchQuery.toLowerCase()) ||
            member.email.toLowerCase().includes(searchQuery.toLowerCase());
        return matchesDepartment && matchesSearch;
    });

    const handleChatClick = (memberName) => {
        navigate('/employee/chat', { state: { userName: memberName } });
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <div className={styles.headerLeft}>
                    <h2 className={styles.title}>Organization</h2>
                    <p className={styles.subtitle}>Connect with your team members</p>
                </div>
                <div className={styles.stats}>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Members</span>
                        <span className={styles.statValue}>{stats.members}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Certificates</span>
                        <span className={styles.statValue}>{stats.certificates}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Completed</span>
                        <span className={styles.statValue}>{stats.completed}</span>
                    </div>
                </div>
            </div>

            <div className={styles.controls}>
                <div className={styles.viewToggle}>
                    <button
                        className={`${styles.toggleBtn} ${activeView === 'grid' ? styles.active : ''}`}
                        onClick={() => setActiveView('grid')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect width="7" height="7" x="3" y="3" rx="1"></rect>
                            <rect width="7" height="7" x="14" y="3" rx="1"></rect>
                            <rect width="7" height="7" x="14" y="14" rx="1"></rect>
                            <rect width="7" height="7" x="3" y="14" rx="1"></rect>
                        </svg>
                        Grid
                    </button>
                    <button
                        className={`${styles.toggleBtn} ${activeView === 'hierarchy' ? styles.active : ''}`}
                        onClick={() => setActiveView('hierarchy')}
                    >
                        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                            <rect x="16" y="16" width="6" height="6" rx="1"></rect>
                            <rect x="2" y="16" width="6" height="6" rx="1"></rect>
                            <rect x="9" y="2" width="6" height="6" rx="1"></rect>
                            <path d="M5 16v-3a1 1 0 0 1 1-1h12a1 1 0 0 1 1 1v3"></path>
                            <path d="M12 12V8"></path>
                        </svg>
                        Hierarchy
                    </button>
                </div>

                {activeView === 'grid' && (
                    <div className={styles.searchBox}>
                        <svg className={styles.searchIcon} width="20" height="20" viewBox="0 0 20 20" fill="none">
                            <path d="M9 17A8 8 0 1 0 9 1a8 8 0 0 0 0 16zM19 19l-4.35-4.35" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
                        </svg>
                        <input
                            type="text"
                            placeholder="Search members..."
                            value={searchQuery}
                            onChange={(e) => setSearchQuery(e.target.value)}
                            className={styles.searchInput}
                        />
                    </div>
                )}
            </div>

            {activeView === 'grid' && (
                <>
                    <div className={styles.departments}>
                        {departments.map((dept) => (
                            <button
                                key={dept}
                                className={`${styles.deptBtn} ${selectedDepartment === dept ? styles.activeDept : ''}`}
                                onClick={() => setSelectedDepartment(dept)}
                            >
                                {dept}
                            </button>
                        ))}
                    </div>

                    {loading ? (
                        <div className={styles.loading}>Loading...</div>
                    ) : (
                        <div className={styles.grid}>
                            {filteredMembers.map((member) => (
                                <div key={member.id} className={styles.card}>
                                    <div className={styles.cardHeader}>
                                        <div className={styles.avatar} style={{ backgroundColor: member.color }}>
                                            {member.avatar}
                                        </div>
                                        <div className={styles.memberInfo}>
                                            <h3 className={styles.memberName}>{member.name}</h3>
                                            <p className={styles.memberRole}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-briefcase h-3.5 w-3.5" aria-hidden="true">
                                                    <path d="M16 20V4a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"></path>
                                                    <rect width="20" height="14" x="2" y="6" rx="2"></rect>
                                                </svg>
                                                {member.role}
                                            </p>
                                        </div>
                                    </div>

                                    <div className={styles.cardBody}>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Department</span>
                                            <span className={styles.badge}>
                                                {member.department}
                                            </span>
                                        </div>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Email</span>
                                            <span className={styles.value}>{member.email}</span>
                                        </div>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>
                                                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-award h-3.5 w-3.5" aria-hidden="true">
                                                    <path d="m15.477 12.89 1.515 8.526a.5.5 0 0 1-.81.47l-3.58-2.687a1 1 0 0 0-1.197 0l-3.586 2.686a.5.5 0 0 1-.81-.469l1.514-8.526"></path>
                                                    <circle cx="12" cy="8" r="6"></circle>
                                                </svg>
                                                Certificates
                                            </span>
                                            <span className={styles.highlight}>{member.certificates}</span>
                                        </div>
                                        <div className={styles.infoRow}>
                                            <span className={styles.label}>Courses Completed</span>
                                            <span className={styles.highlight}>{member.coursesCompleted}</span>
                                        </div>
                                    </div>

                                    <button
                                        className={styles.chatBtn}
                                        onClick={() => handleChatClick(member.name)}
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-message-circle h-4 w-4 mr-2" aria-hidden="true">
                                            <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"></path>
                                        </svg>
                                        Chat
                                    </button>
                                </div>
                            ))}
                        </div>
                    )}

                    {filteredMembers.length === 0 && !loading && (
                        <div className={styles.noResults}>No members found</div>
                    )}
                </>
            )}

            {activeView === 'hierarchy' && <HierarchyView />}
        </div>
    );
};

export default EmployeeTeams