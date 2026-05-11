import { useEffect, useState } from 'react';
import { Search, MoreVertical, X, Filter } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AcademicProgramsPage() {
  const { user } = useAuth();
  const isDeptChair = user?.role === 'DepartmentChair';
  const isRegistrar = user?.role === 'Registrar';
  const isViewOnlyStyle = isDeptChair || isRegistrar;

  const [courses, setCourses] = useState<any[]>([
    { course_id: '0', course_code: 'S101', course_name: 'SAMPLE', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Active', instructor: 'Unassigned', prereqs: ['NONE'], coreqs: ['NONE'] },
    { course_id: '1', course_code: 'CS101', course_name: 'INTRODUCTION TO PROGRAMMING', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Active', instructor: 'Unassigned', prereqs: ['NONE'], coreqs: ['NONE'] },
    { course_id: '2', course_code: 'CS301', course_name: 'ADVANCED ALGORITHMS', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 35, status: 'Draft', instructor: 'Unassigned', prereqs: ['NONE'], coreqs: ['NONE'] },
    { course_id: '3', course_code: 'CS201', course_name: 'DATA STRUCTURES', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Archived', instructor: 'Unassigned', prereqs: ['CS101'], coreqs: ['NONE'] },
    { course_id: '4', course_code: 'MATH101', course_name: 'COLLEGE ALGEBRA', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Active', instructor: 'Dr. Ana Lopez', prereqs: ['CS100'], coreqs: ['NONE'] },
    { course_id: '5', course_code: 'CS100', course_name: 'FUNDAMENTALS OF COMPUTING', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Active', instructor: 'Unassigned', prereqs: ['NONE'], coreqs: ['NONE'] },
    { course_id: '6', course_code: 'CS101L', course_name: 'INTRO TO PROGRAMMING LAB', course_type: 'Lab', units: 1, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Active', instructor: 'Prof. Juan Reyes', prereqs: ['NONE'], coreqs: ['CS101'] },
    { course_id: '7', course_code: 'CS101', course_name: 'INTRODUCTION TO PROGRAMMING', course_type: 'Lecture', units: 3, semester: '2024-2025-1', classification: 'Core', section_capacity: 40, status: 'Active', instructor: 'Unassigned', prereqs: ['CS100', 'MATH101'], coreqs: ['NONE'] },
  ]);

  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCourses, setFilteredCourses] = useState<any[]>(courses);
  const [filterStatus, setFilterStatus] = useState<string>('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [activeTab, setActiveTab] = useState(() => {
    if (window.location.hash === '#catalog') return 'ACADEMIC CATALOG';
    if (window.location.hash === '#prerequisites') return 'PREREQUISITE MANAGER';
    return 'ACADEMIC CATALOG';
  });
  
  const [isNewCourseModalOpen, setIsNewCourseModalOpen] = useState(false);
  const [dependencyModalCourse, setDependencyModalCourse] = useState<any | null>(null);

  useEffect(() => {
    const handleHashChange = () => {
      if (window.location.hash === '#catalog') setActiveTab('ACADEMIC CATALOG');
      else if (window.location.hash === '#prerequisites') setActiveTab('PREREQUISITE MANAGER');
    };
    window.addEventListener('hashchange', handleHashChange);
    return () => window.removeEventListener('hashchange', handleHashChange);
  }, []);

  useEffect(() => {
    let result = courses.filter(course => 
      (course.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
       course.course_name.toLowerCase().includes(searchTerm.toLowerCase())) &&
      (filterStatus === 'All' || course.status === filterStatus)
    );

    result.sort((a, b) => a.course_code.localeCompare(b.course_code));

    setFilteredCourses([...result]);
  }, [courses, searchTerm, filterStatus]);

  const handleFilter = (term: string) => {
    setSearchTerm(term);
  };

  const handleNewCourse = () => {
    setIsNewCourseModalOpen(true);
  }

  const handleConfigureDependencies = (course: any) => {
    setDependencyModalCourse(course);
  }

  const renderContent = () => {
    switch (activeTab) {
      case 'ACADEMIC CATALOG':
        return (
          <>
            <div className={`flex items-center gap-4 bg-white p-2 border border-black/5 shadow-sm h-[4.5rem] rounded-2xl`}>
              <div className={`flex-1 flex items-center px-4 bg-transparent h-full ${isViewOnlyStyle ? 'border border-black/5 rounded-xl' : ''}`}>
                {!isViewOnlyStyle && <Search size={18} className="text-gray-400" />}
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => handleFilter(e.target.value)}
                  placeholder={isViewOnlyStyle ? "Search by code, title, type, or status..." : "Search courses..."} 
                  className="w-full p-0 pl-4 bg-transparent outline-none text-sm font-medium" 
                />
              </div>
              <div className="relative h-full flex items-center gap-3 px-2">
                <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="h-10 bg-white border border-gray-200 hover:border-gray-300 text-[#0A192F] px-8 text-sm font-bold transition-colors flex items-center justify-center rounded-full">
                  Filter
                </button>
                {isFilterOpen && (
                  <div className="absolute right-0 top-[calc(100%+0.5rem)] w-48 bg-white border border-black/5 rounded-2xl shadow-xl z-20 overflow-hidden flex flex-col py-2 border-t-0">
                    {['All', 'Active', 'Draft', 'Archived'].map((status) => (
                      <button
                        key={status}
                        onClick={() => { setFilterStatus(status); setIsFilterOpen(false); }}
                        className={`w-full text-left px-6 py-2.5 text-sm font-medium transition-colors ${filterStatus === status ? 'bg-[#fffae6] text-[#0A192F]' : 'text-[#0A192F] hover:bg-gray-50'}`}
                      >
                        {status}
                      </button>
                    ))}
                  </div>
                )}
                {!isViewOnlyStyle && (
                  <button onClick={handleNewCourse} className="bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-8 rounded-full text-xs font-black tracking-[0.2em] uppercase transition-colors h-10 ml-1">NEW COURSE</button>
                )}
              </div>
            </div>

            <div className={`space-y-4 ${isViewOnlyStyle ? 'mt-8' : 'mt-4'}`}>
              {filteredCourses.map(course => {
                const badgeStyle = course.status === 'Active' ? 'text-[#2db27d] border-[#10b981]/30 bg-[#10b981]/5' :
                                   course.status === 'Draft' ? 'text-[#e6b800] border-[#f59e0b]/30 bg-[#f59e0b]/5' :
                                   'text-gray-500 border-gray-300 bg-gray-50';

                return isViewOnlyStyle ? (
                  <div key={course.course_id} className="bg-white px-8 py-6 rounded-2xl border border-black/5 shadow-sm hover:border-black/10 transition-colors flex flex-col gap-3">
                    <div className="flex items-center gap-4">
                      <h3 className="font-extrabold text-[1.1rem] text-[#0A192F] uppercase tracking-wider">{course.course_code} - {course.course_name}</h3>
                      <span className={`px-3 py-1 rounded-full text-[0.6rem] font-bold tracking-widest uppercase border ${badgeStyle}`}>{course.status}</span>
                    </div>
                    
                    <div className="flex items-center gap-3 mt-1">
                      <span className="bg-gray-50 text-[#0A192F] px-2 py-1 rounded text-[0.65rem] font-black uppercase tracking-widest">{course.course_code}</span>
                      <div className="text-[0.65rem] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-3">
                         <span>{course.units} UNITS</span>
                         <span className="text-gray-300">•</span>
                         <span>{course.course_type}</span>
                         <span className="text-gray-300">•</span>
                         <span>{course.classification}</span>
                         <span className="text-gray-300">•</span>
                         <span className="text-[#2db27d] font-black">PNAN</span>
                      </div>
                    </div>
                    
                    <div className="text-[0.8rem] text-gray-400 mt-2">
                      Instructor: <span className="text-[#0A192F] font-bold ml-1">{course.instructor || 'Unassigned'}</span>
                    </div>
                    
                    <div className="flex items-center gap-6 mt-3">
                      <div className="flex items-center gap-3">
                        <span className="text-[0.65rem] font-bold text-gray-400 tracking-widest uppercase">PREREQ:</span>
                        <div className="flex gap-2">
                          {course.prereqs?.map((pr: string) => (
                            <span key={`pr-${course.course_id}-${pr}`} className={`px-2 py-1 rounded text-[0.65rem] font-bold uppercase tracking-widest ${pr === 'NONE' ? 'bg-gray-100/50 text-gray-400' : 'bg-[#fff9e6] text-[#0A192F]'}`}>{pr}</span>
                          ))}
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-[0.65rem] font-bold text-gray-400 tracking-widest uppercase">COREQ:</span>
                        <div className="flex gap-2">
                          {course.coreqs?.map((cr: string) => (
                            <span key={`cr-${course.course_id}-${cr}`} className={`px-2 py-1 rounded text-[0.65rem] font-bold uppercase tracking-widest ${cr === 'NONE' ? 'bg-gray-100/50 text-gray-400' : 'bg-[#f0f4ff] text-[#0A192F]'}`}>{cr}</span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                ) : (
                  <div key={course.course_id} className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex justify-between items-start">
                    <div className="flex gap-6">
                      <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-xl font-black text-gray-400">
                        {course.course_code.substring(0,2).toUpperCase()}
                      </div>
                      <div>
                        <div className="flex items-center gap-3">
                          <h3 className="text-xl font-bold text-[#0A192F] leading-none mb-1">{course.course_code === 'GFDD' ? course.course_name.toLowerCase() : course.course_name}</h3>
                          <span className={`px-3 py-1 rounded-full text-[0.65rem] font-black tracking-widest uppercase border ${badgeStyle}`}>{course.status}</span>
                        </div>
                        
                        <div className="flex items-center mt-2 gap-2 flex-wrap">
                          <span className="bg-gray-50 text-gray-500 text-[0.65rem] font-black px-2 py-1 rounded uppercase tracking-wider">{course.course_code}</span>
                          <span className="text-gray-400 font-bold text-xs uppercase tracking-wider ml-1">{course.units} UNITS</span>
                          <span className="text-gray-300 mx-1">•</span>
                          <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">{course.course_type}</span>
                          <span className="text-gray-300 mx-1">•</span>
                          <span className="text-gray-400 font-bold text-xs uppercase tracking-wider">{course.classification}</span>
                          <span className="text-gray-300 mx-1">•</span>
                          <span className="text-[#2db27d] font-black text-xs uppercase tracking-wider flex items-center gap-1">PNAN</span>
                        </div>
                        
                        {course.prereqs && course.prereqs.length > 0 && course.prereqs[0] !== 'NONE' && (
                           <div className="mt-4 flex items-center gap-2">
                              <span className="text-[0.65rem] font-black text-gray-400 uppercase tracking-widest">PREREQ:</span>
                              <span className="bg-[#fff9e6] text-[#0A192F] text-[0.65rem] font-black px-2 py-0.5 rounded uppercase">{course.prereqs.join(', ')}</span>
                           </div>
                        )}
                      </div>
                    </div>
                    <button className="text-gray-300 p-2 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                      <MoreVertical size={20} strokeWidth={2.5} />
                    </button>
                  </div>
                );
              })}
            </div>
          </>
        );
      case 'PROPOSAL OVERSIGHT':
        return (
          <div className="bg-white p-12 rounded-3xl shadow-sm border border-black/5 text-center flex flex-col items-center justify-center min-h-[400px]">
             <h2 className="text-[1.8rem] font-black text-[#0A192F] italic uppercase tracking-tight mb-2">PENDING PROPOSALS</h2>
             <p className="text-xs font-bold text-gray-400 tracking-widest uppercase mb-12">REVIEW SUBMITTED PROPOSALS FOR ACCURACY AND ALIGNMENT WITH DEPARTMENT STANDARDS.</p>
             <div className="text-lg text-gray-400">No pending proposals for review.</div>
          </div>
        );
      case 'PREREQUISITE MANAGER':
        return (
           <div className="bg-white p-10 rounded-[2rem] shadow-sm border border-black/5 space-y-6">
              <div className="mb-8">
                 <h2 className="text-[1.5rem] font-bold text-[#0A192F] mb-2">Academic Dependency Manager</h2>
                 <p className="text-[0.8rem] text-gray-500 uppercase tracking-widest font-semibold">DEFINE AND MANAGE COURSE PREREQUISITES AND CO-REQUISITES TO ENSURE ACADEMIC FLOW INTEGRITY.</p>
              </div>

              {filteredCourses.map(course => (
                 <div key={course.course_id} className="bg-white p-6 rounded-[1rem] flex justify-between items-center border border-black/5 hover:shadow-sm transition-all relative overflow-hidden group">
                    <div className="absolute left-0 top-0 bottom-0 w-1 bg-gray-200 group-hover:bg-[#FFD700] transition-colors" />
                    <div className="pl-4">
                       <h3 className="font-bold text-[#0A192F] text-lg mb-2">{course.course_code}: {course.course_name}</h3>
                       {course.prereqs && course.prereqs.length > 0 && course.prereqs[0] !== 'NONE' ? (
                          <span className="text-xs font-black text-[#4a72ff] border border-[#4a72ff]/20 bg-[#f0f4ff] px-2 py-1 rounded">{course.prereqs.join(', ')}</span>
                       ) : (
                          <span className="text-xs italic text-gray-400">No prerequisites defined</span>
                       )}
                    </div>
                    <button onClick={() => handleConfigureDependencies(course)} className="border border-black/10 text-[#0A192F] hover:bg-gray-50 text-xs font-bold px-6 py-3 rounded-xl transition-colors">
                       Configure Dependencies
                    </button>
                 </div>
              ))}
           </div>
        );
      default:
        return null;
    }
  }

  const tabs = isDeptChair ? ['ACADEMIC CATALOG'] : isRegistrar ? ['PROPOSAL OVERSIGHT', 'ACADEMIC CATALOG'] : ['PROPOSAL OVERSIGHT', 'ACADEMIC CATALOG', 'PREREQUISITE MANAGER'];

  return (
    <div className="space-y-8 relative">
      <div>
        <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">ACADEMIC PROGRAMS</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">ACADEMIC PROGRAM & CURRICULUM DEVELOPMENT PORTAL</p>
      </div>

      <div className="flex space-x-6 border-b border-gray-200">
        {tabs.map(tab => (
            <button 
                key={tab} 
                onClick={() => setActiveTab(tab)}
                className={`pb-4 font-black tracking-widest text-[0.7rem] uppercase transition-colors ${tab === activeTab ? 'text-[#0A192F] border-b-[3px] border-[#0A192F]' : 'text-gray-400 hover:text-gray-600'}`}
            >
                {tab}
            </button>
        ))}
      </div>

      {renderContent()}

      {/* New Course Proposal Modal */}
      {isNewCourseModalOpen && (
        <div className="fixed inset-0 bg-[#0A192F]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-[2rem] w-full max-w-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-start">
                 <div>
                    <h2 className="text-2xl font-black text-[#0A192F] uppercase tracking-tight leading-none mb-2">NEW COURSE PROPOSAL</h2>
                    <p className="text-xs font-bold text-gray-400 uppercase tracking-widest">SUBMIT A NEW COURSE PROPOSAL FOR REVIEW BEFORE IT IS ADDED TO THE CATALOG.</p>
                 </div>
                 <button onClick={() => setIsNewCourseModalOpen(false)} className="text-gray-400 hover:text-gray-600 transition-colors p-2">
                    <X size={24} strokeWidth={2} />
                 </button>
              </div>
              <div className="p-8 space-y-6">
                 <div className="grid grid-cols-2 gap-6">
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">COURSE CODE *</label>
                        <input type="text" placeholder="e.g. CS101" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">COURSE TITLE *</label>
                        <input type="text" placeholder="e.g. Introduction to Computing" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                    </div>
                 </div>

                 <div className="grid grid-cols-4 gap-6">
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">TYPE</label>
                        <select className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none bg-white">
                            <option>Lecture</option>
                            <option>Lab</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">UNITS</label>
                        <input type="number" defaultValue={3} className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">STATUS</label>
                        <select className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 appearance-none bg-white">
                            <option>Draft</option>
                            <option>Active</option>
                        </select>
                    </div>
                    <div>
                        <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">SEMESTER OFFERED</label>
                        <input type="text" defaultValue="2026-01" className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20" />
                    </div>
                 </div>

                 <div className="grid grid-cols-2 gap-6">
                    <div className="bg-[#ebf8f2] p-6 rounded-2xl border border-[#2db27d]/20">
                        <label className="block text-[0.7rem] font-black tracking-widest uppercase text-[#2db27d] mb-4">BASE TUITION FEE (PHP)</label>
                        <input type="number" defaultValue={0} className="w-full border border-[#2db27d]/30 bg-white rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#2db27d]/50 font-bold" />
                    </div>
                    <div className="bg-[#f0f4ff]/50 p-6 rounded-2xl border border-black/5">
                        <label className="block text-[0.7rem] font-black tracking-widest uppercase text-[#0A192F] mb-4">SECTION CAPACITY</label>
                        <input type="number" defaultValue={30} className="w-full border border-black/10 bg-white rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 font-bold" />
                    </div>
                 </div>

                 <div>
                    <label className="block text-[0.65rem] font-black tracking-widest uppercase text-[#0A192F] mb-2">REASON FOR PROPOSAL *</label>
                    <textarea placeholder="Explain the academic necessity and target audience for this new course..." className="w-full border border-black/10 rounded-xl p-4 text-sm focus:outline-none focus:ring-2 focus:ring-[#0A192F]/20 h-32 resize-none"></textarea>
                 </div>

                 <div className="flex justify-between items-center pt-4">
                    <button onClick={() => setIsNewCourseModalOpen(false)} className="text-gray-500 hover:text-gray-700 text-sm font-medium px-4 py-2">
                        Cancel
                    </button>
                    <button onClick={() => setIsNewCourseModalOpen(false)} className="bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-8 py-4 rounded-xl text-sm font-black tracking-widest uppercase transition-colors">
                        SUBMIT PROPOSAL
                    </button>
                 </div>
              </div>
           </div>
        </div>
      )}

      {/* Prerequisite Manager Modal */}
      {dependencyModalCourse && (
        <div className="fixed inset-0 bg-[#0A192F]/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
           <div className="bg-white rounded-[2rem] w-full max-w-3xl shadow-2xl overflow-hidden max-h-[90vh] overflow-y-auto">
              <div className="p-8 pb-6 border-b border-black/5 flex justify-between items-start">
                 <div>
                    <h2 className="text-2xl font-bold text-[#0A192F] leading-tight mb-2">Prerequisite Manager: {dependencyModalCourse.course_code} - {dependencyModalCourse.course_name}</h2>
                    <p className="text-sm text-gray-500">Select courses that must be completed before enrolling in {dependencyModalCourse.course_code} - {dependencyModalCourse.course_name}.</p>
                 </div>
              </div>
              
              <div className="p-8 flex gap-8">
                 {/* Prerequisites Column */}
                 <div className="flex-1 bg-gray-50/50 p-6 rounded-2xl border border-black/5">
                    <h3 className="text-xs font-black tracking-widest uppercase text-gray-400 mb-6">PREREQUISITES</h3>
                    <div className="space-y-3">
                       {courses.filter(c => c.course_id !== dependencyModalCourse.course_id).map(c => (
                          <label key={`pre-${c.course_id}`} className="flex items-center gap-3 bg-white p-4 rounded-xl border border-black/5 cursor-pointer hover:border-black/20 transition-colors">
                             <input type="checkbox" defaultChecked={dependencyModalCourse.prereqs && dependencyModalCourse.prereqs.includes(c.course_code)} className="w-4 h-4 rounded text-[#0A192F] focus:ring-[#0A192F]" />
                             <div>
                                <span className="font-bold text-sm text-[#0A192F] mr-2">{c.course_code}</span>
                                <span className="text-sm text-gray-400">{c.course_name}</span>
                             </div>
                          </label>
                       ))}
                    </div>
                 </div>

                 {/* Co-requisites Column */}
                 <div className="flex-1 bg-gray-50/50 p-6 rounded-2xl border border-black/5">
                    <h3 className="text-xs font-black tracking-widest uppercase text-gray-400 mb-6">CO-REQUISITES</h3>
                    <div className="space-y-3">
                       {courses.filter(c => c.course_id !== dependencyModalCourse.course_id).map(c => (
                          <label key={`coreq-${c.course_id}`} className="flex items-center gap-3 bg-white p-4 rounded-xl border border-black/5 cursor-pointer hover:border-black/20 transition-colors">
                             <input type="checkbox" defaultChecked={dependencyModalCourse.coreqs && dependencyModalCourse.coreqs.includes(c.course_code)} className="w-4 h-4 rounded text-[#0A192F] focus:ring-[#0A192F]" />
                             <div>
                                <span className="font-bold text-sm text-[#0A192F] mr-2">{c.course_code}</span>
                                <span className="text-sm text-gray-400">{c.course_name}</span>
                             </div>
                          </label>
                       ))}
                    </div>
                 </div>
              </div>

              <div className="p-6 border-t border-black/5 flex justify-between items-center bg-white">
                 <button onClick={() => setDependencyModalCourse(null)} className="text-gray-500 hover:text-gray-700 text-sm font-bold tracking-widest uppercase px-6 py-3">
                     Cancel
                 </button>
                 <button onClick={() => setDependencyModalCourse(null)} className="bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-8 py-4 rounded-xl text-sm font-bold tracking-wider transition-colors">
                     Save Changes
                 </button>
              </div>
           </div>
        </div>
      )}
    </div>
  );
}
