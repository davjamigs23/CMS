import { useEffect, useState } from 'react';

export default function AcademicProgramsPage() {
  const [courses, setCourses] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/v1/courses/catalog')
      .then(res => res.json())
      .then(data => setCourses(data.courses));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Academic Programs / Course Catalog</h1>
      <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="py-2 px-4 text-left">Code</th>
            <th className="py-2 px-4 text-left">Name</th>
            <th className="py-2 px-4 text-left">Units</th>
            <th className="py-2 px-4 text-left">Classification</th>
            <th className="py-2 px-4 text-left">Status</th>
          </tr>
        </thead>
        <tbody>
          {courses.map(course => (
            <tr key={course.course_id} className="border-b">
              <td className="py-2 px-4">{course.course_code}</td>
              <td className="py-2 px-4">{course.course_name}</td>
              <td className="py-2 px-4">{course.units}</td>
              <td className="py-2 px-4">{course.classification || 'N/A'}</td>
              <td className="py-2 px-4">{course.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
