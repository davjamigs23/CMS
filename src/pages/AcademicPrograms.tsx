import { useEffect, useState } from 'react';
import { Search, MoreVertical, X, Filter } from 'lucide-react';

export default function AcademicProgramsPage() {
  const [courses, setCourses] = useState<any[]>([
    {
      course_id: '1',
      course_code: 'GFDD',
      course_name: 'vvsd',
      status: 'active',
      units: 3,
      course_type: 'lecture',
      classification: 'core',
      prereq: 'MATH105'
    },
    {
      course_id: '2',
      course_code: 'MATH105',
      course_name: 'Calculus I',
      status: 'active',
      units: 4,
      course_type: 'lecture',
      classification: 'core',
      prereq: 'CS101'
    },
    {
      course_id: '3',
      course_code: 'CS101',
      course_name: 'Intro to Programming',
      status: 'active',
      units: 3,
      course_type: 'lecture',
      classification: 'core',
      prereq: null
    }
  ]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filteredCourses, setFilteredCourses] = useState<any[]>(courses);
  const [sortBy, setSortBy] = useState<'code' | 'title'>('code');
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
    // Initial fetch, we can keep the mock data for now to match UI
    fetch('/api/v1/courses/catalog')
      .then(res => res.json())
      .then(data => {
        if(data.courses && data.courses.length > 0) {
           setCourses(data.courses);
           setFilteredCourses(data.courses);
        } else {
           setFilteredCourses(courses);
        }
      }).catch(() => {
        setFilteredCourses(courses);
      });
  }, []);

  useEffect(() => {
    let result = courses.filter(course => 
      course.course_code.toLowerCase().includes(searchTerm.toLowerCase()) ||
      course.course_name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    result.sort((a, b) => {
      if (sortBy === 'code') {
        return a.course_code.localeCompare(b.course_code);
      } else {
        return a.course_name.localeCompare(b.course_name);
      }
    });

    setFilteredCourses([...result]);
  }, [courses, searchTerm, sortBy]);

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
            <div className="flex justify-between items-center gap-4">
              <div className="relative flex-1 bg-white rounded-xl border border-black/5 overflow-hidden">
                <input 
                  type="text" 
                  value={searchTerm}
                  onChange={(e) => handleFilter(e.target.value)}
                  placeholder="Search resources..." 
                  className="w-full p-4 pl-4 bg-transparent outline-none text-sm font-medium" 
                />
              </div>
              <div className="relative">
                <button onClick={() => setIsFilterOpen(!isFilterOpen)} className="h-full bg-white border border-black/5 hover:border-black/10 text-gray-600 px-6 py-4 rounded-xl text-[0.7rem] font-bold tracking-widest uppercase transition-colors flex items-center gap-2">
                  <Filter size={16} /> SORT: {sortBy.toUpperCase()}
                </button>
                {isFilterOpen && (
                  <div className="absolute right-0 top-full mt-2 w-48 bg-white border border-black/5 rounded-xl shadow-lg z-10 py-2">
                    <button onClick={() => { setSortBy('code'); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between font-medium text-[#0A192F]">
                      Course Code {sortBy === 'code' && <span className="text-[#2db27d]">✓</span>}
                    </button>
                    <button onClick={() => { setSortBy('title'); setIsFilterOpen(false); }} className="w-full text-left px-4 py-2 text-sm hover:bg-gray-50 flex items-center justify-between font-medium text-[#0A192F]">
                      Course Title {sortBy === 'title' && <span className="text-[#2db27d]">✓</span>}
                    </button>
                  </div>
                )}
              </div>
              <button onClick={handleNewCourse} className="bg-[#0A192F] hover:bg-[#112a4f] text-[#FFD700] px-8 py-4 rounded-xl text-[0.7rem] font-black tracking-widest uppercase transition-colors h-full">NEW COURSE</button>
            </div>

            <div className="space-y-4">
              {filteredCourses.map(course => (
                <div key={course.course_id} className="bg-white p-6 rounded-2xl shadow-sm border border-black/5 flex justify-between items-start">
                  <div className="flex gap-6">
                    <div className="w-16 h-16 rounded-2xl bg-gray-50 flex items-center justify-center text-xl font-black text-gray-400">
                      {course.course_code.substring(0,2).toUpperCase()}
                    </div>
                    <div>
                      <div className="flex items-center gap-3">
                        <h3 className="text-xl font-bold text-[#0A192F] leading-none mb-1">{course.course_code === 'GFDD' ? course.course_name.toLowerCase() : course.course_name}</h3>
                        <span className="bg-[#ebf8f2] text-[#2db27d] text-[0.65rem] font-black px-2 py-0.5 rounded uppercase tracking-wider">{course.status}</span>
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
                      
                      {course.prereq && (
                         <div className="mt-4 flex items-center gap-2">
                            <span className="text-[0.65rem] font-black text-gray-400 uppercase tracking-widest">PREREQ:</span>
                            <span className="bg-[#fff9e6] text-[#0A192F] text-[0.65rem] font-black px-2 py-0.5 rounded uppercase">{course.prereq}</span>
                         </div>
                      )}
                    </div>
                  </div>
                  <button className="text-gray-300 p-2 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors">
                    <MoreVertical size={20} strokeWidth={2.5} />
                  </button>
                </div>
              ))}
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
                       {course.prereq ? (
                          <span className="text-xs font-black text-[#4a72ff] border border-[#4a72ff]/20 bg-[#f0f4ff] px-2 py-1 rounded">{course.prereq}</span>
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

  return (
    <div className="space-y-8 relative">
      <div>
        <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">ACADEMIC PROGRAMS</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">ACADEMIC PROGRAM & CURRICULUM DEVELOPMENT PORTAL</p>
      </div>

      <div className="flex space-x-6 border-b border-gray-200">
        {['PROPOSAL OVERSIGHT', 'ACADEMIC CATALOG', 'PREREQUISITE MANAGER'].map(tab => (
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
                             <input type="checkbox" defaultChecked={dependencyModalCourse.prereq === c.course_code} className="w-4 h-4 rounded text-[#0A192F] focus:ring-[#0A192F]" />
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
                             <input type="checkbox" className="w-4 h-4 rounded text-[#0A192F] focus:ring-[#0A192F]" />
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

