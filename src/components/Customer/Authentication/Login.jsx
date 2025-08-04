import React, { useState } from "react";

const CustomerLogin = () => {
    const [formData, setFormData] = useState({
        email: "",
        password: "",
    });

    const [errors, setErrors] = useState({});
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitMessage, setSubmitMessage] = useState({ type: "", text: "" });

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const validateForm = () => {
        const newErrors = {};
        if (!formData.email.trim()) {
            newErrors.email = "Email is required.";
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = "Enter a valid email address.";
        }
        if (!formData.password) {
            newErrors.password = "Password is required.";
        }
        return newErrors;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const validationErrors = validateForm();
        
        if (Object.keys(validationErrors).length > 0) {
            setErrors(validationErrors);
            return;
        }
        
        setErrors({});
        setIsSubmitting(true);
        setSubmitMessage({ type: "", text: "" });
        
        try {
            // Get company ID from localStorage (if needed for the login API)
            const companyId = localStorage.getItem("companyId") || "";
            
            // Prepare payload for API
            const payload = {
                email: formData.email,
                password: formData.password,
                companyId: companyId
            };
            
            // Make API call
            const response = await fetch("http://103.151.107.115:5000/customer/signin", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });
            
            const data = await response.json();
            console.log(data)
            
            if (!response.ok) {
                throw new Error(data.message || "Login failed");
            }
            
            // Success
            setSubmitMessage({ 
                type: "success", 
                text: "Login successful! Redirecting to dashboard..." 
            });
            
            // Store user data in localStorage if needed
            if (data.token) {
                localStorage.setItem("customerToken", data.token);
            }
            
            if (data.customer) {
                localStorage.setItem("customerInfo", JSON.stringify(data.customer));
            }
            
            // Redirect to dashboard after successful login
            setTimeout(() => {
                window.location.href = "/customer/dashboard"; // Adjust the redirect URL as needed
            }, 1500);
            
        } catch (error) {
            console.error("Login error:", error);
            setSubmitMessage({ 
                type: "error", 
                text: error.message || "Invalid email or password. Please try again." 
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen">
            {/* Left Side - Image or Text */}
            <div className="hidden md:flex w-1/2 bg-gradient-to-r from-blue-500 to-purple-600 items-center justify-center">
                <div className="text-center text-white px-8">
                    <h1 className="text-4xl font-bold mb-4">Welcome Back!</h1>
                    <p className="text-lg">
                        Manage your issues efficiently with our system. Log in to access your dashboard and stay updated.
                    </p>
                    <div className="mt-8">
                        <img
                            src="/api/placeholder/600/400"
                            alt="Login Illustration"
                            className="rounded-lg shadow-md"
                        />
                    </div>
                </div>
            </div>

            {/* Right Side - Login Form */}
            <div className="flex w-full md:w-1/2 items-center justify-center bg-white">
                <div className="w-full max-w-md p-8">
                    <h2 className="text-3xl font-extrabold text-center text-gray-800">Log In</h2>
                    <p className="mt-2 text-sm text-center text-gray-600">
                        Please log in to your account
                    </p>
                    
                    {/* Display success or error message */}
                    {submitMessage.text && (
                        <div className={`mt-4 p-3 rounded-md ${
                            submitMessage.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}>
                            {submitMessage.text}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
                        <div>
                            <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                                Email
                            </label>
                            <input
                                type="email"
                                id="email"
                                name="email"
                                value={formData.email}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 mt-1 border rounded-lg focus:outline-none focus:ring-2 ${
                                    errors.email ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"
                                }`}
                                placeholder="Enter your email"
                                aria-invalid={!!errors.email}
                                required
                            />
                            {errors.email && <p className="mt-1 text-sm text-red-500">{errors.email}</p>}
                        </div>
                        <div>
                            <label htmlFor="password" className="block text-sm font-medium text-gray-700">
                                Password
                            </label>
                            <input
                                type="password"
                                id="password"
                                name="password"
                                value={formData.password}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 mt-1 border rounded-lg focus:outline-none focus:ring-2 ${
                                    errors.password ? "border-red-500 focus:ring-red-500" : "focus:ring-blue-500"
                                }`}
                                placeholder="Enter your password"
                                aria-invalid={!!errors.password}
                                required
                            />
                            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                        </div>
                        <div className="flex items-center justify-between">
                            <div className="flex items-center">
                                <input
                                    id="remember-me"
                                    name="remember-me"
                                    type="checkbox"
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                />
                                <label htmlFor="remember-me" className="ml-2 block text-sm text-gray-700">
                                    Remember me
                                </label>
                            </div>
                           
                        </div>
                        <button
                            type="submit"
                            className="w-full px-4 py-3 text-white bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-blue-500"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Logging In..." : "Log In"}
                        </button>
                    </form>
                   
                </div>
            </div>
        </div>
    );
};

export default CustomerLogin;