import { LayoutDashboard, GraduationCap, Users, ClipboardList, ShieldAlert, LogOut } from 'lucide-react';
import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { motion } from 'motion/react';

const NavItem = ({ icon: Icon, label, active }: { icon: any, label: string, active?: boolean }) => (
  <div className={`p-4 rounded-2xl flex items-center space-x-4 cursor-pointer transition-all duration-300 relative group ${active ? 'bg-white/10 shadow-lg' : 'hover:bg-white/5'}`}>
    <Icon size={20} className={active ? 'text-[#FFD700]' : 'text-white/40 group-hover:text-white/70'} />
    <span className={`text-xs font-black tracking-widest ${active ? 'text-white' : 'text-white/40 group-hover:text-white/70'}`}>{label}</span>
    {active && (
      <motion.div 
        layoutId="activeNav"
        className="absolute left-0 w-1 h-6 bg-[#FFD700] rounded-r-full"
      />
    )}
  </div>
);

export default function DashboardLayout({ children, role }: { children: ReactNode, role: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };
  
  const menuItems = [
    { icon: LayoutDashboard, label: 'DASHBOARD', path: '/dashboard' },
    { icon: GraduationCap, label: 'ACADEMIC PROGRAMS', path: '/academic-programs' },
  ];
  
  if (role === 'DepartmentChair' || role === 'admin') {
    menuItems.push({ icon: Users, label: 'FACULTY HUB', path: '/faculty-hub' });
  }
  if (role === 'DepartmentChair' || role === 'admin' || role === 'Registrar') {
    menuItems.push({ icon: ClipboardList, label: 'ENROLLMENT HUB', path: '/enrollment-hub' });
  }
  if (role === 'admin') {
    menuItems.push({ icon: ShieldAlert, label: 'SECURITY LOGS', path: '/security-logs' });
  }

  return (
    <div className="flex min-h-screen bg-[#F8FAFC]">
      <aside className="w-72 bg-[#0A192F] text-white p-8 flex flex-col justify-between fixed h-full z-20 shadow-2xl">
        <div className="space-y-12">
          <div className="flex items-center space-x-3">
             <div className="bg-[#FFD700] p-2 rounded-xl">
               <ShieldAlert size={24} className="text-[#0A192F]" />
             </div>
             <h1 className="text-xl font-black italic tracking-tighter text-white leading-none">
                CMS<br />PORTAL
             </h1>
          </div>

          <nav className="space-y-2">
            <h2 className="text-white/20 text-[0.6rem] font-black uppercase tracking-[0.3em] pl-4 mb-4">SYSTEM MODULES</h2>
            {menuItems.map(item => (
              <button key={item.label} onClick={() => navigate(item.path)} className="w-full text-left">
                <NavItem {...item} active={location.pathname === item.path} />
              </button>
            ))}
          </nav>
        </div>

        <div className="space-y-8">
          <div className="flex items-center space-x-4 bg-white/5 p-4 rounded-3xl border border-white/5">
            <div className="w-12 h-12 rounded-2xl flex items-center justify-center bg-[#FFD700] text-[#0A192F] font-black text-xl shadow-lg">
              {user?.name?.[0] || 'U'}
            </div>
            <div className="flex-1 min-w-0">
              <div className="font-black text-[0.7rem] uppercase tracking-wide truncate text-white">{user?.name}</div>
              <div className="text-[0.55rem] text-[#FFD700] font-black tracking-[0.2em] uppercase mt-1 truncate">{user?.role}</div>
            </div>
          </div>
          <button onClick={handleSignOut} className="w-full flex items-center justify-center space-x-3 py-4 bg-white/5 hover:bg-red-500/10 hover:text-red-500 rounded-2xl transition-all duration-300 text-white/30 text-[0.65rem] font-black tracking-widest uppercase cursor-pointer border border-transparent hover:border-red-500/20">
            <LogOut size={16} />
            <span>Terminate Session</span>
          </button>
        </div>
      </aside>

      <main className="flex-1 ml-72 p-12 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
}
