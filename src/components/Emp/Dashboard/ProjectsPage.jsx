import React, { useState, useEffect } from 'react';
 import { format } from 'date-fns';
const IssuesDashboard = () => {
  const [issues, setIssues] = useState([]);
  const [modalIssue, setModalIssue] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [teamMembers, setTeamMembers] = useState([]);
  const [teamMembersData, setTeamMembersData] = useState([]);
  const [filter, setFilter] = useState('all');
  const [workHistory, setWorkHistory] = useState({});
  const [activeTimers, setActiveTimers] = useState({});
  const [expandedIssue, setExpandedIssue] = useState(null);
  const [issueHistory, setIssueHistories] = useState({});
  const [modules, setModules] = useState([]);
  const [moduleLoading, setModuleLoading] = useState(false);
  const [reassignModalOpen, setReassignModalOpen] = useState(false);
  const [statusChangeModalOpen, setStatusChangeModalOpen] = useState(false);
  const [statusChangeData, setStatusChangeData] = useState({
    issueId: null,
    newStatus: '',
    name: '',
    description: ''
  });
  const [reassignData, setReassignData] = useState({
    issueId: null,
    selectedEmployee: '',
    selectedModule: '',
    availableModules: []
  });
  
  // Employee data stored in memory instead of localStorage
  const [employeeData, setEmployeeData] = useState(null);
 
  useEffect(() => {
    const storedData = localStorage.getItem('employeeData');
    if (storedData) {
      setEmployeeData(JSON.parse(storedData));
    } else {
      setEmployeeData(null);
    }
  }, []);  

  const currentEmployeeId = employeeData?.id;
  const currentUserName = employeeData?.firstName 
    ? `${employeeData.firstName} ${employeeData.lastName || ''}` 
    : 'Unknown User';

  console.log('Current Employee ID:', currentEmployeeId);
  console.log('Current User Name:', currentUserName);

  const statusOptions = ['Open', 'In Progress', 'Pending with Customer'];
  const priorityColors = {
    High: 'text-red-600 bg-red-50',
    Medium: 'text-orange-600 bg-orange-50',
    Low: 'text-green-600 bg-green-50'
  };

  // API base URL
  const API_BASE_URL = 'http://103.151.107.115:5000';

  // Calculate work history from start_time and end_time
  const calculateWorkHistory = (issue) => {
    if (!issue.start_time) return { totalMinutes: 0, totalHours: 0 };
    
    const startTime = new Date(issue.start_time);
    let endTime;
    
    if (issue.end_time) {
      endTime = new Date(issue.end_time);
    } else {
      endTime = new Date();
    }
    
    const totalMinutes = Math.floor((endTime - startTime) / 1000 / 60);
    const totalHours = totalMinutes / 60;
    
    return { totalMinutes, totalHours };
  };

  // Initialize work history for an issue
  const initializeWorkHistory = (issue) => {
    const workTime = calculateWorkHistory(issue);
    
    setWorkHistory(prev => ({
      ...prev,
      [issue.id]: {
        sessions: [],
        totalHours: workTime.totalHours,
        totalMinutes: workTime.totalMinutes,
        currentSessionStart: issue.start_time || null,
        isActive: issue.start_time && !issue.end_time,
        statusHistory: [
          {
            status: issue.status,
            timestamp: new Date().toISOString(),
            employeeName: currentUserName,
            duration: workTime.totalHours
          }
        ]
      }
    }));

    if (issue.start_time && !issue.end_time) {
      startTimer(issue.id, issue.start_time);
    }
  };

  // Start timer for active work session
  const startTimer = (issueId, startTime) => {
    if (activeTimers[issueId]) {
      clearInterval(activeTimers[issueId]);
    }

    setActiveTimers(prev => ({
      ...prev,
      [issueId]: setInterval(() => {
        setWorkHistory(prevHistory => {
          const history = prevHistory[issueId];
          if (history && startTime) {
            const startTimeDate = new Date(startTime);
            const currentTime = new Date();
            const duration = Math.floor((currentTime - startTimeDate) / 1000 / 60);
            
            return {
              ...prevHistory,
              [issueId]: {
                ...history,
                currentSessionDuration: duration,
                totalMinutes: duration,
                totalHours: duration / 60
              }
            };
          }
          return prevHistory;
        });
      }, 60000)
    }));
  };

  // Toggle issue expansion
  const toggleIssueExpansion = (issueId) => {
    setExpandedIssue(expandedIssue === issueId ? null : issueId);
  };

  // Show toast message (simplified version)
  const showToastMessage = (message, type = 'info') => {
    console.log(`${type.toUpperCase()}: ${message}`);
  };

  // Fetch issue history from backend - Fixed to get history for specific issue only
  const fetchIssueHistory = async (issueId) => {
    try {
      const response = await fetch(`http://103.151.107.115:5000/customer/issue/${issueId}/history`);
      console.log("Fetching history for issueId:", issueId);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch history: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Fetched issue history:", data);
      
      // Fixed: Set history only for the specific issue ID
      setIssueHistories(prev => ({
        ...prev,
        [issueId]: Array.isArray(data.history) ? data.history : []
      }));
    } catch (error) {
      console.error('Error fetching issue history:', error);
      showToastMessage(`Error loading history: ${error.message}`, "error");
    }
  };

  // Handle picking up an issue (changes status to In Progress and starts timer)
  const handlePickIssue = async (issueId) => {
    try {
      const now = new Date();
      
      const response = await fetch(`${API_BASE_URL}/customer/issue/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          status: 'In Progress',
          start_time: now.toISOString(),
          end_time: null,
          updatedBy: currentUserName,
          description: 'Started working on this issue'
        })
      });

      if (!response.ok) {
        throw new Error('Failed to update issue status');
      }

      setIssues(prevIssues => 
        prevIssues.map(issue => 
          issue.id === issueId ? { 
            ...issue, 
            status: 'In Progress',
            start_time: now.toISOString(),
            end_time: null
          } : issue
        )
      );

      const workTime = calculateWorkHistory({ start_time: now.toISOString(), end_time: null });
      setWorkHistory(prev => ({
        ...prev,
        [issueId]: {
          ...prev[issueId],
          currentSessionStart: now.toISOString(),
          isActive: true,
          totalMinutes: workTime.totalMinutes,
          totalHours: workTime.totalHours,
          statusHistory: [
            ...prev[issueId]?.statusHistory || [],
            {
              status: 'In Progress',
              timestamp: now.toISOString(),
              employeeName: currentUserName,
              duration: workTime.totalHours
            }
          ]
        }
      }));

      startTimer(issueId, now.toISOString());
      console.log(`Picked up issue ${issueId} and set status to In Progress`);
      
    } catch (error) {
      console.error('Failed to pick issue:', error);
      setError('Failed to pick up issue. Please try again.');
    }
  };

  // Handle pausing work (stops timer and sets end_time)
  // const handlePauseWork = async (issueId) => {
  //   try {
  //     const now = new Date();

  //     const response = await fetch(`${API_BASE_URL}/customer/issue/${issueId}`, {
  //       method: 'PUT',
  //       headers: {
  //         'Content-Type': 'application/json',
  //       },
  //       body: JSON.stringify({
  //         status: 'On Hold',
  //         end_time: now.toISOString(),
  //         updatedBy: currentUserName,
  //         description: 'Paused work on this issue'
  //       })
  //     });

  //     if (!response.ok) {
  //       throw new Error('Failed to pause work');
  //     }

  //     if (activeTimers[issueId]) {
  //       clearInterval(activeTimers[issueId]);
  //       setActiveTimers(prev => {
  //         const newTimers = { ...prev };
  //         delete newTimers[issueId];
  //         return newTimers;
  //       });
  //     }

  //     setIssues(prevIssues => 
  //       prevIssues.map(issue => 
  //         issue.id === issueId ? { 
  //           ...issue, 
  //           status: 'On Hold',
  //           end_time: now.toISOString()
  //         } : issue
  //       )
  //     );

  //     const issue = issues.find(i => i.id === issueId);
  //     if (issue) {
  //       const workTime = calculateWorkHistory({ ...issue, end_time: now.toISOString() });
  //       setWorkHistory(prev => ({
  //         ...prev,
  //         [issueId]: {
  //           ...prev[issueId],
  //           isActive: false,
  //           currentSessionStart: null,
  //           currentSessionDuration: 0,
  //           totalMinutes: workTime.totalMinutes,
  //           totalHours: workTime.totalHours
  //         }
  //       }));
  //     }

  //   } catch (error) {
  //     console.error('Failed to pause work:', error);
  //     setError('Failed to pause work. Please try again.');
  //   }
  // };

  // Fetch employee issues from API
  const fetchEmployeeIssues = async () => {
    try {
      const url = `${API_BASE_URL}/customer/issue/employee-issues?employeeId=${currentEmployeeId}`;
      const response = await fetch(url);
      
      if (!response.ok) {
        throw new Error('Failed to fetch issues');
      }

      const data = await response.json();

      const transformedIssues = data.issues.map(issue => {
        const startDate = new Date(issue.createdAt);
        const endDate = new Date(issue.completedAt);
        const totalTime = endDate - startDate;

        return {
          id: issue.id,
          title: issue.title,
          status: issue.status,
          assignee: issue.Employee ? `${issue.Employee.firstName} ${issue.Employee.lastName}` : currentUserName,
          assigneeId: issue.assignedTo,
          priority: issue.priority,
          deadline: issue.deadline,
          description: issue.description,
          moduleId: issue.moduleId,
          moduleName: issue.moduleName || 'Unknown Module',
          projectId: issue.projectId,
          projectName: issue.projectName || 'Unknown Project',
          customerId: issue.customerId,
          companyId: issue.companyId,
          start_time: issue.start_time,
          end_time: issue.end_time,
          totalTime: formatDuration(totalTime)
        };
      });

      setIssues(transformedIssues);
      console.log("Fetched employee issues T:", transformedIssues);

      transformedIssues.forEach(issue => {
        initializeWorkHistory(issue);
      });

    } catch (error) {
      console.error('Failed to fetch employee issues:', error);
      setError('Failed to fetch employee issues. Please try again.');
    }
  };

  // Helper function to format duration in milliseconds to a readable string
  const formatDuration = (duration) => {
    const seconds = Math.floor(duration / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);
    return `${days}d ${hours % 24}h ${minutes % 60}m ${seconds % 60}s`;
  };



  // Fetch company employees for assignment dropdown
  const fetchCompanyEmployees = async () => {
    try {
      const companyId = employeeData?.companyId;
      console.log("Fetching employees for companyId:", companyId);
      if (!companyId) return;

      const response = await fetch(`${API_BASE_URL}/emp/allEmp/${companyId}`);
      
      if (!response.ok) {
        throw new Error('Failed to fetch company employees');
      }

      const data = await response.json();
      console.log("Response from fetchCompanyEmployees:", data);
      const empList = data?.employees || [];
      console.log("Fetched company employees:", empList);
      
      setTeamMembers(empList);
      setTeamMembersData(empList);
      console.log("Company employees data", empList);

    } catch (error) {
      console.error('Error fetching company employees:', error);
      setError('Failed to fetch company employees. Please try again.');
    }
  };

  // Fetch data on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      setError(null);

      if (!currentEmployeeId) {
        console.error('No employee ID found');
        setError('User data not found. Please log in again.');
        setLoading(false);
        return;
      }

      try {
        await fetchEmployeeIssues();
        await fetchCompanyEmployees();
      } catch (err) {
        console.error('Failed to fetch data:', err);
        setError('Failed to load your tasks. Please try again later.');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [currentEmployeeId]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      Object.values(activeTimers).forEach(timer => {
        if (timer) clearInterval(timer);
      });
    };
  }, [activeTimers]);

  // Dedicated function to fetch modules for a project
  const fetchModules = async (projectId) => {
    if (!projectId) return;
    
    setModuleLoading(true);
    try {
      console.log("Fetching modules for projectId:", projectId);
      
      const response = await fetch(`${API_BASE_URL}/company/getModule/${projectId}`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Fetched modules:", data);
      
      if (Array.isArray(data.modules)) {
        setModules(data.modules);
      } else {
        console.warn("Modules data is not an array:", data);
        setModules([]);
      }
    } catch (err) {
      console.error("Error fetching modules:", err);
      setError(`Error fetching modules: ${err.message}`);
      setModules([]);
    } finally {
      setModuleLoading(false);
    }
  };

  // Open reassign modal and fetch modules
  const openReassignModal = async (issueId, projectId) => {
    setReassignModalOpen(true);
    setReassignData({
      issueId: issueId,
      selectedEmployee: '',
      selectedModule: '',
      availableModules: []
    });
    
    await fetchModules(projectId);
  };

  // Close reassign modal
  const closeReassignModal = () => {
    setReassignModalOpen(false);
    setReassignData({
      issueId: null,
      selectedEmployee: '',
      selectedModule: '',
      availableModules: []
    });
    setModules([]);
  };

  // Handle reassigning an issue to another team member with module
  const handleReassign = async () => {
    try {
      const { issueId, selectedEmployee, selectedModule } = reassignData;
      
      if (!selectedEmployee) {
        setError('Please select an employee to reassign to.');
        return;
      }

      if (!selectedModule) {
        setError('Please select a module for reassignment.');
        return;
      }

      const selectedEmployeeData = teamMembersData.find(emp => emp.id === parseInt(selectedEmployee));
      const selectedModuleData = modules.find(mod => mod.id === parseInt(selectedModule));
      
      if (!selectedEmployeeData) {
        console.error('Selected employee not found in team members data');
        setError('Selected employee not found. Please try again.');
        return;
      }

      if (!selectedModuleData) {
        console.error('Selected module not found in modules data');
        setError('Selected module not found. Please try again.');
        return;
      }

      const response = await fetch(`${API_BASE_URL}/customer/issue/${issueId}/reassign`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          newEmployeeId: parseInt(selectedEmployee),
          moduleId: parseInt(selectedModule)
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to reassign issue');
      }

      const result = await response.json();
      console.log('Reassign response:', result);
      
      setIssues(prevIssues => 
        prevIssues.map(issue => 
          issue.id === issueId 
            ? { 
                ...issue, 
                assignee: `${selectedEmployeeData.firstName} ${selectedEmployeeData.lastName}`,
                assigneeId: selectedEmployeeData.id,
                moduleId: selectedModuleData.id,
                moduleName: selectedModuleData.name
              } 
            : issue
        )
      );
      
      console.log(`Successfully reassigned issue ${issueId} to ${selectedEmployeeData.firstName} ${selectedEmployeeData.lastName} in module ${selectedModuleData.name}`);
      closeReassignModal();
      
    } catch (error) {
      console.error('Failed to reassign issue:', error);
      setError(`Failed to reassign issue: ${error.message}`);
    }
  };

  // Open status change modal
  const openStatusChangeModal = (issueId, newStatus) => {
    setStatusChangeModalOpen(true);
    setStatusChangeData({
      issueId: issueId,
      newStatus: newStatus,
      name: currentUserName,
      description: ''
    });
  };

  // Close status change modal
  const closeStatusChangeModal = () => {
    setStatusChangeModalOpen(false);
    setStatusChangeData({
      issueId: null,
      newStatus: '',
      name: '',
      description: ''
    });
  };

  // Handle status change with modal - Fixed to handle Completed status and timer
  const handleStatusChangeWithModal = async () => {
    try {
      const { issueId, newStatus, name, description } = statusChangeData;
      console.log('statusChangeData', statusChangeData);
      
      if (!name.trim()) {
        setError('Name is required for status change.');
        return;
      }

      if (!description.trim()) {
        setError('Description is required for status change.');
        return;
      }

      const now = new Date();
      let updateData = {
        status: newStatus,
        updatedBy: name.trim(),
        description: description.trim()
      };

      // Fixed: If changing to completed, set end_time and stop timer
      if (newStatus === 'Completed') {
        updateData.end_time = now.toISOString();
        
        // Stop the timer if active
        if (activeTimers[issueId]) {
          clearInterval(activeTimers[issueId]);
          setActiveTimers(prev => {
            const newTimers = { ...prev };
            delete newTimers[issueId];
            return newTimers;
          });
        }
      }

      console.log('Sending update data:', updateData);

      const response = await fetch(`${API_BASE_URL}/customer/issue/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(updateData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('Error response:', errorData);
        throw new Error(errorData.message || 'Failed to update issue status');
      }

      const responseData = await response.json();
      console.log('Status update response:', responseData);

      setIssues(prevIssues => 
        prevIssues.map(issue => 
          issue.id === issueId ? { 
            ...issue, 
            status: newStatus,
            ...(newStatus === 'Completed' && { end_time: now.toISOString() })
          } : issue
        )
      );

      // Update work history with final time calculation for completed tasks
      const issue = issues.find(i => i.id === issueId);
      if (issue) {
        const workTime = calculateWorkHistory({ 
          ...issue, 
          ...(newStatus === 'Completed' && { end_time: now.toISOString() })
        });
        
        setWorkHistory(prev => ({
          ...prev,
          [issueId]: {
            ...prev[issueId],
            statusHistory: [
              ...prev[issueId]?.statusHistory || [],
              {
                status: newStatus,
                timestamp: now.toISOString(),
                employeeName: name.trim(),
                duration: workTime.totalHours
              }
            ],
            ...(newStatus === 'Completed' && { 
              isActive: false,
              totalMinutes: workTime.totalMinutes,
              totalHours: workTime.totalHours
            })
          }
        }));
      }
      
      console.log(`Changed status of issue ${issueId} to ${newStatus}`);
      closeStatusChangeModal();
      
    } catch (error) {
      console.error('Failed to update issue status:', error);
      setError(`Failed to update issue status: ${error.message}`);
    }
  };

  // Handle changing the status of an issue (opens modal instead of direct change)
  const handleStatusChange = (issueId, newStatus) => {
    openStatusChangeModal(issueId, newStatus);
  };

  // Handle reassignment from dropdown (simplified version)
  const handleQuickReassign = async (issueId, newEmployeeId) => {
    if (!newEmployeeId) return;
    
    const issue = issues.find(i => i.id === issueId);
    if (!issue) return;
    
    await openReassignModal(issueId, issue.projectId);
    setReassignData(prev => ({
      ...prev,
      selectedEmployee: newEmployeeId.toString()
    }));
  };

  // Modal functions
  const openModal = async (issue) => {
    setModalIssue(issue);
    await fetchIssueHistory(issue.id);
    console.log('Due Date:', modalIssue.deadline);

  };

  const closeModal = () => {
    setModalIssue(null);
  };

  // Filter issues based on status
  const filteredIssues = filter === 'all' 
    ? issues 
    : issues.filter(issue => issue.status === filter);

  // Get status counts for stats
  const statusCounts = issues.reduce((acc, issue) => {
    acc[issue.status] = (acc[issue.status] || 0) + 1;
    return acc;
  }, {});

  // Format date helper
  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Get current session time for display
  const getCurrentSessionTime = (issueId) => {
    const issue = issues.find(i => i.id === issueId);
    if (issue && issue.start_time && !issue.end_time) {
      const startTime = new Date(issue.start_time);
      const currentTime = new Date();
      const duration = Math.floor((currentTime - startTime) / 1000 / 60);
      return duration;
    }
    return workHistory[issueId]?.totalMinutes || 0;
  };

  // Fixed: Format duration helper for minutes
  const formatDurationMinutes = (minutes) => {
    if (!minutes || minutes === 0) return '0m';
    const hours = Math.floor(minutes / 60);
    const mins = Math.round(minutes % 60);
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  };

  if (loading) {
    return (
      <div className="min-h-96 flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-sm text-gray-600">Loading your tasks...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-lg border border-red-200 bg-red-50 p-6">
        <div className="flex">
          <div className="ml-3">
            <h3 className="text-sm font-medium text-red-800">Error loading tasks</h3>
            <div className="mt-2 text-sm text-red-700">
              <p>{error}</p>
            </div>
            <div className="mt-4">
              <button
                type="button"
                className="rounded-md bg-red-50 px-2 py-1.5 text-sm font-medium text-red-800 hover:bg-red-100 focus:outline-none focus:ring-2 focus:ring-red-600 focus:ring-offset-2 focus:ring-offset-red-50"
                onClick={() => window.location.reload()}
              >
                Try again
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (issues.length === 0) {
    return (
      <div className="text-center py-12">
        <svg
          className="mx-auto h-12 w-12 text-gray-400"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
          aria-hidden="true"
        >
          <path
            vectorEffect="non-scaling-stroke"
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01"
          />
        </svg>
        <h3 className="mt-2 text-sm font-medium text-gray-900">No tasks assigned</h3>
        <p className="mt-1 text-sm text-gray-500">You don't have any tasks assigned at the moment.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="border-b border-gray-200 pb-5">
        <h3 className="text-lg font-medium leading-6 text-gray-900">Task Dashboard</h3>
        <p className="mt-2 max-w-4xl text-sm text-gray-500">
          Manage and track your assigned tasks across all projects with database-integrated work timing.
        </p>
        <p className="text-xs text-gray-400 mt-1">
          Welcome, {currentUserName} (ID: {currentEmployeeId}, Company: {employeeData?.companyId})
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-4">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-blue-500 rounded-md flex items-center justify-center">
                  <span className="text-sm font-medium text-white">{issues.length}</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Total Tasks</dt>
                  <dd className="text-lg font-medium text-gray-900">{issues.length}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-yellow-500 rounded-md flex items-center justify-center">
                  <span className="text-sm font-medium text-white">{statusCounts['In Progress'] || 0}</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">In Progress</dt>
                  <dd className="text-lg font-medium text-gray-900">{statusCounts['In Progress'] || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-green-500 rounded-md flex items-center justify-center">
                  <span className="text-sm font-medium text-white">{statusCounts['Completed'] || 0}</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">Completed</dt>
                  <dd className="text-lg font-medium text-gray-900">{statusCounts['Completed'] || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <div className="w-8 h-8 bg-red-500 rounded-md flex items-center justify-center">
                  <span className="text-sm font-medium text-white">{statusCounts['On Hold'] || 0}</span>
                </div>
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">On Hold</dt>
                  <dd className="text-lg font-medium text-gray-900">{statusCounts['On Hold'] || 0}</dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8" aria-label="Tabs">
          {['all', 'Open', 'In Progress', 'Pending with Customer', 'Completed', 'On Hold'].map((status) => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                filter === status
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {status === 'all' ? 'All Tasks' : status}
              <span className="ml-2 py-0.5 px-2 rounded-full text-xs bg-gray-100 text-gray-900">
                {status === 'all' ? issues.length : statusCounts[status] || 0}
              </span>
            </button>
          ))}
        </nav>
      </div>

      {/* Issues List */}
      <div className="bg-white shadow overflow-hidden sm:rounded-md">
        <ul className="divide-y divide-gray-200">
          {filteredIssues.map((issue) => (
            <li key={issue.id}>
              <div className="px-4 py-4 sm:px-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityColors[issue.priority]}`}>
                        {issue.priority}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-gray-900 truncate">{issue.title}</p>
                      <div className="mt-1 flex items-center text-sm text-gray-500 space-x-4">
                        <span>Project: {issue.projectName}</span>
                        <span>Module: {issue.moduleName}</span>
                        <span>Due: {issue.deadline}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2">
                    {/* Work Timer Display */}
                    {workHistory[issue.id]?.isActive && (
                      <div className="flex items-center space-x-1 text-green-600">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-sm font-medium">
                          {formatDurationMinutes(getCurrentSessionTime(issue.id))}
                        </span>
                      </div>
                    )}
                    
                    {/* Total Time Display */}
                    <span className="text-sm text-gray-500">
                      Total: {formatDurationMinutes(workHistory[issue.id]?.totalMinutes || 0)}
                    </span>
                    
                    {/* Status Badge */}
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                      issue.status === 'Completed' ? 'bg-green-100 text-green-800' :
                      issue.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                      issue.status === 'On Hold' ? 'bg-yellow-100 text-yellow-800' :
                      issue.status === 'Pending with Customer' ? 'bg-purple-100 text-purple-800' :
                      'bg-gray-100 text-gray-800'
                    }`}>
                      {issue.status}
                    </span>
                    
                    {/* Action Buttons */}
                    <div className="flex items-center space-x-1">
                      {issue.status === 'Open' && (
                        <button
                          onClick={() => handlePickIssue(issue.id)}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
                        >
                          Pick Up
                        </button>
                      )}
                      
                      {/* {issue.status === 'In Progress' && workHistory[issue.id]?.isActive && (
                        <button
                          onClick={() => handlePauseWork(issue.id)}
                          className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700"
                        >
                          Pause
                        </button>
                      )} */}
                      
                      {issue.status !== 'Completed' && (
                        <select
                          onChange={(e) => handleStatusChange(issue.id, e.target.value)}
                          value=""
                          className="text-xs border-gray-300 rounded-md"
                        >
                          <option value="">Change Status</option>
                          {statusOptions.filter(status => status !== issue.status).map(status => (
                            <option key={status} value={status}>{status}</option>
                          ))}
                        </select>
                      )}
                      
                      <select
                        onChange={(e) => handleQuickReassign(issue.id, e.target.value)}
                        value=""
                        className="text-xs border-gray-300 rounded-md"
                      >
                        <option value="">Reassign</option>
                        {teamMembersData.filter(member => member.id !== issue.assigneeId).map(member => (
                          <option key={member.id} value={member.id}>
                            {member.firstName} {member.lastName}
                          </option>
                        ))}
                      </select>
                      
                      <button
                        onClick={() => toggleIssueExpansion(issue.id)}
                        className="inline-flex items-center px-2 py-1 border border-gray-300 text-xs font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50"
                      >
                        {expandedIssue === issue.id ? 'Less' : 'More'}
                      </button>
                      
                      <button
                        onClick={() => openModal(issue)}
                        className="inline-flex items-center px-3 py-1.5 border border-transparent text-xs font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
                      >
                        View Details
                      </button>
                    </div>
                  </div>
                </div>
                
                {/* Expanded Issue Details */}
                {expandedIssue === issue.id && (
                  <div className="mt-4 border-t border-gray-200 pt-4">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Description</h4>
                        <p className="text-sm text-gray-700">{issue.description}</p>
                      </div>
                      <div>
                        <h4 className="text-sm font-medium text-gray-900 mb-2">Work History</h4>
                        <div className="text-sm text-gray-700">
                          <p>Total Time: {formatDurationMinutes(workHistory[issue.id]?.totalMinutes || 0)}</p>
                          <p>Status: {issue.status}</p>
                          <p>Assigned to: {issue.assignee}</p>
                          {issue.start_time && (
                            <p>Started: {formatDate(issue.start_time)}</p>
                          )}
                          {issue.end_time && (
                            <p>Completed: {formatDate(issue.end_time)}</p>
                          )}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </li>
          ))}
        </ul>
      </div>

      {/* Issue Details Modal */}
      {modalIssue && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-11/12 md:w-3/4 lg:w-1/2 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">{modalIssue.title}</h3>
                <button
                  onClick={closeModal}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <span className="sr-only">Close</span>
                  <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium text-gray-500">Status</label>
                    <p className="text-sm text-gray-900">{modalIssue.status}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Priority</label>
                    <p className="text-sm text-gray-900">{modalIssue.priority}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Assignee</label>
                    <p className="text-sm text-gray-900">{modalIssue.assignee}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Deadline</label>
{modalIssue.deadline && (
  <p className="text-sm text-gray-900">
    {format(new Date(modalIssue.deadline.replace(' ', 'T')), 'yyyy-MM-dd')}
  </p>
)}


                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Project</label>
                    <p className="text-sm text-gray-900">{modalIssue.projectName}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium text-gray-500">Module</label>
                    <p className="text-sm text-gray-900">{modalIssue.moduleName}</p>
                  </div>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Description</label>
                  <p className="text-sm text-gray-900 mt-1">{modalIssue.description}</p>
                </div>
                
                <div>
                  <label className="text-sm font-medium text-gray-500">Work Summary</label>
                  <div className="mt-2 bg-gray-50 p-3 rounded-md">
                    <p className="text-sm text-gray-700">
                      Total Time Worked: {formatDurationMinutes(workHistory[modalIssue.id]?.totalMinutes || 0)}
                    </p>
                    {workHistory[modalIssue.id]?.isActive && (
                      <p className="text-sm text-green-600 font-medium">
                        Currently Active - {formatDurationMinutes(getCurrentSessionTime(modalIssue.id))}
                      </p>
                    )}
                  </div>
                </div>
                
                {/* Issue History */}
                <div>
                  <label className="text-sm font-medium text-gray-500">History</label>
                  <div className="mt-2 max-h-40 overflow-y-auto">
                    {issueHistory[modalIssue.id] && issueHistory[modalIssue.id].length > 0 ? (
                      <div className="space-y-2">
                        {issueHistory[modalIssue.id].map((entry, index) => (
                          <div key={index} className="bg-gray-50 p-2 rounded text-xs">
                            <div className="flex justify-between">
                              <span className="font-medium">{entry.updatedBy}</span>
                              <span className="text-gray-500">{formatDate(entry.createdAt)}</span>
                            </div>
                            <p className="text-gray-700 mt-1">{entry.description}</p>
                            <p className="text-gray-500">Status: {entry.status}</p>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-gray-500 italic">No history available</p>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Change Modal */}
      {statusChangeModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">
                Change Status to "{statusChangeData.newStatus}"
              </h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Your Name</label>
                  <input
                    type="text"
                    value={statusChangeData.name}
                    onChange={(e) => setStatusChangeData(prev => ({...prev, name: e.target.value}))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Enter your name"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Description</label>
                  <textarea
                    value={statusChangeData.description}
                    onChange={(e) => setStatusChangeData(prev => ({...prev, description: e.target.value}))}
                    rows={3}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Describe what you did or why you're changing the status"
                  />
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={closeStatusChangeModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleStatusChangeWithModal}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                >
                  Update Status
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Reassign Modal */}
      {reassignModalOpen && (
        <div className="fixed inset-0 bg-gray-600 bg-opacity-50 overflow-y-auto h-full w-full z-50">
          <div className="relative top-20 mx-auto p-5 border w-96 shadow-lg rounded-md bg-white">
            <div className="mt-3">
              <h3 className="text-lg font-medium text-gray-900 mb-4">Reassign Issue</h3>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700">Assign To</label>
                  <select
                    value={reassignData.selectedEmployee}
                    onChange={(e) => setReassignData(prev => ({...prev, selectedEmployee: e.target.value}))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                  >
                    <option value="">Select Employee</option>
                    {teamMembersData.map(member => (
                      <option key={member.id} value={member.id}>
                        {member.firstName} {member.lastName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700">Module</label>
                  <select
                    value={reassignData.selectedModule}
                    onChange={(e) => setReassignData(prev => ({...prev, selectedModule: e.target.value}))}
                    className="mt-1 block w-full border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"
                    disabled={moduleLoading}
                  >
                    <option value="">Select Module</option>
                    {modules.map(module => (
                      <option key={module.id} value={module.id}>
                        {module.name}
                      </option>
                    ))}
                  </select>
                  {moduleLoading && (
                    <p className="text-xs text-gray-500 mt-1">Loading modules...</p>
                  )}
                </div>
              </div>
              <div className="flex justify-end space-x-3 mt-6">
                <button
                  onClick={closeReassignModal}
                  className="px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 border border-gray-300 rounded-md hover:bg-gray-200"
                >
                  Cancel
                </button>
                <button
                  onClick={handleReassign}
                  className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md hover:bg-blue-700"
                >
                  Reassign
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default IssuesDashboard;