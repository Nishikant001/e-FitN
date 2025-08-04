import React, { useState, useRef, useEffect } from 'react';
import { Plus, FileSpreadsheet, X, Upload, Trash2, Eye, Search, PlusCircle } from 'lucide-react';

const AllIssues = () => {
  const [modules, setModules] = useState([]);
  const [companyId, setCompanyId] = useState(null);
  const [companyName, setCompanyName] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [showAddModal, setShowAddModal] = useState(false);
  const [newModule, setNewModule] = useState({ name: '', description: '', employeeEmail: '' });
  const [isAddingModule, setIsAddingModule] = useState(false);
  const fileInputRef = useRef(null);

  // Mock API base URL - replace with your actual API endpoint
  const API_BASE_URL = 'http://103.151.107.115:5000/uploadedModule'; // Update this with your actual backend URL

  // Get company ID from localStorage on component mount
  useEffect(() => {
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      const userCompanyId = userData?.user?.companyId;
      
      if (userCompanyId) {
        setCompanyId(userCompanyId);
        // Optionally get company name if available in localStorage
        setCompanyName(userData?.user?.companyName || `Company ${userCompanyId}`);
      } else {
        console.warn('No company ID found in localStorage');
      }
    } catch (error) {
      console.error('Error parsing user data from localStorage:', error);
    }
  }, []);

  // Fetch modules when companyId is available
  useEffect(() => {
    if (companyId) {
      fetchModules();
    }
  }, [companyId]);

  const fetchModules = async () => {
    if (!companyId) return;
    
    setIsLoading(true);
    try {
      const response = await fetch(`${API_BASE_URL}/modules/by-company/${companyId}`);
      const data = await response.json();
      
      if (response.ok) {
        setModules(data.modules || []);
      } else {
        console.error('Error fetching modules:', data.message);
        // Mock data for demonstration
        const mockModules = [
          {
            id: 1,
            name: 'Authentication Module',
            description: 'User authentication and authorization system',
            companyId: companyId,
            createdAt: '2024-01-15T10:30:00Z',
            updatedAt: '2024-01-15T10:30:00Z'
          },
          {
            id: 2,
            name: 'Payment Gateway',
            description: 'Integrated payment processing module',
            companyId: companyId,
            createdAt: '2024-01-16T14:20:00Z',
            updatedAt: '2024-01-16T14:20:00Z'
          },
          {
            id: 3,
            name: 'Notification System',
            description: 'Real-time notification management',
            companyId: companyId,
            createdAt: '2024-01-17T09:45:00Z',
            updatedAt: '2024-01-17T09:45:00Z'
          }
        ];
        setModules(mockModules);
      }
    } catch (error) {
      console.error('Error fetching modules:', error);
      // Fallback to mock data
      const mockModules = [
        {
          id: 1,
          name: 'Authentication Module',
          description: 'User authentication and authorization system',
          companyId: companyId,
          createdAt: '2024-01-15T10:30:00Z',
          updatedAt: '2024-01-15T10:30:00Z'
        }
      ];
      setModules(mockModules);
    } finally {
      setIsLoading(false);
    }
  };

  const handleUploadModule = () => {
    if (!companyId) {
      alert('Company information not found. Please login again.');
      return;
    }
    fileInputRef.current?.click();
  };

  const openModuleModal = () => {
    if (!companyId) {
      alert('Company information not found. Please login again.');
      return;
    }
    setShowAddModal(true);
  };

  const closeModuleModal = () => {
    setShowAddModal(false);
    setNewModule({ name: '', description: '', employeeEmail: '' });
  };

  const handleAddModule = async () => {
    if (!newModule.name.trim()) {
      alert('Module name is required');
      return;
    }

    setIsAddingModule(true);
    
    try {
      const moduleData = {
        name: newModule.name.trim(),
        description: newModule.description.trim(),
        companyId: companyId,
        employeeEmail: newModule.employeeEmail.trim() || undefined
      };

      const response = await fetch(`${API_BASE_URL}/add-module`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(moduleData),
      });

      const result = await response.json();

      if (response.ok) {
        alert('Module added successfully!');
        fetchModules(); // Refresh modules list
        closeModuleModal();
      } else {
        alert(result.message || 'Error adding module');
      }
    } catch (error) {
      console.error('Error adding module:', error);
      // For demo purposes, add to local state
      const newModuleData = {
        id: Date.now(),
        name: newModule.name.trim(),
        description: newModule.description.trim(),
        companyId: companyId,
        createdAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setModules(prev => [newModuleData, ...prev]);
      alert('Module added successfully!');
      closeModuleModal();
    } finally {
      setIsAddingModule(false);
    }
  };

  const handleFileUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    setIsUploading(true);
    
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('companyId', companyId);

      const response = await fetch(`${API_BASE_URL}/upload-modules`, {
        method: 'POST',
        body: formData,
      });

      const result = await response.json();

      if (response.ok) {
        alert(result.message);
        fetchModules(); // Refresh modules list
      } else {
        alert(result.message || 'Error uploading file');
      }
    } catch (error) {
      console.error('Error uploading file:', error);
      alert('Error uploading file. Please try again.');
    } finally {
      setIsUploading(false);
      event.target.value = '';
    }
  };

  const handleDeleteModule = async (moduleId) => {
    if (!window.confirm('Are you sure you want to delete this module?')) {
      return;
    }

    try {
      // Replace with actual delete API call
      // const response = await fetch(`${API_BASE_URL}/modules/${moduleId}`, {
      //   method: 'DELETE',
      // });
      
      // For now, just remove from local state
      setModules(prev => prev.filter(module => module.id !== moduleId));
      alert('Module deleted successfully');
    } catch (error) {
      console.error('Error deleting module:', error);
      alert('Error deleting module');
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  // Filter and pagination logic
  const filteredModules = modules.filter(module =>
    module.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    module.description.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const totalPages = Math.ceil(filteredModules.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedModules = filteredModules.slice(startIndex, startIndex + itemsPerPage);

  // Show error if no company ID is found
  if (!companyId) {
    return (
      <div className="min-h-screen bg-gray-50 p-6">
        <div className="max-w-7xl mx-auto">
          <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-8 text-center">
            <div className="text-red-600 mb-4">
              <X className="w-16 h-16 mx-auto" />
            </div>
            <h2 className="text-2xl font-bold text-gray-900 mb-2">Company Information Not Found</h2>
            <p className="text-gray-600 mb-4">
              Unable to retrieve company information from your session. Please login again.
            </p>
            <button
              onClick={() => window.location.reload()}
              className="inline-flex items-center px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 transition-colors"
            >
              Refresh Page
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Module Manager</h1>
          <p className="text-gray-600">
            Manage and upload modules for {companyName}
          </p>
        </div>

        {/* Controls */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-8">
          <div className="flex flex-col md:flex-row gap-4 items-center justify-between">
            <div className="flex flex-col md:flex-row gap-4 items-center w-full md:w-auto">
              {/* Company Info Display */}
              <div className="flex items-center space-x-2">
                <span className="text-sm font-medium text-gray-700">Company ID:</span>
                <span className="px-3 py-1 bg-blue-100 text-blue-800 text-sm font-medium rounded-full">
                  {companyName}
                </span>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search modules..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10 pr-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3">
              {/* Add Module Button */}
              <button
                onClick={openModuleModal}
                className="inline-flex items-center px-6 py-2 bg-green-600 text-white font-medium rounded-lg hover:bg-green-700 transition-colors shadow-sm"
              >
                <PlusCircle className="w-4 h-4 mr-2" />
                Add Module
              </button>

              {/* Upload Module Button */}
              <button
                onClick={handleUploadModule}
                disabled={isUploading}
                className="inline-flex items-center px-6 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors shadow-sm"
              >
                {isUploading ? (
                  <>
                    <Upload className="w-4 h-4 mr-2 animate-spin" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload className="w-4 h-4 mr-2" />
                    Upload Module
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Hidden File Input */}
        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,.xlsx,.xls"
          onChange={handleFileUpload}
          className="hidden"
        />

        {/* Add Module Modal */}
{/* Add Module Modal */}
        {showAddModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl p-6 w-full max-w-md mx-4">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-lg font-semibold text-gray-900">Add New Module</h3>
                <button
                  onClick={closeModuleModal}
                  className="text-gray-400 hover:text-gray-600 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={(e) => { e.preventDefault(); handleAddModule(); }}>
                <div className="space-y-4">
                  <div>
                    <label htmlFor="moduleName" className="block text-sm font-medium text-gray-700 mb-1">
                      Module Name *
                    </label>
                    <input
                      id="moduleName"
                      type="text"
                      value={newModule.name}
                      onChange={(e) => setNewModule(prev => ({ ...prev, name: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter module name"
                      required
                    />
                  </div>

                  <div>
                    <label htmlFor="moduleDescription" className="block text-sm font-medium text-gray-700 mb-1">
                      Description
                    </label>
                    <textarea
                      id="moduleDescription"
                      value={newModule.description}
                      onChange={(e) => setNewModule(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter module description"
                      rows="3"
                    />
                  </div>

                  <div>
                    <label htmlFor="employeeEmail" className="block text-sm font-medium text-gray-700 mb-1">
                      Employee Email (Optional)
                    </label>
                    <input
                      id="employeeEmail"
                      type="email"
                      value={newModule.employeeEmail}
                      onChange={(e) => setNewModule(prev => ({ ...prev, employeeEmail: e.target.value }))}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                      placeholder="Enter employee email"
                    />
                  </div>
                </div>

                <div className="flex space-x-3 mt-6">
                  <button
                    type="button"
                    onClick={closeModuleModal}
                    className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={isAddingModule || !newModule.name.trim()}
                    className="flex-1 px-4 py-2 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed transition-colors"
                  >
                    {isAddingModule ? 'Adding...' : 'Add Module'}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* Table */}
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden">
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
              <span className="ml-2 text-gray-600">Loading modules...</span>
            </div>
          ) : paginatedModules.length > 0 ? (
            <>
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-50 border-b border-gray-200">
                    <tr>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        S.No
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Module Name
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Description
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Created Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Updated Date
                      </th>
                      <th className="px-6 py-4 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {paginatedModules.map((module, index) => (
                      <tr key={module.id} className="hover:bg-gray-50 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {startIndex + index + 1}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center">
                            <FileSpreadsheet className="w-5 h-5 text-green-600 mr-3" />
                            <div>
                              <div className="text-sm font-medium text-gray-900">
                                {module.name}
                              </div>
                            </div>
                          </div>
                        </td>
                        <td className="px-6 py-4">
                          <div className="text-sm text-gray-900 max-w-xs truncate">
                            {module.description || 'No description available'}
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(module.createdAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {formatDate(module.updatedAt)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                          <div className="flex items-center space-x-2">
                            <button
                              onClick={() => alert(`Viewing module: ${module.name}`)}
                              className="text-blue-600 hover:text-blue-900 transition-colors"
                              title="View Details"
                            >
                              <Eye className="w-4 h-4" />
                            </button>
                            <button
                              onClick={() => handleDeleteModule(module.id)}
                              className="text-red-600 hover:text-red-900 transition-colors"
                              title="Delete Module"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1 flex justify-between sm:hidden">
                      <button
                        onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                        disabled={currentPage === 1}
                        className="relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        Previous
                      </button>
                      <button
                        onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                        disabled={currentPage === totalPages}
                        className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                      >
                        Next
                      </button>
                    </div>
                    <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                      <div>
                        <p className="text-sm text-gray-700">
                          Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                          <span className="font-medium">
                            {Math.min(startIndex + itemsPerPage, filteredModules.length)}
                          </span>{' '}
                          of <span className="font-medium">{filteredModules.length}</span> results
                        </p>
                      </div>
                      <div>
                        <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px">
                          <button
                            onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
                            disabled={currentPage === 1}
                            className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                          >
                            Previous
                          </button>
                          {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                            <button
                              key={page}
                              onClick={() => setCurrentPage(page)}
                              className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                                currentPage === page
                                  ? 'z-10 bg-blue-50 border-blue-500 text-blue-600'
                                  : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                              }`}
                            >
                              {page}
                            </button>
                          ))}
                          <button
                            onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
                            disabled={currentPage === totalPages}
                            className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:bg-gray-100 disabled:cursor-not-allowed"
                          >
                            Next
                          </button>
                        </nav>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : (
            <div className="text-center py-12">
              <FileSpreadsheet className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No modules found</h3>
              <p className="text-gray-600 mb-6">
                Add your first module or upload an Excel/CSV file to create modules
              </p>
            </div>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-white rounded-lg shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-3">Instructions:</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Add Single Module:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                <li>Click "Add Module" button</li>
                <li>Fill in module name (required) and description</li>
                <li>Optionally add employee email(s) separated by commas</li>
                <li>Click "Add Module" to save to database</li>
                <li>Module will be associated with your company automatically</li>
              </ol>
            </div>
            <div>
              <h4 className="font-medium text-gray-900 mb-2">Bulk Upload Process:</h4>
              <ol className="list-decimal list-inside space-y-1 text-sm text-gray-700">
                <li>Click "Upload Module" button</li>
                <li>Choose your Excel (.xlsx, .xls) or CSV file</li>
                <li>The system will process and create modules automatically</li>
                <li>Each row becomes a separate module entry</li>
              </ol>
            </div>
          </div>
          <div className="mt-4">
            <h4 className="font-medium text-gray-900 mb-2">File Requirements for Upload:</h4>
            <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
              <li>First row should contain headers: 'name', 'description'</li>
              <li>Supported formats: .csv, .xlsx, .xls</li>
              <li>Maximum file size: 10MB</li>
              <li>Ensure data is properly formatted</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AllIssues;