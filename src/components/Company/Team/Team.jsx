import React, { useState, useEffect } from "react";
import {
  Plus,
  Edit,
  Trash,
  ArrowUp,
  ArrowDown,
  Search,
  X,
  AlertTriangle,
  Upload,
  FileSpreadsheet,
  Download,
} from "lucide-react";

const Team = () => {
  // States for team members and API data
  const [team, setTeam] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // State for issues (kept from original implementation)
  const [issues, setIssues] = useState([
    { id: 101, assignee: 1 },
    { id: 102, assignee: 2 },
    { id: 103, assignee: 2 },
    { id: 104, assignee: 3 },
  ]);

  // State for modals
  const [isAddMemberModalOpen, setIsAddMemberModalOpen] = useState(false);
  const [isEditMemberModalOpen, setIsEditMemberModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [isBulkUploadModalOpen, setIsBulkUploadModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const [itemToDelete, setItemToDelete] = useState(null);

  // Form state for new member
  const [newMember, setNewMember] = useState({
    name: "",
    Module: "",
    email: "",
  });

  // Bulk upload states
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadLoading, setUploadLoading] = useState(false);
  const [uploadResult, setUploadResult] = useState(null);

  // Sorting state
  const [sortField, setSortField] = useState("name");
  const [sortDirection, setSortDirection] = useState("asc");

  // Search state
  const [searchTerm, setSearchTerm] = useState("");

  const getCompanyId = () => {
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      const companyId = userData?.user?.companyId;

      if (!companyId) {
        throw new Error("Company ID not found in user data");
      }
      return companyId;
    } catch (error) {
      console.error("Error parsing localStorage 'user':", error);
      return "2";
    }
  };

  // Fetch all employees from API
  useEffect(() => {
    const fetchEmployees = async () => {
      setLoading(true);
      try {
        const companyId = getCompanyId();
        console.log("Fetching employees for companyId:", companyId);

        const response = await fetch(
          `http://103.151.107.115:5000/emp/allEmp/${companyId}`
        );

        if (!response.ok) {
          throw new Error("Failed to fetch employees");
        }

        const data = await response.json();
        setTeam(
          data.employees.map((emp) => ({
            id: emp.id || emp._id,
            name: emp.firstname && emp.lastname 
              ? `${emp.firstname} ${emp.lastname}` 
              : emp.name,
            Module: emp.Module,
            email: emp.email,
            firstname: emp.firstname,
            lastname: emp.lastname,
          }))
        );
        setLoading(false);
      } catch (err) {
        setError(err.message);
        setLoading(false);
        console.error("Error fetching employees:", err);
      }
    };

    fetchEmployees();
  }, []);

const handlemanualAddMember = async (e) => {
    e.preventDefault();

    // Get company ID from localStorage
     const userData = JSON.parse(localStorage.getItem("user"));
        const companyId = userData?.user?.companyId;
    console.log("Adding employee for companyId:", companyId);
    // Create payload for API
    const payload = {
      name: newMember.name,
      role: newMember.role,
      email: newMember.email,
      companyId: companyId,
    };

    try {
      const response = await fetch("http://103.151.107.115:5000/company/manualAdd", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to add employee");
      }

      const data = await response.json();

      // Add new employee to state with returned data
      const newEmployeeWithAvatar = {
        ...data,
        id: data.id || data._id,
      };

      setTeam([...team, newEmployeeWithAvatar]);

      // Reset form
      setNewMember({
        name: "",
        role: "",
        email: "",
      });

      setIsAddMemberModalOpen(false);
    } catch (err) {
      console.error("Error adding employee:", err);
      alert("Failed to add employee: " + err.message);
    }
  };
  // Handle sorting
  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === "asc" ? "desc" : "asc");
    } else {
      setSortField(field);
      setSortDirection("asc");
    }
  };

  // Sort and filter team members
  const sortedAndFilteredTeam = [...team]
    .filter(
      (member) =>
        member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        "" ||
        member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        "" ||
        member.Module?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        ""
    )
    .sort((a, b) => {
      if (sortDirection === "asc") {
        return a[sortField] && b[sortField]
          ? a[sortField].localeCompare(b[sortField])
          : 0;
      } else {
        return a[sortField] && b[sortField]
          ? b[sortField].localeCompare(a[sortField])
          : 0;
      }
    });

  // Calculate workload percentage
  const calculateWorkload = (memberId) => {
    return Math.min(
      100,
      issues.filter((issue) => issue.assignee === memberId).length * 20
    );
  };

  // Get workload status
  const getWorkloadStatus = (percentage) => {
    if (percentage > 70)
      return { label: "High", color: "text-red-600 bg-red-50" };
    if (percentage > 30)
      return { label: "Medium", color: "text-yellow-600 bg-yellow-50" };
    return { label: "Low", color: "text-green-600 bg-green-50" };
  };

  // Handle adding a new member
  const handleAddMember = async (e) => {
    e.preventDefault();

    const companyId = getCompanyId();
    console.log("Adding employee for companyId:", companyId);

    // Split name into firstname and lastname
    const nameParts = newMember.name.trim().split(' ');
    const firstname = nameParts[0] || '';
    const lastname = nameParts.slice(1).join(' ') || '';

    const payload = {
      firstname,
      lastname,
      Module: newMember.Module,
      email: newMember.email,
      companyId: companyId,
    };

    try {
      const response = await fetch("http://103.151.107.115:5000/company/addEmp", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        throw new Error("Failed to add employee");
      }

      const data = await response.json();

      const newEmployeeWithAvatar = {
        ...data,
        id: data.id || data._id,
        name: `${data.firstname} ${data.lastname}`.trim(),
      };

      setTeam([...team, newEmployeeWithAvatar]);

      setNewMember({
        name: "",
        Module: "",
        email: "",
      });

      setIsAddMemberModalOpen(false);
    } catch (err) {
      console.error("Error adding employee:", err);
      alert("Failed to add employee: " + err.message);
    }
  };

  // Handle editing a member
  const handleEditMember = (e) => {
    e.preventDefault();
    setTeam(
      team.map((member) =>
        member.id === editingMember.id ? editingMember : member
      )
    );
    setIsEditMemberModalOpen(false);
  };

  // Handle deleting a member
  const handleDeleteMember = () => {
    if (itemToDelete && itemToDelete.type === "member") {
      setTeam(team.filter((member) => member.id !== itemToDelete.id));
      setIsDeleteConfirmOpen(false);
      setItemToDelete(null);
    }
  };

  // Handle file selection for bulk upload
  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && (file.type === "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" || 
                 file.type === "application/vnd.ms-excel")) {
      setSelectedFile(file);
      setUploadResult(null);
    } else {
      alert("Please select a valid Excel file (.xlsx or .xls)");
      e.target.value = "";
    }
  };

  // Handle bulk upload
  const handleBulkUpload = async () => {
    if (!selectedFile) {
      alert("Please select a file first");
      return;
    }

    setUploadLoading(true);
    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const companyId = getCompanyId();
      const response = await fetch(`http://103.151.107.115:5000/company/addEmp/${companyId}`, {
        method: "POST",
        body: formData,
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(data.message || "Failed to upload employees");
      }

      setUploadResult({
        success: true,
        message: data.message,
        count: data.employees?.length || 0,
      });

      // Refresh the employee list
      // const companyId = getCompanyId();
      const employeesResponse = await fetch(
        `http://103.151.107.115:5000/emp/allEmp/${companyId}`
      );
      
      if (employeesResponse.ok) {
        const employeesData = await employeesResponse.json();
        setTeam(
          employeesData.employees.map((emp) => ({
            id: emp.id || emp._id,
            name: emp.firstname && emp.lastname 
              ? `${emp.firstname} ${emp.lastname}` 
              : emp.name,
            Module: emp.Module,
            email: emp.email,
            firstname: emp.firstname,
            lastname: emp.lastname,
          }))
        );
      }

    } catch (err) {
      console.error("Error uploading employees:", err);
      setUploadResult({
        success: false,
        message: err.message,
      });
    } finally {
      setUploadLoading(false);
    }
  };

  // Download template
  const downloadTemplate = () => {
    const csvContent = "firstname,lastname,Module,email,companyId\nJohn,Doe,Developer,john.doe@example.com," + getCompanyId() + "\nJane,Smith,Designer,jane.smith@example.com," + getCompanyId();
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement("a");
    const url = URL.createObjectURL(blob);
    link.setAttribute("href", url);
    link.setAttribute("download", "employee_template.csv");
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Display loading state
  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg font-medium text-gray-700">
          Loading employees...
        </div>
      </div>
    );
  }

  // Display error state
  if (error) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="text-lg font-medium text-red-600">Error: {error}</div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg shadow">
      {/* Header and Actions */}
      <div className="p-6 border-b border-gray-200">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <h2 className="text-2xl font-bold text-gray-800">Team Members</h2>

          <div className="flex flex-col sm:flex-row gap-3 w-full sm:w-auto">
            <div className="relative flex-grow sm:flex-grow-0 sm:w-64">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search size={16} className="text-gray-400" />
              </div>
              <input
                type="text"
                placeholder="Search members..."
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setIsAddMemberModalOpen(true)}
                className="bg-teal-600 text-white px-4 py-2 rounded-md hover:bg-teal-700 transition-colors flex items-center justify-center"
              >
                <Plus size={16} className="mr-2" />
                Add Employee
              </button>

              <button
                onClick={() => setIsBulkUploadModalOpen(true)}
                className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors flex items-center justify-center"
              >
                <Upload size={16} className="mr-2" />
                Bulk Upload
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() => handleSort("name")}
                >
                  Employee
                  {sortField === "name" &&
                    (sortDirection === "asc" ? (
                      <ArrowUp size={14} className="ml-1" />
                    ) : (
                      <ArrowDown size={14} className="ml-1" />
                    ))}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                <div
                  className="flex items-center cursor-pointer"
                  onClick={() => handleSort("Module")}
                >
                  Module
                  {sortField === "Module" &&
                    (sortDirection === "asc" ? (
                      <ArrowUp size={14} className="ml-1" />
                    ) : (
                      <ArrowDown size={14} className="ml-1" />
                    ))}
                </div>
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Employee ID
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Workload
              </th>
              <th
                scope="col"
                className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
              >
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedAndFilteredTeam.length > 0 ? (
              sortedAndFilteredTeam.map((member) => {
                const workloadPercentage = calculateWorkload(member.id);
                const workloadStatus = getWorkloadStatus(workloadPercentage);

                return (
                  <tr key={member.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-shrink-0 h-8 w-8">
                          <div className="h-8 w-8 rounded-full bg-gray-300 flex items-center justify-center">
                            <span className="text-sm font-medium text-gray-700">
                              {member.name?.charAt(0)?.toUpperCase() || 'U'}
                            </span>
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="text-sm font-medium text-gray-900">
                            {member.name}
                          </div>
                          <div className="text-sm text-gray-500">
                            {member.email}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{member.Module}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">{member.id}</div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="flex-1 mr-4">
                          <div className="text-xs text-gray-500 mb-1 flex justify-between">
                            <span>
                              {
                                issues.filter(
                                  (issue) => issue.assignee === member.id
                                ).length
                              }{" "}
                              assigned
                            </span>
                            <span>{workloadPercentage}%</span>
                          </div>
                          <div className="h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div
                              className={`h-2 rounded-full ${
                                workloadPercentage > 70
                                  ? "bg-red-500"
                                  : workloadPercentage > 30
                                  ? "bg-yellow-500"
                                  : "bg-green-500"
                              }`}
                              style={{ width: `${workloadPercentage}%` }}
                            ></div>
                          </div>
                        </div>
                        <span
                          className={`text-xs px-2 py-1 rounded-full ${workloadStatus.color}`}
                        >
                          {workloadStatus.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                      <div className="flex justify-end space-x-3">
                        <button
                          onClick={() => {
                            setEditingMember({ ...member });
                            setIsEditMemberModalOpen(true);
                          }}
                          className="text-blue-600 hover:text-blue-900 transition-colors"
                          aria-label="Edit employee"
                        >
                          <Edit size={16} />
                        </button>
                        <button
                          onClick={() => {
                            setItemToDelete({
                              type: "member",
                              id: member.id,
                              name: member.name,
                            });
                            setIsDeleteConfirmOpen(true);
                          }}
                          className="text-red-600 hover:text-red-900 transition-colors"
                          aria-label="Delete employee"
                        >
                          <Trash size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td
                  colSpan="5"
                  className="px-6 py-10 text-center text-gray-500"
                >
                  No team members found matching your search.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination */}
      <div className="bg-white px-4 py-3 border-t border-gray-200 sm:px-6">
        <div className="flex items-center justify-between">
          <div className="text-sm text-gray-700">
            Showing{" "}
            <span className="font-medium">{sortedAndFilteredTeam.length}</span>{" "}
            employees
          </div>
        </div>
      </div>

      {/* Bulk Upload Modal */}
      {isBulkUploadModalOpen && (
        <div className="fixed inset-0 overflow-y-auto z-50">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center pb-4 mb-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    Bulk Upload Employees
                  </h3>
                  <button
                    onClick={() => {
                      setIsBulkUploadModalOpen(false);
                      setSelectedFile(null);
                      setUploadResult(null);
                    }}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div className="space-y-4">
                  {/* Template Download */}
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="text-sm font-medium text-blue-800">
                          Download Template
                        </h4>
                        <p className="text-sm text-blue-600 mt-1">
                          Download the Excel template with required columns
                        </p>
                      </div>
                      <button
                        onClick={downloadTemplate}
                        className="bg-blue-600 text-white px-3 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center text-sm"
                      >
                        <Download size={14} className="mr-1" />
                        Template
                      </button>
                    </div>
                  </div>

                  {/* File Upload */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      Select Excel File
                    </label>
                    <div className="flex items-center justify-center w-full">
                      <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-gray-300 border-dashed rounded-lg cursor-pointer bg-gray-50 hover:bg-gray-100">
                        <div className="flex flex-col items-center justify-center pt-5 pb-6">
                          <FileSpreadsheet size={24} className="text-gray-400 mb-2" />
                          <p className="mb-2 text-sm text-gray-500">
                            <span className="font-semibold">Click to upload</span> Excel file
                          </p>
                          <p className="text-xs text-gray-500">.xlsx or .xls files only</p>
                        </div>
                        <input
                          type="file"
                          className="hidden"
                          accept=".xlsx,.xls"
                          onChange={handleFileSelect}
                        />
                      </label>
                    </div>
                    {selectedFile && (
                      <p className="mt-2 text-sm text-gray-600">
                        Selected: {selectedFile.name}
                      </p>
                    )}
                  </div>

                  {/* Upload Result */}
                  {uploadResult && (
                    <div className={`p-4 rounded-lg ${uploadResult.success ? 'bg-green-50' : 'bg-red-50'}`}>
                      <p className={`text-sm ${uploadResult.success ? 'text-green-800' : 'text-red-800'}`}>
                        {uploadResult.message}
                      </p>
                      {uploadResult.success && uploadResult.count && (
                        <p className="text-sm text-green-600 mt-1">
                          {uploadResult.count} employees added successfully.
                        </p>
                      )}
                    </div>
                  )}

                  {/* Required Fields Info */}
                  <div className="bg-gray-50 p-4 rounded-lg">
                    <h4 className="text-sm font-medium text-gray-800 mb-2">
                      Required Excel Columns:
                    </h4>
                    <ul className="text-sm text-gray-600 space-y-1">
                      <li>• firstname</li>
                      <li>• lastname</li>
                      <li>• email</li>
                      <li>• Module</li>
                      <li>• companyId</li>
                    </ul>
                  </div>
                </div>

                <div className="mt-6 flex justify-end space-x-3">
                  <button
                    type="button"
                    className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                    onClick={() => {
                      setIsBulkUploadModalOpen(false);
                      setSelectedFile(null);
                      setUploadResult(null);
                    }}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    className="px-4 py-2 bg-green-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    onClick={handleBulkUpload}
                    disabled={!selectedFile || uploadLoading}
                  >
                    {uploadLoading ? "Uploading..." : "Upload Employees"}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Add Member Modal */}
      {isAddMemberModalOpen && (
        <div className="fixed inset-0 overflow-y-auto z-50">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center pb-4 mb-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    Add Employee
                  </h3>
                  <button
                    onClick={() => setIsAddMemberModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X size={20} />
                  </button>
                </div>

                <form onSubmit={handlemanualAddMember}>
                  <div className="mb-4">
                    <label
                      htmlFor="name"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={newMember.name}
                      onChange={(e) =>
                        setNewMember({ ...newMember, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label
                      htmlFor="Module"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Module *
                    </label>
                    <input
                      type="text"
                      id="Module"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={newMember.Module}
                      onChange={(e) =>
                        setNewMember({ ...newMember, Module: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label
                      htmlFor="email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="email"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={newMember.email}
                      onChange={(e) =>
                        setNewMember({ ...newMember, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mt-6 flex justify-end space-x-3">
                    <button
                      type="button"
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsAddMemberModalOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                     type="submit"
                      className="px-4 py-2 bg-teal-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-teal-700"
                    >
                      Add Employee
                    </button>
                  </div>
                </form>
                </div>
              </div>
            </div>
          </div>
       
      
      )}

      {/* Edit Member Modal */}
      {isEditMemberModalOpen && editingMember && (
        <div className="fixed inset-0 overflow-y-auto z-50">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="flex justify-between items-center pb-4 mb-4 border-b border-gray-200">
                  <h3 className="text-lg font-medium text-gray-900">
                    Edit Employee
                  </h3>
                  <button
                    onClick={() => setIsEditMemberModalOpen(false)}
                    className="text-gray-400 hover:text-gray-500"
                  >
                    <X size={20} />
                  </button>
                </div>

                <div onSubmit={handleEditMember}>
                  <div className="mb-4">
                    <label
                      htmlFor="edit-name"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Full Name *
                    </label>
                    <input
                      type="text"
                      id="edit-name"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={editingMember.name}
                      onChange={(e) =>
                        setEditingMember({ ...editingMember, name: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label
                      htmlFor="edit-Module"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Module *
                    </label>
                    <input
                      type="text"
                      id="edit-Module"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={editingMember.Module}
                      onChange={(e) =>
                        setEditingMember({ ...editingMember, Module: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mb-4">
                    <label
                      htmlFor="edit-email"
                      className="block text-sm font-medium text-gray-700 mb-1"
                    >
                      Email Address *
                    </label>
                    <input
                      type="email"
                      id="edit-email"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-indigo-500 focus:border-indigo-500"
                      value={editingMember.email}
                      onChange={(e) =>
                        setEditingMember({ ...editingMember, email: e.target.value })
                      }
                      required
                    />
                  </div>

                  <div className="mt-6 flex justify-end space-x-3">
                    <button
                      type="button"
                      className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      onClick={() => setIsEditMemberModalOpen(false)}
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      className="px-4 py-2 bg-blue-600 border border-transparent rounded-md text-sm font-medium text-white hover:bg-blue-700"
                      onClick={handleEditMember}
                    >
                      Update Employee
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {isDeleteConfirmOpen && itemToDelete && (
        <div className="fixed inset-0 overflow-y-auto z-50">
          <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
            <div className="fixed inset-0 transition-opacity" aria-hidden="true">
              <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
            </div>

            <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
              <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
                <div className="sm:flex sm:items-start">
                  <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                    <AlertTriangle className="h-6 w-6 text-red-600" />
                  </div>
                  <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                    <h3 className="text-lg leading-6 font-medium text-gray-900">
                      Delete Employee
                    </h3>
                    <div className="mt-2">
                      <p className="text-sm text-gray-500">
                        Are you sure you want to delete{" "}
                        <span className="font-medium">{itemToDelete.name}</span>?
                        This action cannot be undone.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
                <button
                  type="button"
                  className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={handleDeleteMember}
                >
                  Delete
                </button>
                <button
                  type="button"
                  className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
                  onClick={() => {
                    setIsDeleteConfirmOpen(false);
                    setItemToDelete(null);
                  }}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Team;