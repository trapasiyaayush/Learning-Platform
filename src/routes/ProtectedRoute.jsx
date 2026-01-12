'use client';
import React, { useEffect, useState } from "react";
import { Navigate, useLocation } from "react-router-dom";
import { getDecryptedItem } from "../utils/secureStorage";
import axiosInstance from "../api/axiosInstance";
import Loader from "../pages/Loader/Loader";

const ProtectedRoute = ({ children, role }) => {
  const baseUrl = import.meta.env.VITE_REACT_API_URL;
  const location = useLocation();
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const userId = getDecryptedItem("user"); 
        const storedRole = getDecryptedItem("role"); 

        if (!userId || !storedRole) {
          setIsAuthenticated(false);
          setIsLoading(false);
          return;
        }
        await axiosInstance.get(`${baseUrl}/user/get/${userId}`);

        setUserRole(storedRole);
        setIsAuthenticated(true);
      } catch (error) {
        console.error("User verification failed:", error);
        setIsAuthenticated(false);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUser();
  }, [baseUrl]);

  if (isLoading) return <Loader/>;

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (role && userRole !== role) {
    return userRole === "manager" ? (
      <Navigate to="/" replace />
    ) : (
      <Navigate to="/employee" replace />
    );
  }

  return children;
};

export default ProtectedRoute;
