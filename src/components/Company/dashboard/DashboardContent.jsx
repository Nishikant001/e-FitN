import React, { useState, useEffect } from 'react';
import { 
  BarChart, Bar, PieChart, Pie, Cell, 
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, 
  ResponsiveContainer 
} from 'recharts';
import { ActivityIcon, Users, TrendingUpIcon, FileText } from 'lucide-react';
import axios from 'axios';

const DashboardContent = () => {
  const [chartType, setChartType] = useState('bar');
  const [issuesData, setIssuesData] = useState([]);
  const [totalIssuesData, setTotalIssuesData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statsData, setStatsData] = useState({
    total: 0,
    pending: 0,
    inProgress: 0,
    completed: 0
  });

  const COLORS = ['#2ecc71', '#f39c12', '#e74c3c'];

  useEffect(() => {
    const fetchData = async () => {
      try {
        setIsLoading(true);
        
        // Fetch issues by status using our new endpoint
        const pendingIssues = await axios.get('http://103.151.107.115:5000/customer/issue/status/Pending');
        const inProgressIssues = await axios.get('http://103.151.107.115:5000/customer/issue/status/In Progress');
        const completedIssues = await axios.get('http://103.151.107.115:5000/customer/issue/status/Completed');
        
        // Count issues by status
        const pendingCount = pendingIssues.data.count || 0;
        const inProgressCount = inProgressIssues.data.count || 0;
        const completedCount = completedIssues.data.count || 0;
        const totalCount = pendingCount + inProgressCount + completedCount;
        
        // Update stats data
        setStatsData({
          total: totalCount,
          pending: pendingCount,
          inProgress: inProgressCount,
          completed: completedCount
        });
        
        // Create data for bar chart
        setIssuesData([
          { name: 'Project 1', pending: pendingCount, inProgress: inProgressCount, completed: completedCount },
          // Add more projects if needed or transform data differently based on your requirements
        ]);
        
        // Create data for pie chart
        setTotalIssuesData([
          { name: 'Completed', value: completedCount },
          { name: 'In Progress', value: inProgressCount },
          { name: 'Pending', value: pendingCount }
        ]);
        
        setIsLoading(false);
      } catch (err) {
        console.error('Error fetching data:', err);
        setError(err.message);
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const statsCards = [
    {
      title: 'Total Issues',
      value: statsData.total.toString(),
      icon: <ActivityIcon className="text-blue-500" />,
    },
    {
      title: 'Pending Issues',
      value: statsData.pending.toString(),
      icon: <FileText className="text-red-500" />,
    },
    {
      title: 'In Progress',
      value: statsData.inProgress.toString(),
      icon: <TrendingUpIcon className="text-yellow-500" />,
    },
    {
      title: 'Completed Issues',
      value: statsData.completed.toString(),
      icon: <Users className="text-green-500" />,
    }
  ];

  if (isLoading) {
    return <div className="flex justify-center items-center h-64">Loading dashboard data...</div>;
  }

  if (error) {
    return <div className="text-red-500">Error loading data: {error}</div>;
  }

  return (
    <div className="p-6 space-y-6">
      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((card, index) => (
          <div 
            key={index} 
            className="bg-white p-6 rounded-lg shadow-md flex items-center justify-between"
          >
            <div>
              <div className="text-gray-500 mb-2">{card.title}</div>
              <div className="text-2xl font-bold">{card.value}</div>
            </div>
            <div className="bg-blue-50 p-3 rounded-full">
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Charts and Analytics */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Issues Overview</h2>
          <div className="flex items-center space-x-2">
            <button 
              onClick={() => setChartType('bar')}
              className={`p-2 rounded ${chartType === 'bar' ? 'bg-gray-100' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                <path d="M3 3v18h18"></path>
                <path d="M7 16v-4"></path>
                <path d="M11 16v-8"></path>
                <path d="M15 16v-6"></path>
                <path d="M19 16v-2"></path>
              </svg>
            </button>
            <button 
              onClick={() => setChartType('pie')}
              className={`p-2 rounded ${chartType === 'pie' ? 'bg-gray-100' : ''}`}
            >
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-gray-500">
                <path d="M21.21 15.89A10 10 0 1 1 8 2.83"></path>
                <path d="M22 12A10 10 0 0 0 12 2v10z"></path>
              </svg>
            </button>
          </div>
        </div>
        
        <div className="h-64">
          {chartType === 'bar' ? (
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={issuesData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="name" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Bar dataKey="completed" fill="#2ecc71" name="Completed" />
                <Bar dataKey="inProgress" fill="#f39c12" name="In Progress" />
                <Bar dataKey="pending" fill="#e74c3c" name="Pending" />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={totalIssuesData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  fill="#8884d8"
                  paddingAngle={5}
                  dataKey="value"
                  label={({name, percent}) => `${name}: ${(percent * 100).toFixed(0)}%`}
                >
                  {totalIssuesData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => [value, 'Issues']} />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        
        <div className="mt-4 grid grid-cols-3 gap-2">
          <div className="bg-green-50 p-3 rounded-lg">
            <div className="text-green-600 font-semibold text-sm mb-1">Completed</div>
            <div className="text-2xl font-bold">{statsData.completed}</div>
          </div>
          <div className="bg-yellow-50 p-3 rounded-lg">
            <div className="text-yellow-600 font-semibold text-sm mb-1">In Progress</div>
            <div className="text-2xl font-bold">{statsData.inProgress}</div>
          </div>
          <div className="bg-red-50 p-3 rounded-lg">
            <div className="text-red-600 font-semibold text-sm mb-1">Pending</div>
            <div className="text-2xl font-bold">{statsData.pending}</div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardContent;