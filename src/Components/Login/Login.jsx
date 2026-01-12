import React, { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import styles from "./Login.module.css";
import { FiLock, FiUser } from "react-icons/fi";
import { MdOutlineMail } from "react-icons/md";
import { useLocation, useNavigate } from "react-router-dom";
import { getDecryptedItem, setEncryptedItem } from "../../utils/secureStorage";
import axiosInstance from "../../api/axiosInstance";
import toast, { Toaster } from "react-hot-toast";
import { decryptPassword } from "../../utils/decryptPassword";
import { encryptPassword } from "../../utils/encryptPassword";
import { setToken } from "../../Store/authSlice";
import { useDispatch } from "react-redux";
import { useSocket } from "../../EmployeePages/EmployeeChats/useSocket";

const Login = () => {
  const baseUrl = import.meta.env.VITE_REACT_API_URL;
  const [deviceId, setDeviceId] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {  connectSocket, emitUserOnline } = useSocket();
  const {
    register,
    handleSubmit,
    setValue,
    reset,
    formState: { errors },
  } = useForm();

  const location = useLocation();
  let decoduserdata = location.state?.inviteData;
  

  try {
    if (typeof decoduserdata === "string") {
      decoduserdata = JSON.parse(decoduserdata);
    }
  } catch (err) {
    console.error("Failed to parse decoded user data", err);
  }

  const formattedUser = decoduserdata
    ? {
      email: decoduserdata.email,
      password: decoduserdata.password,
      createdAt: new Date(decoduserdata.createdAt).toLocaleString(),
    }
    : null;
  useEffect(() => {
    let existingDeviceId = getDecryptedItem("deviceId");

    if (!existingDeviceId) {
      const newId = crypto.randomUUID();
      setEncryptedItem("deviceId", newId);
      setDeviceId(newId);
    } else {
      setDeviceId(existingDeviceId);
    }
  }, []);
useEffect(()=>{
  if(decoduserdata){
    setValue("email" , decoduserdata.email)
    setValue("password" , decoduserdata.password)
  }
},[])
  const onSubmit = async (data) => {
    try {
      const { email, password } = data;
      const domain = email.split("@")[1];
      const encryptedPassword = encryptPassword(password);

      const isAdmin = domain === "nexoratech.in";
      const url = isAdmin
        ? `${baseUrl}/admin/login`
        : `${baseUrl}/user/userLogin`;

      const payload = {
        email,
        password: encryptedPassword,
        deviceId,
        deviceType: "Web",
        fcmToken: "klmdkoqwmdnwecefoqjfojowefjvoijfewpoijcfioefoiqij",
      };

      const response = await axiosInstance.post(url, payload);
      const { accessToken: token, id, role } = response.data?.data || {};
      if (role === "-1") setEncryptedItem("role", "manager");
      else if (role === "0") setEncryptedItem("role", "employee");

      if (id) {
        setEncryptedItem("user", id);
      }

      if (token) dispatch(setToken(token));

      toast.success("Login Successfully");
      await connectSocket();
      emitUserOnline();
      // if (id) {
      //   const emitData = { userId: id };
      //   console.log("🚀 EMITTING USER-ONLINE:", emitData);
      //   emit("user-online", emitData);
      // }

      setTimeout(() => {
        navigate(isAdmin ? "/" : "/employee");
      }, 500);

  } catch (error) {
    console.error("Login Error:", error);
    toast.error(error?.response?.data?.message || "Login failed");
  }
};

  function forgetPass() {
    setEncryptedItem("user", "new-user");
    setEncryptedItem("role", "manager");
    navigate("/");
  }
  function openEmployee() {
    setEncryptedItem("user", "new-user");
    setEncryptedItem("role", "employee");
    navigate("/employee");
  }
  return (
    <div className={styles.container}>
      <Toaster />
      {/* Left Section */}
      <div className={styles.leftSection}>
        <div className={styles.logo}>
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="150"
            height="48"
            viewBox="0 0 109 35"
            fill="none"
            className="text-white"
          >
            <path
              fillRule="evenodd"
              clipRule="evenodd"
              d="M27.4314 0C31.4641 0 34.7333 3.26916 34.7333 7.30188V27.4314C34.7333 31.4641 31.4641 34.7333 27.4314 34.7333H7.30188C3.26916 34.7333 1.52581e-07 31.4641 0 27.4314V7.30188C0 3.26916 3.26916 1.52572e-07 7.30188 0H27.4314ZM13.4212 16.3722C13.1571 16.1534 12.7629 16.2041 12.5628 16.4826L4.81788 27.2616C4.53644 27.6533 4.81642 28.1992 5.29872 28.1992H26.0584C26.613 28.1991 26.8631 27.5049 26.436 27.1512L13.4212 16.3722ZM8.57616 6.70983C8.02159 6.7099 7.77149 7.4041 8.19862 7.75786L21.2134 18.5368C21.4775 18.7556 21.8716 18.7049 22.0718 18.4264L29.8167 7.64743C30.0981 7.25575 29.8182 6.70984 29.3359 6.70983H8.57616Z"
              fill="white"
            ></path>
            <path
              d="M100.598 27.9155C99.1364 27.9155 97.8013 27.5817 96.5925 26.9141C95.4018 26.2466 94.4456 25.3355 93.7239 24.1808C93.0203 23.0081 92.6685 21.682 92.6685 20.2026C92.6685 18.7051 93.0203 17.3791 93.7239 16.2244C94.4456 15.0697 95.4018 14.1586 96.5925 13.4911C97.8013 12.8235 99.1364 12.4897 100.598 12.4897C102.059 12.4897 103.385 12.8235 104.576 13.4911C105.767 14.1586 106.714 15.0697 107.418 16.2244C108.139 17.3791 108.5 18.7051 108.5 20.2026C108.5 21.682 108.139 23.0081 107.418 24.1808C106.714 25.3355 105.767 26.2466 104.576 26.9141C103.385 27.5817 102.059 27.9155 100.598 27.9155ZM100.598 24.262C101.338 24.262 101.978 24.0906 102.519 23.7478C103.079 23.405 103.512 22.9269 103.818 22.3135C104.143 21.7001 104.305 20.9964 104.305 20.2026C104.305 19.4088 104.143 18.7142 103.818 18.1188C103.512 17.5054 103.079 17.0273 102.519 16.6845C101.978 16.3236 101.338 16.1432 100.598 16.1432C99.8581 16.1432 99.2086 16.3236 98.6493 16.6845C98.09 17.0273 97.648 17.5054 97.3232 18.1188C97.0165 18.7142 96.8632 19.4088 96.8632 20.2026C96.8632 20.9964 97.0165 21.7001 97.3232 22.3135C97.648 22.9269 98.09 23.405 98.6493 23.7478C99.2086 24.0906 99.8581 24.262 100.598 24.262Z"
              fill="white"
            ></path>
            <path
              d="M86.7207 27.5909V7.10449H90.7801V27.5909H86.7207Z"
              fill="white"
            ></path>
            <path
              d="M76.0846 27.5911L70.2661 12.8149H74.6503L78.6826 23.9918H77.0047L81.0371 12.8149H85.4212L79.6027 27.5911H76.0846Z"
              fill="white"
            ></path>
            <path
              d="M62.7817 27.9155C61.2121 27.9155 59.8499 27.5727 58.6952 26.8871C57.5406 26.1835 56.6475 25.2453 56.016 24.0726C55.3846 22.8998 55.0688 21.6008 55.0688 20.1755C55.0688 18.6961 55.3936 17.3791 56.0431 16.2244C56.7106 15.0697 57.6037 14.1586 58.7223 13.4911C59.8409 12.8235 61.1038 12.4897 62.5111 12.4897C63.6838 12.4897 64.7212 12.6792 65.6233 13.0581C66.5254 13.4189 67.2831 13.9331 67.8965 14.6006C68.528 15.2682 69.0061 16.044 69.3309 16.928C69.6556 17.794 69.818 18.7412 69.818 19.7696C69.818 20.0583 69.8 20.3469 69.7639 20.6356C69.7458 20.9062 69.7007 21.1408 69.6286 21.3392H58.5599V18.3623H67.3282L65.4068 19.7696C65.5872 18.9938 65.5782 18.3082 65.3797 17.7128C65.1813 17.0994 64.8294 16.6213 64.3243 16.2785C63.8371 15.9177 63.2327 15.7373 62.5111 15.7373C61.8074 15.7373 61.203 15.9087 60.6979 16.2515C60.1927 16.5942 59.8138 17.0994 59.5612 17.767C59.3087 18.4345 59.2094 19.2464 59.2636 20.2026C59.1914 21.0325 59.2906 21.7632 59.5612 22.3947C59.8319 23.0261 60.2468 23.5223 60.8061 23.8831C61.3654 24.2259 62.042 24.3973 62.8358 24.3973C63.5575 24.3973 64.1709 24.253 64.6761 23.9643C65.1993 23.6756 65.6052 23.2787 65.8939 22.7736L69.1414 24.3161C68.8528 25.0378 68.3927 25.6693 67.7612 26.2105C67.1478 26.7518 66.4171 27.1757 65.5692 27.4825C64.7212 27.7711 63.792 27.9155 62.7817 27.9155Z"
              fill="white"
            ></path>
            <path
              d="M41.6406 27.5911V24.3436L50.1383 14.98L50.7337 16.3331H41.9924V12.8149H54.333V16.0625L46.0518 25.4532L45.4565 24.073H54.3601V27.5911H41.6406Z"
              fill="white"
            ></path>
          </svg>
        </div>
        <div className={styles.content}>
          <h1>Empower Your Team Through Learning</h1>
          <p>
            Transform employee development with our comprehensive learning
            management platform built for modern enterprises.
          </p>
          <div className={styles.stats}>
            <div>
              <h3 className="fs-2 fw-bold text-white">10K+</h3>
              <p>Active Learners</p>
            </div>
            <div>
              <h3 className="fs-2 fw-bold text-white">500+</h3>
              <p>Courses</p>
            </div>
            <div>
              <h3 className="fs-2 fw-bold text-white">95%</h3>
              <p>Satisfaction</p>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.rightSection}>
        <form onSubmit={handleSubmit(onSubmit)} className={styles.form}>
          <div className={styles.mobilelogo}>
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="40"
              height="40"
              viewBox="0 0 109 35"
              fill="none"
              className="text-white"
            >
              <path
                fillRule="evenodd"
                clipRule="evenodd"
                d="M27.4314 0C31.4641 0 34.7333 3.26916 34.7333 7.30188V27.4314C34.7333 31.4641 31.4641 34.7333 27.4314 34.7333H7.30188C3.26916 34.7333 1.52581e-07 31.4641 0 27.4314V7.30188C0 3.26916 3.26916 1.52572e-07 7.30188 0H27.4314ZM13.4212 16.3722C13.1571 16.1534 12.7629 16.2041 12.5628 16.4826L4.81788 27.2616C4.53644 27.6533 4.81642 28.1992 5.29872 28.1992H26.0584C26.613 28.1991 26.8631 27.5049 26.436 27.1512L13.4212 16.3722ZM8.57616 6.70983C8.02159 6.7099 7.77149 7.4041 8.19862 7.75786L21.2134 18.5368C21.4775 18.7556 21.8716 18.7049 22.0718 18.4264L29.8167 7.64743C30.0981 7.25575 29.8182 6.70984 29.3359 6.70983H8.57616Z"
                fill="white"
              ></path>
              <path
                d="M100.598 27.9155C99.1364 27.9155 97.8013 27.5817 96.5925 26.9141C95.4018 26.2466 94.4456 25.3355 93.7239 24.1808C93.0203 23.0081 92.6685 21.682 92.6685 20.2026C92.6685 18.7051 93.0203 17.3791 93.7239 16.2244C94.4456 15.0697 95.4018 14.1586 96.5925 13.4911C97.8013 12.8235 99.1364 12.4897 100.598 12.4897C102.059 12.4897 103.385 12.8235 104.576 13.4911C105.767 14.1586 106.714 15.0697 107.418 16.2244C108.139 17.3791 108.5 18.7051 108.5 20.2026C108.5 21.682 108.139 23.0081 107.418 24.1808C106.714 25.3355 105.767 26.2466 104.576 26.9141C103.385 27.5817 102.059 27.9155 100.598 27.9155ZM100.598 24.262C101.338 24.262 101.978 24.0906 102.519 23.7478C103.079 23.405 103.512 22.9269 103.818 22.3135C104.143 21.7001 104.305 20.9964 104.305 20.2026C104.305 19.4088 104.143 18.7142 103.818 18.1188C103.512 17.5054 103.079 17.0273 102.519 16.6845C101.978 16.3236 101.338 16.1432 100.598 16.1432C99.8581 16.1432 99.2086 16.3236 98.6493 16.6845C98.09 17.0273 97.648 17.5054 97.3232 18.1188C97.0165 18.7142 96.8632 19.4088 96.8632 20.2026C96.8632 20.9964 97.0165 21.7001 97.3232 22.3135C97.648 22.9269 98.09 23.405 98.6493 23.7478C99.2086 24.0906 99.8581 24.262 100.598 24.262Z"
                fill="white"
              ></path>
              <path
                d="M86.7207 27.5909V7.10449H90.7801V27.5909H86.7207Z"
                fill="white"
              ></path>
              <path
                d="M76.0846 27.5911L70.2661 12.8149H74.6503L78.6826 23.9918H77.0047L81.0371 12.8149H85.4212L79.6027 27.5911H76.0846Z"
                fill="white"
              ></path>
              <path
                d="M62.7817 27.9155C61.2121 27.9155 59.8499 27.5727 58.6952 26.8871C57.5406 26.1835 56.6475 25.2453 56.016 24.0726C55.3846 22.8998 55.0688 21.6008 55.0688 20.1755C55.0688 18.6961 55.3936 17.3791 56.0431 16.2244C56.7106 15.0697 57.6037 14.1586 58.7223 13.4911C59.8409 12.8235 61.1038 12.4897 62.5111 12.4897C63.6838 12.4897 64.7212 12.6792 65.6233 13.0581C66.5254 13.4189 67.2831 13.9331 67.8965 14.6006C68.528 15.2682 69.0061 16.044 69.3309 16.928C69.6556 17.794 69.818 18.7412 69.818 19.7696C69.818 20.0583 69.8 20.3469 69.7639 20.6356C69.7458 20.9062 69.7007 21.1408 69.6286 21.3392H58.5599V18.3623H67.3282L65.4068 19.7696C65.5872 18.9938 65.5782 18.3082 65.3797 17.7128C65.1813 17.0994 64.8294 16.6213 64.3243 16.2785C63.8371 15.9177 63.2327 15.7373 62.5111 15.7373C61.8074 15.7373 61.203 15.9087 60.6979 16.2515C60.1927 16.5942 59.8138 17.0994 59.5612 17.767C59.3087 18.4345 59.2094 19.2464 59.2636 20.2026C59.1914 21.0325 59.2906 21.7632 59.5612 22.3947C59.8319 23.0261 60.2468 23.5223 60.8061 23.8831C61.3654 24.2259 62.042 24.3973 62.8358 24.3973C63.5575 24.3973 64.1709 24.253 64.6761 23.9643C65.1993 23.6756 65.6052 23.2787 65.8939 22.7736L69.1414 24.3161C68.8528 25.0378 68.3927 25.6693 67.7612 26.2105C67.1478 26.7518 66.4171 27.1757 65.5692 27.4825C64.7212 27.7711 63.792 27.9155 62.7817 27.9155Z"
                fill="white"
              ></path>
              <path
                d="M41.6406 27.5911V24.3436L50.1383 14.98L50.7337 16.3331H41.9924V12.8149H54.333V16.0625L46.0518 25.4532L45.4565 24.073H54.3601V27.5911H41.6406Z"
                fill="white"
              ></path>
            </svg>
          </div>

          <h2 className={styles.title}>Welcome Back</h2>
          <p className={styles.subtitle}>
            Sign in to continue your learning journey
          </p>
          <div className={styles.formGroup}>
            <label>Full Name</label>
            <div className={styles.inputWrapper}>
              <span className={styles.icon}>
                <FiUser size={20} />
              </span>
              <input
                type="text"
                placeholder="John Doe"
                {...register("fullname", { required: "Full name is required" })}
              />
            </div>
            {errors.fullname && (
              <span className={styles.error}>{errors.fullname.message}</span>
            )}
          </div>

          <div className={styles.formGroup}>
            <label>Email Address</label>
            <div className={styles.inputWrapper}>
              <span className={styles.icon}>
                <MdOutlineMail size={20} />
              </span>
              <input
                type="email"
                placeholder="you@company.com"
                {...register("email", { required: "Email is required" })}
              />
            </div>
            {errors.email && (
              <span className={styles.error}>{errors.email.message}</span>
            )}
          </div>

          {/* Password */}
          <div className={styles.formGroup}>
            <div className={styles.labelRow}>
              <label>Password</label>
              <a href="#" className={styles.forgotLink}>
                Forgot Password?
              </a>
            </div>
            <div className={styles.inputWrapper}>
              <span className={styles.icon}>
                <FiLock size={20} />
              </span>
              <input
                type="password"
                placeholder="Enter your password"
                {...register("password", { required: "Password is required" })}
              />
            </div>
            {errors.password && (
              <span className={styles.error}>{errors.password.message}</span>
            )}
          </div>

          <button type="submit" className={styles.signInBtn}>
            Sign In
          </button>

          <p className={styles.demoText}>
            Demo Mode – Enter any credentials to continue
          </p>

          <div className={styles.divider}>
            <span className={styles.line1}></span>
            or
            <span className={styles.line2}></span>
          </div>

          <p className={styles.signUpText}>
            Don’t have an account? <a href="#">Sign Up</a>
          </p>
          <div className={styles.divider}>
            <span className={styles.line2} style={{ width: "100%" }}></span>
          </div>
          <div className={styles.quickAccess}>
            <p className={styles.demo}>Quick Access (Demo):</p>
            <div className={styles.buttonGroup}>
              <button
                type="button"
                className={styles.employeeBtn}
                onClick={openEmployee}
              >
                Employee View
              </button>
              <button
                type="button"
                className={styles.managerBtn}
                onClick={forgetPass}
              >
                Manager View
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};

export default Login;
