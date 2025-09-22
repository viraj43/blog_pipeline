import React, { useState, useEffect } from 'react';
import { Routes, Route, useNavigate } from 'react-router-dom';
import { DashboardSidebar } from '../components/Sidebar';
import { useAuth } from '../context/AuthContext';
import SessionExpiredModal from '../components/SessionExpiredModal';
import DashboardHome from '../components/pages/DashboardHome';
import BlogsPage from '../components/pages/BlogsPage';
import UsersPage from '../components/pages/UsersPage';
import AssignPage from '../components/pages/AssignPage';
import OptionalPage from '../components/pages/OptionalPage';

const Dashboard = () => {
  const navigate = useNavigate();
  const { user, setUser, showSessionExpired, setShowSessionExpired, logout } = useAuth();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Check if user is authenticated
    const token = localStorage.getItem('accessToken');
    const userData = localStorage.getItem('user');
    
    if (!token || !userData) {
      navigate('/login');
      return;
    }

    try {
      const parsedUser = JSON.parse(userData);
      setUser(parsedUser);
      setLoading(false);
    } catch (error) {
      console.error('Error parsing user data:', error);
      navigate('/login');
    }
  }, [navigate, setUser]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="animate-spin rounded-full h-32 w-32 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  return (
    <>
      <DashboardSidebar user={user}>
        <Routes>
          <Route path="/" element={<DashboardHome user={user} />} />
          <Route path="/blogs" element={<BlogsPage user={user} />} />
          <Route 
            path="/users" 
            element={
              user?.role === 'Admin' ? 
              <UsersPage user={user} /> : 
              <DashboardHome user={user} />
            } 
          />
          <Route 
            path="/assign" 
            element={
              (user?.role === 'Admin' || user?.role === 'BlogAssigner') ? 
              <AssignPage user={user} /> : 
              <DashboardHome user={user} />
            } 
          />
          <Route path="/optional" element={<OptionalPage user={user} />} />
          <Route path="*" element={<DashboardHome user={user} />} />
        </Routes>
      </DashboardSidebar>

      {/* Session Expired Modal */}
      <SessionExpiredModal 
        show={showSessionExpired}
        onLogin={() => {
          setShowSessionExpired(false);
          logout();
        }}
        onCancel={() => setShowSessionExpired(false)}
      />
    </>
  );
};

export default Dashboard;