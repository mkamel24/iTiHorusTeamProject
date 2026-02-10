import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import Landing from './pages/Landing';
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import Dashboard from './pages/Dashboard';
import Colleges from './pages/Colleges';
import MapNavigator from './pages/MapNavigator';
import AdminDashboard from './pages/AdminDashboard';
import { User } from './types';

const App: React.FC = () => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    try {
        const stored = localStorage.getItem('user');
        if (stored) {
            setUser(JSON.parse(stored));
        }
    } catch (e) {
        console.error("Failed to parse user session", e);
    } finally {
        setLoading(false);
    }
  }, []);

  if (loading) return (
    <div className="h-screen flex flex-col items-center justify-center bg-gray-50 font-cairo">
        <div className="w-12 h-12 border-4 border-horus-blue border-t-transparent rounded-full animate-spin mb-4"></div>
        <div className="text-horus-blue font-bold">Loading EduRoute...</div>
    </div>
  );

  return (
    <HashRouter>
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={!user ? <Landing /> : <Navigate to={user.role === 'admin' ? "/admin" : "/dashboard"} />} />
        <Route path="/login" element={!user ? <Login setUser={setUser} /> : <Navigate to={user.role === 'admin' ? "/admin" : "/dashboard"} />} />
        <Route path="/register" element={!user ? <Register /> : <Navigate to="/dashboard" />} />
        <Route path="/forgot-password" element={!user ? <ForgotPassword /> : <Navigate to="/dashboard" />} />
        <Route path="/reset-password" element={!user ? <ResetPassword /> : <Navigate to="/dashboard" />} />
        
        {/* Student Routes */}
        <Route path="/dashboard" element={
          user && user.role === 'student' ? <Dashboard user={user} setUser={setUser} /> : <Navigate to={user?.role === 'admin' ? "/admin" : "/login"} />
        } />

        <Route path="/colleges" element={
          user && user.role === 'student' ? <Colleges user={user} setUser={setUser} /> : <Navigate to={user?.role === 'admin' ? "/admin" : "/login"} />
        } />
        
        <Route path="/map" element={
          user && user.role === 'student' ? <MapNavigator user={user} setUser={setUser} /> : <Navigate to={user?.role === 'admin' ? "/admin" : "/login"} />
        } />
        
        {/* Admin Routes */}
        <Route path="/admin" element={
          user && user.role === 'admin' ? <AdminDashboard user={user} setUser={setUser} /> : <Navigate to={user ? "/dashboard" : "/login"} />
        } />
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </HashRouter>
  );
};

export default App;