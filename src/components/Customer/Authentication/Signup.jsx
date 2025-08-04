import React, { useState } from "react";

const CustomerSignup = () => {
    const [formData, setFormData] = useState({
        name: "",
        email: "",
        password: "",
        confirmPassword: "",
        companyId: ""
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
        if (!formData.name.trim()) {
            newErrors.name = "Name is required.";
        }
        if (!formData.email.trim()) {
            newErrors.email = "Email is required.";
        } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
            newErrors.email = "Enter a valid email address.";
        }
        if (!formData.password) {
            newErrors.password = "Password is required.";
        }
        if (formData.password !== formData.confirmPassword) {
            newErrors.confirmPassword = "Passwords do not match.";
        }
        if (!formData.companyId.trim()) {
            newErrors.companyId = "Company ID is required.";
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
            // Prepare payload for API
            const payload = {
                name: formData.name,
                email: formData.email,
                password: formData.password,
                companyId: formData.companyId
            };
            
            // Make API call
            const response = await fetch("http://103.151.107.115:5000/customer/signup", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify(payload)
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || "Signup failed");
            }
            
            // Success
            setSubmitMessage({ 
                type: "success", 
                text: "Signup successful! Redirecting to login..." 
            });
            
            // Reset form
            setFormData({
                name: "",
                email: "",
                password: "",
                confirmPassword: "",
                companyId: ""
            });
            
            // Redirect to login after successful signup
            setTimeout(() => {
                window.location.href = "/company/dashboard";
            }, 2000);
            
        } catch (error) {
            console.error("Signup error:", error);
            setSubmitMessage({ 
                type: "error", 
                text: error.message || "Something went wrong. Please try again." 
            });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div className="flex min-h-screen bg-gray-100">
            {/* Left Side - Welcome Message */}
            <div className="hidden md:flex w-1/2 bg-gradient-to-r from-green-500 to-teal-600 items-center justify-center shadow-lg">
                <div className="text-center text-white px-12">
                    <h1 className="text-5xl font-bold mb-6">Join Us!</h1>
                    <p className="text-lg leading-relaxed">
                        Create an account to start managing your issues efficiently. Stay organized and track your progress effortlessly.
                    </p>
                    <div className="mt-8">
                        <img
                            src="/api/placeholder/600/400"
                            alt="Signup Illustration"
                            className="rounded-lg shadow-md"
                        />
                    </div>
                </div>
            </div>

            {/* Right Side - Signup Form */}
            <div className="flex w-full md:w-1/2 items-center justify-center bg-white shadow-lg">
                <div className="w-full max-w-md p-8">
                    <h2 className="text-4xl font-extrabold text-center text-gray-800">Sign Up</h2>
                    <p className="mt-2 text-sm text-center text-gray-600">
                        Create your account to get started.
                    </p>
                    
                    {/* Display success or error message */}
                    {submitMessage.text && (
                        <div className={`mt-4 p-3 rounded-md ${
                            submitMessage.type === "success" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"
                        }`}>
                            {submitMessage.text}
                        </div>
                    )}
                    
                    <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
                        <div>
                            <label htmlFor="companyId" className="block text-sm font-medium text-gray-700">
                                Company ID
                            </label>
                            <input
                                type="text"
                                id="companyId"
                                name="companyId"
                                value={formData.companyId}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 mt-1 border rounded-lg focus:outline-none focus:ring-2 ${
                                    errors.companyId ? "border-red-500 focus:ring-red-500" : "focus:ring-green-500"
                                }`}
                                placeholder="Enter company ID"
                                aria-invalid={!!errors.companyId}
                                required
                            />
                            {errors.companyId && <p className="mt-1 text-sm text-red-500">{errors.companyId}</p>}
                        </div>
                        <div>
                            <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                                Name
                            </label>
                            <input
                                type="text"
                                id="name"
                                name="name"
                                value={formData.name}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 mt-1 border rounded-lg focus:outline-none focus:ring-2 ${
                                    errors.name ? "border-red-500 focus:ring-red-500" : "focus:ring-green-500"
                                }`}
                                placeholder="Enter your name"
                                aria-invalid={!!errors.name}
                                required
                            />
                            {errors.name && <p className="mt-1 text-sm text-red-500">{errors.name}</p>}
                        </div>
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
                                    errors.email ? "border-red-500 focus:ring-red-500" : "focus:ring-green-500"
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
                                    errors.password ? "border-red-500 focus:ring-red-500" : "focus:ring-green-500"
                                }`}
                                placeholder="Enter your password"
                                aria-invalid={!!errors.password}
                                required
                            />
                            {errors.password && <p className="mt-1 text-sm text-red-500">{errors.password}</p>}
                        </div>
                        <div>
                            <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
                                Confirm Password
                            </label>
                            <input
                                type="password"
                                id="confirmPassword"
                                name="confirmPassword"
                                value={formData.confirmPassword}
                                onChange={handleChange}
                                className={`w-full px-4 py-3 mt-1 border rounded-lg focus:outline-none focus:ring-2 ${
                                    errors.confirmPassword ? "border-red-500 focus:ring-red-500" : "focus:ring-green-500"
                                }`}
                                placeholder="Confirm your password"
                                aria-invalid={!!errors.confirmPassword}
                                required
                            />
                            {errors.confirmPassword && (
                                <p className="mt-1 text-sm text-red-500">{errors.confirmPassword}</p>
                            )}
                        </div>
                        <button
                            type="submit"
                            className="w-full px-4 py-3 text-white bg-gradient-to-r from-green-500 to-teal-600 rounded-lg hover:opacity-90 focus:outline-none focus:ring-2 focus:ring-green-500"
                            disabled={isSubmitting}
                        >
                            {isSubmitting ? "Signing Up..." : "Sign Up"}
                        </button>
                    </form>
                    <p className="mt-4 text-sm text-center text-gray-600">
                        Back to Dashboard ?{" "}
                        <a href="/company/dashboard" className="text-green-500 hover:underline">
                            Dashboard
                        </a>
                    </p>
                </div>
            </div>
        </div>
    );
};

export default CustomerSignup;