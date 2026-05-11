import { useEffect, useState } from 'react';

export default function SecurityLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);

  useEffect(() => {
    fetch('/api/v1/audit-logs')
      .then(res => res.json())
      .then(data => setLogs(data));
  }, []);

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-4">Security Audit Logs</h1>
      <table className="min-w-full bg-white shadow-md rounded-lg overflow-hidden">
        <thead className="bg-gray-100">
          <tr>
            <th className="py-2 px-4 text-left">Time</th>
            <th className="py-2 px-4 text-left">User</th>
            <th className="py-2 px-4 text-left">Action</th>
            <th className="py-2 px-4 text-left">Course</th>
          </tr>
        </thead>
        <tbody>
          {logs.map(log => (
            <tr key={log.log_id} className="border-b">
              <td className="py-2 px-4">{new Date(log.performed_at).toLocaleString()}</td>
              <td className="py-2 px-4">{log.user_id} ({log.user_role})</td>
              <td className="py-2 px-4">{log.action}</td>
              <td className="py-2 px-4">{log.course?.course_name || 'N/A'}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
