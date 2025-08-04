import React, { useState, useEffect, useRef } from 'react';
import * as XLSX from 'xlsx';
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
  Edit,
  ClipboardList,
  ChevronDown,
  ChevronUp,
  History,
  MessageCircle,
  Send,
  X,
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

// Status Description Modal Component
const StatusDescriptionModal = ({ 
  isOpen, 
  onClose, 
  currentStatus, 
  newStatus, 
  onConfirm, 
  isSubmitting 
}) => {
  const [description, setDescription] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!description.trim()) {
      setError('Description is required when changing the status.');
      return;
    }
    setError('');
    onConfirm(description.trim());
  };

  const handleClose = () => {
    setDescription('');
    setError('');
    onClose();
  };

  useEffect(() => {
    if (isOpen) {
      setDescription('');
      setError('');
    }
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold text-gray-900">
              Change Status
            </h3>
            <button
              onClick={handleClose}
              className="text-gray-400 hover:text-gray-600"
              disabled={isSubmitting}
            >
              <X className="w-5 h-5" />
            </button>
          </div>
          
          <div className="mb-4">
            <div className="flex items-center space-x-3 mb-3">
              <span className="text-sm text-gray-600">From:</span>
              <IssueStatusBadge status={currentStatus} />
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-sm text-gray-600">To:</span>
              <IssueStatusBadge status={newStatus} />
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Description *
              </label>
              <textarea
                value={description}
                onChange={(e) => {
                  setDescription(e.target.value);
                  if (error) setError('');
                }}
                placeholder="Please describe the reason for this status change..."
                rows="4"
                className={`w-full px-3 py-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 ${
                  error ? 'border-red-300' : 'border-gray-300'
                }`}
                disabled={isSubmitting}
              />
              {error && (
                <p className="mt-1 text-sm text-red-600">{error}</p>
              )}
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={handleClose}
                className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 flex items-center"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>
                    Updating...
                  </>
                ) : (
                  'Update Status'
                )}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

// Status Edit Dropdown Component
const StatusEditDropdown = ({ currentStatus, onStatusChange, isOpen, toggleDropdown }) => {
  const statusOptions = [ 'Pending with Employee', 'On Hold',  'Completed'];
  const dropdownRef = useRef(null);
  
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        if (isOpen) toggleDropdown(event);
      }
    };
    
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen, toggleDropdown]);

  return (
    <div className="relative" ref={dropdownRef}>
      <button 
        onClick={toggleDropdown}
        className="p-1 rounded-full hover:bg-gray-100 text-gray-500 flex items-center"
        aria-label="Change status"
      >
        <Edit className="w-4 h-4" />
      </button>
      
      {isOpen && (
        <div className="absolute top-full right-0 mt-2 w-48 bg-white rounded-md shadow-lg z-50 border border-gray-200">
          <div className="py-1 max-h-60 overflow-y-auto">
            <div className="px-4 py-2 text-xs font-medium text-gray-500 border-b border-gray-100">
              Change Status
            </div>
           {statusOptions.map(status => {
  const isSelectable = status === 'On Hold' || status === 'Completed' || status === 'Pending with Employee';
  return (
    <button
      key={status}
      onClick={() => {
        if (isSelectable) {
          onStatusChange(status);
          toggleDropdown();
        }
      }}
      className={`block w-full text-left px-4 py-2 text-sm ${
        isSelectable 
          ? 'hover:bg-gray-100 cursor-pointer' 
          : 'cursor-not-allowed text-gray-400 bg-gray-50'
      } ${status === currentStatus ? 'bg-gray-50 font-medium' : ''}`}
      disabled={!isSelectable}
    >
      {status}
    </button>
  );
})}
          </div>
        </div>
      )}
    </div>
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

// Issue History Component with Comments
const IssueHistoryTimeline = ({ history, issueId, onCommentAdded, isCommentSubmitting }) => {
  if (!history || history.length === 0) {
    return (
      <div className="space-y-4">
        <div className="text-center py-6 text-gray-500">
          No history records available
        </div>
      </div>
    );
  }

  const customerInfoData = JSON.parse(localStorage.getItem("customerInfo") || '{}');
  const customerName = customerInfoData?.name || 'Customer';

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
                  {record.createdBy || customerName || 'System'}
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
    </div>
  );
};

