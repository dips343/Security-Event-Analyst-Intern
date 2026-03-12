import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, LineChart, Line } from 'recharts';
import { Activity, AlertTriangle, ShieldCheck, ShieldAlert } from 'lucide-react';
import { DashboardStats } from '../types';

const COLORS = ['#141414', '#4A4A4A', '#8E8E8E', '#C2C2C2'];

export default function DashboardView({ stats }: { stats: DashboardStats | null }) {
  if (!stats) return <div className="animate-pulse">Loading dashboard data...</div>;

  const statCards = [
    { label: "Total Events", value: stats.totalEvents, icon: Activity, color: "text-blue-600" },
    { label: "Active Incidents", value: stats.totalIncidents, icon: AlertTriangle, color: "text-red-600" },
    { label: "System Health", value: "98.2%", icon: ShieldCheck, color: "text-green-600" },
    { label: "Risk Level", value: stats.totalIncidents > 5 ? "High" : "Low", icon: ShieldAlert, color: stats.totalIncidents > 5 ? "text-red-600" : "text-green-600" },
  ];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase">Security Overview</h2>
          <p className="text-sm opacity-50 italic serif">Real-time monitoring and threat detection dashboard</p>
        </div>
        <div className="text-right">
          <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Last Updated</p>
          <p className="text-xs font-mono">{new Date().toLocaleTimeString()}</p>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((card, i) => (
          <div key={i} className="bg-white p-6 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
            <div className="flex justify-between items-start mb-4">
              <card.icon className={`w-6 h-6 ${card.color}`} />
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-40">{card.label}</span>
            </div>
            <p className="text-4xl font-bold tracking-tighter">{card.value}</p>
          </div>
        ))}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="bg-white p-6 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-60">Event Activity (Last 24h)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={stats.timelineData}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="time" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0', fontSize: '12px' }}
                  itemStyle={{ color: '#E4E3E0' }}
                />
                <Line type="monotone" dataKey="events" stroke="#141414" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)]">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-60">Events by Category</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.eventsByCategory}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#eee" />
                <XAxis dataKey="category" fontSize={10} tickLine={false} axisLine={false} />
                <YAxis fontSize={10} tickLine={false} axisLine={false} />
                <Tooltip 
                  cursor={{ fill: '#f5f5f5' }}
                  contentStyle={{ backgroundColor: '#141414', border: 'none', color: '#E4E3E0', fontSize: '12px' }}
                />
                <Bar dataKey="count" fill="#141414">
                  {stats.eventsByCategory.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="bg-white p-6 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] lg:col-span-1">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-60">Incident Risk Distribution</h3>
          <div className="h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats.incidentsByRisk}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="count"
                  nameKey="risk"
                >
                  {stats.incidentsByRisk.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.risk === 'High' ? '#ef4444' : entry.risk === 'Medium' ? '#f59e0b' : '#10b981'} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white p-6 border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] lg:col-span-2">
          <h3 className="text-xs font-bold uppercase tracking-widest mb-6 opacity-60">Recent System Alerts</h3>
          <div className="space-y-4">
            {[1, 2, 3].map((_, i) => (
              <div key={i} className="flex items-center justify-between py-3 border-b border-[#141414]/10 last:border-0">
                <div className="flex items-center gap-4">
                  <div className={`w-2 h-2 rounded-full ${i === 0 ? 'bg-red-500' : 'bg-gray-300'}`} />
                  <div>
                    <p className="text-sm font-bold">System Integrity Check {i === 0 ? 'Failed' : 'Passed'}</p>
                    <p className="text-[10px] opacity-50 uppercase tracking-wider">Node: US-EAST-0{i+1}</p>
                  </div>
                </div>
                <span className="text-[10px] font-mono opacity-40">T-minus {i * 15}m</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
