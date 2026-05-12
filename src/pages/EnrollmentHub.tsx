import { useState, useEffect } from 'react';
import { Plus, User, X } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function EnrollmentHubPage() {
  const [sections, setSections] = useState<any[]>([]);
  const [courses, setCourses] = useState<any[]>([]);
  const [instructors, setInstructors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newSection, setNewSection] = useState({
    course_id: '',
    section: '',
    instructor_id: '',
    capacity: 40,
    schedule: '',
    room: '',
    semester: '2024-2025-1'
  });

  const fetchInstructors = async () => {
    try {
      const res = await fetch('/api/v1/instructors');
      if (res.ok) {
        setInstructors(await res.json());
      }
    } catch (err) {
      console.error('Failed to fetch instructors:', err);
    }
  };

  const fetchCourses = async () => {
    try {
      const res = await fetch('/api/v1/courses/catalog');
      if (res.ok) {
        const data = await res.json();
        setCourses(data.courses);
      }
    } catch (err) {
      console.error('Failed to fetch courses:', err);
    }
  };

  const fetchSections = async () => {
    try {
      const res = await fetch('/api/v1/sections');
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((s: any) => ({
          ...s,
          section_id: s.assignment_id,
          course_name: s.course?.course_name || 'Unknown Course',
          term: s.semester,
          enrolled: s.course?.enrolled_count || 0,
          capacity: s.capacity || s.course?.section_capacity || 40,
          room_req: s.room || 'N/A',
          instructor_name: s.instructor?.instructor_name || 'Unassigned'
        }));
        setSections(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch sections:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSections();
    fetchCourses();
    fetchInstructors();
  }, []);

  const handleDeploySection = async () => {
    try {
      const res = await fetch('/api/v1/sections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newSection)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchSections();
        setNewSection({
          course_id: '',
          section: '',
          instructor_id: '',
          capacity: 40,
          schedule: '',
          room: '',
          semester: '2024-2025-1'
        });
      } else {
        const err = await res.json();
        alert(`Failed to deploy section: ${err.error || 'Unknown error'}`);
      }
    } catch (err) {
      console.error('Failed to deploy section:', err);
      alert('Failed to deploy section due to a network or server error.');
    }
  };
  const [activeTab, setActiveTab] = useState('ALL SECTIONS');
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleCreateSection = () => {
    setIsModalOpen(true);
  };

  const filteredSections = sections.filter(sec => {
    if (activeTab === 'FULL') return sec.enrolled >= sec.capacity;
    if (activeTab === 'AVAILABLE') return sec.enrolled < sec.capacity;
    return true; // ALL SECTIONS
  });

  return (
    <div className="space-y-8">
      {/* Modal */}
      <AnimatePresence>
      {isModalOpen && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 bg-[#0A192F]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        >
           <motion.div 
             initial={{ scale: 0.95, opacity: 0 }}
             animate={{ scale: 1, opacity: 1 }}
             exit={{ scale: 0.95, opacity: 0 }}
             className="bg-white rounded-[2.5rem] w-full max-w-xl shadow-2xl overflow-hidden border border-black/5"
           >
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-center bg-gray-50/50">
                 <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] tracking-tight leading-none mb-1">New Course Section</h2>
                    <p className="text-[0.65rem] font-bold text-gray-400 uppercase tracking-widest">DEPLOY AND SCHEDULE A NEW SECTION FOR ENROLLMENT</p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-[#0A192F] transition-all p-2 bg-white rounded-full shadow-sm border border-black/5 hover:shadow">
                    <X size={20} strokeWidth={2.5} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">COURSE ASSIGNMENT *</label>
                    <select 
                      value={newSection.course_id}
                      onChange={(e) => setNewSection({ ...newSection, course_id: e.target.value })}
                      className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none font-medium transition-all focus:bg-white"
                    >
                        <option value="">Select an Active Course</option>
                        {courses.map(c => (
                          <option key={c.course_id} value={c.course_id}>{c.course_code} - {c.course_name}</option>
                        ))}
                    </select>
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">SECTION CODE *</label>
                        <input 
                          type="text" 
                          value={newSection.section}
                          onChange={(e) => setNewSection({ ...newSection, section: e.target.value })}
                          placeholder="e.g. A" 
                          className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                        />
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">INSTRUCTOR *</label>
                        <select 
                          value={newSection.instructor_id}
                          onChange={(e) => setNewSection({ ...newSection, instructor_id: e.target.value })}
                          className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none font-medium transition-all focus:bg-white"
                        >
                            <option value="">Select Instructor</option>
                            {instructors.map(i => (
                              <option key={i.instructor_id} value={i.instructor_id}>{i.instructor_name}</option>
                            ))}
                        </select>
                    </div>
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">CAPACITY *</label>
                        <input 
                          type="number" 
                          value={newSection.capacity}
                          onChange={(e) => setNewSection({ ...newSection, capacity: parseInt(e.target.value) || 0 })}
                          className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                        />
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">SEMESTER</label>
                        <input 
                          type="text" 
                          value={newSection.semester}
                          onChange={(e) => setNewSection({ ...newSection, semester: e.target.value })}
                          className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                        />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">SCHEDULE DETAILS</label>
                    <input 
                      type="text" 
                      value={newSection.schedule}
                      onChange={(e) => setNewSection({ ...newSection, schedule: e.target.value })}
                      placeholder="e.g. MW 9:00 - 10:30 AM" 
                      className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                    />
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">FACILITY/ROOM REQUIREMENTS</label>
                    <input 
                      type="text" 
                      value={newSection.room}
                      onChange={(e) => setNewSection({ ...newSection, room: e.target.value })}
                      placeholder="e.g. Computer Lab, Projector required..." 
                      className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                    />
                 </div>
                 <div className="pt-2">
                   <button 
                    onClick={handleDeploySection} 
                    disabled={!newSection.course_id || !newSection.section}
                    className="w-full bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-6 py-4 rounded-xl text-[0.7rem] font-black tracking-widest uppercase transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                   >
                      DEPLOY SECTION
                   </button>
                 </div>
              </div>
           </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">ENROLLMENT HUB</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">MANAGE ENROLLMENT LIMITS AND TECHNICAL SECTION SCHEDULING</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }} className="flex justify-between items-center">
        <div className="flex bg-white rounded-full p-2 border border-black/5 shadow-sm space-x-2">
          {['ALL SECTIONS', 'FULL', 'AVAILABLE'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-full text-xs font-black tracking-widest uppercase transition-colors relative ${activeTab === tab ? 'text-[#0A192F]' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-50'}`}
            >
              {tab}
              {activeTab === tab && (
                <motion.div
                  layoutId="activeEnrollmentTabIndicator"
                  className="absolute inset-0 bg-[#FFD700] rounded-full -z-10"
                />
              )}
            </button>
          ))}
        </div>
        <button onClick={handleCreateSection} className="bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-8 py-4 rounded-full text-[0.7rem] font-black tracking-widest uppercase transition-colors flex items-center gap-2">
          <Plus size={16} strokeWidth={3} /> CREATE SECTION
        </button>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }} className="space-y-4">
        {filteredSections.map(section => {
           const fillPercentage = (section.enrolled / section.capacity) * 100;

           return (
             <div key={section.section_id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-black/5 flex items-center justify-between z-0 relative">
                <div className="flex items-center gap-8 w-1/3">
                   <div className="w-20 h-20 rounded-[1.5rem] bg-[#FFD700] flex items-center justify-center font-black text-xs tracking-widest text-[#0A192F]">
                     {section.course?.course_code || '---'}
                   </div>
                   <div>
                     <h3 className="text-xl font-bold text-[#0A192F] leading-none mb-2">{section.course_name}</h3>
                     <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{section.term} • {section.schedule}</p>
                   </div>
                </div>

                <div className="w-1/3 px-8">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[0.65rem] font-black text-gray-400 uppercase tracking-widest">LIVE ENROLLMENT</span>
                    <span className="text-xs font-bold"><span className="text-[#0A192F] font-black">{section.enrolled}</span><span className="text-gray-400">/{section.capacity}</span></span>
                  </div>
                  <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                    <div className="h-full bg-gray-300 rounded-full" style={{ width: `${Math.min(fillPercentage, 100)}%` }} />
                  </div>
                </div>

                <div className="w-1/6 flex justify-center border-x border-gray-100">
                  <div className="text-center">
                     <p className="text-[0.65rem] font-black text-gray-400 tracking-widest uppercase mb-2">ROOM REQ</p>
                     <span className="bg-gray-50 text-gray-600 px-4 py-2 rounded-xl text-xs font-bold border border-black/5">{section.room_req}</span>
                  </div>
                </div>

                <div className="w-1/6 flex items-center gap-4 pl-8">
                  <div className="w-10 h-10 rounded-full bg-gray-50 border border-black/5 flex items-center justify-center text-gray-400">
                    <User size={18} strokeWidth={2} />
                  </div>
                  <div>
                     <p className="text-[0.65rem] font-black text-gray-400 tracking-widest uppercase mb-1">INSTRUCTOR</p>
                     <p className="text-xs font-bold text-[#0A192F] uppercase">{section.instructor_name}</p>
                  </div>
                </div>

             </div>
           );
        })}
        {filteredSections.length === 0 && (
          <div className="text-center text-gray-500 py-12 font-medium">No sections found.</div>
        )}
      </motion.div>
    </div>
  );
}
