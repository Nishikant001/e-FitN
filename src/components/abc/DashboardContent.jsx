import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  ScrollView,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Dimensions,
  SafeAreaView,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker';
import { VictoryChart, VictoryLine, VictoryAxis, VictoryTooltip, VictoryLegend, VictoryBar, VictoryPie, VictoryArea, VictoryContainer } from 'victory-native';

const { width, height } = Dimensions.get('window');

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

  // API Base URL - updated to use IP address
  const API_BASE_URL = 'http://192.168.29.214:5000';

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
      y: count,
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
      y: count,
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
      const response = await fetch(`${API_BASE_URL}/customer/issue/allIssue`);
      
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
    const loadCustomerData = async () => {
      try {
        const customerInfoString = await AsyncStorage.getItem("customerInfo");
        const customerInfoData = customerInfoString ? JSON.parse(customerInfoString) : {};
        const customerId = customerInfoData?.id;
        const customerDisplayName = customerInfoData?.name || customerInfoData?.firstName || 'Customer';

        console.log('Current Customer ID:', customerId);
        console.log('Customer Info:', customerInfoData);

        setCustomerName(customerDisplayName);

        if (!customerId) {
          console.error('Customer ID not found in AsyncStorage');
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
            const url = `${API_BASE_URL}/customer/issue/allIssue`;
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
      } catch (error) {
        console.error('Error loading customer data:', error);
        setIsLoading(false);
      }
    };

    loadCustomerData();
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
    
    try {
      const customerInfoString = await AsyncStorage.getItem("customerInfo");
      const customerInfoData = customerInfoString ? JSON.parse(customerInfoString) : {};
      const customerId = customerInfoData?.id;
      
      if (!customerId) {
        console.error('Customer ID not found in AsyncStorage');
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
    } catch (error) {
      console.error('Error handling project filter change:', error);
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
        return { backgroundColor: '#fef2f2', color: '#991b1b' };
      case 'in progress':
      case 'inprogress':
      case 'working':
        return { backgroundColor: '#eff6ff', color: '#1e40af' };
      case 'completed':
      case 'done':
      case 'closed':
      case 'resolved':
        return { backgroundColor: '#f0fdf4', color: '#166534' };
      case 'under review':
      case 'review':
        return { backgroundColor: '#fefce8', color: '#a16207' };
      case 'pending with employee':
      case 'pending employee':
      case 'employee pending':
        return { backgroundColor: '#faf5ff', color: '#7c2d12' };
      case 'on hold':
      case 'hold':
      case 'paused':
        return { backgroundColor: '#fff7ed', color: '#ea580c' };
      default:
        return { backgroundColor: '#f9fafb', color: '#374151' };
    }
  };

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority?.toLowerCase()) {
      case 'high':
        return '#dc2626';
      case 'medium':
        return '#d97706';
      case 'low':
        return '#16a34a';
      default:
        return '#6b7280';
    }
  };

  const StatCard = ({ title, value, icon, color, description }) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statCardContent}>
        <View style={[styles.iconContainer, { backgroundColor: color + '20' }]}>
          <Text style={[styles.iconText, { color }]}>{icon}</Text>
        </View>
        <View style={styles.statInfo}>
          <Text style={styles.statTitle}>{title}</Text>
          <Text style={styles.statValue}>{isLoading ? '...' : value}</Text>
        </View>
      </View>
      <Text style={styles.statDescription}>{description}</Text>
    </View>
  );

  const RangeButton = ({ range, currentRange, onPress, title }) => (
    <TouchableOpacity
      style={[
        styles.rangeButton,
        currentRange === range && styles.rangeButtonActive
      ]}
      onPress={() => onPress(range)}
    >
      <Text style={[
        styles.rangeButtonText,
        currentRange === range && styles.rangeButtonTextActive
      ]}>
        {title}
      </Text>
    </TouchableOpacity>
  );

  const RecentIssueCard = ({ issue }) => (
    <View style={styles.issueCard}>
      <View style={styles.issueContent}>
        <Text style={styles.issueTitle}>{issue.title}</Text>
        <View style={styles.issueDetails}>
          <Text style={styles.issueDetailText}>Assigned to: {issue.assignee}</Text>
          <Text style={[styles.issueDetailText, { color: getPriorityColor(issue.priority) }]}>
            Priority: {issue.priority}
          </Text>
          <Text style={styles.issueDetailText}>Due: {issue.deadline}</Text>
        </View>
      </View>
      <View style={[styles.statusBadge, getStatusColor(issue.status)]}>
        <Text style={[styles.statusText, { color: getStatusColor(issue.status).color }]}>
          {issue.status}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollView} showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.headerTitle}>Welcome back, {customerName}</Text>
          <View style={styles.headerActions}>
            {/* Project Filter */}
            <View style={styles.pickerContainer}>
              <Picker
                selectedValue={selectedProjectId || ''}
                onValueChange={(itemValue) => handleProjectFilterChange(itemValue || null)}
                style={styles.picker}
              >
                <Picker.Item label="All Projects" value="" />
                {projects.map((project) => (
                  <Picker.Item key={project.id} label={project.name} value={project.id} />
                ))}
              </Picker>
            </View>
            <TouchableOpacity style={styles.createButton}>
              <Text style={styles.createButtonText}>+ Create New Issue</Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Project Info Banner */}
        {selectedProjectId && (
          <View style={styles.projectBanner}>
            <Text style={styles.projectBannerText}>
              Showing data for: {projects.find(p => p.id === selectedProjectId)?.name || 'Selected Project'}
            </Text>
            <TouchableOpacity onPress={() => handleProjectFilterChange(null)}>
              <Text style={styles.projectBannerLink}>View All Projects</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <StatCard
            title="Open Issues"
            value={openIssues}
            icon="⚠️"
            color="#ef4444"
            description="Requires attention"
          />
          <StatCard
            title="In Progress"
            value={inProgressIssues}
            icon="⏱️"
            color="#f59e0b"
            description="Being worked on"
          />
          <StatCard
            title="Resolved"
            value={completedIssues}
            icon="✅"
            color="#22c55e"
            description={`${completionRate}% resolution rate`}
          />
          <StatCard
            title="Pending with Employee"
            value={pendingWithEmployeeIssues}
            icon="👤"
            color="#8b5cf6"
            description="Awaiting response"
          />
          <StatCard
            title="On Hold"
            value={onHoldIssues}
            icon="⏸️"
            color="#f97316"
            description="Temporarily paused"
          />
          <StatCard
            title="Total Issues"
            value={totalIssues}
            icon="📈"
            color="#3b82f6"
            description="All time"
          />
        </View>

        {/* Performance Chart */}
        <View style={styles.chartContainer}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Performance Overview</Text>
            <View style={styles.rangeButtons}>
              <RangeButton
                range="weekly"
                currentRange={performanceRange}
                onPress={handleRangeChange}
                title="Weekly"
              />
              <RangeButton
                range="monthly"
                currentRange={performanceRange}
                onPress={handleRangeChange}
                title="Monthly"
              />
              <RangeButton
                range="yearly"
                currentRange={performanceRange}
                onPress={handleRangeChange}
                title="Yearly"
              />
            </View>
          </View>
          <View style={styles.chartContent}>
            <VictoryChart
              theme={{
                axis: { style: { tickLabels: { fontSize: 12 } } }
              }}
              width={width - 60}
              height={200}
              padding={{ left: 60, top: 20, right: 60, bottom: 40 }}
            >
              <VictoryAxis dependentAxis />
              <VictoryAxis />
              <VictoryBar
                data={performanceData}
                x="name"
                y="issuesCreated"
                style={{ data: { fill: COLORS.primary } }}
              />
              <VictoryBar
                data={performanceData}
                x="name"
                y="issuesCompleted"
                style={{ data: { fill: COLORS.success } }}
              />
              <VictoryLine
                data={performanceData}
                x="name"
                y="efficiency"
                style={{ data: { stroke: COLORS.warning, strokeWidth: 2 } }}
              />
            </VictoryChart>
          </View>
        </View>

        {/* Charts Grid */}
        <View style={styles.chartsGrid}>
          {/* Priority Distribution */}
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Priority Distribution</Text>
            <View style={styles.chartContent}>
              <VictoryPie
                data={priorityData}
                x="name"
                y="y"
                width={width / 2 - 40}
                height={200}
               colorScale={PIE_COLORS}
                innerRadius={30}
                padAngle={3}
                labelComponent={<VictoryTooltip />}
              />
            </View>
          </View>

          {/* Status Distribution */}
          <View style={styles.chartContainer}>
            <Text style={styles.chartTitle}>Status Distribution</Text>
            <View style={styles.chartContent}>
              <VictoryPie
                data={statusDistribution}
                x="name"
                y="y"
                width={width / 2 - 40}
                height={200}
                colorScale={PIE_COLORS}
                innerRadius={30}
                padAngle={3}
                labelComponent={<VictoryTooltip />}
              />
            </View>
          </View>
        </View>

        {/* Monthly Trends */}
        <View style={styles.chartContainer}>
          <Text style={styles.chartTitle}>Monthly Trends</Text>
          <View style={styles.chartContent}>
            <VictoryChart
              theme={{
                axis: { style: { tickLabels: { fontSize: 12 } } }
              }}
              width={width - 60}
              height={200}
              padding={{ left: 60, top: 20, right: 60, bottom: 40 }}
            >
              <VictoryAxis dependentAxis />
              <VictoryAxis />
              <VictoryArea
                data={monthlyTrends}
                x="name"
                y="totalIssues"
                style={{ data: { fill: COLORS.primary, fillOpacity: 0.7 } }}
              />
              <VictoryLine
                data={monthlyTrends}
                x="name"
                y="completed"
                style={{ data: { stroke: COLORS.success, strokeWidth: 2 } }}
              />
              <VictoryLine
                data={monthlyTrends}
                x="name"
                y="pending"
                style={{ data: { stroke: COLORS.warning, strokeWidth: 2 } }}
              />
            </VictoryChart>
            <VictoryLegend
              x={width / 2 - 150}
              y={10}
              orientation="horizontal"
              gutter={20}
              style={{ border: { stroke: "black" } }}
              data={[
                { name: "Total Issues", symbol: { fill: COLORS.primary } },
                { name: "Completed", symbol: { fill: COLORS.success } },
                { name: "Pending", symbol: { fill: COLORS.warning } }
              ]}
            />
          </View>
        </View>

        {/* Recent Issues */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Recent Issues</Text>
          {isLoading ? (
            <ActivityIndicator size="large" color={COLORS.primary} />
          ) : recentIssues.length > 0 ? (
            recentIssues.map((issue, index) => (
              <RecentIssueCard key={issue.id || index} issue={issue} />
            ))
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyStateText}>No recent issues found</Text>
            </View>
          )}
        </View>

        {/* Performance Metrics */}
        <View style={styles.sectionContainer}>
          <Text style={styles.sectionTitle}>Performance Metrics</Text>
          <View style={styles.metricsGrid}>
            <View style={styles.metricCard}>
              <Text style={styles.metricTitle}>Average Resolution Time</Text>
              <Text style={styles.metricValue}>
                {performanceData.length > 0 
                  ? `${(performanceData.reduce((sum, item) => sum + item.averageResolutionTime, 0) / performanceData.length).toFixed(1)} days`
                  : '0 days'
                }
              </Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricTitle}>Completion Rate</Text>
              <Text style={styles.metricValue}>{completionRate}%</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricTitle}>Active Issues</Text>
              <Text style={styles.metricValue}>{openIssues + inProgressIssues}</Text>
            </View>
            <View style={styles.metricCard}>
              <Text style={styles.metricTitle}>Efficiency Score</Text>
              <Text style={styles.metricValue}>
                {performanceData.length > 0 
                  ? `${(performanceData.reduce((sum, item) => sum + item.efficiency, 0) / performanceData.length).toFixed(0)}%`
                  : '0%'
                }
              </Text>
            </View>
          </View>
        </View>

        {/* Footer */}
        <View style={styles.footer}>
          <Text style={styles.footerText}>
            Last updated: {new Date().toLocaleDateString()} at {new Date().toLocaleTimeString()}
          </Text>
          <TouchableOpacity onPress={() => window.location.reload()}>
            <Text style={styles.refreshButton}>Refresh Data</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  scrollView: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e2e8f0',
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 4,
      },
    }),
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  pickerContainer: {
    backgroundColor: '#f1f5f9',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e2e8f0',
    minWidth: 150,
  },
  picker: {
    height: 40,
    color: '#475569',
  },
  createButton: {
    backgroundColor: '#3b82f6',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 8,
  },
  createButtonText: {
    color: '#ffffff',
    fontWeight: '600',
    fontSize: 14,
  },
  projectBanner: {
    backgroundColor: '#dbeafe',
    paddingHorizontal: 20,
    paddingVertical: 12,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#bfdbfe',
  },
  projectBannerText: {
    color: '#1e40af',
    fontSize: 14,
    fontWeight: '500',
  },
  projectBannerLink: {
    color: '#3b82f6',
    fontSize: 14,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 20,
    paddingVertical: 16,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    borderLeftWidth: 4,
    width: (width - 64) / 2,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  statCardContent: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  iconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  iconText: {
    fontSize: 18,
  },
  statInfo: {
    flex: 1,
  },
  statTitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 4,
  },
  statValue: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  statDescription: {
    fontSize: 12,
    color: '#94a3b8',
  },
  chartContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  chartHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  rangeButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  rangeButton: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
    backgroundColor: '#f1f5f9',
  },
  rangeButtonActive: {
    backgroundColor: '#3b82f6',
  },
  rangeButtonText: {
    fontSize: 12,
    color: '#64748b',
    fontWeight: '500',
  },
  rangeButtonTextActive: {
    color: '#ffffff',
  },
  chartContent: {
    alignItems: 'center',
  },
  chartsGrid: {
    flexDirection: 'row',
    paddingHorizontal: 20,
    gap: 12,
  },
  sectionContainer: {
    backgroundColor: '#ffffff',
    marginHorizontal: 20,
    marginVertical: 8,
    borderRadius: 12,
    padding: 16,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.1,
        shadowRadius: 4,
      },
      android: {
        elevation: 3,
      },
    }),
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  issueCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  issueContent: {
    flex: 1,
  },
  issueTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1e293b',
    marginBottom: 4,
  },
  issueDetails: {
    gap: 2,
  },
  issueDetailText: {
    fontSize: 12,
    color: '#64748b',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 4,
    marginLeft: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '500',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
  },
  emptyStateText: {
    fontSize: 16,
    color: '#94a3b8',
  },
  metricsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  metricCard: {
    backgroundColor: '#f8fafc',
    borderRadius: 8,
    padding: 12,
    width: (width - 64) / 2,
    borderWidth: 1,
    borderColor: '#e2e8f0',
  },
  metricTitle: {
    fontSize: 14,
    color: '#64748b',
    fontWeight: '500',
    marginBottom: 4,
  },
  metricValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1e293b',
  },
  footer: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    marginTop: 20,
    borderTopWidth: 1,
    borderTopColor: '#e2e8f0',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#94a3b8',
  },
  refreshButton: {
    fontSize: 14,
    color: '#3b82f6',
    fontWeight: '600',
  },
});

export default DashboardContent;