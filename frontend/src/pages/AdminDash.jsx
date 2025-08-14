// src/pages/AdminDash.jsx
import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";

const API_URL = `${import.meta.env.VITE_SERVER_URL}/api/register/create-staff`;

function AdminDash() {
  const [staffData, setStaffData] = useState({
    name: "",
    email: "",
    password: "",
    role: "HR", // default value
  });
  const [loading, setLoading] = useState(false);

  const token = localStorage.getItem("token");
  const { logout } = useAuth();
  const navigate = useNavigate();

  const createStaff = async () => {
    if (!staffData.name || !staffData.email || !staffData.password) {
      alert("Please fill all fields");
      return;
    }
    setLoading(true);
    try {
      await axios.post(API_URL, staffData, {
        headers: { Authorization: `Bearer ${token}` },
      });
      alert(`${staffData.role} created successfully`);
      setStaffData({
        name: "",
        email: "",
        password: "",
        role: "HR",
      });
    } catch (err) {
      alert(err.response?.data?.message || "Error creating staff");
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    logout(); // clears user from context
    navigate("/login");
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col items-center p-6">
      {/* Header with Logout */}
      <div className="w-full max-w-4xl flex justify-between items-center mb-6">
        <h1 className="text-3xl font-bold text-gray-800">Admin Dashboard</h1>
        <button
          onClick={handleLogout}
          className="px-4 py-2 bg-red-500 hover:bg-red-600 text-white rounded-lg shadow-md transition duration-200"
        >
          Logout
        </button>
      </div>

      {/* Card */}
      <div className="bg-white rounded-xl shadow-lg p-8 w-full max-w-md">
        <p className="text-gray-600 mb-6">Create HR or Manager Account</p>

        <div className="space-y-4">
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Name"
            value={staffData.name}
            onChange={(e) => setStaffData({ ...staffData, name: e.target.value })}
          />
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            placeholder="Email"
            type="email"
            value={staffData.email}
            onChange={(e) => setStaffData({ ...staffData, email: e.target.value })}
          />
          <input
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            type="password"
            placeholder="Password"
            value={staffData.password}
            onChange={(e) => setStaffData({ ...staffData, password: e.target.value })}
          />
          <select
            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-indigo-500 outline-none"
            value={staffData.role}
            onChange={(e) => setStaffData({ ...staffData, role: e.target.value })}
          >
            <option value="HR">HR</option>
            <option value="MANAGER">Manager</option>
          </select>
          <button
            onClick={createStaff}
            disabled={loading}
            className={`w-full py-2 text-white rounded-lg transition duration-200 ${
              loading
                ? "bg-indigo-300 cursor-not-allowed"
                : "bg-indigo-600 hover:bg-indigo-700"
            }`}
          >
            {loading ? "Creating..." : "Create Staff"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AdminDash;
