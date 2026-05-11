import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, GraduationCap, Users, ClipboardList, ArrowRight, Mail, Lock, UserPlus, KeyRound } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function LoginPage({ onBack }: { onBack: () => void }) {
  const { signIn, signInWithGoogle, signUp } = useAuth();
  const navigate = useNavigate();
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
    fullName: ''
  });
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSignIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);
    try {
      await signIn(formData.email, formData.password);
      navigate('/dashboard');
    } catch (err: any) {
      if (err.message?.toLowerCase().includes('not confirmed') || err.message?.toLowerCase().includes('verified')) {
        setError('EMAIL NOT YET CONFIRMED. PLEASE VERIFY YOUR ACCOUNT VIA THE LINK SENT TO YOUR EMAIL.');
      } else {
        setError(err.message || 'VERIFICATION FAILURE. PLEASE CHECK YOUR CREDENTIALS.');
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSignUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(null);

    if (!selectedRole) {
      setError('PLEASE SELECT AN ADMINISTRATIVE ROLE BEFORE SIGNING UP.');
      return;
    }

    if (!formData.fullName) {
      setError('PLEASE ENTER YOUR OFFICIAL NAME.');
      return;
    }

    setLoading(true);
    try {
      await signUp(formData.email, formData.password, selectedRole as any, formData.fullName);
      setSuccess('ACCOUNT CREATED SUCCESSFULLY! REDIRECTING...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 1500);
    } catch (err: any) {
      setError(err.message || 'FAILED TO CREATE ACCOUNT. PLEASE TRY AGAIN.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-[#0A192F] p-6 relative overflow-hidden">
      {/* Decorative background blur */}
      <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-[#FFD700] rounded-full mix-blend-multiply filter blur-[128px] opacity-10 animate-blob"></div>
      <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500 rounded-full mix-blend-multiply filter blur-[128px] opacity-10 animate-blob animation-delay-2000"></div>

      <AnimatePresence mode="wait">
          <motion.div 
            key="auth-view"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 1.05 }}
            className="w-full max-w-md relative z-10 bg-[#11234F] p-10 rounded-[3rem] border border-white/5 shadow-2xl"
          >
            <div className="text-center mb-10">
              <div className="bg-[#FFD700] w-16 h-16 rounded-[1.5rem] flex items-center justify-center mx-auto mb-6 shadow-lg shadow-[#FFD700]/20">
                <KeyRound className="text-[#0A192F]" size={28} />
              </div>
              <h2 className="text-2xl font-black text-white uppercase tracking-tighter italic">
                {authMode === 'signup' ? 'SIGN UP' : 'LOGIN'}
              </h2>
              <p className="text-white/50 text-xs mt-2 font-medium tracking-wide">
                {authMode === 'signup' ? 'CREATE YOUR ADMINISTRATIVE ACCOUNT' : 'PLEASE SIGN IN TO CONTINUE'}
              </p>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/50 text-red-500 text-[0.7rem] font-bold p-4 rounded-xl mb-6 text-center tracking-wide uppercase">
                {error}
              </div>
            )}
            {success && (
              <div className="bg-green-500/10 border border-green-500/50 text-green-500 text-[0.7rem] font-bold p-4 rounded-xl mb-6 text-center tracking-wide uppercase">
                {success}
              </div>
            )}

            <form onSubmit={authMode === 'signup' ? handleSignUp : handleSignIn} className="space-y-5">
              {authMode === 'signup' && (
                <div>
                  <label className="block text-[0.6rem] font-black text-[#FFD700] tracking-[0.2em] uppercase mb-2 ml-1">OFFICIAL NAME</label>
                  <div className="relative">
                    <Users className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                    <input 
                      type="text" 
                      placeholder="e.g. DAVID JAMES IGNACIO"
                      value={formData.fullName}
                      onChange={(e) => setFormData({...formData, fullName: e.target.value})}
                      className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FFD700]/20 focus:bg-white/10 transition-all font-medium"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[0.6rem] font-black text-[#FFD700] tracking-[0.2em] uppercase mb-2 ml-1">EMAIL ADDRESS</label>
                <div className="relative">
                  <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input 
                    type="email" 
                    placeholder="admin@university.edu"
                    value={formData.email}
                    onChange={(e) => setFormData({...formData, email: e.target.value})}
                    className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FFD700]/20 focus:bg-white/10 transition-all font-medium"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[0.6rem] font-black text-[#FFD700] tracking-[0.2em] uppercase mb-2 ml-1">PASSWORD</label>
                <div className="relative">
                  <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30" size={18} />
                  <input 
                    type="password" 
                    placeholder="••••••••••••"
                    value={formData.password}
                    onChange={(e) => setFormData({...formData, password: e.target.value})}
                    className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 pl-12 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FFD700]/20 focus:bg-white/10 transition-all font-medium"
                  />
                </div>
              </div>

              {authMode === 'signup' && (
                <div>
                  <label className="block text-[0.6rem] font-black text-[#FFD700] tracking-[0.2em] uppercase mb-2 ml-1">ASSIGNED ROLE</label>
                  <select 
                    value={selectedRole || ''}
                    onChange={(e) => setSelectedRole(e.target.value)}
                    className="w-full bg-white/5 border border-white/5 rounded-2xl p-4 text-sm text-white focus:outline-none focus:ring-2 focus:ring-[#FFD700]/20 focus:bg-white/10 transition-all font-medium appearance-none"
                  >
                    <option value="" disabled className="bg-[#11234F]">Select Role</option>
                    <option value="admin" className="bg-[#11234F]">System Admin</option>
                    <option value="CurriculumCommittee" className="bg-[#11234F]">Curriculum Committee</option>
                    <option value="DepartmentChair" className="bg-[#11234F]">Department Chair</option>
                    <option value="Registrar" className="bg-[#11234F]">Registrar</option>
                  </select>
                </div>
              )}

              <button 
                type="submit"
                disabled={loading}
                className="w-full bg-[#FFD700] hover:bg-[#FFE44D] text-[#0A192F] font-black py-4 rounded-2xl text-xs tracking-[0.2em] uppercase transition-all shadow-lg hover:shadow-[#FFD700]/20 mt-4 disabled:opacity-50"
              >
                {loading ? 'LOADING...' : (authMode === 'signup' ? 'SIGN UP' : 'SIGN IN')}
              </button>

              <div className="relative my-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-white/10"></div>
                </div>
                <div className="relative flex justify-center text-[0.6rem]">
                  <span className="bg-[#11234F] px-4 text-white/30 font-black tracking-widest">OR</span>
                </div>
              </div>

              <button 
                type="button"
                onClick={async () => {
                  setError(null);
                  try {
                    await signInWithGoogle();
                  } catch (err: any) {
                    setError(err.message || 'GOOGLE SIGN-IN FAILED');
                  }
                }}
                className="w-full bg-white/5 hover:bg-white/10 text-white font-black py-4 rounded-2xl text-xs tracking-[0.2em] uppercase transition-all flex items-center justify-center gap-3 border border-white/5"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24">
                  <path
                    fill="currentColor"
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  />
                  <path
                    fill="currentColor"
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l3.66-2.84z"
                  />
                  <path
                    fill="currentColor"
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  />
                </svg>
                CONTINUE WITH GOOGLE
              </button>
            </form>

            <div className="mt-6 flex flex-col items-center gap-4">
              <div className="flex justify-center gap-4 w-full">
                {authMode === 'signup' ? (
                  <button 
                    onClick={() => setAuthMode('login')}
                    className="w-full text-white/60 hover:text-[#FFD700] text-[0.65rem] font-black tracking-widest uppercase transition-colors"
                  >
                    ALREADY HAVE AN ACCOUNT? LOGIN
                  </button>
                ) : (
                  <button 
                    onClick={() => setAuthMode('signup')}
                    className="w-full text-white/60 hover:text-[#FFD700] text-[0.65rem] font-black tracking-widest uppercase transition-colors"
                  >
                    CREATE NEW ACCOUNT
                  </button>
                )}
              </div>
              <button 
                onClick={onBack}
                className="text-white/20 hover:text-white/50 text-[0.6rem] font-black tracking-[0.3em] uppercase transition-all"
              >
                BACK TO WELCOME
              </button>
            </div>
          </motion.div>
      </AnimatePresence>
    </div>
  );
}
