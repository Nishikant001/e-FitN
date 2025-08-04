import React, { useState } from "react";
import {
  Mail,
  Lock,
  User,
  Smartphone,
  Globe,
  ArrowRight,
  UserPlus,
  LogIn,
  Briefcase
} from "lucide-react";
import { toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    email: "",
    otp: "",
    firstName: "",
    lastName: "",
    phone: "",
    department: "",
    designation: "",
    emergencyContact: "",
    address: "",
    companyId: ""
  });
  const [otpRequested, setOtpRequested] = useState(false);
  const [isOtpSending, setIsOtpSending] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Initialize navigate for redirection
  let navigate = useNavigate();
  
  // Notification helpers
  const notifySuccess = (message) => toast.success(message);
  const notifyError = (message) => toast.error(message);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Check if all required registration fields are filled
  const areRequiredFieldsFilled = () => {
    if (!isLogin) {
      return (
        formData.email && 
        isValidEmail(formData.email) &&
        formData.firstName && 
        formData.lastName && 
        formData.phone &&
        formData.companyId
      );
    }
    return formData.email && isValidEmail(formData.email) && formData.companyId;
  };

  const requestOTP = async () => {
    if (!formData.email || !isValidEmail(formData.email)) {
      notifyError("Please enter a valid email address");
      return;
    }

    if (!formData.companyId) {
      notifyError("Please enter your Company ID");
      return;
    }

    try {
      setIsOtpSending(true);
      
      // Use different endpoints based on login or register mode
      const endpoint = isLogin 
        ? "http://103.151.107.115:5000/emp/loginotp" 
        : "http://103.151.107.115:5000/emp/request-otp";
      
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ 
          email: formData.email,
          companyId: formData.companyId 
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setOtpRequested(true);
        notifySuccess("OTP has been sent to your email");
      } else {
        // Handle specific error cases
        if (isLogin && data.message === "User not found") {
          notifyError("Account not found. Please sign up first.");
        } else if (!isLogin && data.message === "User already exists") {
          notifyError("Account already exists. Please login instead.");
        } else {
          notifyError(data.message || "Failed to send OTP");
        }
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

    // Additional validation for registration fields
    if (!isLogin) {
      if (!formData.firstName || !formData.lastName || !formData.phone || !formData.companyId) {
        notifyError("Please fill in all required fields");
        return;
      }
    }

    try {
      setIsSubmitting(true);
      
      // Choose endpoint based on login/register mode
      const endpoint = isLogin 
        ? "http://103.151.107.115:5000/emp/login_verify" 
        : "http://103.151.107.115:5000/emp/register";
      
      // Prepare request body based on login/register mode
      const requestBody = isLogin 
        ? { 
            email: formData.email, 
            otp: formData.otp,
            companyId: formData.companyId 
          }
        : {
            email: formData.email,
            otp: formData.otp,
            firstName: formData.firstName,
            lastName: formData.lastName,
            phone: formData.phone,
            department: formData.department,
            designation: formData.designation,
            emergencyContact: formData.emergencyContact,
            address: formData.address,
            companyId: formData.companyId
          };
      
      const response = await fetch(endpoint, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(requestBody),
      });

      const data = await response.json();

      if (response.ok) {
        // Store auth token if provided
        if (data.token) {
          localStorage.setItem("token", data.token);
        }
        
        // Store employee data in localStorage
        if (data.employee) {
          localStorage.setItem("employeeData", JSON.stringify(data.employee));
        } else if (isLogin) {
          // If employee data isn't directly provided in login response,
          // fetch it separately
          try {
            const employeeResponse = await fetch("http://103.151.107.115:5000/emp/profile", {
              headers: {
                "Authorization": `Bearer ${data.token}`
              }
            });
            
            if (employeeResponse.ok) {
              const employeeData = await employeeResponse.json();
              localStorage.setItem("employeeData", JSON.stringify(employeeData));
            }
          } catch (error) {
            console.error("Error fetching employee data:", error);
          }
        }
        
        notifySuccess(isLogin ? "Login Successful!" : "Registration Successful!");
        navigate("/employee/dashboard");
      } else {
        notifyError(data.message || "Authentication failed");
      }
    } catch (error) {
      console.error("Authentication Error:", error);
      notifyError("An error occurred. Please try again.");
    } finally {
      setIsSubmitting(false);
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
            </div>

            <div className="relative">
              <Briefcase className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                name="companyId"
                value={formData.companyId}
                onChange={handleChange}
                className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                placeholder="Company ID"
                required
                disabled={otpRequested}
              />
              {!otpRequested && (
                <button
                  type="button"
                  onClick={requestOTP}
                  disabled={isOtpSending || !areRequiredFieldsFilled()}
                  className={`absolute right-2 top-1/2 transform -translate-y-1/2 px-3 py-1 rounded text-sm transition-colors ${
                    areRequiredFieldsFilled() 
                      ? "bg-teal-600 text-white hover:bg-teal-700" 
                      : "bg-gray-300 text-gray-500 cursor-not-allowed"
                  }`}
                >
                  {isOtpSending ? "Sending..." : "Request OTP"}
                </button>
              )}
            </div>

            {/* Registration fields - only shown when not in login mode and before OTP is requested */}
            {!isLogin && !otpRequested && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="First Name"
                      required
                    />
                  </div>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Last Name"
                      required
                    />
                  </div>
                </div>

                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Phone Number"
                    required
                  />
                </div>

                <div className="relative">
                  <input
                    type="text"
                    name="department"
                    value={formData.department}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Department"
                  />
                </div>

                <div className="relative">
                  <input
                    type="text"
                    name="designation"
                    value={formData.designation}
                    onChange={handleChange}
                    className="w-full px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Designation"
                  />
                </div>

                <div className="relative">
                  <Smartphone className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="tel"
                    name="emergencyContact"
                    value={formData.emergencyContact}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Emergency Contact"
                  />
                </div>

                <div className="relative">
                  <Globe className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    name="address"
                    value={formData.address}
                    onChange={handleChange}
                    className="w-full pl-10 px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Address"
                  />
                </div>
              </>
            )}

            {otpRequested && (
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  name="otp"
                  value={formData.otp}
                  onChange={handleChange}
                  maxLength={6}
                  className="w-full pl-10 tracking-widest text-center font-semibold px-4 py-3 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter 6-digit OTP"
                  required
                />
              </div>
            )}

            {otpRequested && (
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center py-3 text-white rounded-lg hover:bg-teal-800 transition-colors group"
                style={{ backgroundColor: "#0E6775" }}
              >
                {isSubmitting ? "Processing..." : (isLogin ? "Login" : "Complete Registration")}
                <ArrowRight className="ml-2 group-hover:translate-x-1 transition-transform" />
              </button>
            )}
          </form>

          <div className="mt-8 flex items-center justify-center space-x-6">
            <button
              onClick={() => {
                setIsLogin(true);
                setOtpRequested(false);
                setFormData({
                  email: "",
                  otp: "",
                  firstName: "",
                  lastName: "",
                  phone: "",
                  department: "",
                  designation: "",
                  emergencyContact: "",
                  address: "",
                  companyId: ""
                });
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                isLogin ? "bg-teal-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <LogIn size={16} />
              <span>Login</span>
            </button>
            
            <button
              onClick={() => {
                setIsLogin(false);
                setOtpRequested(false);
                setFormData({
                  email: "",
                  otp: "",
                  firstName: "",
                  lastName: "",
                  phone: "",
                  department: "",
                  designation: "",
                  emergencyContact: "",
                  address: "",
                  companyId: ""
                });
              }}
              className={`flex items-center space-x-2 px-4 py-2 rounded-lg ${
                !isLogin ? "bg-teal-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              <UserPlus size={16} />
              <span>Register</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;