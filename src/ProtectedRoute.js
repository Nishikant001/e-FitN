import React from 'react';
import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, userType }) => {
  // Implement your authentication check logic here
  const isAuthenticated = () => {
    // Check if user is authenticated based on userType
    // Example implementation:
    const token = localStorage.getItem(`${userType}Token`);
    return !!token; // Returns true if token exists
  };

  if (!isAuthenticated()) {
    // Redirect to appropriate login page based on userType
    const loginRoutes = {
      company: '/auth/company/login',
      employee: '/auth/employee/register',
      customer: '/auth/customer/login'
    };
    
    return <Navigate to={loginRoutes[userType] || '/auth/login'} replace />;
  }

  return children;
};

export default ProtectedRoute;