import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import Login from './components/Login';
import Register from './components/Register';
import AdminPanel from './components/AdminPanel';
import UserPanel from './components/UserPanel';
import ScanPage from './components/ScanPage';
import ProtectedRoute from './components/ProtectedRoute';

const AppRoutes: React.FC = () => {
  const { isAuthenticated, isAdmin } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={
        isAuthenticated ? 
          (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/user" replace />) : 
          <Login />
      } />
      <Route path="/register" element={
        isAuthenticated ? 
          (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/user" replace />) : 
          <Register />
      } />

      {/* Protected routes */}
      <Route path="/admin" element={
        <ProtectedRoute requiredRole="admin">
          <AdminPanel />
        </ProtectedRoute>
      } />
      <Route path="/user" element={
        <ProtectedRoute requiredRole="user">
          <UserPanel />
        </ProtectedRoute>
      } />

      {/* Public scan route */}
      <Route path="/scan" element={<ScanPage />} />
      <Route path="/scan/:qrCodeId" element={<ScanPage />} />

      {/* Default redirect */}
      <Route path="/" element={
        isAuthenticated ? 
          (isAdmin ? <Navigate to="/admin" replace /> : <Navigate to="/user" replace />) : 
          <Navigate to="/login" replace />
      } />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
};

export default App;
