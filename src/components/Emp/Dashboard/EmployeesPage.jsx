import React, { useEffect, useState } from 'react';
import axios from 'axios';

const EmployeesPage = () => {
  const [employees, setEmployees] = useState([]);

  useEffect(() => {
    const employeeData = JSON.parse(localStorage.getItem('employeeData'));
    const companyId = employeeData?.companyId;
  
    if (companyId) {
      axios
        .get(`http://103.151.107.115:5000/emp/allEmp/${companyId}`)
        .then((response) => {
          const empList = response.data?.employees || []; // ✅ correct extraction
          setEmployees(empList);
          console.log("emp Data", empList);
        })
        .catch((error) => {
          console.error("Error fetching employees:", error);
        });
    }
  }, []);
  
  return (
    <div className="bg-white rounded-lg shadow">
      <div className="p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">Employee Directory</h2>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead>
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Employee ID</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Name</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Role</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Department</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Designation</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Emergency Contact</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {Array.isArray(employees) && employees.length > 0 ? (
                employees.map((emp, index) => (
                  <tr key={index}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{emp.id}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
  {`${emp.firstName || ''} ${emp.lastName || ''}`.trim() || 'N/A'}
</td>

                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{emp.role}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{emp.department}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{emp.designation}</td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">{emp.emergencyContact}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6" className="text-center py-4 text-sm text-gray-500">
                    No employees found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};

export default EmployeesPage;
