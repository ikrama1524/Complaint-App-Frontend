import { Routes, Route, Navigate } from 'react-router-dom';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import CitizenLogin from './pages/auth/CitizenLogin';
import AdminLogin from './pages/auth/AdminLogin';
import Register from './pages/auth/Register';
import CitizenDashboard from './pages/citizen/CitizenDashboard';
import CreateComplaint from './pages/citizen/CreateComplaint';
import MyComplaints from './pages/citizen/MyComplaints';
import SuperAdminDashboard from './pages/admin/SuperAdminDashboard';
import AdminManagement from './pages/admin/AdminManagement';
import PrabhagManagement from './pages/admin/PrabhagManagement';
import AllComplaints from './pages/admin/AllComplaints';
import ViewComplaint from './pages/common/ViewComplaint';
import { AuthProvider } from './auth/AuthContext';
import ProtectedRoute from './auth/ProtectedRoute';
import { ROLES } from './utils/constants';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const MainLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-100">
      <Navbar />
      <div className="flex">
        <Sidebar />
        <main className="flex-1 md:ml-64 p-4">
          {children}
        </main>
      </div>
    </div>
  );
};

const PublicLayout = ({ children }) => {
  return (
    <div className="min-h-screen bg-gray-50">
      {children}
    </div>
  );
}

function App() {
  return (
    <>
      <Routes>
        {/* Public Routes */}
        <Route path="/login" element={<Navigate to="/auth/citizen/login" replace />} />
        <Route path="/auth/citizen/login" element={<PublicLayout><CitizenLogin /></PublicLayout>} />
        <Route path="/auth/admin/login" element={<PublicLayout><AdminLogin /></PublicLayout>} />
        <Route path="/auth/register" element={<PublicLayout><Register /></PublicLayout>} />

        {/* Citizen Routes */}
        <Route path="/citizen/*" element={
          <ProtectedRoute allowedRoles={[ROLES.CITIZEN]}>
            <MainLayout>
              <Routes>
                <Route path="dashboard" element={<CitizenDashboard />} />
                <Route path="create-complaint" element={<CreateComplaint />} />
                <Route path="complaints" element={<MyComplaints />} />
                <Route path="complaints/:id" element={<ViewComplaint />} />
                <Route path="*" element={<Navigate to="/citizen/dashboard" replace />} />
              </Routes>
            </MainLayout>
          </ProtectedRoute>
        } />

        {/* Super Admin Routes */}
        <Route path="/super-admin/*" element={
          <ProtectedRoute allowedRoles={[ROLES.SUPER_ADMIN]}>
            <MainLayout>
              <Routes>
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="admins" element={<AdminManagement />} />
                <Route path="prabhags" element={<PrabhagManagement />} />
                <Route path="complaints/:id" element={<ViewComplaint />} />
                <Route path="*" element={<Navigate to="/super-admin/dashboard" replace />} />
              </Routes>
            </MainLayout>
          </ProtectedRoute>
        } />

        {/* Admin Routes */}
        <Route path="/admin/*" element={
          <ProtectedRoute allowedRoles={[ROLES.ADMIN]}>
            <MainLayout>
              <Routes>
                <Route path="dashboard" element={<SuperAdminDashboard />} />
                <Route path="complaints" element={<AllComplaints />} />
                <Route path="complaints/:id" element={<ViewComplaint />} />
                <Route path="*" element={<Navigate to="/admin/dashboard" replace />} />
              </Routes>
            </MainLayout>
          </ProtectedRoute>
        } />

        {/* Default Route */}
        <Route path="/" element={<Navigate to="/auth/citizen/login" replace />} />
        <Route path="*" element={<div>404 Not Found</div>} />
      </Routes>
      <ToastContainer />
    </>
  );
}
export default App;
