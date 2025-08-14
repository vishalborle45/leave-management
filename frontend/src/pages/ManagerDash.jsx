// src/pages/ManagerDash.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const API_URL = `${import.meta.env.VITE_SERVER_URL}/api/hr-manager`;
const ANALYTICS_URL = `${import.meta.env.VITE_SERVER_URL}/api/analytics/leaves`;

function ManagerDash() {
  const [requests, setRequests] = useState([]);
  const [analytics, setAnalytics] = useState([]);
  const token = localStorage.getItem("token");
  const navigate = useNavigate();
  const { logout } = useAuth();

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

  const fetchAnalytics = async () => {
    try {
      const res = await axios.get(ANALYTICS_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAnalytics(res.data.data);
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error fetching analytics");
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
      fetchAnalytics();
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
      fetchAnalytics();
    } catch (err) {
      alert(err.response?.data?.message || "Error rejecting leave");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    logout();
    navigate("/login");
  };

  useEffect(() => {
    if (!token) {
      navigate("/login");
      return;
    }
    fetchRequests();
    fetchAnalytics();
  }, []);

  // Derived summary for manager analytics
  const summary = {
    total: requests.length,
    approved: requests.filter((r) => r.status === "APPROVED").length,
    pending: requests.filter((r) => r.status === "PENDING").length,
    rejected: requests.filter((r) => r.status === "REJECTED").length,
  };

  return (
    <div className="p-6 space-y-8">
      {/* Header with Logout */}
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold">Manager Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded shadow"
        >
          Logout
        </button>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          {
            label: "Total Requests",
            value: summary.total,
            color: "bg-blue-500",
          },
          { label: "Approved", value: summary.approved, color: "bg-green-500" },
          { label: "Pending", value: summary.pending, color: "bg-yellow-500" },
          { label: "Rejected", value: summary.rejected, color: "bg-red-500" },
        ].map((stat, idx) => (
          <div
            key={idx}
            className={`${stat.color} text-white p-4 rounded-lg shadow-lg`}
          >
            <p className="text-sm uppercase">{stat.label}</p>
            <p className="text-2xl font-bold">{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Leave Requests Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <h2 className="text-xl font-semibold p-4 border-b">Leave Requests</h2>
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              {[
                "ID",
                "Employee",
                "Type",
                "Reason",
                "Start",
                "End",
                "Status",
                "Days",
                "Actions",
              ].map((header, i) => (
                <th
                  key={i}
                  className="px-4 py-2 text-sm font-medium text-gray-600"
                >
                  {header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {requests.length > 0 ? (
              requests.map((leave) => (
                <tr key={leave.id} className="border-t">
                  <td className="px-4 py-2">{leave.id}</td>
                  <td className="px-4 py-2">{leave.applicant?.name}</td>
                  <td className="px-4 py-2">{leave.leaveType}</td>
                  <td className="px-4 py-2">{leave.reason}</td>
                  <td className="px-4 py-2">
                    {new Date(leave.startDate).toLocaleDateString()}
                  </td>
                  <td className="px-4 py-2">
                    {new Date(leave.endDate).toLocaleDateString()}
                  </td>
                  <td
                    className={`px-4 py-2 font-semibold ${
                      leave.status === "APPROVED"
                        ? "text-green-600"
                        : leave.status === "PENDING"
                        ? "text-yellow-600"
                        : "text-red-600"
                    }`}
                  >
                    {leave.status}
                  </td>
                  <td className="px-4 py-2">{leave.totalDays}</td>
                  <td className="px-4 py-2 space-x-2">
                    {leave.status === "PENDING" && (
                      <>
                        <button
                          onClick={() => approveRequest(leave.id)}
                          className="bg-green-500 hover:bg-green-600 text-white px-3 py-1 rounded"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => rejectRequest(leave.id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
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
                <td colSpan="9" className="text-center p-4 text-gray-500">
                  No leave requests found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Leave Analytics Table */}
      <div className="bg-white shadow-lg rounded-lg overflow-hidden">
        <h2 className="text-xl font-semibold p-4 border-b">Leave Analytics</h2>
        <table className="w-full text-left border-collapse">
          <thead className="bg-gray-100">
            <tr>
              {["Employee", "Email", "Total Requests", "Days Taken"].map(
                (header, i) => (
                  <th
                    key={i}
                    className="px-4 py-2 text-sm font-medium text-gray-600"
                  >
                    {header}
                  </th>
                )
              )}
            </tr>
          </thead>
          <tbody>
            {analytics.length > 0 ? (
              analytics.map((emp) => (
                <tr key={emp.id} className="border-t">
                  <td className="px-4 py-2">{emp.name}</td>
                  <td className="px-4 py-2">{emp.email}</td>
                  <td className="px-4 py-2">{emp.totalRequests}</td>
                  <td className="px-4 py-2">{emp.totalDaysTaken}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="4" className="text-center p-4 text-gray-500">
                  No analytics data available
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export default ManagerDash;
