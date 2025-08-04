import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, LineChart, Line, PieChart, Pie, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer, Cell
} from 'recharts';
import { 
  CheckCircle, 
  AlertCircle, 
  Clock, 
  Calendar, 
  User, 
  Filter, 
  Download
} from 'lucide-react';
import axios from 'axios';

const IssueLogDashboard = () => {
  // State for storing data from API
  const [issueData, setIssueData] = useState({
    issuesByStatus: [],
    issuesByPriority: [],
    issuesTrend: [],
    departmentDistribution: [],
    responseTime: [],
    recentIssues: []
  });
  
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');
  const [timeFilter, setTimeFilter] = useState('month');

  // Fetch data from APIs
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        
        // Fetch all issues
        const allIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/allIssue');
        
        // Properly extract the issues array from the response
        // Make sure we have a proper array to work with
        let allIssues = [];
        
        // Check what we actually received from the API
        console.log('All Issues Response:', allIssuesResponse);
        
        if (allIssuesResponse.data) {
          // If data.issues is an array, use it
          if (Array.isArray(allIssuesResponse.data.issues)) {
            allIssues = allIssuesResponse.data.issues;
          } 
          // If data itself is an array, use it
          else if (Array.isArray(allIssuesResponse.data)) {
            allIssues = allIssuesResponse.data;
          }
          // If it's some other structure, try to extract issues
          else if (typeof allIssuesResponse.data === 'object') {
            // Try to find any array in the response
            const possibleArrays = Object.values(allIssuesResponse.data).filter(val => Array.isArray(val));
            if (possibleArrays.length > 0) {
              allIssues = possibleArrays[0]; // Use the first array found
            }
          }
        }
        
        console.log('Processed All Issues:', allIssues);
        
        // Get issues by status
        const openIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/status/Pending');
        console.log('Open Issues Response:', openIssuesResponse);
        const inProgressIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/status/In Progress');
        console.log('In Progress Issues Response:', inProgressIssuesResponse);
        // const underReviewIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/status/Under Review');
        const closedIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/status/Completed');
        
        // Get issues by priority
        // const criticalIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/priority/Critical');
        const highIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/priority/High');
        console.log('High Issues Response:', highIssuesResponse.data);
        const mediumIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/priority/Medium');
        const lowIssuesResponse = await axios.get('http://103.151.107.115:5000/customer/issue/priority/Low');
        
        // Process data for charts
        const issuesByStatus = [
          { name: 'Pending', value: openIssuesResponse.data.count || 0, color: '#ef4444' },
          { name: 'In Progress', value: inProgressIssuesResponse.data.count || 0, color: '#f59e0b' },
          // { name: 'Under Review', value: underReviewIssuesResponse.data.count || 0, color: '#3b82f6' },
          { name: 'Completed', value: closedIssuesResponse.data.count || 0, color: '#10b981' }
        ];
        console.log('Issues by Status:', issuesByStatus);
        
        const issuesByPriority = [
          // { name: 'Critical', value: criticalIssuesResponse.data.count || 0, color: '#dc2626' },
          { name: 'High', value: highIssuesResponse.data.count || 0, color: '#f97316' },
          { name: 'Medium', value: mediumIssuesResponse.data.count || 0, color: '#f59e0b' },
          { name: 'Low', value: lowIssuesResponse.data.count || 0, color: '#22c55e' }
        ];
        console.log('Issues by Priority:', issuesByPriority);
        
        // Process department distribution
        const departments = {};
        
        // Make sure allIssues is an array before using forEach
        if (Array.isArray(allIssues)) {
          allIssues.forEach(issue => {
            if (issue && issue.department) {
              departments[issue.department] = (departments[issue.department] || 0) + 1;
            }
          });
        }
        
        const departmentDistribution = Object.keys(departments).map(department => ({
          name: department,
          value: departments[department]
        }));
        
        // For response time and trends, we'll use dummy data for now
        // In a real app, you would calculate this from your API data
        const issuesTrend = [
          { name: 'Jan', open: 25, closed: 20 },
          { name: 'Feb', open: 30, closed: 22 },
          { name: 'Mar', open: 38, closed: 28 },
          { name: 'Apr', open: 40, closed: 35 },
          { name: 'May', open: 45, closed: 32 },
          { name: 'Jun', open: 42, closed: 38 }
        ];
        
        const responseTime = [
          { name: '< 1 day', count: 55 },
          { name: '1-2 days', count: 30 },
          { name: '3-5 days', count: 20 },
          { name: '> 5 days', count: 10 }
        ];
        
        // Get recent issues safely
        const recentIssues = Array.isArray(allIssues) ? allIssues.slice(0, 5) : [];
        
        // Update state with fetched data
        setIssueData({
          issuesByStatus,
          issuesByPriority,
          issuesTrend,
          departmentDistribution,
          responseTime,
          recentIssues
        });
        
        setLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError('Failed to fetch data. Please try again later.');
        setLoading(false);
      }
    };
    
    fetchData();
  }, [timeFilter]); // Re-fetch when timeFilter changes

  const getPriorityColor = (priority) => {
    switch(priority) {
      case 'Critical': return 'text-red-600';
      case 'High': return 'text-orange-500';
      case 'Medium': return 'text-amber-500';
      case 'Low': return 'text-green-500';
      default: return 'text-gray-500';
    }
  };

  const getStatusColor = (status) => {
    switch(status) {
      case 'Open': return 'bg-red-500';
      case 'In Progress': return 'bg-amber-500';
      case 'Under Review': return 'bg-blue-500';
      case 'Closed': return 'bg-green-500';
      default: return 'bg-gray-500';
    }
  };

  const getStatusIcon = (status) => {
    switch(status) {
      case 'Open':
      case 'Pending': return <AlertCircle className="w-4 h-4 text-red-500" />;
      case 'In Progress': return <Clock className="w-4 h-4 text-amber-500" />;
      case 'Under Review': return <User className="w-4 h-4 text-blue-500" />;
      case 'Closed':
      case 'Completed': return <CheckCircle className="w-4 h-4 text-green-500" />;
      default: return null;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex justify-center items-center min-h-screen">
        <div className="text-center bg-red-100 p-6 rounded-lg max-w-md">
          <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-red-700 mb-2">Error Loading Data</h2>
          <p className="text-gray-700">{error}</p>
          <button 
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600"
            onClick={() => window.location.reload()}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Calculate summary numbers
  const openIssuesCount = issueData.issuesByStatus.find(item => item.name === 'Pending')?.value || 0;
  const closedIssuesCount = issueData.issuesByStatus.find(item => item.name=== 'Completed')?.value || 0;
  const criticalIssuesCount = issueData.issuesByStatus.find(item => item.name === 'In Progress')?.value || 0;
  console.log('Critical Issues Count:', criticalIssuesCount);

  return (
    <div className="min-h-screen bg-gray-50">
      <div className="container mx-auto px-4 py-6">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          {/* <h1 className="text-2xl font-bold text-gray-800">Issue Log Management Dashboard</h1> */}
          <div className="flex space-x-4">
            <div className="flex items-center bg-white rounded-lg shadow px-3 py-2">
              <Filter className="w-4 h-4 text-gray-500 mr-2" />
              <select 
                className="text-sm text-gray-700 bg-transparent focus:outline-none" 
                value={timeFilter}
                onChange={(e) => setTimeFilter(e.target.value)}
              >
                <option value="week">Last Week</option>
                <option value="month">Last Month</option>
                <option value="quarter">Last Quarter</option>
                <option value="year">Last Year</option>
              </select>
            </div>
            <button className="flex items-center bg-white rounded-lg shadow px-3 py-2 text-sm text-gray-700">
              <Download className="w-4 h-4 text-gray-500 mr-2" />
              Export Report
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="flex border-b">
            <button 
              className={`px-6 py-3 text-sm font-medium ${activeTab === 'overview' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('overview')}
            >
              Overview
            </button>
            <button 
              className={`px-6 py-3 text-sm font-medium ${activeTab === 'issues' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('issues')}
            >
              Issues List
            </button>
            <button 
              className={`px-6 py-3 text-sm font-medium ${activeTab === 'trends' ? 'text-blue-600 border-b-2 border-blue-600' : 'text-gray-500 hover:text-gray-700'}`}
              onClick={() => setActiveTab('trends')}
            >
              Trends & Analytics
            </button>
          </div>
        </div>

        {/* Stats Summary Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-blue-100 rounded-full p-3 mr-4">
                <AlertCircle className="w-6 h-6 text-blue-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Open Issues</p>
                <p className="text-2xl font-bold text-gray-800">{openIssuesCount}</p>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              <span className="text-green-500">↑ 12%</span> from last month
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-green-100 rounded-full p-3 mr-4">
                <CheckCircle className="w-6 h-6 text-green-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Closed Issues</p>
                <p className="text-2xl font-bold text-gray-800">{closedIssuesCount}</p>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              <span className="text-red-500">↓ 3%</span> from last month
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-amber-100 rounded-full p-3 mr-4">
                <Clock className="w-6 h-6 text-amber-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">Avg. Response Time</p>
                <p className="text-2xl font-bold text-gray-800">1.8 days</p>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              <span className="text-green-500">↑ 5%</span> improvement
            </div>
          </div>
          
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex items-center">
              <div className="bg-red-100 rounded-full p-3 mr-4">
                <AlertCircle className="w-6 h-6 text-red-600" />
              </div>
              <div>
                <p className="text-gray-500 text-sm">In Progress Issues</p>
                <p className="text-2xl font-bold text-gray-800">{criticalIssuesCount}</p>
              </div>
            </div>
            <div className="mt-4 text-xs text-gray-500">
              <span className="text-red-500">↑ 8%</span> from last month
            </div>
          </div>
        </div>

        {/* Main Content - Charts and Tables */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Issues by Status - Pie Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Issues by Status</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={issueData.issuesByStatus}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {issueData.issuesByStatus.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Issues by Priority - Pie Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Issues by Priority</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={issueData.issuesByPriority}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    outerRadius={80}
                    fill="#8884d8"
                    dataKey="value"
                    label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                  >
                    {issueData.issuesByPriority.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Department Distribution - Bar Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Department Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={issueData.departmentDistribution}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Issues Trend & Response Time */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Issues Trend - Line Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Issues Trend</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={issueData.issuesTrend}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Legend />
                  <Line type="monotone" dataKey="open" stroke="#ef4444" activeDot={{ r: 8 }} />
                  <Line type="monotone" dataKey="closed" stroke="#10b981" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Response Time - Bar Chart */}
          <div className="bg-white rounded-lg shadow p-6">
            <h2 className="text-lg font-medium text-gray-800 mb-4">Response Time Distribution</h2>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={issueData.responseTime}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="count" fill="#8b5cf6" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Recent Issues Table */}
        <div className="bg-white rounded-lg shadow mb-6">
          <div className="px-6 py-4 border-b">
            <h2 className="text-lg font-medium text-gray-800">Recent Issues</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Issue</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Priority</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Assignee</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Ticket ID</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Created</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {issueData.recentIssues.length > 0 ? (
                  issueData.recentIssues.map((issue, index) => (
                    <tr key={issue._id || issue.id || index} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-blue-600">{issue.id || issue._id || `ISSUE-${index+1}`}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800">{issue.title || 'Untitled Issue'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <span className={`${getPriorityColor(issue.priority)} font-medium`}>{issue.priority || 'Not set'}</span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm">
                        <div className="flex items-center">
                          {getStatusIcon(issue.status)}
                          <span className="ml-1.5">{issue.status || 'Not set'}</span>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{issue.assignedTo || 'Unassigned'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">{issue.issueId || 'N/A'}</td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 text-gray-400 mr-1.5" />
                          {issue.createdAt ? new Date(issue.createdAt).toISOString().split('T')[0] : 'N/A'}
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="7" className="px-6 py-4 text-center text-sm text-gray-500">
                      No recent issues available
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          <div className="px-6 py-4 flex justify-center">
            <button className="text-sm text-blue-600 hover:text-blue-800 font-medium">
              View All Issues
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default IssueLogDashboard;