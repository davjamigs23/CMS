import { useEffect, useState } from 'react';

export default function FacultyHubPage() {
  const [instructors, setInstructors] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/v1/instructors')
      .then(res => res.json())
      .then(data => setInstructors(data));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Faculty Hub</h1>
      <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="py-2 px-4 text-left">Name</th>
            <th className="py-2 px-4 text-left">Email</th>
            <th className="py-2 px-4 text-left">Department</th>
          </tr>
        </thead>
        <tbody>
          {instructors.map(instructor => (
            <tr key={instructor.instructor_id} className="border-b">
              <td className="py-2 px-4">{instructor.instructor_name}</td>
              <td className="py-2 px-4">{instructor.email}</td>
              <td className="py-2 px-4">{instructor.department || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
