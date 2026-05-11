import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, GraduationCap, Users, ClipboardList } from 'lucide-react';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();

  const handleRoleSelect = (role: 'admin' | 'CurriculumCommittee' | 'DepartmentChair' | 'Registrar') => {
    signIn(role);
    navigate('/dashboard');
  };

  const roles = [
    {
      id: 'admin',
      title: 'SYSTEM ADMIN',
      desc: 'Full architectural oversight & IAM control',
      icon: ShieldAlert
    },
    {
      id: 'CurriculumCommittee',
      title: 'CURRICULUM COMMITTEE',
      desc: 'Manage proposals & prerequisite chains',
      icon: GraduationCap
    },
    {
      id: 'DepartmentChair',
      title: 'DEPARTMENT CHAIR',
      desc: 'Faculty allocation & workload monitoring',
      icon: Users
    },
    {
      id: 'Registrar',
      title: 'REGISTRAR',
      desc: 'Section capacity & academic records',
      icon: ClipboardList
    }
  ];

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-primary p-4">
      <div className="text-center mb-16">
        <h3 className="text-[#FFD700] text-sm font-black tracking-widest uppercase mb-4">COURSE MANAGEMENT SYSTEM</h3>
        <h1 className="text-6xl md:text-7xl font-extrabold tracking-tighter text-white italic uppercase">WHAT IS YOUR ROLE?</h1>
        <p className="text-white/60 mt-6 text-sm">Please verify your administrative identity to synchronize the subsystem environment.</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 max-w-6xl w-full">
        {roles.map((r, i) => (
          <button
            key={i}
            onClick={() => handleRoleSelect(r.id as any)}
            className="bg-[#11234F] hover:bg-[#1A326D] transition-colors p-8 rounded-3xl text-left flex flex-col items-start min-h-[300px]"
          >
            <div className="bg-white/5 p-4 rounded-2xl mb-auto border border-white/5">
              <r.icon size={28} className="text-white/70" strokeWidth={1.5} />
            </div>
            <div>
              <h2 className="text-xl font-black text-white uppercase tracking-wider mb-2">{r.title}</h2>
              <p className="text-sm text-white/50 leading-relaxed pr-4">{r.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
