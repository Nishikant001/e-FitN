import React, { useState, useRef, useEffect } from "react";
import {
  LayoutGrid,
  Users,
  Blocks,
  Calendar1,
  ChevronRight,
  Plus,
  LogOut,
  FileText,
  Settings,
  Bell,
  Search,
  ChevronDown,
  ActivityIcon,
  TrendingUpIcon,
  BarChart3Icon,
  PieChartIcon,
  ClipboardListIcon,
  BarChart2Icon,
  PresentationIcon,
  UserIcon,
  Mail,
  CheckCircle,
  AlertCircle,
  Clock,
  Calendar,
  User,
  Filter,
  Download,
  Clipboard,
} from "lucide-react";
// import React, { useState } from 'react';
import app1 from "../../../assets/home/App1.png";

import { Menu, X } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";

import IssueLogDashboard from "./Report";

import LogoutPage from "../Credentials/Clogin/Logout";
import TechnologyManagement from "../Modules/Module";
import CompanyCalendar from "../calender/Calender";
import DashboardContent from "./DashboardContent";
import AllIssues from "./AllIssues";
import Team from "../Team/Team";
import CEmployeeTimeTracker from "./COmpanyTime";
import CalendarChatComingSoon from "../calender/Calender";
import CustomerSignup from "../../Customer/Authentication/Signup";
// import TeamManagementDashboard from '../Company/Team/Team';

const Dashboard = () => {
  const navigate = useNavigate();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [currentPage, setCurrentPage] = useState("dashboard");

  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  <>
    {/* // Dashboard Content Component */}
    <DashboardContent />

    {/* // All Issues Page */}
    <AllIssues />
  </>;

  const TeamManagement = () => {
    <Team />;
  };

  // export default TeamManagement;
  // Render current page content
  const renderContent = () => {
    switch (currentPage) {
      case "dashboard":
        return <DashboardContent />;
      case "issues":
        return <AllIssues />;
      case "reports":
        return <IssueLogDashboard />;
      case "TimeTracker":
        return <CEmployeeTimeTracker />;
      case "TeamManagement":
        return <Team />;
      case "modules":
        return <TechnologyManagement />; // <- Make sure this component exists/imported
      case "logout":
        return <LogoutPage />;
      case "calender":
        return <CalendarChatComingSoon />;
      case "CustomerRegistration":
        return <CustomerSignup />;
      default:
        return <DashboardContent />;
    }
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div
        className={`
        ${isSidebarOpen ? "w-64" : "w-20"} 
        bg-teal-700 shadow-lg transition-all duration-300 
        hidden md:block
      `}
      >
<div className="flex items-center justify-between h-16 px-5 border-b bg-white py-9">
  {/* Logo Image */}
  {isSidebarOpen && (
    <img
      src={app1} // Replace with your actual image path
      alt="Logo"
      className="h-15 w-auto object-contain" // Adjust size as needed
    />
  )}

  {/* Sidebar Toggle Button */}
  <button
    onClick={() => setIsSidebarOpen(!isSidebarOpen)}
    className="md:block"
  >
    {isSidebarOpen ? (
      <X className="text-black" />
    ) : (
      <Menu className="text-black" />
    )}
  </button>
</div>



        <nav className="mt-10">
          <ul className="space-y-2 px-4">
            {[
              { icon: <LayoutGrid />, name: "Dashboard", page: "dashboard" },
              {
                icon: <ClipboardListIcon />,
                name: "Uplode Module",
                page: "issues",
              },
              {
                icon: <BarChart2Icon />,
                name: "Reports & Analysis",
                page: "reports",
              },
              { icon: <Blocks />, name: "Modules", page: "modules" },
              // { icon: <Calendar1  />, name: 'Calender', page: 'calender' },

              {
                icon: <Users />,
                name: "TeamManagement",
                page: "TeamManagement",
              },
              { icon: <Bell />, name: "All Issues", page: "TimeTracker" },
              { icon: <LogOut />, name: "LogOut", page: "logout" },
            ].map((item, index) => (
              <li
                key={index}
                className={`
                  hover:bg-teal-800  rounded-lg transition-colors
                  ${currentPage === item.page ? "bg-teal-700" : ""}
                `}
              >
                <button
                  onClick={() => setCurrentPage(item.page)}
                  className="flex items-center p-3 space-x-3 w-full text-white"
                >
                  {item.icon}
                  {isSidebarOpen && <span>{item.name}</span>}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col overflow-scroll">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between p-4">
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setIsSidebarOpen(!isSidebarOpen)}
                className="md:hidden"
              >
                <Menu />
              </button>
              <div className="relative">
                <input
                  type="text"
                  placeholder="Search..."
                  className="pl-10 pr-4 py-2 rounded-full bg-gray-100 focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              </div>
            </div>

            <div className="flex">
  <button
    className="px-4 py-2 bg-teal-600 shadow-lg transition-all duration-300 
        hidden md:block text-white rounded-lg hover:bg-teal-800 cursor-pointer"
    onClick={() => navigate("/customer_sinup")}
  >
    Customer Registration
  </button>
</div>
          </div>
        </header>

        {/* Dynamic Content */}
        {renderContent()}
      </div>
    </div>
  );
};

export default Dashboard;
