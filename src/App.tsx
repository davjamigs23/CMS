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
import { motion } from 'motion/react';

export default function App() {
  const [view, setView] = useState<'welcome' | 'auth'>('welcome');
  const { user, loading } = useAuth();

  if (loading) return <div className="min-h-screen bg-[#0A192F] flex items-center justify-center text-[#FFD700] text-sm tracking-widest font-bold font-mono animate-pulse uppercase">Initializing Core...</div>;

  if (!user) {
    if (view === 'auth') return <LoginPage onBack={() => setView('welcome')} />;
    return (
      <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-[#0A192F] relative overflow-hidden">
        {/* Decorative background blur */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#FFD700] rounded-full mix-blend-multiply filter blur-[128px] opacity-10 animate-blob"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-10 animate-blob animation-delay-2000"></div>

        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="text-center space-y-8 relative z-10"
        >
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.5 }}
          >
            <h1 className="text-sm md:text-base font-black tracking-[0.3em] text-[#FFD700]">
              WELCOME TO THE
            </h1>
            <h2 className="text-5xl md:text-8xl font-black tracking-tighter text-white uppercase italic drop-shadow-sm mt-4">
              COURSE MANAGEMENT
              <br /> SYSTEM
            </h2>
          </motion.div>

          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.4, duration: 0.5 }}
            className="text-white/60 max-w-lg mx-auto text-base md:text-lg leading-relaxed font-medium"
          >
            A centralized administrative portal for curriculum oversight and institutional operations.
          </motion.p>

          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.6, duration: 0.5 }}
            className="pt-10"
          >
            <button 
              onClick={() => setView('auth')}
              className="bg-[#11234F] border border-[#FFD700]/30 hover:bg-[#1A326D] hover:border-[#FFD700] hover:shadow-[0_0_20px_rgba(255,215,0,0.2)] text-[#FFD700] shadow-xl font-black px-12 py-5 rounded-[2rem] text-sm uppercase tracking-[0.2em] transition-all duration-300 cursor-pointer w-full md:w-auto"
            >
              ENTER SYSTEM
            </button>
          </motion.div>
        </motion.div>

        <motion.footer 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1, duration: 0.5 }}
          className="absolute bottom-8 text-white/30 text-xs uppercase tracking-[0.3em] font-black"
        >
          SECURE ADMINISTRATIVE SUB-SYSTEM
        </motion.footer>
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
