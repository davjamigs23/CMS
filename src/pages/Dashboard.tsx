import { useEffect, useState } from 'react';

export default function DashboardPage() {
  const [stats, setStats] = useState({ active: 0, faculty: 0, review: 0 });

  useEffect(() => {
    fetch('/api/v1/dashboard/stats')
      .then(res => res.json())
      .then(data => setStats(data));
  }, []);

  return (
    <div className="space-y-12">
      <h1 className="text-3xl font-bold text-primary">Dashboard</h1>
      <div className="grid grid-cols-3 gap-8">
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5">
          <div className="text-4xl font-extrabold text-primary">{stats.active}</div>
          <div className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Active Catalog</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5">
          <div className="text-4xl font-extrabold text-primary">{stats.faculty}</div>
          <div className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Faculty Hub</div>
        </div>
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-black/5">
          <div className="text-4xl font-extrabold text-primary">{stats.review}</div>
          <div className="text-sm text-gray-500 uppercase tracking-wider font-semibold">Under Review</div>
        </div>
      </div>
    </div>
  );
}
