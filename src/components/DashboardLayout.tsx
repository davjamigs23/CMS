import { LayoutDashboard, GraduationCap, Users, ClipboardList, ShieldAlert, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ReactNode } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const NavItem = ({ icon: Icon, label, active }: { icon: any, label: string, active?: boolean }) => (
  <div className={`p-4 rounded-lg flex items-center space-x-4 cursor-pointer ${active ? 'bg-white/10' : 'hover:bg-white/5'}`}>
    <Icon size={20} className={active ? 'text-accent' : 'text-white/70'} />
    <span className={active ? 'text-white font-bold' : 'text-white/70'}>{label}</span>
  </div>
);

export default function DashboardLayout({ children, role }: { children: ReactNode, role: string }) {
  const { logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  
  const menuItems = [
    { icon: LayoutDashboard, label: 'Dashboard', path: '/dashboard' },
    { icon: GraduationCap, label: 'Academic Programs', path: '/academic-programs' },
  ];
  
  if (role === 'chair') menuItems.push({ icon: Users, label: 'Faculty Hub', path: '/faculty-hub' }, { icon: ClipboardList, label: 'Enrollment Hub', path: '/enrollment-hub' });
  if (role === 'registrar') menuItems.push({ icon: ClipboardList, label: 'Enrollment Hub', path: '/enrollment-hub' });
  if (role === 'admin') {
    menuItems.push({ icon: Users, label: 'Faculty Hub', path: '/faculty-hub' }, { icon: ClipboardList, label: 'Enrollment Hub', path: '/enrollment-hub' }, { icon: ShieldAlert, label: 'Security Logs', path: '/security-logs' });
  }

  return (
    <div className="flex min-h-screen bg-[#fdfaf2]">
      <aside className="w-64 bg-primary text-white p-8 flex flex-col justify-between">
        <div className="space-y-8">
          <h1 className="text-xl font-bold italic tracking-tighter">COURSE<br />MANAGEMENT<br />SYSTEM</h1>
          <nav className="space-y-2">
            <h2 className="text-white/50 text-xs font-semibold uppercase tracking-widest p-4">Main Menu</h2>
            {menuItems.map(item => (
              <button key={item.label} onClick={() => navigate(item.path)} className="w-full">
                <NavItem {...item} active={location.pathname === item.path} />
              </button>
            ))}
          </nav>
        </div>
        <button onClick={logout} className="flex items-center space-x-2 text-white/50 hover:text-white">
          <LogOut size={20} />
          <span>Sign Out</span>
        </button>
      </aside>
      <main className="flex-1 p-12">
        {children}
      </main>
    </div>
  );
}
