import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Clock,
  CheckCircle,
  TrendingUp,
  PlusCircle,
  Filter,
  FolderOpen,
  Calendar,
  Users,
  Target,
  Activity,
  Pause,
  UserCheck
} from 'lucide-react';
import { 
  LineChart, 
  Line, 
  XAxis, 
  YAxis, 
  Tooltip, 
  ResponsiveContainer, 
  Legend, 
  BarChart, 
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  ComposedChart
} from 'recharts';

const DashboardContent = () => {
  // State variables for issue data
  const [openIssues, setOpenIssues] = useState(0);
  const [inProgressIssues, setInProgressIssues] = useState(0);
  const [completedIssues, setCompletedIssues] = useState(0);
  const [pendingWithEmployeeIssues, setPendingWithEmployeeIssues] = useState(0);
  const [onHoldIssues, setOnHoldIssues] = useState(0);
  const [totalIssues, setTotalIssues] = useState(0);
  const [customerName, setCustomerName] = useState('Customer');
  const [performanceData, setPerformanceData] = useState([]);
  const [priorityData, setPriorityData] = useState([]);
  const [statusDistribution, setStatusDistribution] = useState([]);
  const [monthlyTrends, setMonthlyTrends] = useState([]);
  const [performanceRange, setPerformanceRange] = useState('weekly');
  const [isLoading, setIsLoading] = useState(true);
  const [recentIssues, setRecentIssues] = useState([]);
  
  // New state for project filtering
  const [allIssues, setAllIssues] = useState([]);
  const [projects, setProjects] = useState([]);
  const [selectedProjectId, setSelectedProjectId] = useState(null);
  const [filteredIssues, setFilteredIssues] = useState([]);

  // API Base URL - adjust according to your setup
  const API_BASE_URL = 'http://103.151.107.115:5000';

  // Colors for charts
  const COLORS = {
    primary: '#3b82f6',
    success: '#22c55e',
    warning: '#f59e0b',
    danger: '#ef4444',
    info: '#06b6d4',
    purple: '#8b5cf6',
    pink: '#ec4899'
  };

  const PIE_COLORS = ['#3b82f6', '#22c55e', '#f59e0b', '#ef4444', '#8b5cf6', '#ec4899'];

  // Function to filter issues by customer and optionally by project
  const filterIssuesByCustomerAndProject = (issues, customerId, projectId = null) => {
    // First filter by customer ID
    const customerIssues = issues.filter(issue => {
      return issue.customerId === customerId || 
             issue.customerId === parseInt(customerId) ||
             (issue.customer && issue.customer.id === customerId) ||
             (issue.Customer && issue.Customer.id === customerId);
    });

    // Then filter by project if specified
    if (!projectId) {
      return customerIssues;
    }

    const projectFilteredIssues = customerIssues.filter(issue => {
      return issue.projectId === projectId ||
             issue.projectId === parseInt(projectId) ||
             (issue.project && issue.project.id === projectId) ||
             (issue.Project && issue.Project.id === projectId);
    });

    return projectFilteredIssues;
  };

  // Enhanced function to generate comprehensive performance data
  const generateComprehensiveChartData = (issues, range) => {
    if (!issues || issues.length === 0) {
      return {
        performanceData: [],
        priorityData: [],
        statusDistribution: [],
        monthlyTrends: []
      };
    }

    const now = new Date();
    let performanceData = [];
    let timeIntervals = [];

    // Generate time intervals based on range
    if (range === 'weekly') {
      for (let i = 6; i >= 0; i--) {
        const date = new Date(now);
        date.setDate(date.getDate() - i);
        timeIntervals.push({
          date: date,
          name: date.toLocaleDateString('en-US', { weekday: 'short' }),
          fullDate: date.toISOString().split('T')[0]
        });
      }
    } else if (range === 'monthly') {
      for (let i = 3; i >= 0; i--) {
        const weekStart = new Date(now);
        weekStart.setDate(weekStart.getDate() - (i * 7 + 6));
        const weekEnd = new Date(now);
        weekEnd.setDate(weekEnd.getDate() - (i * 7));
        timeIntervals.push({
          date: weekStart,
          endDate: weekEnd,
          name: `Week ${4 - i}`,
          period: `${weekStart.toLocaleDateString()} - ${weekEnd.toLocaleDateString()}`
        });
      }
    } else if (range === 'yearly') {
      for (let i = 11; i >= 0; i--) {
        const monthDate = new Date(now);
        monthDate.setMonth(monthDate.getMonth() - i);
        timeIntervals.push({
          date: monthDate,
          name: monthDate.toLocaleDateString('en-US', { month: 'short' }),
          month: monthDate.getMonth(),
          year: monthDate.getFullYear()
        });
      }
    }

    // Generate performance data with enhanced metrics
    performanceData = timeIntervals.map(interval => {
      let issuesCreated = 0;
      let issuesCompleted = 0;
      let issuesInProgress = 0;
      let averageResolutionTime = 0;
      let totalResolutionTime = 0;
      let resolvedCount = 0;

      issues.forEach(issue => {
        const issueDate = new Date(issue.createdAt);
        const isInInterval = range === 'weekly' 
          ? issueDate.toDateString() === interval.date.toDateString()
          : range === 'monthly'
          ? issueDate >= interval.date && issueDate <= interval.endDate
          : issueDate.getMonth() === interval.month && issueDate.getFullYear() === interval.year;

        if (isInInterval) {
          issuesCreated++;
          
          // Check if issue was completed in this interval
          if (issue.end_time) {
            const completedDate = new Date(issue.end_time);
            const isCompletedInInterval = range === 'weekly'
              ? completedDate.toDateString() === interval.date.toDateString()
              : range === 'monthly'
              ? completedDate >= interval.date && completedDate <= interval.endDate
              : completedDate.getMonth() === interval.month && completedDate.getFullYear() === interval.year;

            if (isCompletedInInterval) {
              issuesCompleted++;
              const resolutionTime = (completedDate - issueDate) / (1000 * 60 * 60 * 24); // days
              totalResolutionTime += resolutionTime;
              resolvedCount++;
            }
          }

          // Check current status
          const status = issue.status.toLowerCase();
          if (['in progress', 'inprogress', 'working'].includes(status)) {
            issuesInProgress++;
          }
        }
      });

      averageResolutionTime = resolvedCount > 0 ? totalResolutionTime / resolvedCount : 0;

      return {
        name: interval.name,
        issuesCreated,
        issuesCompleted,
        issuesInProgress,
        averageResolutionTime: Math.round(averageResolutionTime * 10) / 10,
        efficiency: issuesCreated > 0 ? Math.round((issuesCompleted / issuesCreated) * 100) : 0,
        ...interval
      };
    });

    // Generate priority distribution data
    const priorityCounts = issues.reduce((acc, issue) => {
      const priority = issue.priority?.toLowerCase() || 'medium';
      acc[priority] = (acc[priority] || 0) + 1;
      return acc;
    }, {});

    const priorityData = Object.entries(priorityCounts).map(([priority, count]) => ({
      name: priority.charAt(0).toUpperCase() + priority.slice(1),
      value: count,
      percentage: Math.round((count / issues.length) * 100)
    }));

    // Generate status distribution data with all status types
    const statusCounts = issues.reduce((acc, issue) => {
      const status = issue.status.toLowerCase();
      const normalizedStatus = 
        ['open', 'new'].includes(status) ? 'Open' :
        ['in progress', 'inprogress', 'working'].includes(status) ? 'In Progress' :
        ['completed', 'done', 'closed', 'resolved'].includes(status) ? 'Completed' :
        ['under review', 'review'].includes(status) ? 'Under Review' :
        ['pending with employee', 'pending employee', 'employee pending'].includes(status) ? 'Pending with Employee' :
        ['on hold', 'hold', 'paused'].includes(status) ? 'On Hold' : 'Other';
      
      acc[normalizedStatus] = (acc[normalizedStatus] || 0) + 1;
      return acc;
    }, {});

    const statusDistribution = Object.entries(statusCounts).map(([status, count]) => ({
      name: status,
      value: count,
      percentage: Math.round((count / issues.length) * 100)
    }));

    // Generate monthly trends for the last 6 months
    const monthlyTrends = [];
    for (let i = 5; i >= 0; i--) {
      const monthDate = new Date(now);
      monthDate.setMonth(monthDate.getMonth() - i);
      const monthStart = new Date(monthDate.getFullYear(), monthDate.getMonth(), 1);
      const monthEnd = new Date(monthDate.getFullYear(), monthDate.getMonth() + 1, 0);

      const monthIssues = issues.filter(issue => {
        const issueDate = new Date(issue.createdAt);
        return issueDate >= monthStart && issueDate <= monthEnd;
      });

      const completedInMonth = monthIssues.filter(issue => {
        if (!issue.end_time) return false;
        const completedDate = new Date(issue.end_time);
        return completedDate >= monthStart && completedDate <= monthEnd;
      }).length;

      monthlyTrends.push({
        name: monthDate.toLocaleDateString('en-US', { month: 'short' }),
        totalIssues: monthIssues.length,
        completed: completedInMonth,
        pending: monthIssues.length - completedInMonth,
        completionRate: monthIssues.length > 0 ? Math.round((completedInMonth / monthIssues.length) * 100) : 0
      });
    }

    return {
      performanceData,
      priorityData,
      statusDistribution,
      monthlyTrends
    };
  };

  // Function to fetch and filter issues for a specific project
  const fetchIssuesForProject = async (projectId, customerId) => {
    try {
      setIsLoading(true);
      const response = await fetch('http://103.151.107.115:5000/customer/issue/allIssue');
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("All issues from API:", data.issues);
      
      // Filter issues by customer and optionally by project
      const filteredIssues = filterIssuesByCustomerAndProject(data.issues || [], customerId, projectId);
      
      console.log("Filtered issues for customer and project:", filteredIssues);
      setFilteredIssues(filteredIssues);
      return filteredIssues;
    } catch (error) {
      console.error('Error fetching issues:', error);
      setFilteredIssues([]);
      return [];
    } finally {
      setIsLoading(false);
    }
  };

  // Function to update stats and charts based on filtered issues
  const updateStatsAndChartsFromIssues = (issues) => {
    // Count issues by status with more comprehensive status mapping
    const statusCounts = issues.reduce((acc, issue) => {
      const status = issue.status.toLowerCase();
      acc[status] = (acc[status] || 0) + 1;
      return acc;
    }, {});

    // Set counts for different statuses with enhanced mapping
    setOpenIssues(statusCounts['open'] || statusCounts['new'] || 0);
    setInProgressIssues(statusCounts['in progress'] || statusCounts['inprogress'] || statusCounts['working'] || 0);
    setCompletedIssues(statusCounts['completed'] || statusCounts['done'] || statusCounts['closed'] || statusCounts['resolved'] || 0);
    setPendingWithEmployeeIssues(statusCounts['pending with employee'] || statusCounts['pending employee'] || statusCounts['employee pending'] || 0);
    setOnHoldIssues(statusCounts['on hold'] || statusCounts['hold'] || statusCounts['paused'] || 0);
    setTotalIssues(issues.length);

    // Sort by creation date and get recent issues
    const sortedIssues = issues.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
    setRecentIssues(sortedIssues.slice(0, 5));

    // Generate comprehensive chart data
    const chartData = generateComprehensiveChartData(issues, performanceRange);
    setPerformanceData(chartData.performanceData);
    setPriorityData(chartData.priorityData);
    setStatusDistribution(chartData.statusDistribution);
    setMonthlyTrends(chartData.monthlyTrends);

    console.log('Issue Status Counts:', statusCounts);
    console.log('Generated Chart Data:', chartData);
  };

  useEffect(() => {
    const customerInfoData = JSON.parse(localStorage.getItem("customerInfo") || '{}');
    const customerId = customerInfoData?.id;
    const customerDisplayName = customerInfoData?.name || customerInfoData?.firstName || 'Customer';

    console.log('Current Customer ID:', customerId);
    console.log('Customer Info:', customerInfoData);

    setCustomerName(customerDisplayName);

    if (!customerId) {
      console.error('Customer ID not found in localStorage');
      setIsLoading(false);
      return;
    }

    // Mock data for demonstration when API is not available
    const generateMockData = () => {
      const mockIssues = [];
      const statuses = ['open', 'in progress', 'completed', 'under review', 'pending with employee', 'on hold'];
      const priorities = ['high', 'medium', 'low'];
      const projects = ['Project Alpha', 'Project Beta', 'Project Gamma'];
      
      for (let i = 1; i <= 50; i++) {
        const createdDate = new Date();
        createdDate.setDate(createdDate.getDate() - Math.floor(Math.random() * 90));
        
        const issue = {
          id: i,
          title: `Issue ${i}: Sample Issue Title`,
          status: statuses[Math.floor(Math.random() * statuses.length)],
          assignee: `Developer ${Math.floor(Math.random() * 5) + 1}`,
          priority: priorities[Math.floor(Math.random() * priorities.length)],
          deadline: new Date(Date.now() + Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
          }),
          description: `Description for issue ${i}`,
          projectId: Math.floor(Math.random() * 3) + 1,
          projectName: projects[Math.floor(Math.random() * 3)],
          customerId: customerId,
          createdAt: createdDate.toISOString(),
          end_time: Math.random() > 0.5 ? new Date(createdDate.getTime() + Math.random() * 14 * 24 * 60 * 60 * 1000).toISOString() : null
        };
        mockIssues.push(issue);
      }
      return mockIssues;
    };

    // Fetch all customer issues filtered by customer ID
    const fetchAllCustomerIssues = async () => {
      try {
        const url = `http://103.151.107.115:5000/customer/issue/allIssue`;
        const response = await fetch(url);
        
        let transformedIssues = [];
        
        if (!response.ok) {
          console.warn('API not available, using mock data');
          transformedIssues = generateMockData();
        } else {
          const data = await response.json();
          console.log("All issues from API:", data.issues);
          
          transformedIssues = data.issues.map(issue => ({
            id: issue.id,
            title: issue.title,
            status: issue.status,
            assignee: issue.Employee ? `${issue.Employee.firstName} ${issue.Employee.lastName}` : 'Unassigned',
            assigneeId: issue.assignedTo,
            priority: issue.priority,
            deadline: new Date(issue.dueDate).toLocaleDateString('en-US', {
              year: 'numeric',
              month: 'short',
              day: 'numeric'
            }),
            description: issue.description,
            moduleId: issue.moduleId,
            moduleName: issue.Module?.name || 'Unknown Module',
            projectId: issue.projectId,
            projectName: issue.Project?.name || 'Unknown Project',
            customerId: issue.customerId,
            companyId: issue.companyId,
            start_time: issue.start_time,
            end_time: issue.end_time,
            createdAt: issue.createdAt
          }));
        }

        console.log("Transformed Issues:", transformedIssues);

        // Filter issues by customer ID
        const customerSpecificIssues = filterIssuesByCustomerAndProject(transformedIssues, customerId);
        console.log("Customer specific issues:", customerSpecificIssues);

        setAllIssues(customerSpecificIssues);
        setFilteredIssues(customerSpecificIssues);
        
        // Extract unique projects from customer's issues only
        const uniqueProjects = customerSpecificIssues.reduce((acc, issue) => {
          if (issue.projectId && !acc.find(p => p.id === issue.projectId)) {
            acc.push({
              id: issue.projectId,
              name: issue.projectName
            });
          }
          return acc;
        }, []);
        
        setProjects(uniqueProjects);
        updateStatsAndChartsFromIssues(customerSpecificIssues);

        console.log('Customer Projects:', uniqueProjects);

      } catch (error) {
        console.error('Failed to fetch customer issues:', error);
        // Use mock data on error
        const mockIssues = generateMockData();
        setAllIssues(mockIssues);
        setFilteredIssues(mockIssues);
        updateStatsAndChartsFromIssues(mockIssues);
      }
    };

    const loadAllData = async () => {
      setIsLoading(true);
      await fetchAllCustomerIssues();
      setIsLoading(false);
    };

    loadAllData();
  }, []);

  // Update performance data when range changes
  useEffect(() => {
    if (filteredIssues.length > 0) {
      const chartData = generateComprehensiveChartData(filteredIssues, performanceRange);
      setPerformanceData(chartData.performanceData);
    }
  }, [performanceRange, filteredIssues]);

  // Handle project filter change
  const handleProjectFilterChange = async (projectId) => {
    setSelectedProjectId(projectId);
    
    const customerInfoData = JSON.parse(localStorage.getItem("customerInfo") || '{}');
    const customerId = customerInfoData?.id;
    
    if (!customerId) {
      console.error('Customer ID not found in localStorage');
      return;
    }
    
    if (!projectId) {
      setFilteredIssues(allIssues);
      updateStatsAndChartsFromIssues(allIssues);
    } else {
      const projectFilteredIssues = allIssues.filter(issue => issue.projectId === projectId || issue.projectId === parseInt(projectId));
      setFilteredIssues(projectFilteredIssues);
      updateStatsAndChartsFromIssues(projectFilteredIssues);
    }
  };

  // Handle range change for performance chart
  const handleRangeChange = (range) => {
    setPerformanceRange(range);
  };

  // Calculate completion rate
  const completionRate = totalIssues > 0 ? ((completedIssues / totalIssues) * 100).toFixed(1) : 0;

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status.toLowerCase()) {
      case 'open':
      case 'new':
        return 'bg-red-100 text-red-800';
      case 'in progress':
      case 'inprogress':
      case 'working':
        return 'bg-blue-100 text-blue-800';
      case 'completed':
      case 'done':
      case 'closed':
      case 'resolved':
        return 'bg-green-100 text-green-800';
      case 'under review':
      case 'review':
        return 'bg-yellow-100 text-yellow-800';
      case 'pending with employee':
      case 'pending employee':
      case 'employee pending':
        return 'bg-purple-100 text-purple-800';
      case 'on hold':
      case 'hold':
      case 'paused':
        return 'bg-orange-100 text-orange-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return 'text-red-600';
      case 'medium':
        return 'text-yellow-600';
      case 'low':
        return 'text-green-600';
      default:
        return 'text-gray-600';
    }
  };

  // Custom tooltip for pie charts
  const renderCustomTooltip = (active, payload) => {
    if (active && payload && payload.length) {
      const data = payload[0];
      return (
        <div className="bg-white p-3 shadow-lg rounded-lg border">
          <p className="font-medium">{data.name}</p>
          <p className="text-blue-600">Count: {data.value}</p>
          <p className="text-gray-600">Percentage: {data.payload.percentage}%</p>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="space-y-6 bg-gray-50 min-h-screen p-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold text-gray-800">Welcome back, {customerName}</h2>
        <div className="flex items-center space-x-4">
          {/* Project Filter Dropdown */}
          <div className="relative">
            <select
              value={selectedProjectId || ''}
              onChange={(e) => handleProjectFilterChange(e.target.value || null)}
              className="appearance-none bg-white border border-gray-300 rounded-lg px-4 py-2 pr-8 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent shadow-sm"
            >
              <option value="">All Projects</option>
              {projects.map((project) => (
                <option key={project.id} value={project.id}>
                  {project.name}
                </option>
              ))}
            </select>
            <div className="absolute inset-y-0 right-0 flex items-center px-2 pointer-events-none">
              <Filter size={16} className="text-gray-400" />
            </div>
          </div>
          <button className="flex items-center bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-2 rounded-lg shadow-lg transition-all duration-200 transform hover:scale-105">
            <PlusCircle size={18} className="mr-2" />
            Create New Issue
          </button>
        </div>
      </div>

      {/* Project Info Banner */}
      {selectedProjectId && (
        <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4 shadow-sm">
          <div className="flex items-center">
            <FolderOpen size={20} className="text-blue-600 mr-2" />
            <span className="text-blue-800 font-medium">
              Showing data for: {projects.find(p => p.id === selectedProjectId)?.name || 'Selected Project'}
            </span>
            <button
              onClick={() => handleProjectFilterChange(null)}
              className="ml-4 text-blue-600 hover:text-blue-800 text-sm underline font-medium"
            >
              View All Projects
            </button>
          </div>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-red-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100 text-red-600">
              <AlertCircle size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Open Issues</h3>
              <p className="text-3xl font-bold text-gray-800">
                {isLoading ? '...' : openIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Activity size={16} className="text-red-500 mr-1" />
            <span className="text-red-600 font-medium">Requires attention</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-yellow-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Clock size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">In Progress</h3>
              <p className="text-3xl font-bold text-gray-800">
                {isLoading ? '...' : inProgressIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Users size={16} className="text-yellow-500 mr-1" />
            <span className="text-yellow-600 font-medium">Being worked on</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-green-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <CheckCircle size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Resolved</h3>
              <p className="text-3xl font-bold text-gray-800">
                {isLoading ? '...' : completedIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Target size={16} className="text-green-500 mr-1" />
            <span className="text-green-600 font-medium">{completionRate}%</span>
            <span className="ml-2 text-gray-500">resolution rate</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-purple-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <UserCheck size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Pending with Employee</h3>
              <p className="text-3xl font-bold text-gray-800">
                {isLoading ? '...' : pendingWithEmployeeIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Users size={16} className="text-purple-500 mr-1" />
            <span className="text-purple-600 font-medium">Awaiting response</span>
          </div>
        </div>
        
        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-orange-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <Pause size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">On Hold</h3>
             <p className="text-3xl font-bold text-gray-800">
                {isLoading ? '...' : onHoldIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Pause size={16} className="text-orange-500 mr-1" />
            <span className="text-orange-600 font-medium">Temporarily paused</span>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 border-l-4 border-blue-500 hover:shadow-xl transition-shadow">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <TrendingUp size={24} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Issues</h3>
              <p className="text-3xl font-bold text-gray-800">
                {isLoading ? '...' : totalIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <Calendar size={16} className="text-blue-500 mr-1" />
            <span className="text-blue-600 font-medium">All time</span>
          </div>
        </div>
      </div>

      {/* Performance Chart */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-xl font-semibold text-gray-800">Performance Overview</h3>
          <div className="flex items-center space-x-2">
            <button
              onClick={() => handleRangeChange('weekly')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                performanceRange === 'weekly'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Weekly
            </button>
            <button
              onClick={() => handleRangeChange('monthly')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                performanceRange === 'monthly'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => handleRangeChange('yearly')}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                performanceRange === 'yearly'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              Yearly
            </button>
          </div>
        </div>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={performanceData}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Bar dataKey="issuesCreated" fill={COLORS.primary} name="Issues Created" />
              <Bar dataKey="issuesCompleted" fill={COLORS.success} name="Issues Completed" />
              <Line 
                type="monotone" 
                dataKey="efficiency" 
                stroke={COLORS.warning} 
                strokeWidth={3}
                name="Efficiency %" 
              />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Priority Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Priority Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={priorityData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {priorityData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={({ active, payload }) => renderCustomTooltip(active, payload)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Status Distribution */}
        <div className="bg-white rounded-xl shadow-lg p-6">
          <h3 className="text-xl font-semibold text-gray-800 mb-6">Status Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusDistribution}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percentage }) => `${name}: ${percentage}%`}
                  outerRadius={80}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {statusDistribution.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip content={({ active, payload }) => renderCustomTooltip(active, payload)} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly Trends */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-6">Monthly Trends</h3>
        <div className="h-80">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={monthlyTrends}>
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="totalIssues" 
                stackId="1" 
                stroke={COLORS.primary} 
                fill={COLORS.primary} 
                name="Total Issues"
              />
              <Area 
                type="monotone" 
                dataKey="completed" 
                stackId="2" 
                stroke={COLORS.success} 
                fill={COLORS.success} 
                name="Completed"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Issues */}
      <div className="bg-white rounded-xl shadow-lg p-6">
        <h3 className="text-xl font-semibold text-gray-800 mb-6">Recent Issues</h3>
        <div className="space-y-4">
          {isLoading ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            </div>
          ) : recentIssues.length === 0 ? (
            <div className="text-center py-8 text-gray-500">
              No recent issues found
            </div>
          ) : (
            recentIssues.map((issue) => (
              <div key={issue.id} className="flex items-center justify-between p-4 border border-gray-200 rounded-lg hover:bg-gray-50 transition-colors">
                <div className="flex-1">
                  <h4 className="font-medium text-gray-800">{issue.title}</h4>
                  <div className="flex items-center space-x-4 mt-2 text-sm text-gray-600">
                    <span>Assigned to: {issue.assignee}</span>
                    <span className={getPriorityColor(issue.priority)}>
                      Priority: {issue.priority}
                    </span>
                    <span>Due: {issue.deadline}</span>
                  </div>
                </div>
                <div className="flex items-center space-x-3">
                  <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(issue.status)}`}>
                    {issue.status}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;