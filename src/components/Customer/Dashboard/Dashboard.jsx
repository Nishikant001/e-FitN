import { useState } from 'react';
import { 
  Home, ClipboardList, Users, Tag, MessageSquare, 
  Bell, Search, Menu, X, ChevronDown, LogOut,
  AlertCircle
} from 'lucide-react';
import SidebarItem from './SidebarItem';
import IssueStatusBadge from './IssueStatusBadge';
import IssuePriorityBadge from './IssuePriorityBadge';
import DashboardContent from './DashboardContent';
import MyIssuesContent from './MyIssuesContent';
import ReportedIssuesContent from './ReportedIssuesContent';
import TeamContent from './TeamContent';
import CategoriesContent from './CategoriesContent';
import CommentsContent from './CommentsContent';

export default function CustomerDashboard() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [activeTab, setActiveTab] = useState('dashboard');
  
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen bg-gray-100">
      {/* Sidebar */}
      <div className={`bg-gray-800 text-white transition-all duration-300 ${isSidebarOpen ? 'w-64' : 'w-20'}`}>
        <div className="flex items-center justify-between p-4 border-b border-gray-700">
          {isSidebarOpen && <h1 className="text-xl font-bold">Issue Tracker</h1>}
          <button onClick={toggleSidebar} className="p-1 rounded-md hover:bg-gray-700">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
        
        <div className="p-4">
          {isSidebarOpen && <p className="text-xs text-gray-400 mb-4">MAIN MENU</p>}
          <nav>
            <SidebarItem 
              icon={<Home size={20} />} 
              text="Dashboard" 
              isExpanded={isSidebarOpen} 
              isActive={activeTab === 'dashboard'}
              onClick={() => setActiveTab('dashboard')}
            />
            <SidebarItem 
              icon={<ClipboardList size={20} />} 
              text="My Issues" 
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'my-issues'}
              onClick={() => setActiveTab('my-issues')}
              badge="4"
            />
            <SidebarItem 
              icon={<AlertCircle size={20} />} 
              text="Reported Issues" 
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'reported-issues'}
              onClick={() => setActiveTab('reported-issues')}
            />
            <SidebarItem 
              icon={<Users size={20} />} 
              text="Team" 
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'team'}
              onClick={() => setActiveTab('team')}
            />
            <SidebarItem 
              icon={<Tag size={20} />} 
              text="Categories" 
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'categories'}
              onClick={() => setActiveTab('categories')}
            />
            <SidebarItem 
              icon={<MessageSquare size={20} />} 
              text="Comments" 
              isExpanded={isSidebarOpen}
              isActive={activeTab === 'comments'}
              onClick={() => setActiveTab('comments')}
              badge="2"
            />
          </nav>
        </div>
        
        <div className="absolute bottom-0 w-fit border-t border-gray-700 p-4">
          <SidebarItem
            icon={<LogOut size={20} />} 
            text="Logout" 
            isExpanded={isSidebarOpen}
            onClick={() => alert('Logout clicked')}
          />
        </div>
      </div>
      
      {/* Main Content */}
      <div className="flex-1 overflow-auto">
        {/* Header */}
        <header className="bg-white shadow-sm">
          <div className="flex items-center justify-between p-4">
            <h1 className="text-xl font-semibold text-gray-800">
              {activeTab === 'dashboard' && 'Dashboard'}
              {activeTab === 'my-issues' && 'My Issues'}
              {activeTab === 'reported-issues' && 'Reported Issues'}
              {activeTab === 'team' && 'Team'}
              {activeTab === 'categories' && 'Categories'}
              {activeTab === 'comments' && 'Comments'}
            </h1>
            
            <div className="flex items-center space-x-4">
             
            </div>
          </div>
        </header>
        
        {/* Dashboard Content */}
        <main className="p-6">
          {activeTab === 'dashboard' && <DashboardContent />}
          {activeTab === 'my-issues' && <MyIssuesContent />}
          {activeTab === 'reported-issues' && <ReportedIssuesContent />}
          {activeTab === 'team' && <TeamContent />}
          {activeTab === 'categories' && <CategoriesContent />}
          {activeTab === 'comments' && <CommentsContent />}
        </main>
      </div>
    </div>
  );
}