// Issue Item Component
const IssueItem = ({ id, title, status, priority, assignee, created, dueDate, moduleName, onStatusChange, onViewHistory, histories, onCommentAdded, isCommentSubmitting,ticketId ,description}) => {
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const toggleStatusDropdown = (e) => {
    if (e) e.stopPropagation();
    setIsStatusDropdownOpen(!isStatusDropdownOpen);
  };
  
  const handleStatusChange = (newStatus) => {
    onStatusChange(id, newStatus, status);
  };

  return (
    <div className="bg-white border border-gray-100 rounded-lg shadow-sm hover:shadow-md transition-shadow duration-200">
      <div className="p-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-sm font-medium text-gray-500">Issue #{id}</span>
          <span className="text-sm font-medium text-gray-500">Ticket No - {ticketId}</span>
          <div className="flex items-center space-x-2">
            <IssueStatusBadge status={status} />
            <IssuePriorityBadge priority={priority} />
            
            <StatusEditDropdown
              currentStatus={status}
              onStatusChange={handleStatusChange}
              isOpen={isStatusDropdownOpen}
              toggleDropdown={toggleStatusDropdown}
            />
            
            <button className="p-1 rounded-full hover:bg-gray-100 text-gray-500">
              <MoreHorizontal className="w-4 h-4" />
            </button>
          </div>
        </div>
        
        <h3 className="text-lg font-semibold mb-3 text-gray-800">Title: {title}</h3>
        <h4 className="text-lg font-semibold mb-3 text-gray-800">Description: {description}</h4>
        
        <div className="flex flex-wrap justify-between text-sm">
          <div className="flex items-center text-gray-600 mb-2 mr-4">
            <User className="w-4 h-4 mr-1" />
            <span>{assignee || 'Unassigned'}</span>
          </div>
          
          {moduleName && (
            <div className="flex items-center text-gray-600 mb-2 mr-4">
              <Layers className="w-4 h-4 mr-1" />
              <span>{moduleName}</span>
            </div>
          )}
          
          <div className="flex items-center space-x-4">
            {created && (
              <div className="flex items-center text-gray-600 mb-2">
                <Clock className="w-4 h-4 mr-1" />
                <span>{created}</span>
              </div>
            )}
            
            {dueDate && (
              <div className="flex items-center text-gray-600 mb-2">
                <Calendar className="w-4 h-4 mr-1" />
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
const ProjectCard = ({ project, onClick }) => {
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
        <span className="bg-blue-50 text-blue-700 px-2 py-1 rounded-full text-xs">View Issues</span>
      </div>
    </div>
  );
};

// Main component
export default function CustomerIssueTracker() {
  const [projects, setProjects] = useState([]);
  const [selectedProject, setSelectedProject] = useState(null);
  const [modules, setModules] = useState([]);
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [moduleLoading, setModuleLoading] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [showNewIssueForm, setShowNewIssueForm] = useState(false);
  const [activeTab, setActiveTab] = useState('all');
  const [toast, setToast] = useState({ show: false, message: '', type: 'info' });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusUpdateLoading, setStatusUpdateLoading] = useState(false);
  const [issueHistories, setIssueHistories] = useState({});
  const [isCommentSubmitting, setIsCommentSubmitting] = useState(false);
  
  // Status modal state
  const [statusModal, setStatusModal] = useState({
    isOpen: false,
    issueId: null,
    currentStatus: '',
    newStatus: ''
  });
  
  // Get customer info from in-memory storage
  const customerInfoData = JSON.parse(localStorage.getItem("customerInfo") || '{}');
  const companyId = customerInfoData?.companyId;
  const customerId = customerInfoData?.id;
  
  // Form state
  const [newIssue, setNewIssue] = useState({
    title: '',
    description: '',
    status: 'Pending with Employee',
    priority: 'Medium',
    dueDate: '',
    projectId: '',
    moduleId: '',
    customerId: customerId || '',
    assignedTo: '',
    companyId: companyId || ''
  });

  // Show toast message function
  const showToastMessage = (message, type = "info") => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'info' });
    }, 3000);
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

  // Handle status change - now opens modal
  const handleStatusChange = async (issueId, newStatus, currentStatus) => {
    console.log(`Attempting to change issue #${issueId} status from ${currentStatus} to: ${newStatus}`);
    
    setStatusModal({
      isOpen: true,
      issueId,
      currentStatus,
      newStatus
    });
  };

  // Handle status update confirmation from modal
  const handleStatusUpdateConfirm = async (description) => {
    const { issueId, newStatus } = statusModal;
    
    if (statusUpdateLoading) return;
    
    console.log(`Updating issue #${issueId} status to: ${newStatus} with description: ${description}`);
    setStatusUpdateLoading(true);
    
    try {
      const response = await fetch(`http://103.151.107.115:5000/customer/issue/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status: newStatus,
          description: description,
          updatedBy: customerInfoData?.firstName + ' ' + customerInfoData?.lastName || 'Customer'
        }),
      });
      
      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to update status: ${response.status}`);
      }

       const responseData = await response.json();
      console.log('Status update response:', responseData);
      
      // Update the issue in local state immediately for better UX
     setIssues(prevIssues => 
        prevIssues.map(issue => 
          issue.id === issueId ? { 
            ...issue, 
            status: newStatus,
            ...(newStatus === 'Completed' )
          } : issue
        )
      );
      // Close modal
      setStatusModal({
        isOpen: false,
        issueId: null,
        currentStatus: '',
        newStatus: ''
      });
      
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

  // Handle modal close
  const handleStatusModalClose = () => {
    setStatusModal({
      isOpen: false,
      issueId: null,
      currentStatus: '',
      newStatus: ''
    });
  };

  // Dedicated function to fetch modules for a project
  const fetchModules = async (projectId) => {
    if (!projectId) return;
    
    setModuleLoading(true);
    try {
      console.log("Fetching modules for projectId:", projectId);
      
      const response = await fetch(`http://103.151.107.115:5000/company/getModule/${projectId}`);
      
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
      showToastMessage(`Error fetching modules: ${err.message}`, "error");
      setModules([]);
    } finally {
      setModuleLoading(false);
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
      
      console.log("Filtered issues for this project:", filteredIssues);
      setIssues(filteredIssues);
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
      try {
        setLoading(true);
        const customerInfoData = JSON.parse(localStorage.getItem("customerInfo") || '{}');
        const customerId = customerInfoData?.id; 

        if (!customerId) {
          console.warn("Customer ID not found in user data");
          setLoading(false);
          return;
        }

        const response = await fetch(`http://103.151.107.115:5000/customer/${customerId}/projects`);
        console.log("Fetching projects for customerId:", customerId);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `Error: ${response.status}`);
        }

        const data = await response.json();
        if (Array.isArray(data.assignedProjects)) {
          setProjects(data.assignedProjects);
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

    const fetchEmployees = async () => {
      try {
        const customerInfoData = JSON.parse(localStorage.getItem("customerInfo") || '{}');
        const companyId = customerInfoData?.companyId;

        if (!companyId) {
          console.warn("Company ID not found in user data");
          return;
        }

        const response = await fetch(`http://103.151.107.115:5000/emp/allEmp/${companyId}`);

        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.message || `Error: ${response.status}`);
        }

        const data = await response.json();
        setEmployees(Array.isArray(data.employees) ? data.employees : []);
      } catch (error) {
        console.error('Error fetching employees:', error);
        showToastMessage(`Error fetching employees: ${error.message}`, "error");
        setEmployees([]);
      }
    };

    fetchProjects();
    fetchEmployees();
  }, []);

  // When a project is selected, fetch both modules and issues
  useEffect(() => {
    if (selectedProject) {
      fetchModules(selectedProject.id);
      fetchIssuesForProject(selectedProject.id);
      setNewIssue(prev => ({ ...prev, projectId: selectedProject.id }));
    }
  }, [selectedProject]);

  // Handle module selection to display assigned employee information
  const [selectedModule, setSelectedModule] = useState(null);
  
  const handleModuleChange = (e) => {
    const moduleId = e.target.value;
    setNewIssue({...newIssue, moduleId});
    
    // Find the selected module to get assignee info
    if (moduleId) {
      const module = modules.find(m => m.id === parseInt(moduleId));
      setSelectedModule(module);
      if (module && module.assignedTo) {
        setNewIssue(prev => ({...prev, assignedTo: module.assignedTo}));
      }
    } else {
      setSelectedModule(null);
      setNewIssue(prev => ({...prev, assignedTo: ''}));
    }
  };

  // Handle form submission for new issue
  const handleSubmitNewIssue= async (e) => {
    e.preventDefault();

    // Get the selected module
    const module = modules.find(m => String(m.id) === String(newIssue.moduleId));
    
    // Determine the assigned employee ID - try different possible structures
    const employeeId = module?.employeeId || module?.employee?.id || '';

    const issueToSend = {
      ...newIssue,
      assignedTo: employeeId, // Use the correct assigned employee ID
      updatedBy: customerInfoData?.firstName + ' ' + customerInfoData?.lastName || 'Customer'
    };

    try {
      const response = await fetch('http://103.151.107.115:5000/customer/issue/createIssue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          },
           body: JSON.stringify(issueToSend),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to create issue');
      }

      const result = await response.json();
      console.log('Issue created successfully:', result);
      
      showToastMessage('Issue created successfully!', 'success');
      setShowNewIssueForm(false);
      
      // Reset form
      setNewIssue({
        title: '',
        description: '',
        status: 'Open',
        priority: 'Medium',
        dueDate: '',
        projectId: selectedProject?.id || '',
        moduleId: '',
        customerId: customerId || '',
        assignedTo: '',
        companyId: companyId || ''
      });
      
      // Refresh issues list
      if (selectedProject) {
        await fetchIssuesForProject(selectedProject.id);
      }
    } catch (error) {
      console.error('Error creating issue:', error);
      showToastMessage(`Error creating issue: ${error.message}`, 'error');
    }
  };

  // Filter issues based on active tab and search query
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.id?.toString().includes(searchQuery);
    
    const matchesTab = activeTab === 'all' || 
                      (activeTab === 'open' && ['Open', 'In Progress', 'Under Review'].includes(issue.status)) ||
                      (activeTab === 'closed' && ['Resolved', 'Completed'].includes(issue.status)) ||
                      (activeTab === 'pending' && issue.status === 'Pending with Employee');
    
    return matchesSearch && matchesTab;
  });

   // Handle Excel export
  const handleExportExcel = () => {
    if (issues.length === 0) {
      showToastMessage('No issues to export', 'error');
      return;
    }

    // Format data for Excel export
    const exportData = issues.map(issue => ({
      'Issue ID': issue.id,
      'Ticket No': issue.issueId,
      'Title': issue.title,
      'Description': issue.description,
      'Status': issue.status,
      'Priority': issue.priority,
      'Assigned To': issue.Employee?.firstName || issue.assignedTo || 'Unassigned',
      'Module': issue.Module?.name || issue.moduleName || 'N/A',
      'Created Date': issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : '',
      'Due Date': issue.dueDate ? new Date(issue.dueDate).toLocaleDateString() : 'Not Set',
      'Project': selectedProject?.name || 'N/A'
    }));

    // Create workbook and worksheet
    const workbook = XLSX.utils.book_new();
    const worksheet = XLSX.utils.json_to_sheet(exportData);

    // Auto-size columns
    const columnWidths = [
      { wch: 10 }, // Issue ID
      { wch: 15 }, // Ticket No
      { wch: 30 }, // Title
      { wch: 50 }, // Description
      { wch: 15 }, // Status
      { wch: 10 }, // Priority
      { wch: 20 }, // Assigned To
      { wch: 20 }, // Module
      { wch: 15 }, // Created Date
      { wch: 15 }, // Due Date
      { wch: 20 }  // Project
    ];
    worksheet['!cols'] = columnWidths;

    // Add worksheet to workbook
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Issues');

    // Generate filename with current date
    const currentDate = new Date().toISOString().split('T')[0];
    const filename = `${selectedProject?.name || 'Project'}_Issues_${currentDate}.xlsx`;

    // Download file
    XLSX.writeFile(workbook, filename);
    
    showToastMessage(`Exported ${issues.length} issues to Excel`, 'success');
  };


  // Handle comment submission
  

  // Comment Form Component
  const CommentForm = ({ issueId, onSubmit, isSubmitting }) => {
    const [comment, setComment] = useState('');

    const handleSubmit = (e) => {
      if (comment.trim()) {
        onSubmit(issueId, comment);
        setComment('');
      }
    };

    return (
      <div className="mt-4 border-t border-gray-200 pt-4">
        <div className="flex items-start space-x-3">
          <div className="flex-shrink-0">
            <div className="w-8 h-8 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-4 h-4 text-blue-600" />
            </div>
          </div>
          <div className="flex-grow">
            <textarea
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Add a comment..."
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 resize-none"
              rows="3"
              disabled={isSubmitting}
            />
            <div className="mt-2 flex justify-end">
              <button
                type="button"
                onClick={handleSubmit}
                disabled={!comment.trim() || isSubmitting}
                className="inline-flex items-center px-3 py-1 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-1"></div>
                    Adding...
                  </>
                ) : (
                  <>
                    <Send className="w-3 h-3 mr-1" />
                    Comment
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Enhanced Issue History Timeline with Comment Form
  const EnhancedIssueHistoryTimeline = ({ history, issueId, onCommentAdded, isCommentSubmitting }) => {
    return (
      <div className="space-y-4">
        <IssueHistoryTimeline 
          history={history} 
          issueId={issueId}
          onCommentAdded={onCommentAdded}
          isCommentSubmitting={isCommentSubmitting}
        />
       
      </div>
    );
  };

  // Loading state
  if (loading && !selectedProject) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your projects...</p>
        </div>
      </div>
    );
  }

  // Project selection view
  if (!selectedProject) {
    return (
      <div className="min-h-screen bg-gray-50">
        <div className="bg-white border-b border-gray-200 px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Issue Tracker</h1>
              <p className="text-gray-600 mt-1">Select a project to view and manage issues</p>
            </div>
          </div>
        </div>

        <div className="p-6">
          {projects.length === 0 ? (
            <div className="text-center py-12">
              <Folder className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No Projects Assigned</h3>
              <p className="text-gray-600">You don't have any projects assigned to you yet.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {projects.map(project => (
                <ProjectCard 
                  key={project.id} 
                  project={project} 
                  onClick={() => setSelectedProject(project)}
                />
              ))}
            </div>
          )}
        </div>
      </div>
    );
  }

  // Main issue tracking view
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center">
            <button
              onClick={() => setSelectedProject(null)}
              className="mr-4 p-2 rounded-full hover:bg-gray-100"
            >
              <ChevronLeft className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-2xl font-bold text-gray-900">{selectedProject.name}</h1>
              <p className="text-gray-600 mt-1">Manage your project issues</p>
            </div>
          </div>
         <div className="flex items-center space-x-3">
            <button
              onClick={handleExportExcel}
              className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 flex items-center"
            >
              <Download className="w-4 h-4 mr-2" />
              Export Excel
            </button>
            <button
              onClick={() => setShowNewIssueForm(true)}
              className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 flex items-center"
            >
              <Plus className="w-4 h-4 mr-2" />
              New Issue
            </button>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center space-y-3 sm:space-y-0">
          <div className="flex space-x-1">
            {[
              { key: 'all', label: 'All Issues' },
              { key: 'open', label: 'Open' },
              { key: 'pending', label: 'Pending' },
              { key: 'closed', label: 'Closed' }
            ].map(tab => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-3 py-2 text-sm font-medium rounded-md ${
                  activeTab === tab.key
                    ? 'bg-blue-100 text-blue-700'
                    : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search issues..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
              />
            </div>
            <button className="p-2 border border-gray-300 rounded-md hover:bg-gray-50">
              <Filter className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Issues List */}
      <div className="p-6">
        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
            <p className="text-gray-600">Loading issues...</p>
          </div>
        ) : filteredIssues.length === 0 ? (
          <div className="text-center py-12">
            <ClipboardList className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No Issues Found</h3>
            <p className="text-gray-600 mb-4">
              {searchQuery ? 'No issues match your search criteria.' : 'No issues have been created for this project yet.'}
            </p>
            {!searchQuery && (
              <button
                onClick={() => setShowNewIssueForm(true)}
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Create First Issue
              </button>
            )}
          </div>
        ) : (
          <div className="grid gap-6">
            {filteredIssues.map(issue => (
              <IssueItem
                key={issue.id}
                id={issue.id}
                description={issue.description}                
                ticketId={issue.issueId}
                title={issue.title}
                status={issue.status}
                priority={issue.priority}
                assignee={issue.Employee?.firstName || issue.assignedTo}
                created={issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : ''}
                dueDate={issue.dueDate ? new Date(issue.dueDate).toLocaleDateString() : ''}
                moduleName={issue.Module?.name || issue.moduleName}
                onStatusChange={handleStatusChange}
                onViewHistory={fetchIssueHistory}
                histories={issueHistories}
                isCommentSubmitting={isCommentSubmitting}
              />
            ))}
          </div>
        )}
      </div>

      {/* New Issue Modal */}
      {showNewIssueForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-semibold text-gray-900">Create New Issue</h2>
                <button
                  onClick={() => setShowNewIssueForm(false)}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Title *
                  </label>
                  <input
                    type="text"
                    value={newIssue.title}
                    onChange={(e) => setNewIssue({...newIssue, title: e.target.value})}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Description *
                  </label>
                  <textarea
                    value={newIssue.description}
                    onChange={(e) => setNewIssue({...newIssue, description: e.target.value})}
                    rows="4"
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Priority
                    </label>
                    <select
                      value={newIssue.priority}
                      onChange={(e) => setNewIssue({...newIssue, priority: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                    </select>
                  </div>

                  {/* <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Due Date
                    </label>
                    <input
                      type="date"
                      value={newIssue.dueDate}
                      onChange={(e) => setNewIssue({...newIssue, dueDate: e.target.value})}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div> */}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Module
                  </label>
                  <select
                    value={newIssue.moduleId}
                    onChange={handleModuleChange}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    disabled={moduleLoading}
                  >
                    <option value="">Select Module (Optional)</option>
                    {modules.map(module => (
                      <option key={module.id} value={module.id}>
                        {module.name}
                      </option>
                    ))}
                  </select>
                  {moduleLoading && (
                    <p className="text-sm text-gray-500 mt-1">Loading modules...</p>
                  )}
                </div>

                {selectedModule && (
                  <div className="p-3 bg-blue-50 rounded-md">
                    <p className="text-sm font-medium text-blue-900">Module Info:</p>
                    <p className="text-sm text-blue-700">
                     
 <strong>Assigned to:</strong> {selectedModule.employee?.firstName} {selectedModule.employee?.lastName}
                    </p>
                  </div>
                )}

                <div className="flex justify-end space-x-3 pt-4">
                  <button
                    type="button"
                    onClick={() => setShowNewIssueForm(false)}
                    className="px-4 py-2 text-gray-700 border border-gray-300 rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={handleSubmitNewIssue}
                    className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
                  >
                    Create Issue
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Status Update Modal */}
      <StatusDescriptionModal
        isOpen={statusModal.isOpen}
        onClose={handleStatusModalClose}
        currentStatus={statusModal.currentStatus}
        newStatus={statusModal.newStatus}
        onConfirm={handleStatusUpdateConfirm}
        isSubmitting={statusUpdateLoading}
      />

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