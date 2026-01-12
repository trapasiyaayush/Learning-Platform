import axios from "axios";
import store from "../Store/store";
import { clearToken } from "../Store/authSlice";

const axiosInstance = axios.create({
  baseURL: import.meta.env.VITE_REACT_API_URL,
});

// Request Interceptor  
axiosInstance.interceptors.request.use(
  (config) => {
    const token = store.getState().auth.token;
    if (token) config.headers["Authorization"] = `Bearer ${token}`;
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor (Token Expired)
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const originalRequest = error.config;

    if (status === 401) {
      // Avoid retry loops: mark the request so other logic can ignore it
      if (!originalRequest?._handled401) {
        originalRequest._handled401 = true;

        // Clear auth in redux + localStorage
        store.dispatch(clearToken());
        localStorage.removeItem("authToken");

        // Dispatch a global event for UI to show modal
        window.dispatchEvent(new Event("tokenExpired"));
      }
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;
