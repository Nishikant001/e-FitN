import React, { useState, useEffect } from "react";
import {
  PlusCircle,
  Edit,
  Trash2,
  Check,
  X,
  AlertCircle,
  RefreshCw,
  Plus,
  ChevronLeft,
  Layers,
  User,
  FolderTree,
  Users,
} from "lucide-react";

// Toast Notification Component
const Toast = ({ message, type = "info", onClose }) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose();
    }, 5000);

    return () => clearTimeout(timer);
  }, [onClose]);

  return (
    <div
      className={`fixed bottom-4 right-4 p-4 rounded-lg shadow-lg flex items-center z-50 max-w-md animate-fade-in
      ${
        type === "error"
          ? "bg-red-50 border-l-4 border-red-500 text-red-700"
          : type === "success"
          ? "bg-green-50 border-l-4 border-green-500 text-green-700"
          : "bg-blue-50 border-l-4 border-blue-500 text-blue-700"
      }`}
    >
      {type === "error" && (
        <AlertCircle className="h-5 w-5 mr-3 flex-shrink-0" />
      )}
      {type === "success" && <Check className="h-5 w-5 mr-3 flex-shrink-0" />}
      <p className="text-sm flex-grow">{message}</p>
      <button
        onClick={onClose}
        className="ml-4 text-gray-400 hover:text-gray-600"
      >
        <X size={16} />
      </button>
    </div>
  );
};

