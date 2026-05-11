import { useState } from 'react';
import { Users, GraduationCap, CheckCircle, Search, Plus, ChevronRight, X } from 'lucide-react';

export default function FacultyHubPage() {
  const [instructors, setInstructors] = useState<any[]>([
    { instructor_id: '1', instructor_name: 'Engr. Andres Bonifacio', email: 'andres@iae.edu', department: 'Engineering', workload_current: 15, workload_max: 18, initial: 'E' },
    { instructor_id: '2', instructor_name: 'Dr. Maria Clara', email: 'maria@iae.edu', department: 'Computer Science', workload_current: 20, workload_max: 18, initial: 'D' },
    { instructor_id: '3', instructor_name: 'Prof. Jose Rizal', email: 'jose@iae.edu', department: 'Information Systems', workload_current: 6, workload_max: 15, initial: 'P' }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [assigningInstructor, setAssigningInstructor] = useState<any | null>(null);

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
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#0A192F]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl overflow-hidden">
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-center">
                 <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] tracking-tight leading-none mb-1">Add New Instructor</h2>
                    <p className="text-sm font-semibold text-gray-500">Register a new faculty member</p>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-2">
                    <X size={24} strokeWidth={2} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">FULL NAME</label>
                    <input type="text" placeholder="e.g. Dr. Maria Clara" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">EMAIL ADDRESS</label>
                    <input type="email" placeholder="e.g. maria@iae.edu" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">DEPARTMENT</label>
                    <input type="text" placeholder="e.g. Computer Science" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">MAX WORKLOAD (UNITS)</label>
                    <input type="number" defaultValue={18} className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="w-full bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-6 py-4 rounded-xl text-sm font-black tracking-widest uppercase transition-colors">
                    REGISTER INSTRUCTOR
                 </button>
              </div>
           </div>
        </div>
      )}

      {/* Assign Instructor Modal */}
      {isAssignModalOpen && assigningInstructor && (
        <div className="fixed inset-0 bg-[#0A192F]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-[2rem] w-full max-w-lg shadow-2xl overflow-hidden">
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-start">
                 <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] tracking-tight leading-none mb-1">Assign Course</h2>
                    <p className="text-sm font-semibold text-gray-500">Allocate load to {assigningInstructor.instructor_name}</p>
                 </div>
                 <button onClick={() => setIsAssignModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-2">
                    <X size={24} strokeWidth={2} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">COURSE SECTION</label>
                    <select className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none bg-white">
                        <option value="">Select an available section</option>
                        <option value="1">CS101 - Introduction to Computing (Section A)</option>
                        <option value="2">MATAYAP - CALCULUS I (Section B)</option>
                    </select>
                 </div>
                 <button onClick={() => setIsAssignModalOpen(false)} className="w-full bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-6 py-4 rounded-xl text-sm font-black tracking-widest uppercase transition-colors">
                    CONFIRM ASSIGNMENT
                 </button>
              </div>
           </div>
        </div>
      )}

      <div>
        <h1 className="text-3xl font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">FACULTY HUB</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">MANAGE FACULTY WORKLOADS AND ACADEMIC ALLOCATIONS</p>
      </div>

      <div className="grid grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 flex flex-col justify-between items-start h-40">
          <div className="bg-[#f0f4ff] text-[#4a72ff] p-3 rounded-full">
            <Users size={20} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[0.65rem] font-black text-gray-400 tracking-widest uppercase mb-1">TOTAL FACULTY</p>
            <p className="text-[2rem] font-black text-[#0A192F] leading-none">{instructors.length}</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 flex flex-col justify-between items-start h-40">
          <div className="bg-[#ebf8f2] text-[#2db27d] p-3 rounded-full">
            <GraduationCap size={20} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[0.65rem] font-black text-gray-400 tracking-widest uppercase mb-1">ACTIVE ASSIGNMENTS</p>
            <p className="text-[2rem] font-black text-[#0A192F] leading-none">1</p>
          </div>
        </div>
        <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 flex flex-col justify-between items-start h-40">
          <div className="bg-[#fff9e6] text-[#e6b800] p-3 rounded-full">
            <CheckCircle size={20} strokeWidth={2.5} />
          </div>
          <div>
            <p className="text-[0.65rem] font-black text-gray-400 tracking-widest uppercase mb-1">TOTAL CAPACITY</p>
            <p className="text-[2rem] font-black text-[#0A192F] leading-none">51</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[1.5rem] shadow-sm border border-black/5 space-y-6">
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
                <div key={instructor.instructor_id} className={`flex items-center justify-between py-4 ${idx !== filteredInstructors.length - 1 ? 'border-b border-black/5' : ''}`}>
                  <div className="flex items-center gap-6 w-1/3">
                    <div className="w-12 h-12 rounded-full border-2 border-gray-100 flex items-center justify-center font-black text-xl text-[#0A192F] bg-white">
                      {instructor.initial}
                    </div>
                    <div>
                      <div className="font-bold text-[#0A192F] text-base">{instructor.instructor_name}</div>
                      <div className="text-sm text-gray-400">{instructor.department} <span className="mx-1">•</span> {instructor.email}</div>
                    </div>
                  </div>

                  <div className="flex items-center justify-end w-1/3 gap-6">
                     <div className="flex flex-col items-end w-32">
                        <div className="text-[0.65rem] font-bold text-gray-400 tracking-widest uppercase mb-1">WORKLOAD</div>
                        <div className="flex items-center gap-3 w-full">
                          <div className="flex-1 h-2 bg-gray-100 rounded-full overflow-hidden">
                            <div 
                              className={`h-full rounded-full ${isOverloaded ? 'bg-red-500' : 'bg-green-500'}`}
                              style={{ width: `${Math.min(workloadPercentage, 100)}%` }}
                            />
                          </div>
                          <div className="font-black text-sm whitespace-nowrap min-w-[40px] text-right">
                            {instructor.workload_current}/{instructor.workload_max}
                          </div>
                        </div>
                     </div>
                  </div>

                  <div className="flex items-center justify-end w-1/4 gap-4">
                    <button onClick={() => handleAssignInstructor(instructor)} className="flex items-center gap-1 text-[0.7rem] font-black tracking-widest text-[#0A192F] uppercase hover:text-gray-500 transition-colors">
                      ASSIGN <ChevronRight size={16} strokeWidth={3} className="text-gray-400" />
                    </button>
                    <button className="p-2 text-gray-300 hover:text-red-500 transition-colors">
                      <X size={20} strokeWidth={2.5} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
