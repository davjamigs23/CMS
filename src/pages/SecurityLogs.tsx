import { useEffect, useState } from 'react';
import { Calendar, User } from 'lucide-react';
import { motion } from 'motion/react';

export default function SecurityLogsPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchLogs = async () => {
      try {
        const res = await fetch('/api/v1/audit-logs');
        if (res.ok) {
          const data = await res.json();
          const mapped = data.map((l: any) => ({
            ...l,
            performed_at: new Date(l.performed_at),
            resource_type: 'COURSE',
            resource_id: l.course?.course_code || 'N/A'
          }));
          setLogs(mapped);
        }
      } catch (err) {
        console.error('Failed to fetch logs:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchLogs();
  }, []);

  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  };

  return (
    <div className="space-y-8">
      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3 }}>
        <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">SECURITY AUDIT LOG</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">HISTORICAL RECORD OF ALL SYSTEM CHANGES AND ADMINISTRATIVE EVENTS</p>
      </motion.div>

      <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, delay: 0.1 }} className="bg-white rounded-[2rem] shadow-sm border border-black/5 overflow-hidden border-b-0 pb-8">
        <table className="min-w-full">
          <thead>
            <tr className="border-b border-black/5">
              <th className="py-6 px-8 text-left text-[0.65rem] font-black text-gray-400 uppercase tracking-widest w-1/4">USER</th>
              <th className="py-6 px-8 text-left text-[0.65rem] font-black text-gray-400 uppercase tracking-widest w-1/4">ACTION</th>
              <th className="py-6 px-8 text-left text-[0.65rem] font-black text-gray-400 uppercase tracking-widest w-1/3">RESOURCE</th>
              <th className="py-6 px-8 text-left text-[0.65rem] font-black text-gray-400 uppercase tracking-widest">TIMESTAMP</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log, idx) => (
              <tr key={log.log_id} className={idx !== logs.length - 1 ? "border-b border-gray-50" : ""}>
                <td className="py-6 px-8">
                   <div className="flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 border border-black/5">
                         <User size={14} strokeWidth={2.5} />
                      </div>
                      <span className="text-sm font-bold text-[#0A192F] truncate w-40 block">{log.user_id}</span>
                   </div>
                </td>
                <td className="py-6 px-8">
                   <span className="bg-[#f0f4ff] font-black text-[#0A192F] text-[0.65rem] uppercase tracking-widest px-3 py-1.5 rounded inline-block border border-[#4a72ff]/10">
                      {log.action}
                   </span>
                </td>
                <td className="py-6 px-8">
                   <div className="flex flex-col">
                      <span className="text-xs font-black text-[#0A192F] uppercase tracking-wider mb-1">{log.resource_type}</span>
                      <span className="text-xs text-gray-400">{log.resource_id}</span>
                   </div>
                </td>
                <td className="py-6 px-8">
                   <div className="flex items-center gap-2 text-gray-400">
                      <Calendar size={14} strokeWidth={2} />
                      <span className="text-sm">{formatDate(log.performed_at)}</span>
                   </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </motion.div>
    </div>
  );
}
