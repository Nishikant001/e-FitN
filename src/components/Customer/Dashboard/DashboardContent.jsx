import React from 'react'
import StatsCard from './StatsCard';
import IssueItem from './IssueItem';
import StatusGroup from './StatusGroup';
import TeamWorkloadItem from './TeamWorkloadItem';
import CategoryItem from './CategoryItem';
import { 
     ClipboardList, 
   
    Filter, Calendar, AlertCircle, CheckCircle, Clock,
    PlusCircle, ChevronRight
  } from 'lucide-react';

function DashboardContent() {
    return (
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-800">Welcome back, Alex</h2>
          <button className="flex items-center bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-md">
            <PlusCircle size={18} className="mr-2" />
            Create New Issue
          </button>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <StatsCard 
            title="Open Issues" 
            value="12" 
            change="+2" 
            icon={<AlertCircle size={20} className="text-red-500" />}
          />
          <StatsCard 
            title="In Progress" 
            value="8" 
            change="+3" 
            icon={<Clock size={20} className="text-blue-500" />}
          />
          <StatsCard 
            title="Resolved Today" 
            value="5" 
            change="+1" 
            icon={<CheckCircle size={20} className="text-green-500" />}
          />
          <StatsCard 
            title="Pending Review" 
            value="3" 
            change="-1" 
            icon={<ClipboardList size={20} className="text-yellow-500" />}
          />
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Recent Issues</h2>
              <button className="text-blue-600 hover:text-blue-800 text-sm flex items-center">
                View All <ChevronRight size={16} className="ml-1" />
              </button>
            </div>
            
            <div className="space-y-4">
              <IssueItem 
                title="Login authentication failing for some users" 
                id="ISS-1204"
                status="Open"
                priority="High"
                assignee="Alex Johnson"
                created="2 hours ago"
              />
              <IssueItem 
                title="Dashboard loading slowly on mobile devices" 
                id="ISS-1203"
                status="In Progress"
                priority="Medium"
                assignee="Sarah Williams"
                created="5 hours ago"
              />
              <IssueItem 
                title="Export to CSV functionality broken" 
                id="ISS-1202"
                status="Under Review"
                priority="Medium"
                assignee="Mike Brown"
                created="Yesterday"
              />
              <IssueItem 
                title="Form validation error messages not showing" 
                id="ISS-1201"
                status="Resolved"
                priority="Low"
                assignee="Alex Johnson"
                created="2 days ago"
              />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">Issues Due Soon</h2>
              <div className="flex items-center space-x-2">
                <button className="p-1 text-gray-500 hover:bg-gray-100 rounded">
                  <Filter size={16} />
                </button>
                <button className="p-1 text-gray-500 hover:bg-gray-100 rounded">
                  <Calendar size={16} />
                </button>
              </div>
            </div>
            
            <div className="space-y-4">
              <IssueItem 
                title="API rate limit handling improvement" 
                id="ISS-1195"
                status="In Progress"
                priority="High"
                assignee="Alex Johnson"
                dueDate="Today"
              />
              <IssueItem 
                title="User profile update not saving changes" 
                id="ISS-1198"
                status="Open"
                priority="Medium"
                assignee="Sarah Williams"
                dueDate="Tomorrow"
              />
              <IssueItem 
                title="Email notification templates need updating" 
                id="ISS-1190"
                status="In Progress"
                priority="Low"
                assignee="Mike Brown"
                dueDate="Apr 10"
              />
              <IssueItem 
                title="Search functionality not returning accurate results" 
                id="ISS-1187"
                status="Open"
                priority="High"
                assignee="Alex Johnson"
                dueDate="Apr 11"
              />
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 gap-6">
          <div className="bg-white rounded-lg shadow">
            <div className="flex justify-between items-center p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold">Issue Status Overview</h2>
              <div className="flex space-x-2">
                <select className="border border-gray-300 rounded-md px-3 py-2 text-sm">
                  <option>This Week</option>
                  <option>This Month</option>
                  <option>Last 3 Months</option>
                  <option>Custom</option>
                </select>
                <button className="bg-gray-100 hover:bg-gray-200 rounded-md px-3 py-2 text-sm">
                  Export
                </button>
              </div>
            </div>
            
            <div className="p-6">
              <div className="flex justify-between mb-8">
                <StatusGroup title="Open" count="12" color="red" />
                <StatusGroup title="In Progress" count="8" color="blue" />
                <StatusGroup title="Under Review" count="5" color="yellow" />
                <StatusGroup title="Resolved" count="24" color="green" />
                <StatusGroup title="Closed" count="37" color="gray" />
              </div>
              
              <div className="h-64 flex items-center justify-center bg-gray-100 rounded">
                <span className="text-gray-500">Status Trend Chart Placeholder</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6 lg:col-span-2">
            <h2 className="text-lg font-semibold mb-4">Team Workload</h2>
            <div className="space-y-4">
              <TeamWorkloadItem 
                name="Alex Johnson" 
                role="Lead Developer"
                active="4"
                completed="12"
                avatar="/api/placeholder/40/40"
              />
              <TeamWorkloadItem 
                name="Sarah Williams" 
                role="Frontend Developer"
                active="6"
                completed="9"
                avatar="/api/placeholder/40/40"
              />
              <TeamWorkloadItem 
                name="Mike Brown" 
                role="Backend Developer"
                active="3"
                completed="15"
                avatar="/api/placeholder/40/40"
              />
              <TeamWorkloadItem 
                name="Emily Davis" 
                role="QA Engineer"
                active="5"
                completed="21"
                avatar="/api/placeholder/40/40"
              />
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-semibold mb-4">Issue Categories</h2>
            <div className="space-y-3">
              <CategoryItem name="UI/UX" count="15" color="blue" />
              <CategoryItem name="Backend" count="12" color="green" />
              <CategoryItem name="Authentication" count="8" color="red" />
              <CategoryItem name="Performance" count="7" color="yellow" />
              <CategoryItem name="Documentation" count="5" color="purple" />
              <CategoryItem name="Testing" count="4" color="pink" />
            </div>
          </div>
        </div>
      </div>
    );
  }
  

export default DashboardContent
