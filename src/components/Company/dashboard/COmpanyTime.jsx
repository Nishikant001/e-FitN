import React, { useState, useEffect, useRef } from 'react';
import { 
  ChevronLeft, 
  Plus, 
  Search, 
  Calendar, 
  MoreHorizontal, 
  Filter, 
  CheckCircle, 
  Clock, 
  ArrowUpCircle,
  User,
  Layers,
  AlertCircle,
  Folder,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  History,
  MessageCircle,
  Send,
  Building2,
  Download
} from 'lucide-react';

// Status Badge Component
const IssueStatusBadge = ({ status }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'Open':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'In Progress':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Under Review':
        return 'bg-purple-50 text-purple-700 border-purple-200';
      case 'Resolved':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Completed':
        return 'bg-green-50 text-green-700 border-green-200';
      case 'Pending with Employee':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'On Hold':
        return 'bg-gray-50 text-gray-700 border-gray-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'Open':
        return <AlertCircle className="w-3 h-3 mr-1" />;
      case 'In Progress':
        return <Clock className="w-3 h-3 mr-1" />;
      case 'Under Review':
        return <ArrowUpCircle className="w-3 h-3 mr-1" />;
      case 'Resolved':
      case 'Completed':
        return <CheckCircle className="w-3 h-3 mr-1" />;
      default:
        return null;
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border ${getStatusStyles()}`}>
      {getStatusIcon()}
      {status}
    </span>
  );
};

// Priority Badge Component
const IssuePriorityBadge = ({ priority }) => {
  const getPriorityStyles = () => {
    switch (priority) {
      case 'High':
        return 'bg-red-50 text-red-700 border-red-200';
      case 'Medium':
        return 'bg-orange-50 text-orange-700 border-orange-200';
      case 'Low':
        return 'bg-green-50 text-green-700 border-green-200';
      default:
        return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  return (
    <span className={`inline-flex items-center px-2 py-1 text-xs font-medium rounded-full border ${getPriorityStyles()}`}>
      {priority} Priority
    </span>
  );
};

// Comment Form Component (Company can add internal comments)
const CommentForm = ({ issueId, onCommentAdded, isSubmitting }) => {
  const [comment, setComment] = useState('');
  const userData = JSON.parse(localStorage.getItem("user") || '{}');
  const companyUser = userData?.user || {};
  
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!comment.trim()) return;
    
    try {
      await onCommentAdded(issueId, comment.trim());
      setComment('');
    } catch (error) {
      console.error('Error adding comment:', error);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-4 p-4 bg-gray-50 rounded-lg border">
      <div className="flex items-start space-x-3">
        <div className="flex-shrink-0">
          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
            <Building2 className="w-4 h-4 text-green-600" />
          </div>
        </div>
        <div className="flex-1">
          <textarea
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Add an internal comment about this issue..."
            className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
            rows="3"
            disabled={isSubmitting}
          />
          <div className="flex justify-between items-center mt-2">
            <span className="text-xs text-gray-500">
              Commenting as {companyUser?.firstName} {companyUser?.lastName} (Company)
            </span>
            <button
              type="submit"
              disabled={!comment.trim() || isSubmitting}
              className="inline-flex items-center px-3 py-1.5 bg-blue-600 text-white text-sm font-medium rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <>
                  <div className="animate-spin rounded-full h-3 w-3 border-t-2 border-b-2 border-white mr-1"></div>
                  Posting...
                </>
              ) : (
                <>
                  <Send className="w-3 h-3 mr-1" />
                  Post Comment
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
};

// Issue History Component with Comments
const IssueHistoryTimeline = ({ history, issueId, onCommentAdded, isCommentSubmitting }) => {
  if (!history || history.length === 0) {
    return (
      <div className="space-y-4">
        <div className="text-center py-6 text-gray-500">
          No history records available
        </div>
        <CommentForm 
          issueId={issueId} 
          onCommentAdded={onCommentAdded}
          isSubmitting={isCommentSubmitting}
        />
      </div>
    );
  }

  const userData = JSON.parse(localStorage.getItem("user") || '{}');
  const companyUser = userData?.user || {};
  const companyUserName = `${companyUser?.firstName || ''} ${companyUser?.lastName || ''}`.trim() || 'Company User';

  return (
    <div className="space-y-4 py-2">
      {history.map((record, index) => (
        <div key={index} className="relative pl-8">
          <div className={`absolute left-0 top-1.5 w-4 h-4 rounded-full border-2 ${
            record.type === 'comment' 
              ? 'bg-green-100 border-green-500' 
              : 'bg-blue-100 border-blue-500'
          }`}>
            {record.type === 'comment' && (
              <MessageCircle className="w-2 h-2 text-green-600 absolute top-0.5 left-0.5" />
            )}
          </div>
          {index !== history.length - 1 && (
            <div className="absolute left-2 top-5 h-full w-0.5 bg-gray-200"></div>
          )}
          <div className={`p-3 rounded-lg border shadow-sm ${
            record.type === 'comment' 
              ? 'bg-green-50 border-green-200' 
              : 'bg-gray-50 border-gray-200'
          }`}>
            <div className="flex justify-between items-start mb-2">
              <div className="flex items-center space-x-2">
                <div className="text-sm font-medium">
                  {record.createdBy || 'System'}
                </div>
                {record.type === 'comment' && (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    <MessageCircle className="w-3 h-3 mr-1" />
                    Comment
                  </span>
                )}
              </div>
              <div className="text-xs text-gray-500">
                {new Date(record.timestamp || record.createdAt).toLocaleString()}
              </div>
            </div>
            
            {record.type === 'comment' ? (
              <div className="mt-2 text-sm text-gray-700">
                {record.comment || record.description}
              </div>
            ) : (
              <>
                <div className="flex flex-wrap gap-2 mb-1">
                  {record.status && (
                    <div className="flex items-center text-sm">
                      <span className="font-medium mr-1">Status:</span>
                      <IssueStatusBadge status={record.status} />
                    </div>
                  )}
                  {record.priority && (
                    <div className="flex items-center text-sm">
                      <span className="font-medium mr-1">Priority:</span>
                      <IssuePriorityBadge priority={record.priority} />
                    </div>
                  )}
                </div>
                {record.description && (
                  <div className="mt-2 text-sm">
                    <span className="font-medium">Description:</span>
                    <div className="text-gray-700 mt-1">{record.description}</div>
                  </div>
                )}
                {record.changes && (
                  <div className="mt-2 text-sm">
                    <span className="font-medium">Changes:</span>
                    <div className="text-gray-700 mt-1">{record.changes}</div>
                  </div>
                )}
              </>
            )}
          </div>
        </div>
      ))}
      
      {/* Comment Form */}
      <CommentForm 
        issueId={issueId} 
        onCommentAdded={onCommentAdded}
        isSubmitting={isCommentSubmitting}
      />
    </div>
  );
};

// Issue Item Component
const IssueItem = ({ 
  id, 
  title, 
  status, 
  priority, 
  assignee, 
  customer,
  created, 
  dueDate, 
  moduleName, 
  projectName,
  description,
  onStatusChange, 
  onViewHistory, 
  histories, 
  onCommentAdded, 
  isCommentSubmitting 
}) => {
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const toggleStatusDropdown = (e) => {
    if (e) e.stopPropagation();
    setIsStatusDropdownOpen(!isStatusDropdownOpen);
  };
  
  const handleStatusChange = (newStatus) => {
    onStatusChange(id, newStatus);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-500">Issue #{id}</span>
          <div className="flex items-center space-x-2">
            <IssueStatusBadge status={status} />
            <IssuePriorityBadge priority={priority} />
            <button className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <h3 className="text-lg font-semibold mb-3 text-gray-800">{title}</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
          <div className="space-y-2">
            <div className="flex items-center text-gray-600">
              <User className="w-4 h-4 mr-2" />
              <span className="font-medium mr-1">Assigned to:</span>
              <span>{assignee || 'Unassigned'}</span>
            </div>
            
            <div className="flex items-center text-gray-600">
              <Building2 className="w-4 h-4 mr-2" />
              <span className="font-medium mr-1">Customer:</span>
              <span>{customer || 'Unknown'}</span>
            </div>
            
            {projectName && (
              <div className="flex items-center text-gray-600">
                <Folder className="w-4 h-4 mr-2" />
                <span className="font-medium mr-1">Project:</span>
                <span>{projectName}</span>
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            {moduleName && (
              <div className="flex items-center text-gray-600">
                <Layers className="w-4 h-4 mr-2" />
                <span className="font-medium mr-1">Module:</span>
                <span>{moduleName}</span>
              </div>
            )}
            
            {created && (
              <div className="flex items-center text-gray-600">
                <Clock className="w-4 h-4 mr-2" />
                <span className="font-medium mr-1">Created:</span>
                <span>{created}</span>
              </div>
            )}
            
            {dueDate && (
              <div className="flex items-center text-gray-600">
                <Calendar className="w-4 h-4 mr-2" />
                <span className="font-medium mr-1">Due:</span>
                <span>{dueDate}</span>
              </div>
            )}
          </div>
        </div>
      </div>
      
      {/* History Button */}
      <div 
        className="border-t border-gray-100 p-3 flex justify-between items-center cursor-pointer hover:bg-gray-50"
        onClick={() => {
          if (!showHistory) {
            onViewHistory(id);
          }
          setShowHistory(!showHistory);
        }}
      >
        <div className="flex items-center text-blue-600 text-sm font-medium">
          <History className="w-4 h-4 mr-1" />
          <span>View History & Comments</span>
        </div>
        {showHistory ? (
          <ChevronUp className="w-4 h-4 text-gray-500" />
        ) : (
          <ChevronDown className="w-4 h-4 text-gray-500" />
        )}
      </div>
      
      {/* History Content */}
      {showHistory && (
        <div className="border-t border-gray-100 p-4 bg-gray-50">
          <IssueHistoryTimeline 
            history={histories?.[id] || []} 
            issueId={id}
            onCommentAdded={onCommentAdded}
            isCommentSubmitting={isCommentSubmitting}
          />
        </div>
      )}
    </div>
  );
};

// Toast Component
const Toast = ({ message, type, onClose }) => {
  const bgColor = type === 'success' ? 'bg-green-500' : type === 'error' ? 'bg-red-500' : 'bg-blue-500';
  
  return (
    <div className={`fixed bottom-4 right-4 ${bgColor} text-white py-2 px-4 rounded shadow-lg flex items-center z-50`}>
      <span>{message}</span>
      <button onClick={onClose} className="ml-3 text-white hover:text-gray-200">×</button>
    </div>
  );
};

// ProjectCard Component
const ProjectCard = ({ project, onClick, onExportExcel }) => {
  const handleExportClick = (e) => {
    e.stopPropagation(); // Prevent project selection
    onExportExcel(project);
  };

  return (
    <div 
      className="p-6 border border-gray-100 rounded-lg shadow-sm hover:shadow-md cursor-pointer bg-white transition-all duration-200 flex flex-col"
      onClick={onClick}
    >
      <div className="flex items-start mb-3">
        <div className="p-2 rounded-md bg-blue-50 text-blue-600 mr-3">
          <Folder className="w-5 h-5" />
        </div>
        <h2 className="text-lg font-semibold text-gray-800">{project.name}</h2>
      </div>
      {project.description && (
        <p className="text-gray-600 text-sm mb-3 flex-grow">{project.description}</p>
      )}
      <div className="flex justify-between items-center pt-3 border-t border-gray-100 mt-2">
        <span className="text-xs text-gray-500">Created: {new Date(project.createdAt || Date.now()).toLocaleDateString()}</span>
        <div className="flex gap-2">
          <button
            onClick={handleExportClick}
            className="bg-green-50 text-green-700 px-2 py-1 rounded-full text-xs hover:bg-green-100 transition-colors inline-flex items-center"
          >
            <Download className="w-3 h-3 mr-1" />
            Export Excel
          </button>
          <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs">View Issues</span>
        </div>
      </div>
    </div>
  );
};

// Excel Export Function
const exportToExcel = (issues, projectName) => {
  // Create CSV content
  const headers = [
    'Issue ID',
    'Title',
    'Description',
    'Status',
    'Priority',
    'Assigned To',
    'Customer',
    'Project',
    'Module',
    'Created Date',
    'Due Date'
  ];

  const csvContent = [
    headers.join(','),
    ...issues.map(issue => [
      issue.id || '',
      `"${(issue.title || '').replace(/"/g, '""')}"`,
      `"${(issue.description || '').replace(/"/g, '""')}"`,
      issue.status || '',
      issue.priority || '',
      issue.assignedTo || issue.assignee || '',
      issue.customerName || issue.customer || '',
      issue.projectName || projectName || '',
      issue.moduleName || '',
      issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : (issue.created || ''),
      issue.dueDate ? new Date(issue.dueDate).toLocaleDateString() : ''
    ].join(','))
  ].join('\n');

  // Create and download file
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  link.setAttribute('href', url);
  link.setAttribute('download', `${projectName}_Issues_${new Date().toISOString().split('T')[0]}.csv`);
  link.style.visibility = 'hidden';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

