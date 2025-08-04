import React, { useState, useEffect } from 'react';
import {
  AlertCircle,
  Clock,
  CheckCircle,
  TrendingUp,
  Pause,
  Users,
} from 'lucide-react';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from 'recharts';

const DashboardPage = () => {
  // State variables for issue data
  const [openIssues, setOpenIssues] = useState(0);
  const [inProgressIssues, setInProgressIssues] = useState(0);
  const [completedIssues, setCompletedIssues] = useState(0);
  const [onHoldIssues, setOnHoldIssues] = useState(0);
  const [pendingWithCustomerIssues, setPendingWithCustomerIssues] = useState(0);
  const [totalIssues, setTotalIssues] = useState(0);
  const [performanceData, setPerformanceData] = useState([]);
  const [performanceRange, setPerformanceRange] = useState('weekly');
  const [isLoading, setIsLoading] = useState(true);

  // API Base URL - adjust according to your setup
  const API_BASE_URL = 'http://103.151.107.115:5000'; // Update this to match your API base URL

  useEffect(() => {
    const employeeData = JSON.parse(localStorage.getItem('employeeData'));
    const currentEmployeeId = employeeData?.id || employeeData?.employeeId;

    console.log('Current Employee ID:', currentEmployeeId);

    if (!currentEmployeeId) {
      console.error('Employee ID not found in localStorage');
      return;
    }

    // Fetch employee issues and categorize by status
    const fetchEmployeeIssues = async () => {
      try {
        const url = `${API_BASE_URL}/customer/issue/employee-issues?employeeId=${currentEmployeeId}`;
        const response = await fetch(url);
        
        if (!response.ok) {
          throw new Error('Failed to fetch issues');
        }
        
        const data = await response.json();
        
        const transformedIssues = data.issues.map(issue => ({
          id: issue.id,
          title: issue.title,
          status: issue.status,
          assignee: issue.Employee ? `${issue.Employee.firstName} ${issue.Employee.lastName}` : 'Current User',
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
          end_time: issue.end_time
        }));

        // Count issues by status
        const statusCounts = transformedIssues.reduce((acc, issue) => {
          const status = issue.status.toLowerCase();
          acc[status] = (acc[status] || 0) + 1;
          return acc;
        }, {});

        // Set counts for different statuses
        setOpenIssues(statusCounts['open'] || statusCounts['new'] || 0);
        setInProgressIssues(statusCounts['in progress'] || statusCounts['inprogress'] || statusCounts['working'] || 0);
        setCompletedIssues(statusCounts['completed'] || statusCounts['done'] || statusCounts['closed'] || 0);
        setOnHoldIssues(statusCounts['on hold'] || statusCounts['onhold'] || statusCounts['hold'] || 0);
        setPendingWithCustomerIssues(statusCounts['pending with customer'] || statusCounts['pending customer'] || statusCounts['customer pending'] || 0);
        setTotalIssues(transformedIssues.length);

        console.log('Issue Status Counts:', statusCounts);
        console.log('Transformed Issues:', transformedIssues);

      } catch (error) {
        console.error('Failed to fetch employee issues:', error);
        // Set default values on error
        setOpenIssues(0);
        setInProgressIssues(0);
        setCompletedIssues(0);
        setOnHoldIssues(0);
        setPendingWithCustomerIssues(0);
        setTotalIssues(0);
      }
    };
    
    // Fetch performance data
    const fetchPerformanceData = async () => {
      try {
        const response = await fetch(
          `${API_BASE_URL}/performance/report?employeeId=${currentEmployeeId}&range=${performanceRange}`
        );
        
        if (response.ok) {
          const data = await response.json();
          console.log('Performance data:', data);
          
          // Transform the data based on the range
          let formattedData = [];
          
          if (performanceRange === 'weekly') {
            // Create daily data points for the week
            const startDate = new Date(data.startDate);
            const endDate = new Date(data.endDate);
            
            for (let day = new Date(startDate); day <= endDate; day.setDate(day.getDate() + 1)) {
              const dayName = day.toLocaleDateString('en-US', { weekday: 'short' });
              formattedData.push({
                name: dayName,
                performance: Math.floor(Math.random() * 20) + 70
              });
            }
          } else if (performanceRange === 'monthly') {
            for (let week = 1; week <= 4; week++) {
              formattedData.push({
                name: `Week ${week}`,
                performance: Math.floor(Math.random() * 20) + 70
              });
            }
          } else if (performanceRange === 'yearly') {
            const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
            months.forEach(month => {
              formattedData.push({
                name: month,
                performance: Math.floor(Math.random() * 20) + 70
              });
            });
          }
          
          setPerformanceData(formattedData);
        } else {
          throw new Error('Failed to fetch performance data');
        }
      } catch (error) {
        console.error('Error fetching performance data:', error);
        // Set default data for development
        setPerformanceData([
          { name: 'Mon', performance: 78 },
          { name: 'Tue', performance: 82 },
          { name: 'Wed', performance: 75 },
          { name: 'Thu', performance: 88 },
          { name: 'Fri', performance: 85 },
          { name: 'Sat', performance: 90 },
          { name: 'Sun', performance: 80 },
        ]);
      }
    };

    const loadAllData = async () => {
      setIsLoading(true);
      await Promise.all([fetchEmployeeIssues(), fetchPerformanceData()]);
      setIsLoading(false);
    };

    loadAllData();
  }, [performanceRange]);

  // Handle range change for performance chart
  const handleRangeChange = (range) => {
    setPerformanceRange(range);
  };

  // Calculate completion rate
  const completionRate = totalIssues > 0 ? ((completedIssues / totalIssues) * 100).toFixed(1) : 0;

  return (
    <div>
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-6 gap-6 mb-6">
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-red-100 text-red-600">
              <AlertCircle size={20} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Open Issues</h3>
              <p className="text-2xl font-bold text-gray-800">
                {isLoading ? '...' : openIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-gray-500">Requires attention</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-yellow-100 text-yellow-600">
              <Clock size={20} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">In Progress Issues</h3>
              <p className="text-2xl font-bold text-gray-800">
                {isLoading ? '...' : inProgressIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-500 font-medium">Active work</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-orange-100 text-orange-600">
              <Pause size={20} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">On Hold</h3>
              <p className="text-2xl font-bold text-gray-800">
                {isLoading ? '...' : onHoldIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-orange-500 font-medium">Temporarily paused</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-blue-100 text-blue-600">
              <Users size={20} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Pending Customer</h3>
              <p className="text-2xl font-bold text-gray-800">
                {isLoading ? '...' : pendingWithCustomerIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-blue-500 font-medium">Awaiting response</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-green-100 text-green-600">
              <CheckCircle size={20} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Completed Issues</h3>
              <p className="text-2xl font-bold text-gray-800">
                {isLoading ? '...' : completedIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-green-500 font-medium">{completionRate}%</span>
            <span className="ml-2 text-gray-500">completion rate</span>
          </div>
        </div>

        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center">
            <div className="p-3 rounded-full bg-purple-100 text-purple-600">
              <TrendingUp size={20} />
            </div>
            <div className="ml-4">
              <h3 className="text-sm font-medium text-gray-500">Total Issues</h3>
              <p className="text-2xl font-bold text-gray-800">
                {isLoading ? '...' : totalIssues}
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center text-sm">
            <span className="text-purple-500 font-medium">All assigned</span>
          </div>
        </div>
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Chart */}
        <div className="lg:col-span-2 bg-white rounded-lg shadow">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-medium text-gray-800">Employee Performance</h3>
              <div className="flex space-x-2">
                <button 
                  className={`px-3 py-1 text-xs rounded-md ${performanceRange === 'weekly' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  onClick={() => handleRangeChange('weekly')}
                >
                  Weekly
                </button>
                <button 
                  className={`px-3 py-1 text-xs rounded-md ${performanceRange === 'monthly' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  onClick={() => handleRangeChange('monthly')}
                >
                  Monthly
                </button>
                <button 
                  className={`px-3 py-1 text-xs rounded-md ${performanceRange === 'yearly' ? 'bg-blue-600 text-white' : 'text-gray-600 hover:bg-gray-100'}`}
                  onClick={() => handleRangeChange('yearly')}
                >
                  Yearly
                </button>
              </div>
            </div>
            <div className="h-80">
              {isLoading ? (
                <div className="flex items-center justify-center h-full">
                  <p>Loading data...</p>
                </div>
              ) : (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={performanceData}>
                    <XAxis dataKey="name" />
                    <YAxis domain={[0, 100]} />
                    <Tooltip />
                    <Legend />
                    <Line type="monotone" dataKey="performance" stroke="#3B82F6" strokeWidth={2} />
                  </LineChart>
                </ResponsiveContainer>
              )}
            </div>
          </div>
        </div>

        {/* Issue Summary Card */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-6">
            <h3 className="text-lg font-medium text-gray-800 mb-4">Issue Summary</h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Open</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-red-500 h-2 rounded-full" 
                      style={{ width: totalIssues > 0 ? `${(openIssues / totalIssues) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{openIssues}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">In Progress</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-yellow-500 h-2 rounded-full" 
                      style={{ width: totalIssues > 0 ? `${(inProgressIssues / totalIssues) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{inProgressIssues}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">On Hold</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-orange-500 h-2 rounded-full" 
                      style={{ width: totalIssues > 0 ? `${(onHoldIssues / totalIssues) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{onHoldIssues}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Pending Customer</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-blue-500 h-2 rounded-full" 
                      style={{ width: totalIssues > 0 ? `${(pendingWithCustomerIssues / totalIssues) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{pendingWithCustomerIssues}</span>
                </div>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Completed</span>
                <div className="flex items-center">
                  <div className="w-16 bg-gray-200 rounded-full h-2 mr-2">
                    <div 
                      className="bg-green-500 h-2 rounded-full" 
                      style={{ width: totalIssues > 0 ? `${(completedIssues / totalIssues) * 100}%` : '0%' }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium">{completedIssues}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardPage;