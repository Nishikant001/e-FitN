import React, { useState, useEffect } from 'react';
import { X, AlertCircle, RefreshCw, Plus, ChevronDown, User } from 'lucide-react';

// ModuleModal Component with Multiple Employee Assignment
const ModuleModal = ({ isOpen, onClose, onSave, projectId }) => {
  const [formData, setFormData] = useState({ name: '', description: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployees, setSelectedEmployees] = useState([]);
  const [loadingEmployees, setLoadingEmployees] = useState(false);
  const [showEmployeeList, setShowEmployeeList] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setFormData({ name: '', description: '' });
      setError(null);
      setSelectedEmployees([]);
      setShowEmployeeList(false);
      fetchEmployees();
    }
  }, [isOpen]);

  useEffect(() => {
    // Debug log to verify projectId is received
    console.log("ModuleModal received projectId:", projectId);
  }, [projectId]);

  // Function to load demo employees
  const fetchEmployees = async () => {
    setLoadingEmployees(true);
    
    // Simulate API loading delay
    setTimeout(() => {
      const demoEmployees = [
        {
          _id: "emp1",
          firstName: "John",
          lastName: "Doe",
          email: "john.doe@company.com",
          empId: "EMP001",
          department: "Frontend Development"
        },
        {
          _id: "emp2",
          firstName: "Jane",
          lastName: "Smith",
          email: "jane.smith@company.com",
          empId: "EMP002",
          department: "Backend Development"
        },
        {
          _id: "emp3",
          firstName: "Mike",
          lastName: "Johnson",
          email: "mike.johnson@company.com",
          empId: "EMP003",
          department: "UI/UX Design"
        },
        {
          _id: "emp4",
          firstName: "Sarah",
          lastName: "Wilson",
          email: "sarah.wilson@company.com",
          empId: "EMP004",
          department: "Quality Assurance"
        },
        {
          _id: "emp5",
          firstName: "David",
          lastName: "Brown",
          email: "david.brown@company.com",
          empId: "EMP005",
          department: "DevOps"
        },
        {
          _id: "emp6",
          firstName: "Emily",
          lastName: "Davis",
          email: "emily.davis@company.com",
          empId: "EMP006",
          department: "Project Management"
        },
        {
          _id: "emp7",
          firstName: "Robert",
          lastName: "Taylor",
          email: "robert.taylor@company.com",
          empId: "EMP007",
          department: "Backend Development"
        },
        {
          _id: "emp8",
          firstName: "Lisa",
          lastName: "Anderson",
          email: "lisa.anderson@company.com",
          empId: "EMP008",
          department: "Frontend Development"
        }
      ];
      
      console.log("Demo employees loaded:", demoEmployees);
      setEmployees(demoEmployees);
      setLoadingEmployees(false);
    }, 800); // Simulate loading delay
  };

  // Function to handle employee checkbox selection
  const handleEmployeeToggle = (employee) => {
    setSelectedEmployees(prev => {
      const isSelected = prev.some(emp => emp._id === employee._id);
      if (isSelected) {
        // Remove employee from selection
        return prev.filter(emp => emp._id !== employee._id);
      } else {
        // Add employee to selection
        return [...prev, employee];
      }
    });
  };

  // Function to select all employees
  const handleSelectAll = () => {
    if (selectedEmployees.length === employees.length) {
      setSelectedEmployees([]);
    } else {
      setSelectedEmployees([...employees]);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (formData.name.trim() === '') {
      setError("Module name cannot be empty");
      return;
    }
    
    if (!projectId) {
      setError("Project ID is missing");
      return;
    }
    
    setLoading(true);
    setError(null);
    
    try {
      console.log("Creating module with projectId:", projectId);
      console.log("Selected employees:", selectedEmployees);
      
      // Simulate module creation
      const moduleData = {
        id: `module_${Date.now()}`,
        projectId,
        name: formData.name,
        description: formData.description,
        assignedEmployees: selectedEmployees.map(employee => ({
          employeeId: employee._id,
          employeeName: employee.firstName + ' ' + employee.lastName,
          employeeEmail: employee.email,
          department: employee.department,
          empId: employee.empId
        })),
        createdAt: new Date().toISOString(),
        status: 'Active'
      };
      
      console.log("Demo Module Created:", moduleData);
      
      // Simulate API delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Show success message with assigned employees
      if (selectedEmployees.length > 0) {
        const employeeNames = selectedEmployees.map(emp => emp.firstName + ' ' + emp.lastName).join(', ');
        console.log(`✅ Module "${formData.name}" created successfully!`);
        console.log(`👥 Assigned Employees: ${employeeNames}`);
        console.log(`📊 Total Employees Assigned: ${selectedEmployees.length}`);
        
        // You can replace this alert with a proper notification system
        alert(`Module "${formData.name}" created successfully!\n\nAssigned Employees (${selectedEmployees.length}):\n${employeeNames}`);
      } else {
        console.log(`✅ Module "${formData.name}" created successfully with no employees assigned.`);
        alert(`Module "${formData.name}" created successfully with no employees assigned.`);
      }
      
      onSave(moduleData);
      onClose();
    } catch (err) {
      console.error("Error creating module:", err);
      setError(`Failed to create module: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 backdrop-blur-sm">
      <div className="bg-white rounded-xl shadow-xl p-6 w-full max-w-2xl border border-gray-100 max-h-[90vh] overflow-y-auto">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">
            Add New Module
          </h2>
          <button 
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 transition-colors"
          >
            <X size={24} />
          </button>
        </div>
        
        {error && (
          <div className="mb-6 p-3 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-md flex items-start">
            <AlertCircle size={18} className="mr-2 mt-0.5 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-5">
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="moduleName">
              Module Name
            </label>
            <input
              id="moduleName"
              type="text"
              placeholder="Enter module name"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
              value={formData.name}
              onChange={(e) => setFormData({...formData, name: e.target.value})}
              required
            />
          </div>
          <div>
            <label className="block text-gray-700 text-sm font-medium mb-2" htmlFor="moduleDescription">
              Module Description
            </label>
            <textarea
              id="moduleDescription"
              placeholder="Enter module description"
              className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all min-h-24"
              value={formData.description}
              onChange={(e) => setFormData({...formData, description: e.target.value})}
            />
          </div>
          
          {/* Employee Assignment Section */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-gray-700 text-sm font-medium">
                Assign Employees ({selectedEmployees.length} selected)
              </label>
              <button
                type="button"
                className="text-blue-600 hover:text-blue-800 text-sm font-medium flex items-center"
                onClick={() => setShowEmployeeList(!showEmployeeList)}
              >
                {showEmployeeList ? 'Hide' : 'Show'} Employee List
                <ChevronDown size={16} className={`ml-1 transition-transform duration-200 ${showEmployeeList ? 'transform rotate-180' : ''}`} />
              </button>
            </div>
            
            {showEmployeeList && (
              <div className="border border-gray-200 rounded-lg max-h-64 overflow-y-auto">
                {loadingEmployees ? (
                  <div className="flex justify-center items-center p-6">
                    <RefreshCw size={18} className="animate-spin text-blue-600 mr-2" />
                    <span>Loading employees...</span>
                  </div>
                ) : employees.length === 0 ? (
                  <div className="p-6 text-center text-gray-500">
                    No employees found
                  </div>
                ) : (
                  <div className="p-4">
                    {/* Select All Option */}
                    <div className="flex items-center p-2 border-b border-gray-100 mb-2">
                      <div className="relative flex items-center mr-3">
                        <input
                          type="checkbox"
                          id="selectAll"
                          className="appearance-none h-4 w-4 border-2 border-gray-300 rounded bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                          checked={selectedEmployees.length === employees.length && employees.length > 0}
                          onChange={handleSelectAll}
                        />
                        {selectedEmployees.length === employees.length && employees.length > 0 && (
                          <svg className="absolute inset-0 w-4 h-4 text-white pointer-events-none" fill="currentColor" viewBox="0 0 20 20">
                            <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                          </svg>
                        )}
                      </div>
                      <label htmlFor="selectAll" className="font-medium text-gray-700 cursor-pointer">
                        Select All ({employees.length})
                      </label>
                    </div>
                    
                    {/* Employee List */}
                    <div className="space-y-2">
                      {employees.map((employee) => (
                        <div key={employee._id} className="flex items-center p-2 hover:bg-gray-50 rounded">
                          <div className="relative flex items-center mr-3">
                            <input
                              type="checkbox"
                              id={`employee-${employee._id}`}
                              className="appearance-none h-4 w-4 border-2 border-gray-300 rounded bg-white checked:bg-blue-600 checked:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-1"
                              checked={selectedEmployees.some(emp => emp._id === employee._id)}
                              onChange={() => handleEmployeeToggle(employee)}
                            />
                            {selectedEmployees.some(emp => emp._id === employee._id) && (
                              <svg className="absolute inset-0 w-4 h-4 text-white pointer-events-none" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                              </svg>
                            )}
                          </div>
                          <User size={18} className="mr-2 text-gray-500" />
                          <div className="flex-1">
                            <label 
                              htmlFor={`employee-${employee._id}`} 
                              className="cursor-pointer block font-medium text-gray-800"
                            >
                              {employee.firstName + ' ' + employee.lastName}
                            </label>
                            <div className="text-sm text-gray-500">
                              {employee.email} • {employee.department || 'No Department'}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}
          </div>
          
          {/* Display Selected Employees */}
          {selectedEmployees.length > 0 && (
            <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-100">
              <h4 className="font-medium text-blue-800 mb-3">
                Selected Employees ({selectedEmployees.length})
              </h4>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {selectedEmployees.map((employee) => (
                  <div key={employee._id} className="bg-white p-3 rounded-lg border border-blue-200">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <User size={16} className="mr-2 text-blue-600" />
                        <div>
                          <p className="font-medium text-gray-800 text-sm">
                            {employee.firstName + ' ' + employee.lastName}
                          </p>
                          <p className="text-xs text-gray-500">{employee.email}</p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleEmployeeToggle(employee)}
                        className="text-red-500 hover:text-red-700 ml-2"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
          
          <div className="flex justify-end space-x-3 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors font-medium flex items-center"
              disabled={loading}
            >
              {loading ? (
                <><RefreshCw size={18} className="mr-1 animate-spin" /> Processing...</>
              ) : (
                <><Plus size={18} className="mr-1" /> Create Module</>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ModuleModal;