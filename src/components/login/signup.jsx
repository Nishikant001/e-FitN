import React, { useState } from 'react';
import { AtSign, Lock, User, Mail } from 'lucide-react';
import { Link } from 'react-router-dom';

const SignupPage = () => {
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
    confirmPassword: ''
  });
  const [otpSent, setOtpSent] = useState(false);
  const [otp, setOtp] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }));
  };

  const handleOtpChange = (e) => {
    setOtp(e.target.value);
  };

  const requestOtp = async () => {
    // Validate email first
    if (!formData.email || !/\S+@\S+\.\S+/.test(formData.email)) {
      setError('Please enter a valid email address');
      return;
    }

    setLoading(true);
    setError('');
    
    try {
      const response = await fetch('http://103.151.107.115:5000/emp/request-otp', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ email: formData.email })
      });
      
      const data = await response.json();
      
      if (response.ok) {
        setOtpSent(true);
        setError('');
      } else {
        setError(data.message || 'Failed to send OTP. Please try again.');
      }
    } catch (err) {
      setError('Network error. Please check your connection and try again.');
      console.error('Error requesting OTP:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    // If OTP has not been sent yet, request OTP first
    if (!otpSent) {
      requestOtp();
      return;
    }
    
    // Here you would validate OTP and complete signup
    // This would be your actual signup logic
    console.log('Form submitted', { ...formData, otp });
    
    // Add your complete signup logic here
    // e.g., verify OTP and create user account
  };

  return (
    <div className="flex min-h-screen bg-gray-100">
      {/* Illustration Side */}
      <div className="hidden lg:flex lg:w-1/2 bg-teal-700 items-center justify-center p-12">
        <div className="text-center">
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            viewBox="0 0 400 300" 
            className="mx-auto max-w-full h-64"
          >
            {/* Cartoon Character */}
            <circle cx="200" cy="150" r="100" fill="#FFD700" /> {/* Head */}
            <circle cx="170" cy="130" r="15" fill="white" /> {/* Left Eye */}
            <circle cx="230" cy="130" r="15" fill="white" /> {/* Right Eye */}
            <circle cx="170" cy="130" r="5" fill="black" /> {/* Left Pupil */}
            <circle cx="230" cy="130" r="5" fill="black" /> {/* Right Pupil */}
            <path d="M170 170 Q200 200 230 170" stroke="black" fill="transparent" /> {/* Smile */}
            
            {/* Body */}
            <rect x="150" y="250" width="100" height="50" fill="#4CAF50" />
            
            {/* Arms */}
            <line x1="150" y1="260" x2="100" y2="220" stroke="#4CAF50" strokeWidth="20" />
            <line x1="250" y1="260" x2="300" y2="220" stroke="#4CAF50" strokeWidth="20" />
          </svg>
          <h2 className="text-3xl font-bold text-white mt-6">Welcome Aboard!</h2>
          <p className="text-white mt-4">Join our community and start your journey</p>
        </div>
      </div>

      {/* Signup Form Side */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-8 bg-white">
        <div className="w-full max-w-md">
          <h1 className="text-4xl font-bold mb-6 text-gray-800">Create Account</h1>
          {error && (
            <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="relative">
              <User className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="text" 
                name="username"
                placeholder="Username"
                value={formData.username}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="relative">
              <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="email" 
                name="email"
                placeholder="Email"
                value={formData.email}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="password" 
                name="password"
                placeholder="Password"
                value={formData.password}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            <div className="relative">
              <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input 
                type="password" 
                name="confirmPassword"
                placeholder="Confirm Password"
                value={formData.confirmPassword}
                onChange={handleChange}
                className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                required
              />
            </div>

            {otpSent && (
              <div className="relative">
                <AtSign className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Enter OTP sent to your email"
                  value={otp}
                  onChange={handleOtpChange}
                  className="w-full pl-10 pr-4 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
            )}

            <button 
              type="submit" 
              className="w-full bg-teal-700 text-white py-3 rounded-lg hover:bg-teal-600 transition duration-300"
              disabled={loading}
            >
              {loading ? 'Processing...' : (otpSent ? 'Verify OTP & Sign Up' : 'Request OTP')}
            </button>

            <div className="text-center mt-4">
              <p className="text-gray-600">
                Already have an account? <Link to="/login" className="text-blue-500 hover:underline">Log in</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;