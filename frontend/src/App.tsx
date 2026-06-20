import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';

// Components & Layouts
import ProtectedRoute from './components/ProtectedRoute';
import AdminRoute from './components/AdminRoute';
import DashboardLayout from './components/DashboardLayout';

// Public Pages
import LandingPage from './pages/LandingPage';
import Login from './pages/Login';
import Register from './pages/Register';

// Protected Pages
import Dashboard from './pages/Dashboard';
import Chatbot from './pages/Chatbot';
import SymptomChecker from './pages/SymptomChecker';
import ReportAnalyzer from './pages/ReportAnalyzer';
import MedicineAssistant from './pages/MedicineAssistant';
import PersonalizedHealthAdvisor from './pages/PersonalizedHealthAdvisor';
import HealthProfile from './pages/HealthProfile';
import AdminDashboard from './pages/AdminDashboard';

import './App.css';

const App: React.FC = () => {
  return (
    <Router>
      <AuthProvider>
        <Routes>
          {/* Public Routes */}
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected Routes */}
          <Route 
            path="/dashboard" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Dashboard />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/chatbot" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <Chatbot />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/symptom-checker" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <SymptomChecker />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/report-analyzer" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <ReportAnalyzer />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/medicine-assistant" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <MedicineAssistant />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/health-advisor" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <PersonalizedHealthAdvisor />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />
          <Route 
            path="/profile" 
            element={
              <ProtectedRoute>
                <DashboardLayout>
                  <HealthProfile />
                </DashboardLayout>
              </ProtectedRoute>
            } 
          />

          {/* Admin Protected Routes */}
          <Route 
            path="/admin" 
            element={
              <ProtectedRoute>
                <AdminRoute>
                  <DashboardLayout>
                    <AdminDashboard />
                  </DashboardLayout>
                </AdminRoute>
              </ProtectedRoute>
            } 
          />

          {/* Catch-all Redirect */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AuthProvider>
    </Router>
  );
};

export default App;
