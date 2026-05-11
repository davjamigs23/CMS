import { useState } from 'react';
import { Plus, User, X } from 'lucide-react';

export default function EnrollmentHubPage() {
  const [sections, setSections] = useState<any[]>([
    {
      section_id: '1',
      code: 'MATAYAP',
      course_name: 'CALCULUS I',
      term: '1ST SEMESTER',
      schedule: 'MW',
      enrolled: 0,
      capacity: 20,
      room_req: 'Standard',
      instructor_name: 'DR. MARIA CLARA',
      status: 'AVAILABLE'
    }
  ]);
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
      {isModalOpen && (
        <div className="fixed inset-0 bg-[#0A192F]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-[2rem] w-full max-w-xl shadow-2xl overflow-hidden">
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-center">
                 <div>
                    <h2 className="text-2xl font-extrabold text-[#0A192F] tracking-tight leading-none mb-1">New Course Section</h2>
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-2">
                    <X size={24} strokeWidth={2} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">COURSE ASSIGNMENT</label>
                    <select className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none bg-white">
                        <option value="">Select an Active Course</option>
                        <option value="1">MATAYAP - CALCULUS I</option>
                    </select>
                 </div>
                 <div className="flex gap-6">
                    <div className="flex-1">
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">SECTION CODE</label>
                        <input type="text" placeholder="e.g. A" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                    </div>
                    <div className="flex-1">
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">CAPACITY</label>
                        <input type="number" defaultValue={40} className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                    </div>
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">SCHEDULE DETAILS</label>
                    <input type="text" placeholder="e.g. MW 9:00 - 10:30 AM" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                 </div>
                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">FACILITY/ROOM REQUIREMENTS</label>
                    <input type="text" placeholder="e.g. Computer Lab, Projector required..." className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                 </div>
                 <button onClick={() => setIsModalOpen(false)} className="w-full bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-6 py-4 rounded-xl text-sm font-black tracking-widest uppercase transition-colors">
                    DEPLOY SECTION
                 </button>
              </div>
           </div>
        </div>
      )}

      <div>
        <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">ENROLLMENT HUB</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">MANAGE ENROLLMENT LIMITS AND TECHNICAL SECTION SCHEDULING</p>
      </div>

      <div className="flex justify-between items-center">
        <div className="flex bg-white rounded-full p-2 border border-black/5 shadow-sm space-x-2">
          {['ALL SECTIONS', 'FULL', 'AVAILABLE'].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-6 py-3 rounded-full text-xs font-black tracking-widest uppercase transition-colors ${activeTab === tab ? 'bg-[#FFD700] text-[#0A192F]' : 'text-gray-300 hover:text-gray-500 hover:bg-gray-50'}`}
            >
              {tab}
            </button>
          ))}
        </div>
        <button onClick={handleCreateSection} className="bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-8 py-4 rounded-full text-[0.7rem] font-black tracking-widest uppercase transition-colors flex items-center gap-2">
          <Plus size={16} strokeWidth={3} /> CREATE SECTION
        </button>
      </div>

      <div className="space-y-4">
        {filteredSections.map(section => {
           const fillPercentage = (section.enrolled / section.capacity) * 100;

           return (
             <div key={section.section_id} className="bg-white p-8 rounded-[2rem] shadow-sm border border-black/5 flex items-center justify-between">
                <div className="flex items-center gap-8 w-1/3">
                   <div className="w-20 h-20 rounded-[1.5rem] bg-[#FFD700] flex items-center justify-center font-black text-xs tracking-widest text-[#0A192F]">
                     {section.code}
                   </div>
                   <div>
                     <h3 className="text-xl font-bold text-[#0A192F] leading-none mb-2">{section.course_name}</h3>
                     <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">{section.term} • {section.schedule}</p>
                   </div>
                </div>

                <div className="w-1/3 px-8">
                  <div className="flex justify-between items-center mb-2">
                    <span className="text-[0.65rem] font-black text-gray-400 uppercase tracking-widest">LIVE ENROLLMENT (SRM SYNC)</span>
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
      </div>
    </div>
  );
}
