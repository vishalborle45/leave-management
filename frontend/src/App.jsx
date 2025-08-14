import { Route, Router, Routes, useNavigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { Role } from "./roles";
import ProtectedRoute from "./components/ProtectedRoutes";
import LoginPage from "./pages/LoginPage";
import EmployeeDash from "./pages/EmployeeDash";
import HRDashboard from "./pages/HRDashboard";
import ManagerDash from "./pages/ManagerDash";
import AdminDash from "./pages/AdminDash";
import { useEffect } from "react";

function App() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (!loading && user) {
      switch (user.role) {
        case Role.EMPLOYEE:
          navigate("/employee");
          break;
        case Role.HR:
          navigate("/hr");
          break;
        case Role.MANAGER:
          navigate("/manager");
          break;
        case Role.ADMIN:
          navigate("/admin");
          break;
        default:
          navigate("/login");
      }
    }
  }, [user, loading, navigate]);

  return (
  
      <Routes>
      <Route path="/login" element={<LoginPage />} />
        <Route path="*" element={<LoginPage />} />
      
        <Route
          path="/employee"
          element={
            <ProtectedRoute roles={[Role.EMPLOYEE]}>
              <EmployeeDash />
            </ProtectedRoute>
          }
        />
        <Route
          path="/hr"
          element={
            <ProtectedRoute roles={[Role.HR]}>
              <HRDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/manager"
          element={
            <ProtectedRoute roles={[Role.MANAGER]}>
              <ManagerDash />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute roles={[Role.ADMIN]}>
              <AdminDash />
            </ProtectedRoute>
          }
        />
      </Routes>
  );
}

export default App;
