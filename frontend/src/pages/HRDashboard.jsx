import { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_SERVER_URL}/api/hr-manager`;

function HRDashboard() {
  const [analytics, setAnalytics] = useState([]);
  const { user, logout } = useAuth();
  const [requests, setRequests] = useState([]);
  const [newEmployee, setNewEmployee] = useState({
    name: "",
    email: "",
    password: "",
  });

  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleLogout = () => {
    localStorage.removeItem("token");
    logout();
    navigate("/login");
  };

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(
        `${import.meta.env.VITE_SERVER_URL}/api/analytics/leaves`,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setAnalytics(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error fetching analytics");
    }
  };

  const fetchRequests = async () => {
    try {
      const res = await axios.get(`${API_URL}/requests`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRequests(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error fetching leave requests");
    }
  };

  const approveRequest = async (id) => {
    if (!window.confirm("Approve this leave request?")) return;
    try {
      await axios.put(
        `${API_URL}/${id}/approve`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || "Error approving leave");
    }
  };

  const rejectRequest = async (id) => {
    if (!window.confirm("Reject this leave request?")) return;
    try {
      await axios.put(
        `${API_URL}/${id}/reject`,
        {},
        { headers: { Authorization: `Bearer ${token}` } }
      );
      fetchRequests();
    } catch (err) {
      alert(err.response?.data?.message || "Error rejecting leave");
    }
  };

  const createEmployee = async () => {
    try {
      await axios.post(
        `${import.meta.env.VITE_SERVER_URL}/api/register/create-employee`,
        newEmployee,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setNewEmployee({ name: "", email: "", password: "" });
      fetchRequests();
      alert("New Employee Created Successfully");
    } catch (err) {
      alert(err.response?.data?.message || "Error creating employee");
    }
  };

  useEffect(() => {
    fetchRequests();
    fetchAnalytics();
  }, [user]);

  return (
    <div className="p-6 bg-gray-50 min-h-screen">
      {/* Header with Logout */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">HR Dashboard</h1>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded"
        >
          Logout
        </button>
      </div>

      {/* Create Employee */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Create Employee</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <input
            className="border p-2 rounded w-full"
            placeholder="Name"
            value={newEmployee.name}
            onChange={(e) =>
              setNewEmployee({ ...newEmployee, name: e.target.value })
            }
          />
          <input
            className="border p-2 rounded w-full"
            placeholder="Email"
            value={newEmployee.email}
            onChange={(e) =>
              setNewEmployee({ ...newEmployee, email: e.target.value })
            }
          />
          <input
            type="password"
            className="border p-2 rounded w-full"
            placeholder="Password"
            value={newEmployee.password}
            onChange={(e) =>
              setNewEmployee({ ...newEmployee, password: e.target.value })
            }
          />
        </div>
        <button
          onClick={createEmployee}
          className="mt-4 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded"
        >
          Create
        </button>
      </div>

      {/* Leave Requests */}
      <div className="bg-white p-6 rounded-lg shadow-md mb-8">
        <h2 className="text-xl font-semibold mb-4">Leave Requests</h2>
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2">ID</th>
                <th className="p-2">Employee</th>
                <th className="p-2">Type</th>
                <th className="p-2">Reason</th>
                <th className="p-2">Start</th>
                <th className="p-2">End</th>
                <th className="p-2">Status</th>
                <th className="p-2">Total Days</th>
                <th className="p-2">Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.length > 0 ? (
                requests.map((leave) => (
                  <tr key={leave.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{leave.id}</td>
                    <td className="p-2">{leave.applicant?.name}</td>
                    <td className="p-2">{leave.leaveType}</td>
                    <td className="p-2">{leave.reason}</td>
                    <td className="p-2">
                      {new Date(leave.startDate).toLocaleDateString()}
                    </td>
                    <td className="p-2">
                      {new Date(leave.endDate).toLocaleDateString()}
                    </td>
                    <td className="p-2">{leave.status}</td>
                    <td className="p-2">{leave.totalDays}</td>
                    <td className="p-2 flex gap-2">
                      {leave.status === "PENDING" && (
                        <>
                          <button
                            onClick={() => approveRequest(leave.id)}
                            className="px-3 py-1 bg-green-500 hover:bg-green-600 text-white rounded"
                          >
                            Approve
                          </button>
                          <button
                            onClick={() => rejectRequest(leave.id)}
                            className="px-3 py-1 bg-red-500 hover:bg-red-600 text-white rounded"
                          >
                            Reject
                          </button>
                        </>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-4 text-center text-gray-500" colSpan="9">
                    No leave requests
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Leave Analytics */}
      <div className="bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-semibold mb-4">Leave Analytics</h2>
        <div className="overflow-x-auto">
          <table className="w-full table-auto border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2">Employee</th>
                <th className="p-2">Email</th>
                <th className="p-2">Total Requests</th>
                <th className="p-2">Total Days Taken</th>
              </tr>
            </thead>
            <tbody>
              {analytics.length > 0 ? (
                analytics.map((emp) => (
                  <tr key={emp.id} className="border-b hover:bg-gray-50">
                    <td className="p-2">{emp.name}</td>
                    <td className="p-2">{emp.email}</td>
                    <td className="p-2">{emp.totalRequests}</td>
                    <td className="p-2">{emp.totalDaysTaken}</td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td className="p-4 text-center text-gray-500" colSpan="4">
                    No analytics data
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export default HRDashboard;
