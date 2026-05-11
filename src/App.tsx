/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { useAuth } from './context/AuthContext';
import { Routes, Route, Navigate } from 'react-router-dom';
import LoginPage from './components/LoginPage';
import DashboardLayout from './components/DashboardLayout';
import DashboardPage from './pages/Dashboard';
import AcademicProgramsPage from './pages/AcademicPrograms';
import FacultyHubPage from './pages/FacultyHub';
import EnrollmentHubPage from './pages/EnrollmentHub';
import SecurityLogsPage from './pages/SecurityLogs';

export default function App() {
  const [view, setView] = useState<'welcome' | 'auth'>('welcome');
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen flex items-center justify-center">Loading...</div>;

  if (!user) {
    if (view === 'auth') return <LoginPage />;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-primary">
        <div className="text-center space-y-6">
          <h1 className="text-xl md:text-2xl font-light tracking-wide text-white/90">
            Welcome to the
          </h1>
          <h2 className="text-5xl md:text-7xl font-extrabold tracking-tighter text-accent uppercase italic">
            Course Management
            <br /> System
          </h2>
          <p className="text-white/70 max-w-md mx-auto text-lg leading-relaxed">
            A centralized administrative portal for curriculum oversight and institutional operations.
          </p>
          <div className="pt-8">
            <button 
              onClick={() => setView('auth')}
              className="bg-accent text-primary font-bold px-12 py-4 rounded-lg text-lg uppercase tracking-wider hover:scale-105 transition-transform duration-200 cursor-pointer"
            >
              Enter System
            </button>
          </div>
        </div>
        <footer className="absolute bottom-8 text-white/30 text-sm uppercase tracking-widest font-semibold">
          Course Management System
        </footer>
      </div>
    );
  }

  return (
    <DashboardLayout role={user.role}>
      <Routes>
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/academic-programs" element={<AcademicProgramsPage />} />
        <Route path="/faculty-hub" element={<FacultyHubPage />} />
        <Route path="/enrollment-hub" element={<EnrollmentHubPage />} />
        <Route path="/security-logs" element={<SecurityLogsPage />} />
        <Route path="*" element={<Navigate to="/dashboard" />} />
      </Routes>
    </DashboardLayout>
  );
}
