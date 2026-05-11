import { LayoutDashboard, GraduationCap, Users, ClipboardList, ShieldAlert, LogOut } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NavItem = ({ icon: Icon, label, active }: { icon: any, label: string, active?: boolean }) => (
  <div className={`p-4 rounded-lg flex items-center space-x-4 cursor-pointer ${active ? 'bg-white/10' : 'hover:bg-white/5'}`}>
    <Icon size={20} className={active ? 'text-accent' : 'text-white/70'} />
    <span className={`font-medium ${active ? 'text-white' : 'text-white/70'}`}>{label}</span>
  </div>
);

export default function DashboardLayout({ children, role }: { children: ReactNode, role: string }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, signOut } = useAuth();

  const handleSignOut = async () => {
    signOut();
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
    <div className="flex min-h-screen">
      <aside className="w-64 bg-primary text-white p-8 flex flex-col justify-between">
        <div className="space-y-8">
          <h1 className="text-xl font-extrabold italic tracking-tighter text-white">COURSE<br />MANAGEMENT<br />SYSTEM</h1>
          <nav className="space-y-2">
            <h2 className="text-white/50 text-xs font-semibold uppercase tracking-widest p-4">Main Menu</h2>
            {menuItems.map(item => (
              <button key={item.label} onClick={() => navigate(item.path)} className="w-full">
                <NavItem {...item} active={location.pathname === item.path} />
              </button>
            ))}
          </nav>
        </div>
        <div className="space-y-6">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 rounded-full flex items-center justify-center bg-[#FFD700] text-[#0A192F] font-bold text-xl">
              D
            </div>
            <div>
              <div className="font-bold text-sm uppercase">{user.name}</div>
              <div className="text-xs text-[#FFD700] font-bold tracking-wider uppercase">{user.role}</div>
            </div>
          </div>
          <button onClick={handleSignOut} className="flex items-center space-x-2 text-white/50 hover:text-white uppercase text-sm font-bold tracking-wider">
            <LogOut size={16} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>
      <main className="flex-1 p-12 bg-content">
        {children}
      </main>
    </div>
  );
}
