import { useState } from "react";
import { api } from "../services/api";
import { Terminal, Play, Trash2, ShieldAlert, ShieldCheck, Database } from "lucide-react";
import { SecurityEvent } from "../types";

export default function SimulatorView({ onEventAdded }: { onEventAdded: () => void }) {
  const [isSimulating, setIsSimulating] = useState(false);
  const [logs, setLogs] = useState<string[]>([]);

  const addLog = (msg: string) => {
    setLogs(prev => [msg, ...prev].slice(0, 50));
  };

  const simulateBruteForce = async () => {
    setIsSimulating(true);
    addLog(">>> Starting Brute Force Simulation...");
    const username = "admin";
    const ip = "192.168.1.105";

    for (let i = 0; i < 6; i++) {
      const event: Omit<SecurityEvent, "id" | "timestamp"> = {
        source: "AuthServer-01",
        category: "Authentication",
        username,
        sourceIp: ip,
        action: "Login Attempt",
        status: "Failure",
        details: `Invalid password for user ${username}. Attempt ${i + 1}/5`
      };
      await api.postEvent(event);
      addLog(`[AUTH] Failed login for ${username} from ${ip}`);
      await new Promise(r => setTimeout(r, 500));
    }
    
    addLog(">>> Simulation Complete. Check Incidents tab.");
    setIsSimulating(false);
    onEventAdded();
  };

  const simulatePortScan = async () => {
    setIsSimulating(true);
    addLog(">>> Starting Port Scan Simulation...");
    const ip = "10.0.0.55";

    for (let i = 0; i < 12; i++) {
      const event: Omit<SecurityEvent, "id" | "timestamp"> = {
        source: "Firewall-Edge",
        category: "Network",
        sourceIp: ip,
        destinationIp: `10.0.0.${100 + i}`,
        action: "Connection Attempt",
        status: "Alert",
        details: `Connection attempt to port ${80 + i} blocked by policy.`
      };
      await api.postEvent(event);
      addLog(`[NET] Port scan attempt from ${ip} to 10.0.0.${100+i}`);
      await new Promise(r => setTimeout(r, 300));
    }

    addLog(">>> Simulation Complete. Check Incidents tab.");
    setIsSimulating(false);
    onEventAdded();
  };

  const simulateMalware = async () => {
    setIsSimulating(true);
    addLog(">>> Starting Malware Alert Simulation...");
    
    const event: Omit<SecurityEvent, "id" | "timestamp"> = {
      source: "Endpoint-WS-44",
      category: "Malware",
      username: "jdoe",
      sourceIp: "172.16.5.12",
      action: "File Execution",
      status: "Alert",
      details: "Heuristic detection: Trojan.Win32.Generic detected in C:\\Users\\jdoe\\Downloads\\invoice.exe"
    };
    await api.postEvent(event);
    addLog("[MALWARE] Alert: Trojan detected on WS-44");
    
    setIsSimulating(false);
    onEventAdded();
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase">Log Simulator</h2>
          <p className="text-sm opacity-50 italic serif">Generate synthetic security events to test detection logic</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <button 
            onClick={simulateBruteForce}
            disabled={isSimulating}
            className="p-6 bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:-translate-y-1 transition-all text-left group"
          >
            <ShieldAlert className="w-8 h-8 mb-4 text-red-600 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold uppercase text-xs tracking-widest mb-1">Brute Force</h3>
            <p className="text-[10px] opacity-50">Generates 6 failed login attempts for 'admin' user.</p>
          </button>

          <button 
            onClick={simulatePortScan}
            disabled={isSimulating}
            className="p-6 bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:-translate-y-1 transition-all text-left group"
          >
            <Database className="w-8 h-8 mb-4 text-blue-600 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold uppercase text-xs tracking-widest mb-1">Port Scan</h3>
            <p className="text-[10px] opacity-50">Generates 12 connection attempts across different IPs.</p>
          </button>

          <button 
            onClick={simulateMalware}
            disabled={isSimulating}
            className="p-6 bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] hover:-translate-y-1 transition-all text-left group"
          >
            <ShieldCheck className="w-8 h-8 mb-4 text-green-600 group-hover:scale-110 transition-transform" />
            <h3 className="font-bold uppercase text-xs tracking-widest mb-1">Malware Alert</h3>
            <p className="text-[10px] opacity-50">Generates a single high-confidence malware detection log.</p>
          </button>

          <div className="p-6 bg-[#141414]/5 border border-dashed border-[#141414]/30 flex flex-col items-center justify-center text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-30">More scenarios coming soon</p>
          </div>
        </div>

        <div className="p-6 bg-amber-50 border border-amber-200 text-amber-800 text-xs italic">
          <strong>Note:</strong> These simulations trigger the correlation engine in the backend. 
          Check the "Incidents" tab after running a simulation to see the automated detection in action.
        </div>
      </div>

      <div className="bg-[#141414] text-[#E4E3E0] font-mono p-6 shadow-[8px_8px_0px_0px_rgba(20,20,20,0.3)] flex flex-col h-[500px]">
        <div className="flex justify-between items-center mb-4 border-b border-white/10 pb-2">
          <div className="flex items-center gap-2">
            <Terminal className="w-4 h-4" />
            <span className="text-[10px] font-bold uppercase tracking-widest">Simulator Output</span>
          </div>
          <button onClick={() => setLogs([])} className="hover:text-red-400 transition-colors">
            <Trash2 className="w-3 h-3" />
          </button>
        </div>
        
        <div className="flex-1 overflow-y-auto space-y-1 text-[11px]">
          {logs.length === 0 && <p className="opacity-30 italic">Waiting for simulation start...</p>}
          {logs.map((log, i) => (
            <div key={i} className="flex gap-3">
              <span className="opacity-30">[{new Date().toLocaleTimeString()}]</span>
              <span className={log.startsWith('>>>') ? 'text-amber-400 font-bold' : ''}>{log}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
