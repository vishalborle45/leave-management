// src/pages/EmployeeDash.jsx
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

export default function EmployeeDash() {
  const { logout } = useAuth();
  const [balance, setBalance] = useState(null);
  const [leaves, setLeaves] = useState([]);
  const [form, setForm] = useState({
    leaveType: "",
    reason: "",
    startDate: "",
    endDate: "",
  });

  const [editingLeaveId, setEditingLeaveId] = useState(null);
  const [editForm, setEditForm] = useState({
    leaveType: "",
    reason: "",
    startDate: "",
    endDate: "",
  });

  const API_URL = `${import.meta.env.VITE_SERVER_URL}/api/employee`;
  const token = localStorage.getItem("token");

  const fetchData = async () => {
    try {
      const [resBalance, resLeaves] = await Promise.all([
        axios.get(`${API_URL}/balance`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
        axios.get(`${API_URL}/`, {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setBalance(resBalance.data);
      setLeaves(resLeaves.data);
    } catch (err) {
      console.error(err);
      alert("Error fetching data");
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleApply = async () => {
    if (!form.leaveType || !form.reason || !form.startDate || !form.endDate) {
      alert("Please fill all fields");
      return;
    }
    try {
      await axios.post(`${API_URL}/`, form, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Leave applied successfully");
      setForm({ leaveType: "", reason: "", startDate: "", endDate: "" });
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error applying leave");
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this leave?")) return;
    try {
      await axios.delete(`${API_URL}/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Leave deleted successfully");
      fetchData();
    } catch (err) {
      alert(err.response?.data?.message || "Error deleting leave");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    logout();
  };

  const handleEditClick = (leave) => {
    setEditingLeaveId(leave.id);
    setEditForm({
      leaveType: leave.leaveType,
      reason: leave.reason,
      startDate: leave.startDate.split("T")[0],
      endDate: leave.endDate.split("T")[0],
    });
  };

  const handleEditSave = async (id) => {
    try {
      await axios.put(`${API_URL}/${id}`, editForm, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert("Leave updated successfully");
      setEditingLeaveId(null);
      fetchData();
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error updating leave");
    }
  };

  const handleEditCancel = () => {
    setEditingLeaveId(null);
  };

  return (
    <div className="p-6 max-w-6xl mx-auto">
      {/* Header with Logout */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold">Employee Dashboard</h1>
        <button
          onClick={handleLogout}
          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
        >
          Logout
        </button>
      </div>

      {/* Leave Balance */}
      {balance && (
        <div className="bg-white shadow rounded-lg p-4 mb-6">
          <h2 className="text-xl font-semibold mb-2">Leave Balance</h2>
          <div className="flex gap-6">
            <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-lg">
              <span className="font-bold">{balance.totalDays}</span> Total Days
            </div>
            <div className="bg-green-100 text-green-800 px-4 py-2 rounded-lg">
              <span className="font-bold">{balance.usedDays}</span> Used Days
            </div>
            <div className="bg-yellow-100 text-yellow-800 px-4 py-2 rounded-lg">
              <span className="font-bold">
                {balance.totalDays - balance.usedDays}
              </span>{" "}
              Remaining Days
            </div>
          </div>
        </div>
      )}

      {/* Apply Leave */}
      <div className="bg-white shadow rounded-lg p-4 mb-6">
        <h2 className="text-xl font-semibold mb-4">Apply Leave</h2>
        <div className="grid md:grid-cols-4 gap-4">
          <input
            placeholder="Leave Type"
            className="border rounded px-3 py-2"
            value={form.leaveType}
            onChange={(e) => setForm({ ...form, leaveType: e.target.value })}
          />
          <input
            placeholder="Reason"
            className="border rounded px-3 py-2"
            value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })}
          />
          <input
            type="date"
            className="border rounded px-3 py-2"
            value={form.startDate}
            onChange={(e) => setForm({ ...form, startDate: e.target.value })}
          />
          <input
            type="date"
            className="border rounded px-3 py-2"
            value={form.endDate}
            onChange={(e) => setForm({ ...form, endDate: e.target.value })}
          />
        </div>
        <button
          onClick={handleApply}
          className="mt-4 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
        >
          Submit
        </button>
      </div>

      {/* Leaves List */}
      <div className="bg-white shadow rounded-lg p-4">
        <h2 className="text-xl font-semibold mb-4">My Leaves</h2>
        {leaves.length === 0 ? (
          <p className="text-gray-500">No leave requests found.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead>
                <tr className="bg-gray-100">
                  <th className="border p-2">ID</th>
                  <th className="border p-2">Type</th>
                  <th className="border p-2">Reason</th>
                  <th className="border p-2">Start</th>
                  <th className="border p-2">End</th>
                  <th className="border p-2">Status</th>
                  <th className="border p-2">Days</th>
                  <th className="border p-2">Actions</th>
                </tr>
              </thead>
              <tbody>
                {leaves.map((leave) => (
                  <tr
                    key={leave.id}
                    className="hover:bg-gray-50 transition-colors"
                  >
                    <td className="border p-2">{leave.id}</td>

                    {editingLeaveId === leave.id ? (
                      <>
                        <td className="border p-2">
                          <input
                            className="border rounded px-2 py-1"
                            value={editForm.leaveType}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                leaveType: e.target.value,
                              })
                            }
                          />
                        </td>
                        <td className="border p-2">
                          <input
                            className="border rounded px-2 py-1"
                            value={editForm.reason}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                reason: e.target.value,
                              })
                            }
                          />
                        </td>
                        <td className="border p-2">
                          <input
                            type="date"
                            className="border rounded px-2 py-1"
                            value={editForm.startDate}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                startDate: e.target.value,
                              })
                            }
                          />
                        </td>
                        <td className="border p-2">
                          <input
                            type="date"
                            className="border rounded px-2 py-1"
                            value={editForm.endDate}
                            onChange={(e) =>
                              setEditForm({
                                ...editForm,
                                endDate: e.target.value,
                              })
                            }
                          />
                        </td>
                      </>
                    ) : (
                      <>
                        <td className="border p-2">{leave.leaveType}</td>
                        <td className="border p-2">{leave.reason}</td>
                        <td className="border p-2">
                          {new Date(leave.startDate).toLocaleDateString()}
                        </td>
                        <td className="border p-2">
                          {new Date(leave.endDate).toLocaleDateString()}
                        </td>
                      </>
                    )}

                    <td className="border p-2">
                      <span
                        className={`px-2 py-1 rounded text-sm ${
                          leave.status === "APPROVED"
                            ? "bg-green-100 text-green-800"
                            : leave.status === "REJECTED"
                            ? "bg-red-100 text-red-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {leave.status}
                      </span>
                    </td>
                    <td className="border p-2">{leave.totalDays}</td>
                    <td className="border p-2 space-x-2">
                      {leave.status === "PENDING" &&
                        (editingLeaveId === leave.id ? (
                          <>
                            <button
                              onClick={() => handleEditSave(leave.id)}
                              className="bg-green-500 hover:bg-green-600 text-white px-2 py-1 rounded"
                            >
                              Save
                            </button>
                            <button
                              onClick={handleEditCancel}
                              className="bg-gray-500 hover:bg-gray-600 text-white px-2 py-1 rounded"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              onClick={() => handleEditClick(leave)}
                              className="bg-yellow-500 hover:bg-yellow-600 text-white px-2 py-1 rounded"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(leave.id)}
                              className="bg-red-500 hover:bg-red-600 text-white px-2 py-1 rounded"
                            >
                              Delete
                            </button>
                          </>
                        ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
