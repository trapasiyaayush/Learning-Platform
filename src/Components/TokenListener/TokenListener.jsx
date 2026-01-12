import React, { useEffect, useState } from "react";
import { useDispatch } from "react-redux";
import { clearToken } from "../../Store/authSlice";
import TokenExpiredModal from "../TokenExpiredModal/TokenExpiredModal";

export default function TokenListener() {
  const [open, setOpen] = useState(false);
  const dispatch = useDispatch();

  useEffect(() => {
    const handler = () => {
      console.log("tokenExpired event received");
      setOpen(true);
    };
    window.addEventListener("tokenExpired", handler);
    return () => window.removeEventListener("tokenExpired", handler);
  }, []);

  const handleLogout = () => {
    dispatch(clearToken());
    localStorage.clear();
    setOpen(false);
    window.location.reload()
    // navigate("/login");
  };

  // Optional: if you want a "stay" button to attempt refresh (you need refresh endpoint)
  const handleStay = async () => {
    // placeholder: try to call refresh token endpoint, then set token in store if success
    // If refresh fails, fallback to handleLogout()
    setOpen(false);
  };

  if (!open) return null;
  return <TokenExpiredModal onLogout={handleLogout} onStay={handleStay} />;
}