// Projects Component
const ProjectsManager = () => {
  const [projects, setProjects] = useState([]);
  const [subprojects, setSubprojects] = useState([]);
  const [modules, setModules] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [subprojectLoading, setSubprojectLoading] = useState(false);
  const [moduleLoading, setModuleLoading] = useState(false);
  const [fetchingCustomers, setFetchingCustomers] = useState(false); // Added missing state
  const [error, setError] = useState(null);
  const [toast, setToast] = useState(null);
  const [isApiModalOpen, setIsApiModalOpen] = useState(false);
  const [isSubprojectModalOpen, setIsSubprojectModalOpen] = useState(false);
  const [isModuleModalOpen, setIsModuleModalOpen] = useState(false);
  const [isCustomerAssignModalOpen, setIsCustomerAssignModalOpen] =
    useState(false);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [projectToDelete, setProjectToDelete] = useState(null);
  const [subprojectToDelete, setSubprojectToDelete] = useState(null);
  const [selectedProject, setSelectedProject] = useState(null);
  const [selectedSubproject, setSelectedSubproject] = useState(null);
  const [viewMode, setViewMode] = useState("projects"); // 'projects', 'subprojects', or 'modules'
  const [employees, setEmployees] = useState([]);
  const [selectedEmployeeId, setSelectedEmployeeId] = useState("");

  // Fetch projects on component mount
  useEffect(() => {
    fetchProjects();
    fetchCustomers();
    // fetchEmployees();
  }, []);

  useEffect(() => {
    const fetchEmployees = async () => {
      const companyId = JSON.parse(localStorage.getItem("user"))?.user
        ?.companyId;
      if (!companyId)
        return console.error("No companyId found in localStorage");

      try {
        const res = await fetch(
          `http://103.151.107.115:5000/emp/allEmp/${companyId}`
        );
        const data = await res.json();
        setEmployees(data.employees); // ✅ access the array inside the response object
        console.log("Fetched employees:", data.employees); // ✅ Log the fetched employees
        // assuming API returns array of employee objects
      } catch (err) {
        console.error("Failed to fetch employees:", err);
      }
    };

    fetchEmployees();
    // console.log("Employees fetched:", employees);
  }, []);

  // Function to fetch customers
  const fetchCustomers = async () => {
    setFetchingCustomers(true);
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      const companyId = userData?.user?.companyId;

      console.log("Fetching customers for companyId:", companyId);

      if (!companyId) {
        throw new Error("Company ID not found in user data");
      }

      const response = await fetch(
        `http://103.151.107.115:5000/customer/get-customers?companyId=${companyId}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Fetched customers:", data);

      // if (Array.isArray(data)) {
      //   setCustomers(data.data);
      // } else {
      setCustomers(data);
      // }
    } catch (err) {
      console.error("Error fetching customers:", err);
      setError("Failed to load customers. Please try again.");
    } finally {
      setFetchingCustomers(false);
    }
  };

  // Function to fetch projects from the API
  const fetchProjects = async () => {
    setLoading(true);
    setError(null); // Clear any previous errors
    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      const companyId = userData?.user?.companyId;

      if (!companyId) {
        throw new Error("Company ID not found in user data");
      }

      const response = await fetch(
        `http://103.151.107.115:5000/company/getproject?companyId=${companyId}`
      );
      console.log("Fetching projects for companyId:", companyId);

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Fetched projects:", data);

      if (Array.isArray(data.projects)) {
        setProjects(data.projects);
      } else {
        throw new Error("Invalid data format from server");
      }
    } catch (err) {
      setError(err.message);
      showToast(`Error: ${err.message}`, "error");
    } finally {
      setLoading(false);
    }
  };

  // Function to fetch subprojects for a specific project
  const fetchSubprojects = async (projectId) => {
    if (!projectId) {
      showToast("Invalid project ID", "error");
      return;
    }

    setSubprojectLoading(true);
    try {
      console.log("Fetching subprojects for projectId:", projectId);

      const response = await fetch(
        `http://103.151.107.115:5000/subproject/subproject/${projectId}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Fetched subprojects:", data);

      if (Array.isArray(data.subprojects)) {
        setSubprojects(data.subprojects);
      } else {
        // If no subprojects yet, set empty array
        setSubprojects([]);
      }
    } catch (err) {
      showToast(`Error fetching subprojects: ${err.message}`, "error");
    } finally {
      setSubprojectLoading(false);
    }
  };

  // Function to fetch modules for a specific subproject
  const fetchModules = async (subprojectId) => {
    if (!subprojectId) {
      showToast("Invalid subproject ID", "error");
      return;
    }

    setModuleLoading(true);
    try {
      console.log("Fetching modules for subprojectId:", subprojectId);

      const response = await fetch(
        `http://103.151.107.115:5000/company/getModule/${subprojectId}`
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Fetched modules:", data);

      if (Array.isArray(data.modules)) {
        setModules(data.modules);
      } else {
        // If no modules yet, set empty array
        setModules([]);
      }
    } catch (err) {
      showToast(`Error fetching modules: ${err.message}`, "error");
    } finally {
      setModuleLoading(false);
    }
  };

  // Function to handle project creation
  const handleProjectSave = (project) => {
    setProjects([...projects, project]);
    showToast(`Project "${project.name}" was created successfully`, "success");
  };

  // Function to handle subproject creation
  const handleSubprojectSave = (subproject) => {
    setSubprojects([...subprojects, subproject]);
    showToast(
      `Subproject "${subproject.name}" was created successfully`,
      "success"
    );
  };

  // Function to handle module creation
  const handleModuleSave = (module) => {
    setModules([...modules, module]);
    showToast(`Module "${module.name}" was created successfully`, "success");
  };

  // Function to handle project deletion
  const handleDeleteProjectConfirm = async () => {
    if (!projectToDelete) return;

    try {
      const response = await fetch(
        `http://103.151.107.115:5000/company/deleteProject/${projectToDelete._id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setProjects(
        projects.filter((project) => project._id !== projectToDelete._id)
      );
      showToast(
        `Project "${projectToDelete.name}" was deleted successfully`,
        "success"
      );
    } catch (err) {
      showToast(`Failed to delete project: ${err.message}`, "error");
    } finally {
      setProjectToDelete(null); // Clear the project to delete
      setIsConfirmModalOpen(false);
    }
  };

  // Function to handle subproject deletion
  const handleDeleteSubprojectConfirm = async () => {
    if (!subprojectToDelete) return;

    try {
      const response = await fetch(
        `http://103.151.107.115:5000/subproject/subproject/${subprojectToDelete._id}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setSubprojects(
        subprojects.filter(
          (subproject) => subproject._id !== subprojectToDelete._id
        )
      );
      showToast(
        `Subproject "${subprojectToDelete.name}" was deleted successfully`,
        "success"
      );
    } catch (err) {
      showToast(`Failed to delete subproject: ${err.message}`, "error");
    } finally {
      setSubprojectToDelete(null); // Clear the subproject to delete
      setIsConfirmModalOpen(false);
    }
  };

  // Function to handle module deletion
  const handleModuleDelete = async (moduleId, moduleName) => {
    if (!moduleId) {
      showToast("Invalid module ID", "error");
      return;
    }

    try {
      const response = await fetch(
        `http://103.151.107.115:5000/company/deleteModule/${moduleId}`,
        {
          method: "DELETE",
          headers: {
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        throw new Error(`API error: ${response.status}`);
      }

      setModules(modules.filter((module) => module._id !== moduleId));
      showToast(`Module "${moduleName}" was deleted successfully`, "success");
    } catch (err) {
      showToast(`Failed to delete module: ${err.message}`, "error");
    }
  };

  // Function to initiate project deletion
  const handleDeleteProjectClick = (project) => {
    setProjectToDelete(project);
    setIsConfirmModalOpen(true);
  };

  // Function to initiate subproject deletion
  const handleDeleteSubprojectClick = (subproject) => {
    setSubprojectToDelete(subproject);
    setIsConfirmModalOpen(true);
  };

  // Function to handle project selection and show subprojects
  const handleProjectClick = (project) => {
    if (!project) {
      showToast("Invalid project selection", "error");
      return;
    }

    setSelectedProject(project);
    // Check if project has _id or id property and use the appropriate one
    const projectId = project._id || project.id;
    console.log("Selected project:", project);
    fetchSubprojects(projectId);
    setViewMode("subprojects");
  };

  // Function to handle subproject selection and show modules
  const handleSubprojectClick = (subproject) => {
    if (!subproject) {
      showToast("Invalid subproject selection", "error");
      return;
    }

    setSelectedSubproject(subproject);
    // Check if subproject has _id or id property and use the appropriate one
    const subprojectId = subproject._id || subproject.id;
    console.log("Selected subproject:", subproject);
    fetchModules(subprojectId);
    setViewMode("modules");
  };

  // Function to go back to projects view
  const handleBackToProjects = () => {
    setViewMode("projects");
    setSelectedProject(null);
    setSelectedSubproject(null);
  };

  // Function to go back to subprojects view
  const handleBackToSubprojects = () => {
    setViewMode("subprojects");
    setSelectedSubproject(null);
  };

  // Function to open the subproject creation modal with selected project
  const openSubprojectModal = () => {
    if (!selectedProject) {
      showToast("No project selected", "error");
      return;
    }
    setIsSubprojectModalOpen(true);
  };

  // Function to open the module creation modal with selected subproject
  const openModuleModal = () => {
    if (!selectedSubproject) {
      showToast("No subproject selected", "error");
      return;
    }
    setIsModuleModalOpen(true);
  };

  // Function to open customer assignment modal
  const openCustomerAssignModal = (project) => {
    setSelectedProject(project);
    setIsCustomerAssignModalOpen(true);
  };

  // Function to display toast notifications
  const showToast = (message, type = "info") => {
    setToast({ message, type });
  };

  // Function to close toast notifications
  const closeToast = () => {
    setToast(null);
  };

  // Render based on view mode
  const renderContent = () => {
    switch (viewMode) {
      case "projects":
        return renderProjectsView();
      case "subprojects":
        return renderSubprojectsView();
      case "modules":
        return renderModulesView();
      default:
        return renderProjectsView();
    }
  };

  // Projects View
  const renderProjectsView = () => (
    <>
      <div className="mb-8 flex justify-between items-center">
        <h1 className="text-2xl font-bold text-gray-800">Projects</h1>
        <button
          onClick={() => setIsApiModalOpen(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
        >
          <PlusCircle size={18} className="mr-2" /> Add Project
        </button>
      </div>

      {error && (
        <div className="mb-6 p-4 bg-red-50 border-l-4 border-red-500 text-red-700 rounded-r-md">
          <p className="font-medium">Error</p>
          <p>{error}</p>
          <button
            onClick={() => fetchProjects()}
            className="mt-2 text-red-700 hover:text-red-800 underline flex items-center"
          >
            <RefreshCw size={16} className="mr-1" /> Try Again
          </button>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="animate-spin h-8 w-8 text-blue-600" />
          <span className="ml-2 text-gray-600">Loading projects...</span>
        </div>
      ) : projects.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">No projects found</p>
          <button
            onClick={() => setIsApiModalOpen(true)}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
          >
            <PlusCircle size={18} className="mr-2" /> Create Your First Project
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => (
            <div
              key={project._id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className="p-6 cursor-pointer"
                onClick={() => handleProjectClick(project)}
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {project.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {project.description || "No description provided"}
                </p>

                {/* Customer label if assigned */}
                {project.customers && project.customers.length > 0 && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {project.customers.map((customer, idx) => (
                      <span
                        key={idx}
                        className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full"
                      >
                        {customer.name ||
                          `Customer #${customer.id || customer.customerId}`}
                      </span>
                    ))}
                  </div>
                )}
              </div>
              <div className="px-6 pb-4 flex justify-end space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    openCustomerAssignModal(project);
                  }}
                  className="p-2 text-green-600 hover:bg-green-50 rounded-full transition-colors"
                  title="Assign Customers"
                >
                  <Users size={18} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleProjectClick(project);
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                  title="View Subprojects"
                >
                  <FolderTree size={18} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteProjectClick(project);
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Delete Project"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  // Subprojects View
  const renderSubprojectsView = () => (
    <>
      <div className="mb-8">
        <button
          onClick={handleBackToProjects}
          className="text-blue-600 hover:text-blue-800 flex items-center mb-4"
        >
          <ChevronLeft size={20} /> Back to Projects
        </button>

        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {selectedProject?.name} - Subprojects
            </h1>
            <p className="text-gray-600 mt-1">{selectedProject?.description}</p>
          </div>
          <button
            onClick={openSubprojectModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
          >
            <PlusCircle size={18} className="mr-2" /> Add Subproject
          </button>
        </div>
      </div>

      {subprojectLoading ? (
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="animate-spin h-8 w-8 text-blue-600" />
          <span className="ml-2 text-gray-600">Loading subprojects...</span>
        </div>
      ) : subprojects.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">
            No subprojects found for this project
          </p>
          <button
            onClick={openSubprojectModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
          >
            <PlusCircle size={18} className="mr-2" /> Create Your First
            Subproject
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {subprojects.map((subproject) => (
            <div
              key={subproject._id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div
                className="p-6 cursor-pointer"
                onClick={() => handleSubprojectClick(subproject)}
              >
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {subproject.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4 line-clamp-3">
                  {subproject.description || "No description provided"}
                </p>
              </div>
              <div className="px-6 pb-4 flex justify-end space-x-2">
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleSubprojectClick(subproject);
                  }}
                  className="p-2 text-blue-600 hover:bg-blue-50 rounded-full transition-colors"
                  title="View Modules"
                >
                  <Layers size={18} />
                </button>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDeleteSubprojectClick(subproject);
                  }}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Delete Subproject"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  // Modules View
  const renderModulesView = () => (
    <>
      <div className="mb-8">
        <div className="flex space-x-2 text-blue-600 hover:text-blue-800 mb-4">
          <button onClick={handleBackToProjects} className="flex items-center">
            <ChevronLeft size={20} /> Back to Projects
          </button>
          <span>/</span>
          <button
            onClick={handleBackToSubprojects}
            className="flex items-center"
          >
            Back to Subprojects
          </button>
        </div>

        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-bold text-gray-800">
              {selectedProject?.name} / {selectedSubproject?.name} - Modules
            </h1>
            <p className="text-gray-600 mt-1">
              {selectedSubproject?.description}
            </p>
          </div>
          <button
            onClick={openModuleModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors flex items-center"
          >
            <PlusCircle size={18} className="mr-2" /> Add Module
          </button>
        </div>
      </div>

      {moduleLoading ? (
        <div className="flex justify-center items-center py-12">
          <RefreshCw className="animate-spin h-8 w-8 text-blue-600" />
          <span className="ml-2 text-gray-600">Loading modules...</span>
        </div>
      ) : modules.length === 0 ? (
        <div className="text-center py-12 bg-gray-50 rounded-lg border border-gray-200">
          <p className="text-gray-500 mb-4">
            No modules found for this subproject
          </p>
          <button
            onClick={openModuleModal}
            className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors inline-flex items-center"
          >
            <PlusCircle size={18} className="mr-2" /> Create Your First Module
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {modules.map((module) => (
            <div
              key={module._id}
              className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-md transition-shadow"
            >
              <div className="p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-2">
                  {module.name}
                </h3>
                <p className="text-gray-600 text-sm mb-4">
                  {module.description || "No description provided"}
                </p>
                <label className="block mb-2 text-sm font-medium text-gray-700">
                  Assign to Employee
                </label>
                <select
                  value={selectedEmployeeId}
                  onChange={(e) => setSelectedEmployeeId(e.target.value)}
                  className="w-full border border-gray-300 rounded-lg px-4 py-2 text-sm focus:outline-none focus:ring focus:ring-blue-200"
                >
                  <option value="">-- Select Employee --</option>
                  {employees.map((emp) => (
                    <option key={emp.id} value={emp.id}>
                      {emp.name} ({emp.email})
                    </option>
                  ))}
                </select>

                {/* Display assigned employee info if available */}
                {module.employeeId && (
                  <div className="mt-4 p-3 bg-blue-50 rounded-lg flex items-start">
                    <User
                      size={18}
                      className="mr-2 text-blue-600 flex-shrink-0 mt-0.5"
                    />
                    <div className="text-sm">
                      <p className="font-medium text-blue-800">Assigned To:</p>
                      <p className="text-gray-700">
                        {`${module.employee?.firstName || ""} ${module.employee?.lastName || "Unknown Employee"}`}
                      </p>
                      {module.employee?.email && (
  <p className="text-gray-600">{module.employee.email}</p>
)}
                    </div>
                  </div>
                )}
              </div>
              <div className="px-6 pb-4 flex justify-end space-x-2">
                <button
                  onClick={() => handleModuleDelete(module._id, module.name)}
                  className="p-2 text-red-600 hover:bg-red-50 rounded-full transition-colors"
                  title="Delete Module"
                >
                  <Trash2 size={18} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );

  return (
    <div className="container mx-auto px-4 py-8">
      {renderContent()}

      {/* Project Creation Modal */}
      <TechnologyApiModal
        isOpen={isApiModalOpen}
        onClose={() => setIsApiModalOpen(false)}
        onSave={handleProjectSave}
        customers={customers} // Pass customers to modal
        fetchingCustomers={fetchingCustomers} // Pass loading state
      />

      {/* Subproject Creation Modal */}
      {selectedProject && (
        <SubprojectModal
          isOpen={isSubprojectModalOpen}
          onClose={() => setIsSubprojectModalOpen(false)}
          onSave={handleSubprojectSave}
          projectId={selectedProject._id || selectedProject.id}
        />
      )}

      {/* Module Creation Modal */}
      {selectedSubproject && (
        <ModuleModal
          isOpen={isModuleModalOpen}
          onClose={() => setIsModuleModalOpen(false)}
          onSave={handleModuleSave}
          projectId={selectedSubproject._id || selectedSubproject.id} // Using subproject id here
        />
      )}

      {/* Customer Assignment Modal */}
      {selectedProject && (
        <CustomerAssignModal
          isOpen={isCustomerAssignModalOpen}
          onClose={() => setIsCustomerAssignModalOpen(false)}
          project={selectedProject}
          customers={customers}
          onSuccess={() => {
            fetchProjects(); // Refresh projects after assignment
            setIsCustomerAssignModalOpen(false);
          }}
        />
      )}

      {/* Confirmation Modal for project deletion */}
      {projectToDelete && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={handleDeleteProjectConfirm}
          title="Delete Project"
          message={`Are you sure you want to delete "${projectToDelete?.name}"? This action cannot be undone.`}
        />
      )}

      {/* Confirmation Modal for subproject deletion */}
      {subprojectToDelete && (
        <ConfirmationModal
          isOpen={isConfirmModalOpen}
          onClose={() => setIsConfirmModalOpen(false)}
          onConfirm={handleDeleteSubprojectConfirm}
          title="Delete Subproject"
          message={`Are you sure you want to delete "${subprojectToDelete?.name}"? This action cannot be undone.`}
        />
      )}

      {/* Toast Notification */}
      {toast && (
        <Toast message={toast.message} type={toast.type} onClose={closeToast} />
      )}
    </div>
  );
};

// TechnologyApiModal Component for Projects
const TechnologyApiModal = ({
  isOpen,
  onClose,
  onSave,
  customers,
  fetchingCustomers,
}) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    selectedCustomer: "", // just one customer
    employeeId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: "",
        description: "",
        selectedCustomers: [],
      });
      setError(null);
    }
  }, [isOpen]);

  const handleCheckboxChange = (customerId) => {
    setFormData((prevState) => ({
      ...prevState,
      selectedCustomer: customerId, // store just one
    }));
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleCustomerToggle = (customerId) => {
    setFormData((prev) => {
      const selectedCustomers = [...prev.selectedCustomers];
      const index = selectedCustomers.indexOf(customerId);

      if (index === -1) {
        selectedCustomers.push(customerId);
      } else {
        selectedCustomers.splice(index, 1);
      }

      console.log("Selected customers:", selectedCustomers); // ✅ Log here

      return {
        ...prev,
        selectedCustomers,
      };
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      const userData = JSON.parse(localStorage.getItem("user"));
      const companyId = userData?.user?.companyId;

      console.log("Fetching customers for companyId:", companyId);

      if (!companyId) {
        throw new Error("Company ID not found in user data");
      }

      const projectData = {
        name: formData.name,
        description: formData.description,
        companyId,
        customerId: formData.selectedCustomer, // ✅ send correct field
      };

      const response = await fetch(
        "http://103.151.107.115:5000/company/createProject",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(projectData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Project created:", data);

      if (data.project) {
        onSave(data.project);
        onClose();
      } else {
        throw new Error("No project data returned from server");
      }
    } catch (err) {
      console.error("Error creating project:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3
                  className="text-lg leading-6 font-medium text-gray-900"
                  id="modal-title"
                >
                  Create New Project
                </h3>
                <div className="mt-6">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Project Name*
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Enter project name"
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="description"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Description
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Describe the project"
                      ></textarea>
                    </div>

                    {/* Customers Selection */}
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Assigned Customers
                      </label>

                      {fetchingCustomers ? (
                        <div className="flex justify-center py-4">
                          <RefreshCw className="animate-spin h-5 w-5 text-blue-600" />
                          <span className="ml-2 text-sm text-gray-600">
                            Loading customers...
                          </span>
                        </div>
                      ) : customers.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">
                          No customers available
                        </p>
                      ) : (
                        <div className="max-h-48 overflow-y-auto border border-gray-200 rounded-md p-2">
                          {customers.map((customer) => (
                            <div key={customer.id}>
                              <label className="flex items-center space-x-2">
                                <input
                                  type="checkbox"
                                  value={customer.id}
                                  checked={
                                    formData.selectedCustomer === customer.id
                                  }
                                  onChange={() =>
                                    handleCheckboxChange(customer.id)
                                  }
                                />
                                <span>{customer.name}</span>
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                      <p className="text-xs text-gray-500 mt-1">
                        You can also assign customers later
                      </p>
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700">
                        <p className="text-sm">{error}</p>
                      </div>
                    )}

                    <div className="mt-6 flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
                          isSubmitting
                            ? "bg-blue-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {isSubmitting ? (
                          <span className="flex items-center">
                            <RefreshCw
                              size={16}
                              className="animate-spin mr-2"
                            />{" "}
                            Creating...
                          </span>
                        ) : (
                          "Create Project"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// SubprojectModal Component
const SubprojectModal = ({ isOpen, onClose, onSave, projectId }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: "",
        description: "",
      });
      setError(null);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({
      ...formData,
      [name]: value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!projectId) {
        throw new Error("Project ID is required");
      }

      const subprojectData = {
        name: formData.name,
        description: formData.description,
        projectId,
      };

      const response = await fetch(
        "http://103.151.107.115:5000/subproject/subproject",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(subprojectData),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Subproject created:", data);

      if (data.subproject) {
        onSave(data.subproject);
        onClose();
      } else {
        throw new Error("No subproject data returned from server");
      }
    } catch (err) {
      console.error("Error creating subproject:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3
                  className="text-lg leading-6 font-medium text-gray-900"
                  id="modal-title"
                >
                  Create New Subproject
                </h3>
                <div className="mt-6">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Subproject Name*
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Enter subproject name"
                        required
                      />
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="description"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Description
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows="3"
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Describe the subproject"
                      ></textarea>
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700">
                        <p className="text-sm">{error}</p>
                      </div>
                    )}

                    <div className="mt-6 flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
                          isSubmitting
                            ? "bg-blue-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {isSubmitting ? (
                          <span className="flex items-center">
                            <RefreshCw
                              size={16}
                              className="animate-spin mr-2"
                            />{" "}
                            Creating...
                          </span>
                        ) : (
                          "Create Subproject"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// ModuleModal Component
// ModuleModal Component
// ModuleModal Component
const ModuleModal = ({ isOpen, onClose, onSave, projectId }) => {
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    employeeId: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [employees, setEmployees] = useState([]);
  const [modules, setModules] = useState([]);
  const [selectedModules, setSelectedModules] = useState([]);
  const [isLoadingModules, setIsLoadingModules] = useState(false);
  const [moduleEmployees, setModuleEmployees] = useState({}); // Store employees for each module

  // Update employees dropdown based on selected modules
  useEffect(() => {
    const updateEmployeesDropdown = () => {
      if (selectedModules.length === 0) {
        // No modules selected, clear employees
        setEmployees([]);
        return;
      }

      // Get all unique employees from selected modules
      const uniqueEmployees = new Map();
      
      selectedModules.forEach(moduleId => {
        const moduleEmps = moduleEmployees[moduleId] || [];
        moduleEmps.forEach(emp => {
          uniqueEmployees.set(emp.id, emp);
        });
      });

      // Convert Map back to array
      const availableEmployees = Array.from(uniqueEmployees.values());
      setEmployees(availableEmployees);
      
      console.log("Updated employees based on selected modules:", availableEmployees);
    };

    updateEmployeesDropdown();
  }, [selectedModules, moduleEmployees]);

  // Fetch modules when modal opens
  useEffect(() => {
    const fetchModules = async () => {
      if (!isOpen) return;
      
      const companyId = JSON.parse(localStorage.getItem("user"))?.user
        ?.companyId;
      if (!companyId) {
        console.error("No companyId found in localStorage");
        return;
      }

      setIsLoadingModules(true);
      try {
        const res = await fetch(
          `http://103.151.107.115:5000/uploadedModule/modules/by-company/${companyId}`
        );
        const data = await res.json();
        setModules(data.modules || []);
        console.log("Fetched modules:", data.modules);
        
        // Fetch employees for each module
        if (data.modules && data.modules.length > 0) {
          await fetchModuleEmployees(data.modules);
        }
      } catch (err) {
        console.error("Failed to fetch modules:", err);
        setError("Failed to load modules");
      } finally {
        setIsLoadingModules(false);
      }
    };

    fetchModules();
  }, [isOpen]);

  // New function to fetch employees for each module
  const fetchModuleEmployees = async (modulesList) => {
    const employeeData = {};
    
    try {
      // Fetch employees for each module in parallel
      const promises = modulesList.map(async (module) => {
        try {
          const res = await fetch(
            `http://103.151.107.115:5000/uploadedModule/modules/${module.id}/employees`
          );
          const data = await res.json();
          
          if (res.ok && data.uplodeModule?.employees) {
            employeeData[module.id] = data.uplodeModule.employees;
          } else {
            employeeData[module.id] = [];
          }
        } catch (err) {
          console.error(`Failed to fetch employees for module ${module.id}:`, err);
          employeeData[module.id] = [];
        }
      });

      await Promise.all(promises);
      setModuleEmployees(employeeData);
      console.log("Fetched module employees:", employeeData);
    } catch (err) {
      console.error("Error fetching module employees:", err);
    }
  };

  // Debug employees state when it changes
  useEffect(() => {
    console.log("Current employees state:", employees);
  }, [employees]);

  // Reset form when modal opens/closes
  useEffect(() => {
    if (isOpen) {
      setFormData({
        name: "",
        description: "",
        employeeId: "",
      });
      setSelectedModules([]);
      setEmployees([]); // Clear employees when modal opens
      setError(null);
    }
  }, [isOpen]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prevData => ({
      ...prevData,
      [name]: value,
    }));
  };

  // Handle module checkbox selection with auto-fill module name
  const handleModuleSelect = (moduleId) => {
    setSelectedModules(prev => {
      let newSelectedModules;
      if (prev.includes(moduleId)) {
        newSelectedModules = prev.filter(id => id !== moduleId);
      } else {
        newSelectedModules = [...prev, moduleId];
      }

      // Auto-fill module name based on selected modules
      updateModuleName(newSelectedModules);
      
      // Reset employee selection when modules change
      setFormData(prevData => ({
        ...prevData,
        employeeId: ""
      }));
      
      return newSelectedModules;
    });
  };

  // Function to update the module name input based on selected modules
  const updateModuleName = (selectedModuleIds) => {
    if (selectedModuleIds.length === 0) {
      // If no modules selected, clear the name field
      setFormData(prev => ({ ...prev, name: "" }));
    } else if (selectedModuleIds.length === 1) {
      // If only one module selected, use its name
      const selectedModule = modules.find(module => module.id === selectedModuleIds[0]);
      const moduleName = selectedModule?.name || selectedModule?.moduleName || "";
      setFormData(prev => ({ ...prev, name: moduleName }));
    } else {
      // If multiple modules selected, combine their names
      const selectedModuleNames = selectedModuleIds.map(id => {
        const module = modules.find(module => module.id === id);
        return module?.name || module?.moduleName || "";
      }).filter(name => name); // Remove empty names
      
      const combinedName = selectedModuleNames.join(", ");
      setFormData(prev => ({ ...prev, name: combinedName }));
    }
  };

  // Select/Deselect all modules
  const handleSelectAllModules = (selectAll) => {
    if (selectAll) {
      const allModuleIds = modules.map(module => module.id);
      setSelectedModules(allModuleIds);
      updateModuleName(allModuleIds);
    } else {
      setSelectedModules([]);
      updateModuleName([]);
    }
    
    // Reset employee selection when modules change
    setFormData(prevData => ({
      ...prevData,
      employeeId: ""
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!projectId) {
        throw new Error("Subproject ID is required");
      }

      // Log the data being sent to help with debugging
      const moduleData = {
        name: formData.name,
        description: formData.description,
        subprojectId: projectId,
        employeeId: formData.employeeId || null,
        selectedModules: selectedModules, // Include selected modules
      };
      
      console.log("Sending module data:", moduleData);

      const response = await fetch(
        "http://103.151.107.115:5000/company/createModule",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(moduleData),
        }
      );

      // Better error handling for different response statuses
      if (!response.ok) {
        let errorMessage;
        try {
          const errorData = await response.json();
          errorMessage = errorData.message || errorData.error || `Server error: ${response.status}`;
          console.error("Server error details:", errorData);
        } catch (jsonError) {
          try {
            errorMessage = await response.text() || `Server error: ${response.status}`;
          } catch (textError) {
            errorMessage = `Failed with status: ${response.status}`;
          }
        }
        throw new Error(errorMessage);
      }

      const data = await response.json();
      console.log("Module created successfully:", data);

      if (data.module) {
        onSave(data.module);
        onClose();
      } else {
        throw new Error("No module data returned from server");
      }
    } catch (err) {
      console.error("Error creating module:", err);
      setError(err.message || "Failed to create module. Please check the server logs.");
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-2xl sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3
                  className="text-lg leading-6 font-medium text-gray-900"
                  id="modal-title"
                >
                  Create New Module
                </h3>
                <div className="mt-6">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label
                        htmlFor="name"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Module Name*
                      </label>
                      <input
                        type="text"
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Enter module name or select from modules below"
                        required
                      />
                      <p className="text-xs text-gray-500 mt-1">
                        This field will auto-fill when you select modules below
                      </p>
                    </div>

                    <div className="mb-4">
                      <label
                        htmlFor="description"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Description
                      </label>
                      <textarea
                        id="description"
                        name="description"
                        value={formData.description}
                        onChange={handleChange}
                        rows={3}
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        placeholder="Describe the module"
                      />
                    </div>
                    
                    <div className="mb-4">
                      <label
                        htmlFor="employeeId"
                        className="block text-sm font-medium text-gray-700 mb-1"
                      >
                        Assign Employee {selectedModules.length > 0 && (
                          <span className="text-xs text-gray-500">
                            (from selected modules)
                          </span>
                        )}
                      </label>
                      <select
                        id="employeeId"
                        name="employeeId"
                        value={formData.employeeId}
                        onChange={handleChange}
                        className="shadow-sm focus:ring-blue-500 focus:border-blue-500 block w-full sm:text-sm border-gray-300 rounded-md"
                        disabled={selectedModules.length === 0}
                      >
                        <option value="">
                          {selectedModules.length === 0 
                            ? "Select modules first to see available employees" 
                            : "Select Employee"
                          }
                        </option>
                        {Array.isArray(employees) && employees.length > 0 ? (
                          employees.map((emp) => (
                            <option 
                              key={emp.id || emp._id} 
                              value={emp.id || emp._id}
                            >
                              {emp.name || emp.fullName || "Unnamed"} 
                              {emp.email ? ` (${emp.email})` : ''}
                            </option>
                          ))
                        ) : selectedModules.length > 0 ? (
                          <option value="" disabled>No employees assigned to selected modules</option>
                        ) : null}
                      </select>
                      {selectedModules.length === 0 && (
                        <p className="text-xs text-gray-500 mt-1">
                          Select one or more modules to see employees assigned to them
                        </p>
                      )}
                    </div>

                    {/* Modules Selection Section */}
                    <div className="mb-4">
                      <div className="flex items-center justify-between mb-2">
                        <label className="block text-sm font-medium text-gray-700">
                          Select Modules
                        </label>
                        {modules.length > 0 && (
                          <div className="flex items-center space-x-2">
                            <button
                              type="button"
                              onClick={() => handleSelectAllModules(true)}
                              className="text-xs text-blue-600 hover:text-blue-800"
                            >
                              Select All
                            </button>
                            <span className="text-gray-300">|</span>
                            <button
                              type="button"
                              onClick={() => handleSelectAllModules(false)}
                              className="text-xs text-blue-600 hover:text-blue-800"
                            >
                              Deselect All
                            </button>
                          </div>
                        )}
                      </div>

                      <div className="border border-gray-300 rounded-md p-3 max-h-48 overflow-y-auto">
                        {isLoadingModules ? (
                          <div className="flex items-center justify-center py-4">
                            <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-blue-600"></div>
                            <span className="ml-2 text-sm text-gray-600">Loading modules...</span>
                          </div>
                        ) : modules.length > 0 ? (
                          <div className="space-y-3">
                            {modules.map((module) => (
                              <div key={module.id} className="border-b border-gray-100 pb-3 last:border-b-0">
                                <div className="flex items-start">
                                  <input
                                    type="checkbox"
                                    id={`module-${module.id}`}
                                    checked={selectedModules.includes(module.id)}
                                    onChange={() => handleModuleSelect(module.id)}
                                    className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded mt-1"
                                  />
                                  <div className="ml-3 flex-1">
                                    <label
                                      htmlFor={`module-${module.id}`}
                                      className="text-sm text-gray-700 cursor-pointer"
                                    >
                                      <div className="font-medium">{module.name || module.moduleName || 'Unnamed Module'}</div>
                                      {module.description && (
                                        <div className="text-xs text-gray-500 mt-1">
                                          {module.description}
                                        </div>
                                      )}
                                    </label>
                                    
                                    {/* Display assigned employees for this module */}
                                    {moduleEmployees[module.id] && moduleEmployees[module.id].length > 0 && (
                                      <div className="mt-2">
                                        <div className="text-xs font-medium text-gray-600 mb-1">
                                          Assigned Employees:
                                        </div>
                                        <div className="flex flex-wrap gap-1">
                                          {moduleEmployees[module.id].map((employee, index) => (
                                            <span
                                              key={employee.id || index}
                                              className="inline-flex items-center px-2 py-1 rounded-full text-xs bg-blue-100 text-blue-800"
                                            >
                                              {employee.fullName || employee.name || 'Unknown'}
                                              {employee.email && (
                                                <span className="ml-1 text-blue-600">
                                                  ({employee.email})
                                                </span>
                                              )}
                                            </span>
                                          ))}
                                        </div>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        ) : (
                          <div className="text-center py-4 text-sm text-gray-500">
                            No modules available
                          </div>
                        )}
                      </div>

                      {selectedModules.length > 0 && (
                        <div className="mt-2 text-xs text-gray-600">
                          {selectedModules.length} module{selectedModules.length > 1 ? 's' : ''} selected
                        </div>
                      )}
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700">
                        <p className="text-sm">{error}</p>
                      </div>
                    )}

                    <div className="mt-6 flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
                          isSubmitting
                            ? "bg-blue-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {isSubmitting ? (
                          <span className="flex items-center">
                            <RefreshCw
                              size={16}
                              className="animate-spin mr-2"
                            />{" "}
                            Creating...
                          </span>
                        ) : (
                          "Create Module"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};









// Customer Assignment Modal
const CustomerAssignModal = ({
  isOpen,
  onClose,
  project,
  customers,
  onSuccess,
}) => {
  const [selectedCustomers, setSelectedCustomers] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (isOpen && project) {
      // Initialize with currently assigned customers
      const currentCustomerIds = project.customers
        ? project.customers.map((c) => c._id || c.id || c.customerId)
        : [];

      setSelectedCustomers(currentCustomerIds);
      setError(null);
    }
  }, [isOpen, project]);

  const handleCustomerToggle = (customerId) => {
    setSelectedCustomers((prev) => {
      const updatedSelection = [...prev];
      const index = updatedSelection.indexOf(customerId);

      if (index === -1) {
        updatedSelection.push(customerId);
      } else {
        updatedSelection.splice(index, 1);
      }

      return updatedSelection;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);

    try {
      if (!project || !project._id) {
        throw new Error("Project information is missing");
      }

      const response = await fetch(
        `http://103.151.107.115:5000/project/assign-customers/${project._id}`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ customerIds: selectedCustomers }),
        }
      );

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.message || `Error: ${response.status}`);
      }

      const data = await response.json();
      console.log("Customers assigned:", data);
      onSuccess();
    } catch (err) {
      console.error("Error assigning customers:", err);
      setError(err.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-10 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left w-full">
                <h3
                  className="text-lg leading-6 font-medium text-gray-900"
                  id="modal-title"
                >
                  Assign Customers to {project?.name}
                </h3>
                <div className="mt-6">
                  <form onSubmit={handleSubmit}>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-gray-700 mb-2">
                        Select Customers
                      </label>

                      {customers.length === 0 ? (
                        <p className="text-sm text-gray-500 py-2">
                          No customers available
                        </p>
                      ) : (
                        <div className="max-h-60 overflow-y-auto border border-gray-200 rounded-md p-2">
                          {customers.map((customer) => (
                            <div
                              key={customer.id}
                              className="flex items-center py-2 border-b border-gray-100 last:border-0"
                            >
                              <input
                                type="checkbox"
                                id={`assign-customer-${customer.id}`}
                                checked={selectedCustomers.includes(
                                  customer.id
                                )}
                                onChange={() =>
                                  handleCustomerToggle(customer.id)
                                }
                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                              />
                              <label
                                htmlFor={`assign-customer-${customer.id}`}
                                className="ml-2 block text-sm text-gray-700"
                              >
                                {customer.name || "Unnamed Customer"}
                                {customer.email && (
                                  <span className="block text-xs text-gray-500">
                                    {customer.email}
                                  </span>
                                )}
                              </label>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {error && (
                      <div className="mb-4 p-3 bg-red-50 border-l-4 border-red-500 text-red-700">
                        <p className="text-sm">{error}</p>
                      </div>
                    )}

                    <div className="mt-6 flex justify-end space-x-3">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:bg-gray-50"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting}
                        className={`px-4 py-2 rounded-md text-sm font-medium text-white ${
                          isSubmitting
                            ? "bg-blue-400 cursor-not-allowed"
                            : "bg-blue-600 hover:bg-blue-700"
                        }`}
                      >
                        {isSubmitting ? (
                          <span className="flex items-center">
                            <RefreshCw
                              size={16}
                              className="animate-spin mr-2"
                            />{" "}
                            Saving...
                          </span>
                        ) : (
                          "Save Assignments"
                        )}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// Confirmation Modal Component
const ConfirmationModal = ({ isOpen, onClose, onConfirm, title, message }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-20 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 transition-opacity" aria-hidden="true">
          <div className="absolute inset-0 bg-gray-500 opacity-75"></div>
        </div>

        <span
          className="hidden sm:inline-block sm:align-middle sm:h-screen"
          aria-hidden="true"
        >
          &#8203;
        </span>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
            <div className="sm:flex sm:items-start">
              <div className="mx-auto flex-shrink-0 flex items-center justify-center h-12 w-12 rounded-full bg-red-100 sm:mx-0 sm:h-10 sm:w-10">
                <AlertCircle className="h-6 w-6 text-red-600" />
              </div>
              <div className="mt-3 text-center sm:mt-0 sm:ml-4 sm:text-left">
                <h3
                  className="text-lg leading-6 font-medium text-gray-900"
                  id="modal-title"
                >
                  {title}
                </h3>
                <div className="mt-2">
                  <p className="text-sm text-gray-500">{message}</p>
                </div>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
            <button
              type="button"
              className="w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-red-600 text-base font-medium text-white hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={onConfirm}
            >
              Confirm
            </button>
            <button
              type="button"
              className="mt-3 w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 sm:mt-0 sm:ml-3 sm:w-auto sm:text-sm"
              onClick={onClose}
            >
              Cancel
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProjectsManager;
