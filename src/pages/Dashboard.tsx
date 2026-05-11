import { useEffect, useState } from 'react';
import { LayoutDashboard, Users, ClipboardList, History, GraduationCap, ClipboardCheck, Sparkles, TrendingUp, Book, User, ArrowUpRight } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { motion } from 'motion/react';

export default function DashboardPage() {
  const [stats, setStats] = useState({ active: 0, faculty: 0, review: 0 });
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const res = await fetch('/api/v1/dashboard/stats');
        if (res.ok) {
          const data = await res.json();
          setStats(data);
        }
      } catch (err) {
        console.error('Failed to fetch stats:', err);
      }
    };
    fetchStats();
  }, []);

  let menuItems = [
    { icon: Sparkles, label: 'ACADEMIC PROGRAMS', path: '/academic-programs', desc: 'Propose and manage the curriculum lifecycle, including active catalog and prerequisite chains.', activeIcon: false },
    { icon: ClipboardCheck, label: 'ACTIVE CATALOG', path: '/academic-programs#catalog', desc: 'Browse historical and active courses — the authoritative source of course data.' },
    { icon: Users, label: 'FACULTY HUB', path: '/faculty-hub', desc: 'Assign faculty to sections and monitor teaching workloads for conflict resolution.' },
    { icon: ClipboardList, label: 'ENROLLMENT HUB', path: '/enrollment-hub', desc: 'Manage section capacity limits and scheduling synchronized with SRM.' },
    { icon: History, label: 'SECURITY LOGS', path: '/security-logs', desc: 'Trace administrative changes and ensure system accountability for audit purposes.' },
    { icon: GraduationCap, label: 'PREREQUISITE MANAGER', path: '/academic-programs#prerequisites', desc: 'Define and manage course prerequisite/co-requisite chains to ensure academic flow integrity.' },
  ];

  let headerSubtitle = "SYSTEM-WIDE ADMINISTRATIVE ACCESS";

  if (user?.role === 'CurriculumCommittee') {
    menuItems = [
      { icon: Sparkles, label: 'ACADEMIC PROGRAMS', path: '/academic-programs', desc: 'Propose and manage the curriculum lifecycle, including academic catalog and prerequisite chains.' },
      { icon: ClipboardList, label: 'PREREQUISITE MANAGER', path: '/academic-programs#prerequisites', desc: 'Define and manage course prerequisite/co-requisite chains to ensure academic flow integrity.' },
    ];
    headerSubtitle = "ACADEMIC PROGRAM AND CURRICULUM DEVELOPMENT PORTAL";
  } else if (user?.role === 'DepartmentChair') {
    menuItems = [
      { icon: Sparkles, label: 'ACADEMIC PROGRAMS', path: '/academic-programs', desc: 'Propose and manage the curriculum lifecycle, including academic catalog and prerequisite chains.' },
      { icon: Users, label: 'FACULTY HUB', path: '/faculty-hub', desc: 'Assign faculty to sections and monitor teaching workloads for conflict resolution.' },
      { icon: ClipboardList, label: 'ENROLLMENT HUB', path: '/enrollment-hub', desc: 'Manage section capacity limits and scheduling synchronized with SRM.' },
    ];
    headerSubtitle = "FACULTY WORKLOAD & INSTRUCTION ASSIGNMENT";
  } else if (user?.role === 'Registrar') {
     menuItems = [
      { icon: Sparkles, label: 'ACADEMIC PROGRAMS', path: '/academic-programs', desc: 'Propose and manage the curriculum lifecycle, including academic catalog and prerequisite chains.' },
      { icon: ClipboardList, label: 'ENROLLMENT HUB', path: '/enrollment-hub', desc: 'Manage section capacity limits and scheduling synchronized with SRM.' },
     ];
     headerSubtitle = "ACADEMIC RECORDS & SECTION CAPACITY MANAGEMENT";
  }

  const firstName = user?.name?.split(' ')[user.name.split(' ').length - 1] || ''; // Santos is last name actually, let's just use the logic to get a nice name

  const containerVariants = {
    hidden: { opacity: 0 },
    show: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  } as const;

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0, transition: { type: "spring", stiffness: 300, damping: 24 } }
  } as const;

  return (
    <motion.div 
      initial="hidden"
      animate="show"
      variants={containerVariants}
      className="space-y-12"
    >
      <motion.div variants={itemVariants}>
        <div className="flex items-center gap-4 mb-2">
          <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">WELCOME BACK, {firstName}</h1>
          <span className="bg-[#0A192F] text-[#FFD700] text-[0.65rem] font-black px-4 py-1 rounded-full uppercase tracking-widest">{user?.role?.replace(/([A-Z])/g, ' $1').trim()}</span>
        </div>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase">{headerSubtitle}</p>
      </motion.div>
      
      <motion.div variants={containerVariants} className="grid grid-cols-3 gap-6">
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[1.5rem] shadow-sm border-l-4 border-l-[#e0e7ff] border-t border-r border-b border-black/5 flex items-center space-x-6">
          <div className="bg-gray-50/50 p-4 rounded-xl border border-black/5 text-[#0A192F]">
            <Book size={24} strokeWidth={2} />
          </div>
          <div>
            <div className="text-[1.8rem] leading-none font-black text-[#0A192F]">{stats.active}</div>
            <div className="text-[0.65rem] text-gray-400 uppercase tracking-widest font-black mt-1">ACADEMIC CATALOG</div>
          </div>
        </motion.div>
        
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[1.5rem] shadow-sm border-l-4 border-l-[#e0e7ff] border-t border-r border-b border-black/5 flex items-center space-x-6">
          <div className="bg-gray-50/50 p-4 rounded-xl border border-black/5 text-[#0A192F]">
            <User size={24} strokeWidth={2} />
          </div>
          <div>
            <div className="text-[1.8rem] leading-none font-black text-[#0A192F]">{stats.faculty}</div>
            <div className="text-[0.65rem] text-gray-400 uppercase tracking-widest font-black mt-1">FACULTY HUB</div>
          </div>
        </motion.div>
        
        <motion.div variants={itemVariants} className="bg-white p-6 rounded-[1.5rem] shadow-sm border-l-4 border-l-[#FFD700] border-t border-r border-b border-black/5 flex items-center space-x-6">
          <div className="bg-gray-50/50 p-4 rounded-xl border border-black/5 text-[#0A192F]">
            <ArrowUpRight size={24} strokeWidth={2} />
          </div>
          <div>
            <div className="text-[1.8rem] leading-none font-black text-[#0A192F]">{stats.review}</div>
            <div className="text-[0.65rem] text-gray-400 uppercase tracking-widest font-black mt-1">UNDER REVIEW</div>
          </div>
        </motion.div>
      </motion.div>

      <motion.div variants={containerVariants} className="grid grid-cols-3 gap-6">
        {menuItems.map((item) => (
            <motion.button variants={itemVariants} whileHover={{ y: -4 }} whileTap={{ scale: 0.98 }} key={item.label} onClick={() => navigate(item.path)} className="bg-white p-8 rounded-[2rem] shadow-sm border border-black/5 hover:shadow-md transition-all text-left flex flex-col justify-between items-start space-y-6 aspect-square max-h-[320px]">
                {item.activeIcon ? (
                  <div className="bg-[#0A192F] p-4 rounded-3xl shrink-0">
                    <item.icon size={32} className="text-[#FFD700]" strokeWidth={2} />
                  </div>
                ) : (
                  <div className="p-4 rounded-3xl shrink-0 border border-black/5 bg-gray-50/50 text-[#0A192F]">
                    <item.icon size={32} strokeWidth={2} />
                  </div>
                )}
                <div>
                  <h3 className="text-[1.3rem] font-black text-[#0A192F] tracking-tighter leading-none mb-3">{item.label}</h3>
                  <p className="text-gray-500 text-sm leading-relaxed pr-4">{item.desc}</p>
                </div>
            </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
}
