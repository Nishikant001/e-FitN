import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  Modal,
  Alert,
  FlatList,
  StyleSheet,
  ActivityIndicator,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Platform
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import * as FileSystem from 'expo-file-system';
import * as Sharing from 'expo-sharing';
import { Ionicons } from '@expo/vector-icons';

const { width } = Dimensions.get('window');

// Icon mapping for React Native
const iconMap = {
  ChevronLeft: 'chevron-back',
  Plus: 'add',
  Search: 'search',
  Calendar: 'calendar',
  MoreHorizontal: 'ellipsis-horizontal',
  Filter: 'filter',
  CheckCircle: 'checkmark-circle',
  Clock: 'time',
  ArrowUpCircle: 'arrow-up-circle',
  User: 'person',
  Layers: 'layers',
  AlertCircle: 'alert-circle',
  Folder: 'folder',
  Edit: 'create',
  ClipboardList: 'clipboard',
  ChevronDown: 'chevron-down',
  ChevronUp: 'chevron-up',
  History: 'time-outline',
  MessageCircle: 'chatbubble',
  Send: 'send',
  X: 'close',
  Download: 'download'
};

// Status Badge Component
const IssueStatusBadge = ({ status }) => {
  const getStatusStyles = () => {
    switch (status) {
      case 'Open':
        return { backgroundColor: '#dbeafe', color: '#1d4ed8', borderColor: '#bfdbfe' };
      case 'In Progress':
        return { backgroundColor: '#fef3c7', color: '#d97706', borderColor: '#fde68a' };
      case 'Under Review':
        return { backgroundColor: '#e9d5ff', color: '#7c3aed', borderColor: '#c4b5fd' };
      case 'Resolved':
        return { backgroundColor: '#dcfce7', color: '#16a34a', borderColor: '#bbf7d0' };
      case 'Completed':
        return { backgroundColor: '#dcfce7', color: '#16a34a', borderColor: '#bbf7d0' };
      case 'Pending with Employee':
        return { backgroundColor: '#fed7aa', color: '#ea580c', borderColor: '#fdba74' };
      case 'On Hold':
        return { backgroundColor: '#f3f4f6', color: '#374151', borderColor: '#d1d5db' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#374151', borderColor: '#d1d5db' };
    }
  };

  const getStatusIcon = () => {
    switch (status) {
      case 'Open':
        return 'alert-circle';
      case 'In Progress':
        return 'time';
      case 'Under Review':
        return 'arrow-up-circle';
      case 'Resolved':
      case 'Completed':
        return 'checkmark-circle';
      default:
        return null;
    }
  };

  const styles = getStatusStyles();
  const iconName = getStatusIcon();

  return (
    <View style={[statusBadgeStyles.container, { backgroundColor: styles.backgroundColor, borderColor: styles.borderColor }]}>
      {iconName && (
        <Ionicons name={iconName} size={12} color={styles.color} style={statusBadgeStyles.icon} />
      )}
      <Text style={[statusBadgeStyles.text, { color: styles.color }]}>{status}</Text>
    </View>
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

  const handleSubmit = () => {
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

  return (
    <Modal
      visible={isOpen}
      transparent={true}
      animationType="slide"
      onRequestClose={handleClose}
    >
      <View style={modalStyles.overlay}>
        <View style={modalStyles.container}>
          <View style={modalStyles.header}>
            <Text style={modalStyles.title}>Change Status</Text>
            <TouchableOpacity onPress={handleClose} disabled={isSubmitting}>
              <Ionicons name="close" size={24} color="#9ca3af" />
            </TouchableOpacity>
          </View>
          
          <View style={modalStyles.statusContainer}>
            <View style={modalStyles.statusRow}>
              <Text style={modalStyles.statusLabel}>From:</Text>
              <IssueStatusBadge status={currentStatus} />
            </View>
            <View style={modalStyles.statusRow}>
              <Text style={modalStyles.statusLabel}>To:</Text>
              <IssueStatusBadge status={newStatus} />
            </View>
          </View>

          <View style={modalStyles.inputContainer}>
            <Text style={modalStyles.inputLabel}>Description *</Text>
            <TextInput
              value={description}
              onChangeText={(text) => {
                setDescription(text);
                if (error) setError('');
              }}
              placeholder="Please describe the reason for this status change..."
              multiline
              numberOfLines={4}
              style={[modalStyles.textInput, error && modalStyles.textInputError]}
              editable={!isSubmitting}
            />
            {error && (
              <Text style={modalStyles.errorText}>{error}</Text>
            )}
          </View>

          <View style={modalStyles.buttonContainer}>
            <TouchableOpacity
              onPress={handleClose}
              style={[modalStyles.button, modalStyles.cancelButton]}
              disabled={isSubmitting}
            >
              <Text style={modalStyles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={handleSubmit}
              style={[modalStyles.button, modalStyles.confirmButton]}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <View style={modalStyles.loadingContainer}>
                  <ActivityIndicator size="small" color="#ffffff" />
                  <Text style={modalStyles.confirmButtonText}>Updating...</Text>
                </View>
              ) : (
                <Text style={modalStyles.confirmButtonText}>Update Status</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

// Status Edit Dropdown Component
const StatusEditDropdown = ({ currentStatus, onStatusChange, isOpen, toggleDropdown }) => {
  const statusOptions = ['Pending with Employee', 'On Hold', 'Completed'];
  
  return (
    <View style={dropdownStyles.container}>
      <TouchableOpacity onPress={toggleDropdown} style={dropdownStyles.button}>
        <Ionicons name="create" size={16} color="#6b7280" />
      </TouchableOpacity>
      
      {isOpen && (
        <View style={dropdownStyles.dropdown}>
          <Text style={dropdownStyles.header}>Change Status</Text>
          {statusOptions.map(status => {
            const isSelectable = status === 'On Hold' || status === 'Completed' || status === 'Pending with Employee';
            return (
              <TouchableOpacity
                key={status}
                onPress={() => {
                  if (isSelectable) {
                    onStatusChange(status);
                    toggleDropdown();
                  }
                }}
                style={[
                  dropdownStyles.option,
                  !isSelectable && dropdownStyles.optionDisabled,
                  status === currentStatus && dropdownStyles.optionSelected
                ]}
                disabled={!isSelectable}
              >
                <Text style={[
                  dropdownStyles.optionText,
                  !isSelectable && dropdownStyles.optionTextDisabled,
                  status === currentStatus && dropdownStyles.optionTextSelected
                ]}>
                  {status}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      )}
    </View>
  );
};

// Priority Badge Component
const IssuePriorityBadge = ({ priority }) => {
  const getPriorityStyles = () => {
    switch (priority) {
      case 'High':
        return { backgroundColor: '#fef2f2', color: '#dc2626', borderColor: '#fecaca' };
      case 'Medium':
        return { backgroundColor: '#fff7ed', color: '#ea580c', borderColor: '#fed7aa' };
      case 'Low':
        return { backgroundColor: '#f0fdf4', color: '#16a34a', borderColor: '#bbf7d0' };
      default:
        return { backgroundColor: '#f3f4f6', color: '#374151', borderColor: '#d1d5db' };
    }
  };

  const styles = getPriorityStyles();

  return (
    <View style={[priorityBadgeStyles.container, { backgroundColor: styles.backgroundColor, borderColor: styles.borderColor }]}>
      <Text style={[priorityBadgeStyles.text, { color: styles.color }]}>{priority} Priority</Text>
    </View>
  );
};

// Issue History Component
const IssueHistoryTimeline = ({ history, issueId, onCommentAdded, isCommentSubmitting }) => {
  if (!history || history.length === 0) {
    return (
      <View style={historyStyles.noHistoryContainer}>
        <Text style={historyStyles.noHistoryText}>No history records available</Text>
      </View>
    );
  }

  const renderHistoryItem = ({ item, index }) => {
    const customerName = 'Customer'; // This would come from AsyncStorage in real app
    
    return (
      <View style={historyStyles.historyItem}>
        <View style={[
          historyStyles.historyDot,
          item.type === 'comment' ? historyStyles.commentDot : historyStyles.statusDot
        ]}>
          {item.type === 'comment' && (
            <Ionicons name="chatbubble" size={8} color="#16a34a" />
          )}
        </View>
        
        <View style={[
          historyStyles.historyContent,
          item.type === 'comment' ? historyStyles.commentContent : historyStyles.statusContent
        ]}>
          <View style={historyStyles.historyHeader}>
            <Text style={historyStyles.historyUser}>
              {item.createdBy || customerName || 'System'}
            </Text>
            {item.type === 'comment' && (
              <View style={historyStyles.commentBadge}>
                <Ionicons name="chatbubble" size={12} color="#16a34a" />
                <Text style={historyStyles.commentBadgeText}>Comment</Text>
              </View>
            )}
            <Text style={historyStyles.historyTime}>
              {new Date(item.timestamp || item.createdAt).toLocaleString()}
            </Text>
          </View>
          
          {item.type === 'comment' ? (
            <Text style={historyStyles.commentText}>
              {item.comment || item.description}
            </Text>
          ) : (
            <View>
              <View style={historyStyles.statusInfo}>
                {item.status && (
                  <View style={historyStyles.statusInfoItem}>
                    <Text style={historyStyles.statusInfoLabel}>Status:</Text>
                    <IssueStatusBadge status={item.status} />
                  </View>
                )}
                {item.priority && (
                  <View style={historyStyles.statusInfoItem}>
                    <Text style={historyStyles.statusInfoLabel}>Priority:</Text>
                    <IssuePriorityBadge priority={item.priority} />
                  </View>
                )}
              </View>
              {item.description && (
                <View style={historyStyles.descriptionContainer}>
                  <Text style={historyStyles.descriptionLabel}>Description:</Text>
                  <Text style={historyStyles.descriptionText}>{item.description}</Text>
                </View>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  return (
    <FlatList
      data={history}
      renderItem={renderHistoryItem}
      keyExtractor={(item, index) => index.toString()}
      style={historyStyles.container}
    />
  );
};

// Issue Item Component
const IssueItem = ({ 
  id, 
  title, 
  status, 
  priority, 
  assignee, 
  created, 
  dueDate, 
  moduleName, 
  onStatusChange, 
  onViewHistory, 
  histories, 
  onCommentAdded, 
  isCommentSubmitting,
  ticketId,
  description
}) => {
  const [isStatusDropdownOpen, setIsStatusDropdownOpen] = useState(false);
  const [showHistory, setShowHistory] = useState(false);
  
  const toggleStatusDropdown = () => {
    setIsStatusDropdownOpen(!isStatusDropdownOpen);
  };
  
  const handleStatusChange = (newStatus) => {
    onStatusChange(id, newStatus, status);
  };

  const handleViewHistory = () => {
    if (!showHistory) {
      onViewHistory(id);
    }
    setShowHistory(!showHistory);
  };

  return (
    <View style={issueItemStyles.container}>
      <View style={issueItemStyles.header}>
        <Text style={issueItemStyles.issueNumber}>Issue #{id}</Text>
        <Text style={issueItemStyles.ticketNumber}>Ticket No - {ticketId}</Text>
        <View style={issueItemStyles.badgeContainer}>
          <IssueStatusBadge status={status} />
          <IssuePriorityBadge priority={priority} />
          
          <StatusEditDropdown
            currentStatus={status}
            onStatusChange={handleStatusChange}
            isOpen={isStatusDropdownOpen}
            toggleDropdown={toggleStatusDropdown}
          />
          
          <TouchableOpacity style={issueItemStyles.moreButton}>
            <Ionicons name="ellipsis-horizontal" size={16} color="#6b7280" />
          </TouchableOpacity>
        </View>
      </View>
      
      <Text style={issueItemStyles.title}>Title: {title}</Text>
      <Text style={issueItemStyles.description}>Description: {description}</Text>
      
      <View style={issueItemStyles.infoContainer}>
        <View style={issueItemStyles.infoItem}>
          <Ionicons name="person" size={16} color="#6b7280" />
          <Text style={issueItemStyles.infoText}>{assignee || 'Unassigned'}</Text>
        </View>
        
        {moduleName && (
          <View style={issueItemStyles.infoItem}>
            <Ionicons name="layers" size={16} color="#6b7280" />
            <Text style={issueItemStyles.infoText}>{moduleName}</Text>
          </View>
        )}
        
        {created && (
          <View style={issueItemStyles.infoItem}>
            <Ionicons name="time" size={16} color="#6b7280" />
            <Text style={issueItemStyles.infoText}>{created}</Text>
          </View>
        )}
        
        {dueDate && (
          <View style={issueItemStyles.infoItem}>
            <Ionicons name="calendar" size={16} color="#6b7280" />
            <Text style={issueItemStyles.infoText}>{dueDate}</Text>
          </View>
        )}
      </View>
      
      <TouchableOpacity 
        style={issueItemStyles.historyButton}
        onPress={handleViewHistory}
      >
        <View style={issueItemStyles.historyButtonContent}>
          <Ionicons name="time-outline" size={16} color="#2563eb" />
          <Text style={issueItemStyles.historyButtonText}>View History & Comments</Text>
        </View>
        <Ionicons 
          name={showHistory ? "chevron-up" : "chevron-down"} 
          size={16} 
          color="#6b7280" 
        />
      </TouchableOpacity>
      
      {showHistory && (
        <View style={issueItemStyles.historyContainer}>
          <IssueHistoryTimeline 
            history={histories?.[id] || []} 
            issueId={id}
            onCommentAdded={onCommentAdded}
            isCommentSubmitting={isCommentSubmitting}
          />
        </View>
      )}
    </View>
  );
};

// Toast Component
const Toast = ({ message, type, onClose }) => {
  const getToastColor = () => {
    switch (type) {
      case 'success':
        return '#10b981';
      case 'error':
        return '#ef4444';
      default:
        return '#3b82f6';
    }
  };

  return (
    <View style={[toastStyles.container, { backgroundColor: getToastColor() }]}>
      <Text style={toastStyles.text}>{message}</Text>
      <TouchableOpacity onPress={onClose} style={toastStyles.closeButton}>
        <Text style={toastStyles.closeText}>×</Text>
      </TouchableOpacity>
    </View>
  );
};

// ProjectCard Component
const ProjectCard = ({ project, onClick }) => {
  return (
    <TouchableOpacity style={projectCardStyles.container} onPress={onClick}>
      <View style={projectCardStyles.header}>
        <View style={projectCardStyles.iconContainer}>
          <Ionicons name="folder" size={20} color="#2563eb" />
        </View>
        <Text style={projectCardStyles.title}>{project.name}</Text>
      </View>
      {project.description && (
        <Text style={projectCardStyles.description}>{project.description}</Text>
      )}
      <View style={projectCardStyles.footer}>
        <Text style={projectCardStyles.createdDate}>
          Created: {new Date(project.createdAt || Date.now()).toLocaleDateString()}
        </Text>
        <View style={projectCardStyles.badge}>
          <Text style={projectCardStyles.badgeText}>View Issues</Text>
        </View>
      </View>
    </TouchableOpacity>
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
  
  // Get customer info from AsyncStorage
  const [customerInfo, setCustomerInfo] = useState({});
  
  // Form state
  const [newIssue, setNewIssue] = useState({
    title: '',
    description: '',
    status: 'Pending with Employee',
    priority: 'Medium',
    dueDate: '',
    projectId: '',
    moduleId: '',
    customerId: '',
    assignedTo: '',
    companyId: ''
  });

  // Load customer info from AsyncStorage
  useEffect(() => {
    const loadCustomerInfo = async () => {
      try {
        const data = await AsyncStorage.getItem('customerInfo');
        if (data) {
          const parsed = JSON.parse(data);
          setCustomerInfo(parsed);
          setNewIssue(prev => ({
            ...prev,
            customerId: parsed.id || '',
            companyId: parsed.companyId || ''
          }));
        }
      } catch (error) {
        console.error('Error loading customer info:', error);
      }
    };
    loadCustomerInfo();
  }, []);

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
      const response = await fetch(`http://localhost:5000/customer/issue/${issueId}/history`);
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
      const response = await fetch(`http://localhost:5000/customer/issue/${issueId}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          status: newStatus,
          description: description,
          updatedBy: customerInfo?.firstName + ' ' + customerInfo?.lastName || 'Customer'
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
      
      const response = await fetch(`http://localhost:5000/company/getModule/${projectId}`);
      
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
      const response = await fetch('http://localhost:5000/customer/issue/allIssue');
      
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
        const customerId = customerInfo?.id; 

        if (!customerId) {
          console.warn("Customer ID not found in user data");
          setLoading(false);
          return;
        }

        const response = await fetch(`http://localhost:5000/customer/${customerId}/projects`);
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
        const companyId = customerInfo?.companyId;

        if (!companyId) {
          console.warn("Company ID not found in user data");
          return;
        }

        const response = await fetch(`http://localhost:5000/emp/allEmp/${companyId}`);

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

    if (customerInfo?.id) {
      fetchProjects();
      fetchEmployees();
    }
  }, [customerInfo]);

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
  
  const handleModuleChange = (moduleId) => {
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
  const handleSubmitNewIssue = async () => {
    // Get the selected module
    const module = modules.find(m => String(m.id) === String(newIssue.moduleId));
    
    try {
      // Validate required fields
      if (!newIssue.title.trim()) {
        showToastMessage("Please enter a title for the issue", "error");
        return;
      }
      
      if (!newIssue.description.trim()) {
        showToastMessage("Please enter a description for the issue", "error");
        return;
      }
      
      if (!newIssue.moduleId) {
        showToastMessage("Please select a module", "error");
        return;
      }

      setLoading(true);
      
      const issueData = {
        ...newIssue,
        assignedTo: module?.assignedTo || newIssue.assignedTo,
        moduleName: module?.name || '',
        createdBy: customerInfo?.firstName + ' ' + customerInfo?.lastName || 'Customer'
      };

      console.log("Submitting new issue:", issueData);

      const response = await fetch('http://localhost:5000/customer/issue', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(issueData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Failed to create issue: ${response.status}`);
      }

      const responseData = await response.json();
      console.log("Issue created successfully:", responseData);
      
      // Reset form
      setNewIssue({
        title: '',
        description: '',
        status: 'Pending with Employee',
        priority: 'Medium',
        dueDate: '',
        projectId: selectedProject?.id || '',
        moduleId: '',
        customerId: customerInfo?.id || '',
        assignedTo: '',
        companyId: customerInfo?.companyId || ''
      });
      
      setSelectedModule(null);
      setShowNewIssueForm(false);
      
      // Refresh issues list
      await fetchIssuesForProject(selectedProject?.id);
      
      showToastMessage("Issue created successfully!", "success");
    } catch (error) {
      console.error('Error creating issue:', error);
      showToastMessage(`Error creating issue: ${error.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  // Handle project selection
  const handleProjectClick = (project) => {
    setSelectedProject(project);
    setIssues([]);
    setModules([]);
    setNewIssue(prev => ({ ...prev, projectId: project.id }));
  };

  // Handle back to projects
  const handleBackToProjects = () => {
    setSelectedProject(null);
    setIssues([]);
    setModules([]);
    setNewIssue({
      title: '',
      description: '',
      status: 'Pending with Employee',
      priority: 'Medium',
      dueDate: '',
      projectId: '',
      moduleId: '',
      customerId: customerInfo?.id || '',
      assignedTo: '',
      companyId: customerInfo?.companyId || ''
    });
  };

  // Filter issues based on active tab and search query
  const filteredIssues = issues.filter(issue => {
    const matchesSearch = issue.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         issue.ticketId?.toLowerCase().includes(searchQuery.toLowerCase());
    
    if (activeTab === 'all') return matchesSearch;
    return matchesSearch && issue.status === activeTab;
  });

  // Handle comment addition
  const handleCommentAdded = async (issueId, comment) => {
    try {
      setIsCommentSubmitting(true);
      
      const response = await fetch(`http://localhost:5000/customer/issue/${issueId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          comment: comment,
          createdBy: customerInfo?.firstName + ' ' + customerInfo?.lastName || 'Customer'
        })
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || 'Failed to add comment');
      }

      // Refresh issue history
      await fetchIssueHistory(issueId);
      showToastMessage("Comment added successfully!", "success");
    } catch (error) {
      console.error('Error adding comment:', error);
      showToastMessage(`Error adding comment: ${error.message}`, "error");
    } finally {
      setIsCommentSubmitting(false);
    }
  };

  // Export issues to CSV
  const exportToCSV = async () => {
    try {
      const csvData = filteredIssues.map(issue => ({
        'Issue ID': issue.id,
        'Ticket ID': issue.ticketId,
        'Title': issue.title,
        'Description': issue.description,
        'Status': issue.status,
        'Priority': issue.priority,
        'Assignee': issue.assignedTo || 'Unassigned',
        'Module': issue.moduleName || 'N/A',
        'Created': issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'N/A',
        'Due Date': issue.dueDate || 'N/A'
      }));

      const csvContent = [
        Object.keys(csvData[0] || {}).join(','),
        ...csvData.map(row => Object.values(row).map(val => `"${val}"`).join(','))
      ].join('\n');

      const fileName = `issues_${selectedProject?.name || 'export'}_${new Date().toISOString().split('T')[0]}.csv`;
      const fileUri = `${FileSystem.documentDirectory}${fileName}`;

      await FileSystem.writeAsStringAsync(fileUri, csvContent);
      
      if (await Sharing.isAvailableAsync()) {
        await Sharing.shareAsync(fileUri);
      }
      
      showToastMessage("Issues exported successfully!", "success");
    } catch (error) {
      console.error('Error exporting issues:', error);
      showToastMessage(`Error exporting issues: ${error.message}`, "error");
    }
  };

  // Main render function
  if (loading && !selectedProject) {
    return (
      <SafeAreaView style={mainStyles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        <View style={mainStyles.loadingContainer}>
          <ActivityIndicator size="large" color="#2563eb" />
          <Text style={mainStyles.loadingText}>Loading projects...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // Projects List View
  if (!selectedProject) {
    return (
      <SafeAreaView style={mainStyles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
        
        <View style={mainStyles.header}>
          <Text style={mainStyles.title}>My Projects</Text>
          <Text style={mainStyles.subtitle}>Select a project to view issues</Text>
        </View>

        <ScrollView style={mainStyles.content}>
          {projects.length === 0 ? (
            <View style={mainStyles.emptyState}>
              <Ionicons name="folder-open" size={48} color="#9ca3af" />
              <Text style={mainStyles.emptyStateTitle}>No Projects Found</Text>
              <Text style={mainStyles.emptyStateText}>
                You don't have any assigned projects yet.
              </Text>
            </View>
          ) : (
            <View style={mainStyles.projectGrid}>
              {projects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onClick={() => handleProjectClick(project)}
                />
              ))}
            </View>
          )}
        </ScrollView>

        {toast.show && (
          <Toast
            message={toast.message}
            type={toast.type}
            onClose={() => setToast({ show: false, message: '', type: 'info' })}
          />
        )}
      </SafeAreaView>
    );
  }

  // Issues View for Selected Project
  return (
    <SafeAreaView style={mainStyles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#ffffff" />
      
      {/* Header */}
      <View style={mainStyles.header}>
        <TouchableOpacity onPress={handleBackToProjects} style={mainStyles.backButton}>
          <Ionicons name="chevron-back" size={24} color="#2563eb" />
          <Text style={mainStyles.backButtonText}>Projects</Text>
        </TouchableOpacity>
        
        <View style={mainStyles.headerContent}>
          <Text style={mainStyles.title}>{selectedProject.name}</Text>
          <Text style={mainStyles.subtitle}>Issue Tracker</Text>
        </View>
        
        <TouchableOpacity
          onPress={() => setShowNewIssueForm(true)}
          style={mainStyles.addButton}
        >
          <Ionicons name="add" size={24} color="#ffffff" />
        </TouchableOpacity>
      </View>

      {/* Search and Filter */}
      <View style={mainStyles.searchContainer}>
        <View style={mainStyles.searchInputContainer}>
          <Ionicons name="search" size={20} color="#9ca3af" />
          <TextInput
            style={mainStyles.searchInput}
            placeholder="Search issues..."
            value={searchQuery}
            onChangeText={setSearchQuery}
          />
        </View>
        
        <TouchableOpacity onPress={exportToCSV} style={mainStyles.exportButton}>
          <Ionicons name="download" size={20} color="#6b7280" />
        </TouchableOpacity>
      </View>

      {/* Status Tabs */}
      <View style={mainStyles.tabContainer}>
        <ScrollView horizontal showsHorizontalScrollIndicator={false}>
          {['all', 'Open', 'In Progress', 'Under Review', 'Resolved', 'Completed'].map(tab => (
            <TouchableOpacity
              key={tab}
              onPress={() => setActiveTab(tab)}
              style={[
                mainStyles.tab,
                activeTab === tab && mainStyles.activeTab
              ]}
            >
              <Text style={[
                mainStyles.tabText,
                activeTab === tab && mainStyles.activeTabText
              ]}>
                {tab === 'all' ? 'All Issues' : tab}
              </Text>
            </TouchableOpacity>
          ))}
        </ScrollView>
      </View>

      {/* Issues List */}
      <ScrollView style={mainStyles.content}>
        {loading ? (
          <View style={mainStyles.loadingContainer}>
            <ActivityIndicator size="large" color="#2563eb" />
            <Text style={mainStyles.loadingText}>Loading issues...</Text>
          </View>
        ) : filteredIssues.length === 0 ? (
          <View style={mainStyles.emptyState}>
            <Ionicons name="clipboard" size={48} color="#9ca3af" />
            <Text style={mainStyles.emptyStateTitle}>No Issues Found</Text>
            <Text style={mainStyles.emptyStateText}>
              {searchQuery ? 'No issues match your search criteria.' : 'No issues created yet for this project.'}
            </Text>
          </View>
        ) : (
          <View style={mainStyles.issuesList}>
            {filteredIssues.map((issue) => (
              <IssueItem
                key={issue.id}
                id={issue.id}
                title={issue.title}
                description={issue.description}
                status={issue.status}
                priority={issue.priority}
                assignee={issue.assignedTo}
                created={issue.createdAt ? new Date(issue.createdAt).toLocaleDateString() : 'N/A'}
                dueDate={issue.dueDate}
                moduleName={issue.moduleName}
                ticketId={issue.ticketId}
                onStatusChange={handleStatusChange}
                onViewHistory={fetchIssueHistory}
                histories={issueHistories}
                onCommentAdded={handleCommentAdded}
                isCommentSubmitting={isCommentSubmitting}
              />
            ))}
          </View>
        )}
      </ScrollView>

      {/* New Issue Form Modal */}
      <Modal
        visible={showNewIssueForm}
        animationType="slide"
        presentationStyle="pageSheet"
        onRequestClose={() => setShowNewIssueForm(false)}
      >
        <SafeAreaView style={formStyles.container}>
          <View style={formStyles.header}>
            <TouchableOpacity onPress={() => setShowNewIssueForm(false)}>
              <Ionicons name="close" size={24} color="#6b7280" />
            </TouchableOpacity>
            <Text style={formStyles.title}>New Issue</Text>
            <TouchableOpacity onPress={handleSubmitNewIssue} disabled={loading}>
              <Text style={[formStyles.submitButton, loading && formStyles.submitButtonDisabled]}>
                {loading ? 'Creating...' : 'Create'}
              </Text>
            </TouchableOpacity>
          </View>

          <ScrollView style={formStyles.form}>
            <View style={formStyles.formGroup}>
              <Text style={formStyles.label}>Title *</Text>
              <TextInput
                style={formStyles.input}
                value={newIssue.title}
                onChangeText={(text) => setNewIssue({...newIssue, title: text})}
                placeholder="Enter issue title"
              />
            </View>

            <View style={formStyles.formGroup}>
              <Text style={formStyles.label}>Description *</Text>
              <TextInput
                style={[formStyles.input, formStyles.textArea]}
                value={newIssue.description}
                onChangeText={(text) => setNewIssue({...newIssue, description: text})}
                placeholder="Describe the issue in detail"
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={formStyles.formGroup}>
              <Text style={formStyles.label}>Module *</Text>
              {moduleLoading ? (
                <ActivityIndicator size="small" color="#2563eb" />
              ) : (
                <View style={formStyles.pickerContainer}>
                  <TouchableOpacity
                    style={formStyles.picker}
                    onPress={() => {
                      Alert.alert(
                        'Select Module',
                        'Choose a module for this issue',
                        [
                          { text: 'Cancel', style: 'cancel' },
                          ...modules.map(module => ({
                            text: module.name,
                            onPress: () => handleModuleChange(String(module.id))
                          }))
                        ]
                      );
                    }}
                  >
                    <Text style={formStyles.pickerText}>
                      {selectedModule ? selectedModule.name : 'Select Module'}
                    </Text>
                    <Ionicons name="chevron-down" size={20} color="#6b7280" />
                  </TouchableOpacity>
                </View>
              )}
              
              {selectedModule && (
                <View style={formStyles.moduleInfo}>
                  <Text style={formStyles.moduleInfoText}>
                    Assigned to: {selectedModule.assignedTo || 'Unassigned'}
                  </Text>
                </View>
              )}
            </View>

            <View style={formStyles.formGroup}>
              <Text style={formStyles.label}>Priority</Text>
              <View style={formStyles.pickerContainer}>
                <TouchableOpacity
                  style={formStyles.picker}
                  onPress={() => {
                    Alert.alert(
                      'Select Priority',
                      'Choose the priority level',
                      [
                        { text: 'Cancel', style: 'cancel' },
                        { text: 'Low', onPress: () => setNewIssue({...newIssue, priority: 'Low'}) },
                        { text: 'Medium', onPress: () => setNewIssue({...newIssue, priority: 'Medium'}) },
                        { text: 'High', onPress: () => setNewIssue({...newIssue, priority: 'High'}) }
                      ]
                    );
                  }}
                >
                  <Text style={formStyles.pickerText}>{newIssue.priority}</Text>
                  <Ionicons name="chevron-down" size={20} color="#6b7280" />
                </TouchableOpacity>
              </View>
            </View>

            <View style={formStyles.formGroup}>
              <Text style={formStyles.label}>Due Date</Text>
              <TextInput
                style={formStyles.input}
                value={newIssue.dueDate}
                onChangeText={(text) => setNewIssue({...newIssue, dueDate: text})}
                placeholder="YYYY-MM-DD"
              />
            </View>
          </ScrollView>
        </SafeAreaView>
      </Modal>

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
    </SafeAreaView>
  );
}

// Styles
const mainStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
    backgroundColor: '#ffffff',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButtonText: {
    color: '#2563eb',
    fontSize: 16,
    marginLeft: 4,
  },
  headerContent: {
    flex: 1,
    alignItems: 'center',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#111827',
  },
  subtitle: {
    fontSize: 14,
    color: '#6b7280',
    marginTop: 2,
  },
  addButton: {
    backgroundColor: '#2563eb',
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  searchContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#f9fafb',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  searchInputContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginRight: 12,
  },
  searchInput: {
    flex: 1,
    marginLeft: 8,
    fontSize: 16,
    color: '#111827',
  },
  exportButton: {
    padding: 8,
  },
  tabContainer: {
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  tab: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    marginRight: 8,
  },
  activeTab: {
    borderBottomWidth: 2,
    borderBottomColor: '#2563eb',
  },
  tabText: {
    fontSize: 14,
    color: '#6b7280',
  },
  activeTabText: {
    color: '#2563eb',
    fontWeight: '600',
  },
  content: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  loadingText: {
    fontSize: 16,
    color: '#6b7280',
    marginTop: 12,
  },
  emptyState: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyStateTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
    marginTop: 16,
  },
  emptyStateText: {
    fontSize: 14,
    color: '#6b7280',
    textAlign: 'center',
    marginTop: 8,
  },
  projectGrid: {
    padding: 16,
  },
  issuesList: {
    padding: 16,
  },
});

const formStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  submitButton: {
    color: '#2563eb',
    fontSize: 16,
    fontWeight: '600',
  },
  submitButtonDisabled: {
    color: '#9ca3af',
  },
  form: {
    flex: 1,
    padding: 16,
  },
  formGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  pickerContainer: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    backgroundColor: '#ffffff',
  },
  picker: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  pickerText: {
    fontSize: 16,
    color: '#111827',
  },
  moduleInfo: {
    marginTop: 8,
    padding: 8,
    backgroundColor: '#f3f4f6',
    borderRadius: 4,
  },
  moduleInfoText: {
    fontSize: 14,
    color: '#6b7280',
  },
});

const statusBadgeStyles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  icon: {
    marginRight: 4,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});

const priorityBadgeStyles = StyleSheet.create({
  container: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    borderWidth: 1,
  },
  text: {
    fontSize: 12,
    fontWeight: '600',
  },
});

const dropdownStyles = StyleSheet.create({
  container: {
    position: 'relative',
  },
  button: {
    padding: 4,
  },
  dropdown: {
    position: 'absolute',
    top: 32,
    right: 0,
    backgroundColor: '#ffffff',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    zIndex: 1000,
    minWidth: 200,
  },
  header: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  option: {
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  optionSelected: {
    backgroundColor: '#f3f4f6',
  },
  optionDisabled: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 14,
    color: '#374151',
  },
  optionTextSelected: {
    fontWeight: '600',
    color: '#2563eb',
  },
  optionTextDisabled: {
    color: '#9ca3af',
  },
});

const modalStyles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    margin: 20,
    width: width - 40,
    maxHeight: '80%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 18,
    fontWeight: '600',
    color: '#111827',
  },
  statusContainer: {
    padding: 20,
  },
  statusRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  statusLabel: {
    fontSize: 14,
    color: '#6b7280',
    width: 50,
  },
  inputContainer: {
    padding: 20,
    paddingTop: 0,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  textInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 16,
    color: '#111827',
    backgroundColor: '#ffffff',
    height: 100,
    textAlignVertical: 'top',
  },
  textInputError: {
    borderColor: '#ef4444',
  },
  errorText: {
    color: '#ef4444',
    fontSize: 12,
    marginTop: 4,
  },
  buttonContainer: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    padding: 20,
    paddingTop: 0,
  },
  button: {
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    marginLeft: 12,
  },
  cancelButton: {
    backgroundColor: '#f3f4f6',
  },
  confirmButton: {
    backgroundColor: '#2563eb',
  },
  cancelButtonText: {
    color: '#374151',
    fontSize: 14,
    fontWeight: '600',
  },
  confirmButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
});

const historyStyles = StyleSheet.create({
  container: {
    backgroundColor: '#f9fafb',
    maxHeight: 300,
  },
  noHistoryContainer: {
    padding: 20,
    alignItems: 'center',
  },
  noHistoryText: {
    color: '#6b7280',
    fontSize: 14,
  },
  historyItem: {
    flexDirection: 'row',
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  historyDot: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
    marginTop: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  commentDot: {
    backgroundColor: '#dcfce7',
    borderWidth: 2,
    borderColor: '#16a34a',
  },
  statusDot: {
    backgroundColor: '#dbeafe',
    borderWidth: 2,
    borderColor: '#2563eb',
  },
  historyContent: {
    flex: 1,
    padding: 12,
    borderRadius: 8,
    marginBottom: 8,
  },
  commentContent: {
    backgroundColor: '#f0fdf4',
    borderLeftWidth: 3,
    borderLeftColor: '#16a34a',
  },
  statusContent: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e5e7eb',
  },
  historyHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  historyUser: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginRight: 8,
  },
  commentBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dcfce7',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 8,
  },
   statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 12,
    marginRight: 8,
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
    color: '#374151',
    marginLeft: 4,
  },
  historyTime: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 'auto',
  },
  historyText: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
  },
  statusChange: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 8,
  },
  statusChangeText: {
    fontSize: 14,
    color: '#6b7280',
    marginRight: 8,
  },
  commentForm: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
    padding: 16,
    backgroundColor: '#ffffff',
  },
  commentFormTitle: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 8,
  },
  commentInput: {
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
    fontSize: 14,
    color: '#111827',
    backgroundColor: '#ffffff',
    height: 80,
    textAlignVertical: 'top',
    marginBottom: 12,
  },
  commentSubmitButton: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 6,
    alignSelf: 'flex-end',
  },
  commentSubmitButtonDisabled: {
    backgroundColor: '#9ca3af',
  },
  commentSubmitButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
});

// Issue Item Styles
const issueItemStyles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#f3f4f6',
  },
  issueNumber: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
  },
  ticketNumber: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 8,
  },
  badgeContainer: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  moreButton: {
    padding: 4,
    marginLeft: 8,
  },
  title: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginHorizontal: 16,
    marginBottom: 8,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    marginHorizontal: 16,
    marginBottom: 16,
    lineHeight: 20,
  },
  infoContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 16,
    paddingBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  infoText: {
    fontSize: 12,
    color: '#6b7280',
    marginLeft: 4,
  },
  historyButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: '#f3f4f6',
    backgroundColor: '#f9fafb',
  },
  historyButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  historyButtonText: {
    fontSize: 14,
    color: '#2563eb',
    marginLeft: 8,
  },
  historyContainer: {
    borderTopWidth: 1,
    borderTopColor: '#e5e7eb',
  },
});

// Toast Styles
const toastStyles = StyleSheet.create({
  container: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 8,
    zIndex: 1000,
  },
  text: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
    flex: 1,
  },
  closeButton: {
    padding: 4,
  },
  closeText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

// Project Card Styles
const projectCardStyles = StyleSheet.create({
  container: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconContainer: {
    marginRight: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#111827',
    flex: 1,
  },
  description: {
    fontSize: 14,
    color: '#6b7280',
    marginBottom: 16,
    lineHeight: 20,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  createdDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  badge: {
    backgroundColor: '#2563eb',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 16,
  },
  badgeText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: '600',
  },
});




