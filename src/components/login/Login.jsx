import React, { useState } from "react";
import {
  Mail,
  Lock,
  User,
  Smartphone,
  Globe,
  ArrowRight,
} from "lucide-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
  });
  const [otpRequested, setOtpRequested] = useState(false);
  const [isOtpSending, setIsOtpSending] = useState(false);

  // Initialize Toastify
  const notifySuccess = (message) => toast.success(message);
  const notifyError = (message) => toast.error(message);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const requestOTP = async () => {
    if (!formData.email || !isValidEmail(formData.email)) {
      notifyError("Please enter a valid email address");
      return;
    }

    try {
      setIsOtpSending(true);
      const response = await fetch("http://103.151.107.115:5000/emp/request-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email: formData.email }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpRequested(true);
        notifySuccess("OTP has been sent to your email");
      } else {
        notifyError(data.message || "Failed to send OTP");
      }
    } catch (error) {
      console.error("OTP Request Error:", error);
      notifyError("An error occurred. Please try again.");
    } finally {
      setIsOtpSending(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.otp || formData.otp.length !== 6) {
      notifyError("Please enter a valid 6-digit OTP");
      return;
    }

    try {
      const response = await fetch("/api/verify-otp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: formData.email,
          otp: formData.otp,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        notifySuccess("Login Successful!");
        // Handle successful login
      } else {
        notifyError(data.message || "Invalid OTP");
      }
    } catch (error) {
      console.error("Login Error:", error);
      notifyError("An error occurred. Please try again.");
    }
  };

  // Email validation helper
  const isValidEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(String(email).toLowerCase());
  };

  return (
    <div className="min-h-screen flex">
      {/* Left Side */}
      <div className="hidden lg:flex lg:w-1/2 relative overflow-hidden items-center justify-center p-12 bg-teal-700">
        <div className="absolute inset-0 bg-black opacity-20"></div>

        <div className="z-10 text-white text-center relative">
          <h1 className="text-4xl font-bold mb-6 tracking-tight">
            {isLogin ? "Welcome Back" : "Get Started"}
          </h1>
          <p className="text-xl mb-10 max-w-md mx-auto opacity-90">
            {isLogin
              ? "Seamlessly connect to your workspace and continue your productivity journey."
              : "Create your account and unlock a world of collaborative possibilities."}
          </p>
        </div>
      </div>

      {/* Right Side */}
      <div className="w-full lg:w-1/2 bg-gray-50 flex items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">
              {isLogin ? "Login to Excelligent" : "Create Account"}
            </h2>
            <p className="text-gray-600">
              {isLogin
                ? "Enter your credentials to access your dashboard"
                : "Join our platform in just a few steps"}
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="email"
                name="email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Email address"
                required
                disabled={otpRequested}
              />
              {!otpRequested && (
                <button
                  type="button"
                  onClick={requestOTP}
                  disabled={isOtpSending}
                  className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-teal-600 text-white px-3 py-1 rounded text-sm hover:bg-teal-700 transition-colors"
                >
                  {isOtpSending ? "Sending..." : "Request OTP"}
                </button>
              )}
            </div>

            {otpRequested && (
              <div className="relative">
                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleChange}
                  maxLength={6}
                  className="w-full tracking-widest text-center text-lg font-semibold uppercase px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter 6-digit OTP"
                  required
                />
              </div>
            )}

            {otpRequested && (
              <button
                type="submit"
                className="w-full flex items-center justify-center py-3 text-white rounded-lg hover:bg-blue-700 transition-colors group"
                style={{ backgroundColor: "#0E6775" }}
              >
                Verify OTP
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </form>

          <div className="text-center mt-6">
            <p className="text-gray-600">
              {isLogin ? "Don't have an account? " : "Already have an account? "}
              <button
                onClick={() => setIsLogin(!isLogin)}
                className="text-blue-600 hover:text-blue-800 font-semibold ml-1"
              >
                {isLogin ? "Sign Up" : "Log In"}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