// Main component
export default function CompanyIssueTracker() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('all');
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const [issueHistories, setIssueHistories] = useState({});
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  
  // Get company info from localStorage
  const companyId = JSON.parse(localStorage.getItem("user"))?.user?.companyId;
  const userData = JSON.parse(localStorage.getItem("user") || '{}');
  const companyUser = userData?.user || {};

  // Show toast message function
  const showToastMessage = (message, type = "info") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'info' });
    }, 3000);
  };

  // Export Excel function
  const handleExportExcel = async (project) => {
    try {
      setLoading(true);
      showToastMessage('Preparing Excel export...', 'info');
      
      const response = await fetch('http://103.151.107.115:5000/customer/issue/allIssue');
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      
      // Filter issues for the selected project
      const projectIssues = data.issues?.filter(issue => {
        return issue.projectId === project.id || 
               (issue.project && issue.project.id === project.id) || 
               (issue.Project && issue.Project.id === project.id);
      }) || [];
      
      if (projectIssues.length === 0) {
        showToastMessage('No issues found for this project', 'info');
        return;
      }
      
      exportToExcel(projectIssues, project.name);
      showToastMessage(`Excel file downloaded successfully! (${projectIssues.length} issues)`, 'success');
      
    } catch (error) {
      console.error('Error exporting to Excel:', error);
      showToastMessage(`Error exporting to Excel: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Fetch issue history for a specific issue
  const fetchIssueHistory = async (issueId) => {
    try {
      const response = await fetch(`http://103.151.107.115:5000/customer/issue/${issueId}/history`);
      console.log("Fetching history for issueId:", issueId);
      
      if (!response.ok) {
        throw new Error(`Failed to fetch history: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("Fetched issue history:", data);
      
      // Update the histories state with the fetched data
      setIssueHistories(prev => ({
        ...prev,
        [issueId]: Array.isArray(data.history) ? data.history : []
      }));
    } catch (error) {
      console.error('Error fetching issue history:', error);
      showToastMessage(`Error loading history: ${error.message}`, "error");
    }
  };

  // Handle status update
  const handleStatusChange = async (issueId, newStatus) => {
    if (statusUpdateLoading) return;
    
    console.log(`Updating issue #${issueId} status to: ${newStatus}`);
    setStatusUpdateLoading(true);
    
    try {
      const response = await fetch(`http://103.151.107.115:5000/customer/issue/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status: newStatus,
          updatedBy: `${companyUser?.firstName || ''} ${companyUser?.lastName || ''}`.trim() || 'Company User'
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to update status: ${response.status}`);
      }
      
      // Update the issue in local state immediately for better UX
      setIssues(prevIssues => 
        prevIssues.map(issue => 
          issue.id === issueId ? { ...issue, status: newStatus } : issue
        )
      );
      
      // Refresh the issue history
      await fetchIssueHistory(issueId);
      
      showToastMessage(`Issue #${issueId} status updated to ${newStatus}`, "success");
    } catch (error) {
      console.error('Error updating issue status:', error);
      showToastMessage(`Error updating status: ${error.message}`, "error");
    } finally {
      setStatusUpdateLoading(false);
    }
  };

  // Fetch all issues for company
  const fetchAllIssues = async () => {
    if (!companyId) return;
    
    try {
      setLoading(true);
      const response = await fetch(`http://103.151.107.115:5000/company/${companyId}/issues`);
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("All issues from API:", data.issues);
      
      setIssues(Array.isArray(data.issues) ? data.issues : []);
    } catch (error) {
      console.error('Error fetching issues:', error);
      showToastMessage(`Error fetching issues: ${error.message}`, "error");
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch issues for a specific project
  const fetchIssuesForProject = async (projectId) => {
    if (!projectId) return;
    
    try {
      setLoading(true);
      const response = await fetch('http://103.151.107.115:5000/customer/issue/allIssue');
      
      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }
      
      const data = await response.json();
      console.log("All issues from API:", data.issues);
      
      // Filter issues for the selected project
      const filteredIssues = data.issues?.filter(issue => {
        return issue.projectId === projectId || 
               (issue.project && issue.project.id === projectId) || 
               (issue.Project && issue.Project.id === projectId);
      }) || [];
      
      // Map the data to ensure correct field names
      const mappedIssues = filteredIssues.map(issue => ({
        ...issue,
        assignee: issue.assignedTo || issue.assignee || issue.Employee?.firstName + ' ' + issue.Employee?.lastName || null,
        customer: issue.customerName || issue.customer || issue.Customer?.name || issue.Customer?.firstName + ' ' + issue.Customer?.lastName || null,
        created: issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : issue.created,
        projectName: issue.Project?.name || issue.project?.name || issue.projectName,
        moduleName: issue.Module?.name || issue.module?.name || issue.moduleName
      }));
      
      console.log("Mapped issues for this project:", mappedIssues);
      setIssues(mappedIssues);
    } catch (error) {
      console.error('Error fetching issues:', error);
      showToastMessage(`Error fetching issues: ${error.message}`, "error");
      setIssues([]);
    } finally {
      setLoading(false);
    }
  };

  // Fetch projects on component mount
  useEffect(() => {
    const fetchProjects = async () => {
      if (!companyId) {
        console.warn("Company ID not found in user data");
        setLoading(false);
        return;
      }

      try {
        setLoading(true);
        const response = await fetch(`http://103.151.107.115:5000/company/getproject?companyId=${companyId}`);
        console.log("Fetching projects for companyId:", companyId);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `Error: ${response.status}`);
        }

        const data = await response.json();
        if (Array.isArray(data.projects)) {
          setProjects(data.projects);
        } else {
          console.warn("Projects data is not an array:", data);
          setProjects([]);
        }
      } catch (error) {
        console.error('Error fetching projects:', error);
        showToastMessage(`Error fetching projects: ${error.message}`, "error");
        setProjects([]);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, [companyId]);

  // When a project is selected, fetch issues for that project
  useEffect(() => {
    if (selectedProject) {
      fetchIssuesForProject(selectedProject.id);
    }
  }, [selectedProject]);

  // Filter issues based on active tab and search query
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.id?.toString().includes(searchQuery);
    
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'open' && issue.status === 'Open') ||
                      (activeTab === 'in-progress' && issue.status === 'In Progress') ||
                      (activeTab === 'completed' && ['Resolved', 'Completed'].includes(issue.status));
    
    return matchesSearch && matchesTab;
  });

  // Get tab counts
  const getTabCounts = () => {
    return {
      all: issues.length,
      open: issues.filter(issue => issue.status === 'Open').length,
      inProgress: issues.filter(issue => issue.status === 'In Progress').length,
      completed: issues.filter(issue => ['Resolved', 'Completed'].includes(issue.status)).length
    };
  };

  // Continuing from the loading section...
  
  const tabCounts = getTabCounts();

  // Handle comment addition
  const handleCommentAdded = async (issueId, commentText) => {
    setIsCommentSubmitting(true);
    try {
      const response = await fetch(`http://103.151.107.115:5000/customer/issue/${issueId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment: commentText,
          createdBy: `${companyUser?.firstName || ''} ${companyUser?.lastName || ''}`.trim() || 'Company User',
          type: 'comment'
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add comment');
      }

      // Refresh the issue history to show the new comment
      await fetchIssueHistory(issueId);
      showToastMessage('Comment added successfully', 'success');
    } catch (error) {
      console.error('Error adding comment:', error);
      showToastMessage(`Error adding comment: ${error.message}`, 'error');
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  if (loading && !selectedProject && projects.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading projects...</p>
        </div>
      </div>
    );
  }

  // If no project is selected, show project selection screen
  if (!selectedProject) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          {/* Header */}
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">Issue Tracker</h1>
            <p className="text-gray-600">Select a project to view and manage issues</p>
          </div>

          {/* Projects Grid */}
          {loading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading projects...</span>
            </div>
          ) : projects.length === 0 ? (
            <div className="text-center py-12">
              <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Found</h3>
              <p className="text-gray-600">No projects are available for your company.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => setSelectedProject(project)}
                  onExportExcel={handleExportExcel}
                />
              ))}
            </div>
          )}
        </div>

        {/* Toast */}
        {toast.show && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast({ show: false, message: '', type: 'info' })}
          />
        )}
      </div>
    );
  }

  // Main issues view for selected project
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center">
            <button
              onClick={() => setSelectedProject(null)}
              className="mr-4 p-2 rounded-full hover:bg-gray-200 text-gray-600"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">{selectedProject.name}</h1>
              <p className="text-gray-600">Issue Management</p>
            </div>
          </div>
          <div className="flex items-center space-x-3">
            <button
              onClick={() => handleExportExcel(selectedProject)}
              disabled={loading}
              className="bg-green-600 text-white px-4 py-2 rounded-lg hover:bg-green-700 transition-colors inline-flex items-center disabled:opacity-50"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </button>
            {/* <button className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center">
              <Plus className="w-4 h-4 mr-2" />
              New Issue
            </button> */}
          </div>
        </div>

        {/* Search and Filters */}
        <div className="flex flex-col sm:flex-row gap-4 mb-6">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <input
              type="text"
              placeholder="Search issues..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
          </div>
          <button className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 inline-flex items-center">
            <Filter className="w-4 h-4 mr-2" />
            Filters
          </button>
        </div>

        {/* Status Tabs */}
        <div className="border-b border-gray-200 mb-6">
          <nav className="-mb-px flex space-x-8">
            {[
              { key: 'all', label: 'All Issues', count: tabCounts.all },
              { key: 'open', label: 'Open', count: tabCounts.open },
              { key: 'in-progress', label: 'In Progress', count: tabCounts.inProgress },
              { key: 'completed', label: 'Completed', count: tabCounts.completed }
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`whitespace-nowrap py-2 px-1 border-b-2 font-medium text-sm ${
                  activeTab === tab.key
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                {tab.label}
                <span className="ml-2 bg-gray-100 text-gray-900 py-0.5 px-2.5 rounded-full text-xs">
                  {tab.count}
                </span>
              </button>
            ))}
          </nav>
        </div>

        {/* Issues List */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Loading issues...</span>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Issues Found</h3>
            <p className="text-gray-600">
              {searchQuery ? 'No issues match your search criteria.' : 'No issues have been created for this project yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredIssues.map((issue) => (
              <IssueItem
                key={issue.id}
                {...issue}
                onStatusChange={handleStatusChange}
                onViewHistory={fetchIssueHistory}
                histories={issueHistories}
                onCommentAdded={handleCommentAdded}
                isCommentSubmitting={isCommentSubmitting}
              />
            ))}
          </div>
        )}
      </div>

      {/* Toast */}
      {toast.show && (
        <Toast
          message={toast.message}
          type={toast.type}
          onClose={() => setToast({ show: false, message: '', type: 'info' })}
        />
      )}
    </div>
  );
}