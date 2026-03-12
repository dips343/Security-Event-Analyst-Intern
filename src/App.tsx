import { useState, useEffect } from "react";
import { 
  Shield, 
  Activity, 
  AlertTriangle, 
  FileText, 
  Terminal, 
  LayoutDashboard,
  Search,
  Bell,
  Settings
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { api } from "./services/api";
import { DashboardStats } from "./types";
import DashboardView from "./components/DashboardView";
import EventsView from "./components/EventsView";
import IncidentsView from "./components/IncidentsView";
import SimulatorView from "./components/SimulatorView";
import DocumentationView from "./components/DocumentationView";

export default function App() {
  const [activeTab, setActiveTab] = useState<"dashboard" | "events" | "incidents" | "simulator" | "docs">("dashboard");
  const [stats, setStats] = useState<DashboardStats | null>(null);

  const fetchStats = async () => {
    try {
      const data = await api.getStats();
      setStats(data);
    } catch (error) {
      console.error("Failed to fetch stats", error);
    }
  };

  useEffect(() => {
    fetchStats();
    const interval = setInterval(fetchStats, 5000);
    return () => clearInterval(interval);
  }, []);

  const navItems = [
    { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
    { id: "events", label: "Security Events", icon: Activity },
    { id: "incidents", label: "Incidents", icon: AlertTriangle },
    { id: "simulator", label: "Log Simulator", icon: Terminal },
    { id: "docs", label: "Project Docs", icon: FileText },
  ];

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans flex">
      {/* Sidebar */}
      <aside className="w-64 border-r border-[#141414] flex flex-col">
        <div className="p-6 border-b border-[#141414] flex items-center gap-3">
          <Shield className="w-8 h-8 text-[#141414]" />
          <h1 className="font-bold text-lg leading-tight uppercase tracking-tighter">
            Sentinel<br/>SOC
          </h1>
        </div>

        <nav className="flex-1 py-6">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className={`w-full flex items-center gap-3 px-6 py-3 text-sm font-medium transition-colors ${
                activeTab === item.id 
                  ? "bg-[#141414] text-[#E4E3E0]" 
                  : "hover:bg-[#141414]/5"
              }`}
            >
              <item.icon className="w-4 h-4" />
              {item.label}
            </button>
          ))}
        </nav>

        <div className="p-6 border-t border-[#141414] text-[10px] uppercase tracking-widest opacity-50">
          Security Event Analyst Intern<br/>Academic Project 2026
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col h-screen overflow-hidden">
        {/* Header */}
        <header className="h-16 border-b border-[#141414] flex items-center justify-between px-8 bg-white/50 backdrop-blur-sm">
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 opacity-40" />
              <input 
                type="text" 
                placeholder="Search logs, incidents..." 
                className="pl-10 pr-4 py-2 bg-transparent border border-[#141414]/20 text-sm focus:outline-none focus:border-[#141414] w-64"
              />
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] font-bold uppercase tracking-widest">System Online</span>
            </div>
            <Bell className="w-5 h-5 cursor-pointer hover:opacity-70" />
            <Settings className="w-5 h-5 cursor-pointer hover:opacity-70" />
          </div>
        </header>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.2 }}
            >
              {activeTab === "dashboard" && <DashboardView stats={stats} />}
              {activeTab === "events" && <EventsView />}
              {activeTab === "incidents" && <IncidentsView />}
              {activeTab === "simulator" && <SimulatorView onEventAdded={fetchStats} />}
              {activeTab === "docs" && <DocumentationView />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>
    </div>
  );
}
