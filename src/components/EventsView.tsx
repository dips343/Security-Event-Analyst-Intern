import { useState, useEffect } from "react";
import { api } from "../services/api";
import { SecurityEvent } from "../types";
import { Search, Filter, Download } from "lucide-react";

export default function EventsView() {
  const [events, setEvents] = useState<SecurityEvent[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const data = await api.getEvents();
        setEvents(data);
      } catch (error) {
        console.error("Failed to fetch events", error);
      } finally {
        setLoading(false);
      }
    };
    fetchEvents();
  }, []);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Success': return 'text-green-600';
      case 'Failure': return 'text-red-600';
      case 'Alert': return 'text-amber-600';
      default: return 'text-gray-600';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase">Security Events</h2>
          <p className="text-sm opacity-50 italic serif">Raw event stream from all monitored sources</p>
        </div>
        <div className="flex gap-3">
          <button className="px-4 py-2 border border-[#141414] text-xs font-bold uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-colors flex items-center gap-2">
            <Filter className="w-3 h-3" /> Filter
          </button>
          <button className="px-4 py-2 bg-[#141414] text-[#E4E3E0] text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-opacity flex items-center gap-2">
            <Download className="w-3 h-3" /> Export CSV
          </button>
        </div>
      </div>

      <div className="bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#141414] bg-[#141414]/5">
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Timestamp</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Category</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Source</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-50">User / IP</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Action</th>
                <th className="p-4 text-[10px] font-bold uppercase tracking-widest opacity-50">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#141414]/10">
              {loading ? (
                <tr><td colSpan={6} className="p-8 text-center animate-pulse">Scanning event logs...</td></tr>
              ) : events.length === 0 ? (
                <tr><td colSpan={6} className="p-8 text-center opacity-40 italic">No events recorded yet.</td></tr>
              ) : (
                events.map((event) => (
                  <tr key={event.id} className="hover:bg-[#141414]/5 transition-colors cursor-pointer group">
                    <td className="p-4 text-xs font-mono whitespace-nowrap">
                      {new Date(event.timestamp).toLocaleString()}
                    </td>
                    <td className="p-4">
                      <span className="text-[10px] font-bold uppercase tracking-tighter px-2 py-1 border border-[#141414]/20">
                        {event.category}
                      </span>
                    </td>
                    <td className="p-4 text-xs opacity-70">{event.source}</td>
                    <td className="p-4">
                      <div className="text-xs font-bold">{event.username || 'System'}</div>
                      <div className="text-[10px] font-mono opacity-50">{event.sourceIp || 'N/A'}</div>
                    </td>
                    <td className="p-4 text-xs">
                      {event.action}
                      <p className="text-[10px] opacity-40 truncate max-w-[200px]">{event.details}</p>
                    </td>
                    <td className={`p-4 text-xs font-bold ${getStatusColor(event.status)}`}>
                      {event.status}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
