import { useState, useEffect } from 'react';
import { Users, GraduationCap, CheckCircle, Search, Plus, ChevronRight, X, MoreHorizontal } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function FacultyHubPage() {
  const [instructors, setInstructors] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newInstructor, setNewInstructor] = useState({
    instructor_name: '',
    email: '',
    department: '',
    workload_max: 18
  });

  const fetchInstructors = async () => {
    try {
      const res = await fetch('/api/v1/instructors');
      if (res.ok) {
        const data = await res.json();
        const mapped = data.map((i: any) => ({
          ...i,
          initial: i.instructor_name.split(' ').map((n: string) => n[0]).join('').toUpperCase(),
          workload_current: i.assignments?.reduce((acc: number, curr: any) => acc + (curr.course?.units || 0), 0) || 0,
          workload_max: 18 // Default from UI
        }));
        setInstructors(mapped);
      }
    } catch (err) {
      console.error('Failed to fetch instructors:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstructors();
    fetchSections();
  }, []);

  const handleRegisterInstructor = async () => {
    try {
      const res = await fetch('/api/v1/instructors', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newInstructor)
      });
      if (res.ok) {
        setIsModalOpen(false);
        fetchInstructors();
        setNewInstructor({ instructor_name: '', email: '', department: '', workload_max: 18 });
      }
    } catch (err) {
      console.error('Failed to register instructor:', err);
    }
  };
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assigningInstructor, setAssigningInstructor] = useState<any | null>(null);
  const [sections, setSections] = useState<any[]>([]);
  const [selectedSection, setSelectedSection] = useState('');

  const fetchSections = async () => {
    try {
      const res = await fetch('/api/v1/sections');
      if (res.ok) {
        const data = await res.json();
        setSections(data);
      }
    } catch (err) {
      console.error('Failed to fetch sections:', err);
    }
  };

  const handleConfirmAssignment = async () => {
    if (!assigningInstructor || !selectedSection) return;
    
    try {
      const res = await fetch(`/api/v1/sections/${selectedSection}/instructor`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          instructor_id: assigningInstructor.instructor_id
        })
      });
      
      if (res.ok) {
        setIsAssignModalOpen(false);
        fetchInstructors();
        fetchSections();
        setSelectedSection('');
      }
    } catch (err) {
      console.error('Failed to assign instructor:', err);
    }
  };

  const handleAddInstructor = () => {
    setIsModalOpen(true);
  };

  const handleAssignInstructor = (instructor: any) => {
    setAssigningInstructor(instructor);
    setIsAssignModalOpen(true);
  };

  const filteredInstructors = instructors.filter(i => 
    i.instructor_name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    i.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
    i.department.toLowerCase().includes(searchTerm.toLowerCase())
  );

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
             className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden border border-black/5"
           >
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-center bg-gray-50/50">
                 <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] tracking-tight leading-none mb-1">Add New Instructor</h2>
                    <p className="text-[0.65rem] font-bold text-gray-400 uppercase tracking-widest">ONBOARD A NEW FACULTY MEMBER TO THE SYSTEM</p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-[#0A192F] transition-all p-2 bg-white rounded-full shadow-sm border border-black/5 hover:shadow">
                    <X size={20} strokeWidth={2.5} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">FULL NAME *</label>
                    <input 
                      type="text" 
                      value={newInstructor.instructor_name}
                      onChange={(e) => setNewInstructor({ ...newInstructor, instructor_name: e.target.value })}
                      placeholder="e.g. Dr. Maria Clara" 
                      className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                    />
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">EMAIL ADDRESS *</label>
                    <input 
                      type="email" 
                      value={newInstructor.email}
                      onChange={(e) => setNewInstructor({ ...newInstructor, email: e.target.value })}
                      placeholder="e.g. maria@iae.edu" 
                      className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                    />
                 </div>
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">DEPARTMENT *</label>
                        <input 
                          type="text" 
                          value={newInstructor.department}
                          onChange={(e) => setNewInstructor({ ...newInstructor, department: e.target.value })}
                          placeholder="e.g. Computer Science" 
                          className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                        />
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">MAX WORKLOAD</label>
                        <input 
                          type="number" 
                          value={newInstructor.workload_max}
                          onChange={(e) => setNewInstructor({ ...newInstructor, workload_max: parseInt(e.target.value) || 0 })}
                          className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-medium transition-all focus:bg-white" 
                        />
                    </div>
                 </div>
                 <div className="pt-2">
                    <button 
                      onClick={handleRegisterInstructor}
                      disabled={!newInstructor.instructor_name || !newInstructor.email}
                      className="w-full bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-6 py-4 rounded-xl text-[0.7rem] font-black tracking-widest uppercase transition-all shadow-md hover:shadow-lg disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                       REGISTER INSTRUCTOR
                    </button>
                 </div>
              </div>
           </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      {/* Assign Instructor Modal */}
      <AnimatePresence>
      {isAssignModalOpen && assigningInstructor && (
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
             className="bg-white rounded-[2.5rem] w-full max-w-lg shadow-2xl overflow-hidden border border-black/5"
           >
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-center bg-gray-50/50">
                 <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] tracking-tight leading-none mb-1">Assign Course</h2>
                    <p className="text-[0.65rem] font-bold text-gray-400 uppercase tracking-widest">ALLOCATE WORKLOAD TO {assigningInstructor.instructor_name}</p>
                 </div>
                 <button onClick={() => setIsAssignModalOpen(false)} className="text-gray-400 hover:text-[#0A192F] transition-all p-2 bg-white rounded-full shadow-sm border border-black/5 hover:shadow">
                    <X size={20} strokeWidth={2.5} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">COURSE SECTION *</label>
                    <select 
                      value={selectedSection}
                      onChange={(e) => setSelectedSection(e.target.value)}
                      className="w-full bg-gray-50 border border-black/5 rounded-2xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none font-medium transition-all focus:bg-white"
                    >
                        <option value="">Select an available section</option>
                        {sections.filter(s => !s.instructor_id).map(s => (
                          <option key={s.assignment_id} value={s.assignment_id}>{s.course?.course_code} - {s.course?.course_name} (Section {s.section})</option>
                        ))}
                    </select>
                 </div>
                 <div className="pt-2">
                   <button 
                    onClick={handleConfirmAssignment} 
                    disabled={!selectedSection}
                    className="w-full bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-6 py-4 rounded-xl text-[0.7rem] font-black tracking-widest uppercase transition-all shadow-md hover:shadow-lg disabled:opacity-50"
                   >
                      CONFIRM ASSIGNMENT
                   </button>
                 </div>
              </div>
           </motion.div>
        </motion.div>
      )}
      </AnimatePresence>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="text-3xl font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">FACULTY HUB</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">MANAGE FACULTY WORKLOADS AND ACADEMIC ALLOCATIONS</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }} className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 flex items-center space-x-6">
          <div className="bg-[#f0f4ff] text-[#4a72ff] p-4 rounded-xl border border-[#4a72ff]/20">
            <Users size={24} strokeWidth={2} />
          </div>
          <div>
            <div className="text-[0.65rem] text-gray-400 uppercase tracking-widest font-black mb-1">TOTAL FACULTY</div>
            <div className="text-[1.8rem] leading-none font-black text-[#0A192F]">{instructors.length}</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 flex items-center space-x-6">
          <div className="bg-[#ebf8f2] text-[#2db27d] p-4 rounded-xl border border-[#2db27d]/20">
            <GraduationCap size={24} strokeWidth={2} />
          </div>
          <div>
            <div className="text-[0.65rem] text-gray-400 uppercase tracking-widest font-black mb-1">ACTIVE ASSIGNMENTS</div>
            <div className="text-[1.8rem] leading-none font-black text-[#0A192F]">2</div>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 flex items-center space-x-6">
          <div className="bg-[#fff9e6] text-[#e6b800] p-4 rounded-xl border border-[#e6b800]/20">
            <CheckCircle size={24} strokeWidth={2} />
          </div>
          <div>
            <div className="text-[0.65rem] text-gray-400 uppercase tracking-widest font-black mb-1">COURSES COVERED</div>
            <div className="text-[1.8rem] leading-none font-black text-[#0A192F]">2</div>
          </div>
        </div>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.2 }} className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 space-y-6">
        <div className="flex gap-4">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center pointer-events-none">
              <Search className="text-gray-400" size={20} />
            </div>
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search instructors..."
              className="w-full pl-12 pr-4 py-4 rounded-xl border border-black/5 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 transition-all font-medium"
            />
          </div>
          <button onClick={handleAddInstructor} className="bg-[#0A192F] hover:bg-[#112a4f] text-white px-6 py-4 rounded-xl text-sm font-bold tracking-wider uppercase transition-colors flex items-center gap-2">
            <Plus size={18} strokeWidth={3} /> ADD INSTRUCTOR
          </button>
        </div>

        {filteredInstructors.length === 0 ? (
          <div className="text-center text-gray-500 py-12 font-medium">No instructors found.</div>
        ) : (
          <div className="space-y-4">
            {filteredInstructors.map((instructor, idx) => {
              const workloadPercentage = (instructor.workload_current / instructor.workload_max) * 100;
              const isOverloaded = instructor.workload_current > instructor.workload_max;
              return (
                <div key={instructor.instructor_id} className={`flex flex-col py-6 ${idx !== filteredInstructors.length - 1 ? 'border-b border-black/5' : ''}`}>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-[#0A192F]">
                        {instructor.initial}
                      </div>
                      <div>
                        <div className="font-bold text-[#0A192F] text-sm">{instructor.instructor_name}</div>
                        <div className="text-xs text-gray-500">{instructor.department} <span className="mx-1">•</span> {instructor.email}</div>
                      </div>
                    </div>

                    <div className="flex items-center gap-6">
                       <div className="flex items-center gap-4">
                          <div className="text-[0.65rem] font-bold text-gray-400 tracking-widest uppercase mb-1">WORKLOAD</div>
                          <div className="w-24 h-1.5 bg-gray-100 rounded-full overflow-hidden mb-1">
                            <div className={`h-full rounded-full ${isOverloaded ? 'bg-red-500' : 'bg-[#2db27d]'}`} style={{ width: `${Math.min(workloadPercentage, 100)}%` }} />
                          </div>
                          <div className="font-black text-sm text-[#0A192F] leading-none mb-1">{instructor.workload_current}</div>
                       </div>
                       <button className="text-gray-400 hover:text-gray-600 bg-gray-50 border border-black/5 p-1 rounded-md"><MoreHorizontal size={20}/></button>
                    </div>
                  </div>

                  <div className="bg-gray-50/50 rounded-xl border border-black/5 p-4 flex flex-col gap-4">
                     <div className="flex items-center justify-between">
                       <div>
                         <div className="text-[0.65rem] font-black tracking-widest text-gray-400 uppercase mb-1">ASSIGNED SECTIONS</div>
                         <div className="text-sm font-bold text-[#0A192F]">
                            {instructor.assignments && instructor.assignments.length > 0 ? `${instructor.assignments.length} active assignment${instructor.assignments.length > 1 ? 's' : ''}` : "No active course sections assigned"}
                         </div>
                       </div>
                       <button onClick={() => handleAssignInstructor(instructor)} className="border border-black/10 text-[#0A192F] hover:bg-white text-[0.65rem] font-black px-4 py-2 rounded-lg tracking-widest uppercase transition-colors bg-white shadow-sm flex items-center gap-2">
                         ASSIGN SECTION <ChevronRight size={14} className="text-gray-400" />
                       </button>
                     </div>
                     
                     {instructor.assignments && instructor.assignments.length > 0 ? (
                        <div className="space-y-2">
                          {instructor.assignments.map((as: any) => (
                            <div key={as.assignment_id} className="flex justify-between items-center bg-white p-4 rounded-xl border border-black/5 shadow-sm">
                               <div>
                                 <div className="font-bold text-[#0A192F] text-sm">{as.course?.course_code} - {as.course?.course_name}</div>
                                 <div className="text-xs text-gray-400 uppercase tracking-widest mt-1">SECTION {as.section} <span className="mx-1">•</span> {as.semester}</div>
                               </div>
                               <div className="flex gap-2">
                                 <button className="text-[0.65rem] font-black text-[#0A192F] tracking-widest border border-black/10 px-4 py-2 rounded-lg hover:bg-gray-50 uppercase">EDIT</button>
                                 <button className="text-[0.65rem] font-black text-red-500 tracking-widest border border-red-100 px-4 py-2 rounded-lg hover:bg-red-50 uppercase">REMOVE</button>
                               </div>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <div className="border border-dashed border-black/10 rounded-lg p-4 text-sm text-gray-500 bg-white shadow-sm">
                          This instructor has no assigned sections yet.
                        </div>
                      )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </motion.div>
    </div>
  );
}
