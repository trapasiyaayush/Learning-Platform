import React, { useState, useEffect } from 'react';
import { Tree, TreeNode } from 'react-organizational-chart';
import { TransformWrapper, TransformComponent } from 'react-zoom-pan-pinch';
import { useNavigate } from 'react-router-dom';
import styles from './HierarchyView.module.css';

const HierarchyView = () => {
    const navigate = useNavigate();
    const [transformRef, setTransformRef] = useState(null);

    // Set initial position after component mounts
    useEffect(() => {
        if (transformRef) {
            // Move to left side with slight delay to ensure component is ready
            setTimeout(() => {
                transformRef.setTransform(100, 10, 0.7);
            }, 50);
        }
    }, [transformRef]);

    // Initialize with complete default data
    const [orgData] = useState({
        id: 1,
        name: 'Rasik Kanzariya',
        role: 'Chief Executive Officer',
        department: 'Leadership',
        email: 'rasik.k@company.com',
        certificates: 12,
        coursesCompleted: 45,
        avatar: 'RK',
        color: '#007BFF',
        children: [
            {
                id: 2,
                name: 'Sarah Johnson',
                role: 'VP of Engineering',
                department: 'Engineering',
                email: 'sarah.j@company.com',
                certificates: 8,
                coursesCompleted: 24,
                avatar: 'SJ',
                color: '#10B981',
                children: [
                    {
                        id: 5,
                        name: 'Carol White',
                        role: 'Engineering Manager',
                        department: 'Engineering',
                        email: 'carol.w@company.com',
                        certificates: 6,
                        coursesCompleted: 19,
                        avatar: 'CW',
                        color: '#8B5CF6',
                        children: [
                            {
                                id: 9,
                                name: 'Alex Turner',
                                role: 'Senior Engineer',
                                department: 'Engineering',
                                email: 'alex.t@company.com',
                                certificates: 5,
                                coursesCompleted: 16,
                                avatar: 'AT',
                                color: '#8B5CF6',
                            },
                            {
                                id: 10,
                                name: 'John Doe',
                                role: 'Software Engineer',
                                department: 'Engineering',
                                email: 'john.d@company.com',
                                certificates: 3,
                                coursesCompleted: 10,
                                avatar: 'JD',
                                color: '#007BFF',
                            }
                        ]
                    },
                    {
                        id: 6,
                        name: 'Emily Rodriguez',
                        role: 'Senior Engineer',
                        department: 'Engineering',
                        email: 'emily.r@company.com',
                        certificates: 6,
                        coursesCompleted: 18,
                        avatar: 'ER',
                        color: '#10B981',

                    }
                ]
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
                color: '#F97316',
                children: [
                    {
                        id: 7,
                        name: 'David Park',
                        role: 'UI Designer',
                        department: 'Design',
                        email: 'david.p@company.com',
                        certificates: 5,
                        coursesCompleted: 14,
                        avatar: 'DP',
                        color: '#F97316',

                    }
                ]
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
                color: '#EC4899',
                children: [
                    {
                        id: 8,
                        name: 'Ryan Garcia',
                        role: 'Marketing Manager',
                        department: 'Marketing',
                        email: 'ryan.g@company.com',
                        certificates: 4,
                        coursesCompleted: 17,
                        avatar: 'RG',
                        color: '#EC4899',
                        children: [
                            {
                                id: 11,
                                name: 'Alice Smith',
                                role: 'Marketing Specialist',
                                department: 'Marketing',
                                email: 'alice.s@company.com',
                                certificates: 4,
                                coursesCompleted: 13,
                                avatar: 'AS',
                                color: '#EC4899',
                            },
                            {
                                id: 12,
                                name: 'Bob Johnson',
                                role: 'SEO Specialist',
                                department: 'Marketing',
                                email: 'bob.j@company.com',
                                certificates: 3,
                                coursesCompleted: 11,
                                avatar: 'BJ',
                                color: '#6366F1',
                            }
                        ]
                    }
                ]
            }
        ]
    });

    const handleChatClick = (memberName) => {
        navigate('/employee/message', { state: { userName: memberName } });
    };

    // Employee Card Component
    const EmployeeCard = ({ employee }) => (
        <div className={styles.card}>
            <div className={styles.avatar} style={{ backgroundColor: employee.color }}>
                {employee.avatar}
            </div>
            <div className={styles.cardContent}>
                <h3 className={styles.name}>{employee.name}</h3>
                <p className={styles.role}>{employee.role}</p>
                <span className={styles.department}>{employee.department}</span>

                <div className={styles.stats}>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Certificates</span>
                        <span className={styles.statValue}>{employee.certificates}</span>
                    </div>
                    <div className={styles.statItem}>
                        <span className={styles.statLabel}>Completed</span>
                        <span className={styles.statValue}>{employee.coursesCompleted}</span>
                    </div>
                </div>

                <button
                    className={styles.chatBtn}
                    onClick={() => handleChatClick(employee.name)}
                >
                    <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" stroke-linecap="round" strokeLinejoin="round" className="lucide lucide-message-circle h-3.5 w-3.5 mr-2" aria-hidden="true">
                        <path d="M2.992 16.342a2 2 0 0 1 .094 1.167l-1.065 3.29a1 1 0 0 0 1.236 1.168l3.413-.998a2 2 0 0 1 1.099.092 10 10 0 1 0-4.777-4.719"></path>
                    </svg>
                    Chat
                </button>
            </div>
        </div>
    );

    // Recursive Tree Builder
    const buildTree = (employee) => {
        if (!employee) return null;

        return (
            <TreeNode key={employee.id} label={<EmployeeCard employee={employee} />}>
                {employee.children && employee.children.length > 0 &&
                    employee.children.map((child) => buildTree(child))
                }
            </TreeNode>
        );
    };

    return (
        <div className={styles.container}>
            <div className={styles.navigationInfo}>
                <span><strong>Navigation:</strong> Click and drag to pan • Scroll to zoom</span>
            </div>

            <TransformWrapper
                ref={setTransformRef}
                initialScale={0.7}
                minScale={0.3}
                maxScale={2}
                centerOnInit={false}
                limitToBounds={false}
                wheel={{
                    step: 0.05,
                    smoothStep: 0.005
                }}
                doubleClick={{ disabled: false }}
                panning={{
                    disabled: false,
                    velocityDisabled: false,
                    velocity: {
                        sensitivity: 1,
                        animation: {
                            duration: 400,
                        }
                    }
                }}
                velocityAnimation={{
                    sensitivity: 1,
                    animationTime: 400,
                    animationType: 'easeOut'
                }}
            >
                {({ zoomIn, zoomOut, resetTransform }) => (
                    <>
                        <div className={styles.controls}>
                            <button onClick={() => zoomIn()} className={styles.controlBtn} title="Zoom In">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-zoom-in h-4 w-4" aria-hidden="true">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <line x1="21" x2="16.65" y1="21" y2="16.65"></line>
                                    <line x1="11" x2="11" y1="8" y2="14"></line>
                                    <line x1="8" x2="14" y1="11" y2="11"></line>
                                </svg>
                            </button>
                            <button onClick={() => zoomOut()} className={styles.controlBtn} title="Zoom Out">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                    <circle cx="11" cy="11" r="8"></circle>
                                    <path d="m21 21-4.35-4.35"></path>
                                    <line x1="8" y1="11" x2="14" y2="11"></line>
                                </svg>
                            </button>
                            <button onClick={() => resetTransform()} className={styles.controlBtn} title="Reset View">
                                <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-maximize2 lucide-maximize-2 h-4 w-4" aria-hidden="true">
                                    <path d="M15 3h6v6"></path>
                                    <path d="m21 3-7 7"></path>
                                    <path d="m3 21 7-7"></path>
                                    <path d="M9 21H3v-6"></path>
                                </svg>
                            </button>
                        </div>

                        <TransformComponent
                            wrapperClass={styles.transformWrapper}
                            contentClass={styles.transformContent}
                        >
                            <div className={styles.treeWrapper}>
                                <Tree
                                    lineWidth="2px"
                                    lineColor="#374151"
                                    lineBorderRadius="10px"
                                    label={<EmployeeCard employee={orgData} />}
                                >
                                    {orgData.children.map((child) => buildTree(child))}
                                </Tree>
                            </div>
                        </TransformComponent>
                    </>
                )}
            </TransformWrapper>
        </div>
    );
};

export default HierarchyView;
