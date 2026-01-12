import React, { lazy, Suspense } from "react";
import { createHashRouter, Navigate, RouterProvider } from "react-router-dom";

// Common (NO LAZY — must load instantly)
import Login from "../Components/Login/Login";
import ProtectedRoute from "./ProtectedRoute";
import DashboardLayout from "../layouts/DashboardLayout";
import EmployeeLayout from "../layouts/EmployeeLayout/EmployeeLayout";

// Manager Pages 
const Dashboard = lazy(() => import("../pages/Dashboard/Dashboard"));
const CreateCourse = lazy(() => import("../pages/CreateCourse/CreateCorse"));
const Content = lazy(() => import("../pages/Content/Content"));
const Analytics = lazy(() => import("../pages/Analytics/Analytics"));
const Users = lazy(() => import("../pages/Users/Users"));
const Configuration = lazy(() => import("../EmployeePages/Configuration/Configuration"));
const Chats = lazy(() => import("../EmployeePages/EmployeeChats/ChatApp"));

// Employee Pages 
const EmployeeDashboard = lazy(() => import("../EmployeePages/EmployeeDashboard/EmployeeDashboard"));
const EmployeeCourse = lazy(() => import("../EmployeePages/EmployeeCourse/EmployeeCourse"));
const CourseDetails = lazy(() => import("../EmployeePages/CourseOverview/CourseDetails/CourseDetails"));
const CurriculumTab = lazy(() => import("../EmployeePages/CourseOverview/CourseDetails/CurriculumTab/CurriculumTab"));
const EmployeeTeams = lazy(() => import("../EmployeePages/EmployeeTeams/EmployeeTeams"));
const LearningPath = lazy(() => import("../EmployeePages/LearningPath/LearningPath"));
const Certificates = lazy(() => import("../EmployeePages/CertificatesPage/Certificates"));
const VideoPlayerPage = lazy(() => import("../EmployeePages/VideoPlayerPage/VideoPlayerPage"));

// Special
import DecodeInviteUser from "../Components/DecodeInviteUser/DecodeInviteUser";
import Loader from "../pages/Loader/Loader";

export default function AppRouter() {

  const router = createHashRouter([
    {
      path: "/login",
      element: <Login />,
    },
    {
      path: "/invite/:id?",
      element: <DecodeInviteUser />
    },

    //! Manager routes
    {
      path: "/",
      element: (
        <ProtectedRoute role="manager">
          <DashboardLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <Dashboard /> },
        { path: "content", element: <Content /> },
        { path: "create-course", element: <CreateCourse /> },
        { path: "/edit-course/:id", element: <CreateCourse /> },
        { path: "analytics", element: <Analytics /> },
        { path: "users", element: <Users /> },
        { path: "Configuration", element: <Configuration /> },
        { path: "Adminmessage", element: <Chats /> },
        { path: "*", element: <Navigate to="/" replace /> },
      ],
    },

    //! Employee routes 
    {
      path: "/employee",
      element: (
        <ProtectedRoute role="employee">
          <EmployeeLayout />
        </ProtectedRoute>
      ),
      children: [
        { index: true, element: <EmployeeDashboard /> },
        { path: "LearningPath", element: <LearningPath /> },
        { path: "Certificates", element: <Certificates /> },
        { path: "Video", element: <VideoPlayerPage /> },
        { path: "course", element: <EmployeeCourse /> },
        { path: "CourseDetails/:id", element: <CourseDetails /> },
        { path: "CurriculumTab", element: <CurriculumTab /> },
        { path: "team", element: <EmployeeTeams /> },
        { path: "message", element: <Chats /> },
      ],
    },
  ]);

  return (
    <Suspense fallback={<Loader/>}>
      <RouterProvider router={router} />
    </Suspense>
  );
}
