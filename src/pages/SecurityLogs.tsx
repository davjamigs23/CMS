import { useEffect, useState } from 'react';
import { Calendar, User } from 'lucide-react';

export default function SecurityLogsPage() {
  const [logs, setLogs] = useState<any[]>([
    {
       log_id: '1',
       performed_at: new Date('2026-05-05T01:19:00Z'),
       user_id: 'atUZ1Xhsjlb6yc62yepWjFIbYh02',
       action: 'COURSE_CREATED',
       resource_type: 'INTEGRATION_EVENT',
       resource_id: 'ID: cA0QRq6n...'
    },
    {
       log_id: '2',
       performed_at: new Date('2026-05-05T01:19:00Z'),
       user_id: 'atUZ1Xhsjlb6yc62yepWjFIbYh02',
       action: 'COURSE_ARCHIVED',
       resource_type: 'INTEGRATION_EVENT',
       resource_id: 'ID: cA0QRq6n...'
    },
    {
       log_id: '3',
       performed_at: new Date('2026-05-05T01:12:00Z'),
       user_id: 'rfrw7J3lzFTO9b1HuqXLsMbdHp52',
       action: 'INSTRUCTOR_ASSIGNED',
       resource_type: 'INTEGRATION_EVENT',
       resource_id: 'ID: SYSTEM...'
    },
    {
       log_id: '4',
       performed_at: new Date('2026-05-05T01:12:00Z'),
       user_id: 'rfrw7J3lzFTO9b1HuqXLsMbdHp52',
       action: 'INSTRUCTOR_ASSIGNED',
       resource_type: 'INTEGRATION_EVENT',
       resource_id: 'ID: SYSTEM...'
    },
    {
       log_id: '5',
       performed_at: new Date('2026-05-05T00:59:00Z'),
       user_id: 'rfrw7J3lzFTO9b1HuqXLsMbdHp52',
       action: 'COURSE_CREATED',
       resource_type: 'INTEGRATION_EVENT',
       resource_id: 'ID: cA0QRq6n...'
    },
    {
       log_id: '6',
       performed_at: new Date('2026-05-05T00:56:00Z'),
       user_id: 'XSAuPWuusmUhAp6Y8xsQEQfAwAm2',
       action: 'SECTION_CAPACITY_CHANGED',
       resource_type: 'INTEGRATION_EVENT',
       resource_id: 'ID: vYi7n4qE...'
    },
    {
       log_id: '7',
       performed_at: new Date('2026-04-23T14:51:00Z'),
       user_id: 'rfrw7J3lzFTO9b1HuqXLsMbdHp52',
       action: 'SECTION_CREATED',
       resource_type: 'EVENT',
       resource_id: 'ID: vYi7n4qE...'
    }
  ]);

  const formatDate = (date: Date) => {
    return date.toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false });
  };

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-[2.5rem] font-extrabold text-[#0A192F] italic tracking-tight leading-none uppercase">SECURITY AUDIT LOG</h1>
        <p className="text-sm font-bold text-gray-400 tracking-widest uppercase mt-2">HISTORICAL RECORD OF ALL SYSTEM CHANGES AND ADMINISTRATIVE EVENTS</p>
      </div>

      <div className="bg-white rounded-[2rem] shadow-sm border border-black/5 overflow-hidden border-b-0 pb-8">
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
      </div>
    </div>
  );
}
