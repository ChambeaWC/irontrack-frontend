import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';
import { MemberDashboard } from './pages/MemberDashboard';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

function ProtectedRoute({ children, allowedRole }) {
  const { isLoggedIn, user } = useAuth();

  if (!isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  if (allowedRole && user?.role !== allowedRole) {
    const fallback = user?.role === 'TRAINER' ? '/admin' : '/dashboard';
    return <Navigate to={fallback} replace />;
  }

  return children;
}

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Ruta principal: Login */}
          <Route path="/" element={<Login />} />

          {/* Rutas protegidas por rol */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRole="TRAINER">
                <AdminDashboard />
              </ProtectedRoute>
            }
          />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute allowedRole="MEMBER">
                <MemberDashboard />
              </ProtectedRoute>
            }
          />

          {/* Ruta para capturar errores 404 */}
          <Route path="*" element={<h1>404 - Página no encontrada</h1>} />
        </Routes>
      </BrowserRouter>
      <ToastContainer position="bottom-right" autoClose={2500} theme="dark" />
    </AuthProvider>
  );
}

export default App;