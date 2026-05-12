import { ShieldAlert, GraduationCap, Users, ClipboardList } from 'lucide-react';

const roles = [
  { id: 'admin', title: 'SYSTEM ADMIN', desc: 'Full architectural oversight & IAM control', icon: ShieldAlert },
  { id: 'CurriculumCommittee', title: 'CURRICULUM COMMITTEE', desc: 'Manage proposals & prerequisite chains', icon: GraduationCap },
  { id: 'DepartmentChair', title: 'DEPARTMENT CHAIR', desc: 'Faculty allocation & workload monitoring', icon: Users },
  { id: 'Registrar', title: 'REGISTRAR', desc: 'Section capacity & academic records', icon: ClipboardList },
];

export default function RoleSelection({ onSelect }: { onSelect: (role: string) => void }) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-8 bg-primary">
      <h2 className="text-5xl font-extrabold tracking-tighter text-white mb-4 uppercase">What is your role?</h2>
      <p className="text-white/70 mb-12 text-lg">Please verify your administrative identity to synchronize the subsystem environment.</p>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 w-full max-w-6xl">
        {roles.map((role) => (
          <button 
            key={role.id}
            onClick={() => onSelect(role.id)}
            className="bg-[#0f2a96] p-8 rounded-3xl text-left space-y-6 hover:bg-primary-light transition-colors border-2 border-white/5 hover:border-accent/50 cursor-pointer group"
          >
            <role.icon className="w-12 h-12 text-accent" />
            <div>
              <h3 className="text-xl font-bold text-white group-hover:text-accent transition-colors">{role.title}</h3>
              <p className="text-white/60 text-sm mt-2">{role.desc}</p>
            </div>
          </button>
        ))}
      </div>
    </div>
  );
}
