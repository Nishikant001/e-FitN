import React, { useEffect } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import './App.css';
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import AOS from "aos";
import "aos/dist/aos.css";

// Auth Components
import Login from './components/login/Login';
import SignupPage from './components/login/Signup';
import CompanyRegistration from "./components/Company/Credentials/companyregister/Register";
import CompanyLogin from "./components/Company/Credentials/Clogin/Login";
import CustomerLogin from "./components/Customer/Authentication/Login";
import Signup from "./components/Customer/Authentication/Signup";

// Dashboard Components
import Dashboard from "./components/Company/dashboard/Dashboard";
import EmployeeDashboard from "./components/Emp/Dashboard/Dashboard";
import CustomerDashboard from "./components/Customer/Dashboard/Dashboard";

// Profile Components
import MinimalistAdminSettings from "./components/profile/setting/Setting";
import UserProfile from "./components/profile/profile/Profile";
import EmployeeProfile from "./components/Emp/profile/EmpProfile";

// Company Components
import IssueLogHomePage from "./components/Company/Mainpage/page/Page";
import Team from "./components/Company/Team/Team";
// import NotificationSystem from "./components/Company/Notification/Notification";
import TechnologyManagement from "./components/Company/Modules/Module";

// Employee Components
import EmployeeDetailsForm from "./components/Emp/Details";
import VideoMeetingUI from "./components/Emp/Meeting/Meeting";
import RegisterForm from "./components/Emp/Reg";

// Utility Components
import NotFound from "./components/404/NotFound";
// import ProtectedRoute from "./ProtectedRoute";


function App() {
  useEffect(() => {
    AOS.init({
      duration: 1200,
      once: false,
    });
  }, []);

  function ProtectedRoute({ children }) {
    const isAuthenticated = () => {
      const token = localStorage.getItem(`${userType}Token`);
      return !!token;
    };
  
    if (!isAuthenticated()) {
      const loginRoutes = {
        company: '/auth/company/login',
        employee: '/auth/employee/register',
        customer: '/auth/customer/login'
      };
      
      return <Navigate to={loginRoutes[userType] || '/auth/login'} replace />;
    }
  
    return children;
  }
  
  
  return (
    <Router>
      <ToastContainer position="top-right" autoClose={3000} />
      <Routes>
        {/* Public landing page */}
        <Route path="/" element={<IssueLogHomePage />} />
        
        {/* Authentication Routes */}
        <Route path="auth">
          <Route path="login" element={<Login />} />
          <Route path="signup" element={<SignupPage />} />
          <Route path="company/register" element={<CompanyRegistration />} />
          <Route path="company/login" element={<CompanyLogin />} />
          <Route path="customer/signup" element={<Signup />} />
          <Route path="customer/login" element={<CustomerLogin />} />
          <Route path="employee/register" element={<RegisterForm />} />
        </Route>
        
        {/* Company Routes */}
        <Route path="company">
          <Route path="dashboard" element={
            
              <Dashboard />
            
          } />
          <Route path="team" element={
            
              <Team />
            
          } />
         
          <Route path="modules" element={
            
              <TechnologyManagement />
            
          } />
          <Route path="settings" element={
            
              <MinimalistAdminSettings />
            
          } />
          <Route path="profile" element={
            
              <UserProfile />
            
          } />
        </Route>
        
        {/* Employee Routes */}
        <Route path="/employee">
          <Route path="dashboard" element={
            
              <EmployeeDashboard />
            
          } />
          <Route path="details" element={
            
              <EmployeeDetailsForm />
            
          } />
          <Route path="profile" element={
            
              <EmployeeProfile />
            
          } />
          <Route path="meeting" element={
            
              <VideoMeetingUI />
            
          } />
        </Route>
        
        {/* Customer Routes */}
        <Route path="/customer">
          <Route path="dashboard" element={
            
              <CustomerDashboard />
            
          } />
          {/* Add other customer routes here */}
        </Route>
        
        {/* Legacy Routes for backward compatibility */}
        <Route path="/dashboard" element={<Navigate to="/company/dashboard" replace />} />
        <Route path="/s" element={<Navigate to="/company/settings" replace />} />
        <Route path="/p" element={<Navigate to="/company/profile" replace />} />
        <Route path="/cregistration" element={<Navigate to="/auth/company/register" replace />} />
        <Route path="/clogin" element={<Navigate to="/auth/company/login" replace />} />
        <Route path="/team" element={<Navigate to="/company/team" replace />} />
        {/* <Route path="/n" element={<Navigate to="/company/notifications" replace />} /> */}
        <Route path="/emp_reg" element={<Navigate to="/auth/employee/register" replace />} />
        <Route path="/emp" element={<Navigate to="/employee/details" replace />} />
        <Route path="/empdashboard" element={<Navigate to="/employee/dashboard" replace />} />
        <Route path="/empP" element={<Navigate to="/employee/profile" replace />} />
        <Route path="/empv" element={<Navigate to="/employee/meeting" replace />} />
        <Route path="/customer_sinup" element={<Navigate to="/auth/customer/signup" replace />} />
        <Route path="/customer_login" element={<Navigate to="/auth/customer/login" replace />} />
        <Route path="/customer_dashboard" element={<Navigate to="/customer/dashboard" replace />} />
        
        {/* Catch-all for 404 */}
        <Route path="*" element={<NotFound />} />
        {/* <Route index element={<Navigate to="/auth/login" replace />} /> */}
      </Routes>
    </Router>
  );
}

export default App;