import { useState, useEffect } from "react";
import { api } from "../services/api";
import { Incident, SecurityEvent } from "../types";
import { AlertTriangle, ChevronRight, Brain, Clock, Shield } from "lucide-react";
import { analyzeIncident } from "../services/gemini";
import Markdown from "react-markdown";

export default function IncidentsView() {
  const [incidents, setIncidents] = useState<Incident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [aiAnalysis, setAiAnalysis] = useState<string | null>(null);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    try {
      const data = await api.getIncidents();
      setIncidents(data);
    } catch (error) {
      console.error("Failed to fetch incidents", error);
    } finally {
      setLoading(false);
    }
  };

  const handleAnalyze = async (incident: Incident) => {
    setAnalyzing(true);
    setAiAnalysis(null);
    try {
      // In a real app, we'd fetch the actual related events
      // For this prototype, we'll just pass the incident info
      const events = await api.getEvents();
      const related = events.filter(e => incident.relatedEventIds.split(',').includes(e.id?.toString() || ''));
      
      const analysis = await analyzeIncident(incident, related);
      setAiAnalysis(analysis || "Analysis failed.");
    } catch (error) {
      setAiAnalysis("Error during AI analysis.");
    } finally {
      setAnalyzing(false);
    }
  };

  const getRiskColor = (risk: string) => {
    switch (risk) {
      case 'High': return 'bg-red-600 text-white';
      case 'Medium': return 'bg-amber-500 text-white';
      case 'Low': return 'bg-green-600 text-white';
      default: return 'bg-gray-600 text-white';
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 h-full">
      {/* Incident List */}
      <div className="lg:col-span-1 space-y-6 overflow-y-auto pr-2">
        <div>
          <h2 className="text-3xl font-bold tracking-tighter uppercase">Incidents</h2>
          <p className="text-sm opacity-50 italic serif">Correlated threat detections</p>
        </div>

        <div className="space-y-4">
          {loading ? (
            <div className="animate-pulse space-y-4">
              {[1, 2, 3].map(i => <div key={i} className="h-24 bg-white border border-[#141414]" />)}
            </div>
          ) : incidents.length === 0 ? (
            <div className="p-8 text-center bg-white border border-[#141414] opacity-40 italic">
              No incidents detected. System secure.
            </div>
          ) : (
            incidents.map((incident) => (
              <div 
                key={incident.id}
                onClick={() => {
                  setSelectedIncident(incident);
                  setAiAnalysis(null);
                }}
                className={`p-4 bg-white border border-[#141414] shadow-[4px_4px_0px_0px_rgba(20,20,20,1)] cursor-pointer transition-all hover:-translate-y-1 ${
                  selectedIncident?.id === incident.id ? 'ring-2 ring-[#141414]' : ''
                }`}
              >
                <div className="flex justify-between items-start mb-2">
                  <span className={`text-[10px] font-bold uppercase px-2 py-0.5 ${getRiskColor(incident.riskScore)}`}>
                    {incident.riskScore} Risk
                  </span>
                  <span className="text-[10px] font-mono opacity-50">
                    {new Date(incident.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <h3 className="font-bold text-sm mb-1">{incident.title}</h3>
                <p className="text-xs opacity-60 line-clamp-2">{incident.description}</p>
              </div>
            ))
          )}
        </div>
      </div>

      {/* Incident Details */}
      <div className="lg:col-span-2 bg-white border border-[#141414] shadow-[8px_8px_0px_0px_rgba(20,20,20,1)] flex flex-col">
        {selectedIncident ? (
          <div className="flex-1 flex flex-col">
            <div className="p-8 border-b border-[#141414] bg-[#141414] text-[#E4E3E0]">
              <div className="flex items-center gap-3 mb-4">
                <AlertTriangle className="w-8 h-8 text-red-500" />
                <div>
                  <h2 className="text-2xl font-bold tracking-tighter uppercase">{selectedIncident.title}</h2>
                  <div className="flex items-center gap-4 text-[10px] font-bold uppercase tracking-widest opacity-60">
                    <span className="flex items-center gap-1"><Clock className="w-3 h-3" /> {new Date(selectedIncident.createdAt).toLocaleString()}</span>
                    <span className="flex items-center gap-1"><Shield className="w-3 h-3" /> ID: INC-{selectedIncident.id}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              <section>
                <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-2">Description</h4>
                <p className="text-lg leading-relaxed">{selectedIncident.description}</p>
              </section>

              <section className="p-6 bg-[#141414]/5 border border-[#141414]/10">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40">Intelligent Analysis</h4>
                  <button 
                    onClick={() => handleAnalyze(selectedIncident)}
                    disabled={analyzing}
                    className="flex items-center gap-2 px-4 py-2 bg-[#141414] text-[#E4E3E0] text-[10px] font-bold uppercase tracking-widest hover:opacity-90 disabled:opacity-50 transition-all"
                  >
                    <Brain className={`w-3 h-3 ${analyzing ? 'animate-pulse' : ''}`} />
                    {analyzing ? 'Analyzing...' : 'Generate AI Summary'}
                  </button>
                </div>

                {aiAnalysis ? (
                  <div className="prose prose-sm max-w-none prose-headings:uppercase prose-headings:tracking-tighter prose-headings:text-xs prose-headings:opacity-50">
                    <Markdown>{aiAnalysis}</Markdown>
                  </div>
                ) : (
                  <div className="text-center py-12 opacity-30 italic text-sm">
                    Click "Generate AI Summary" for automated threat analysis and remediation steps.
                  </div>
                )}
              </section>

              <section>
                <h4 className="text-[10px] font-bold uppercase tracking-widest opacity-40 mb-4">Timeline & Evidence</h4>
                <div className="space-y-4">
                  <div className="p-4 border border-dashed border-[#141414]/30 text-xs opacity-50 text-center">
                    Evidence collection complete. {selectedIncident.relatedEventIds.split(',').length} events correlated.
                  </div>
                </div>
              </section>
            </div>

            <div className="p-6 border-t border-[#141414] bg-[#141414]/5 flex justify-end gap-4">
              <button className="px-6 py-2 border border-[#141414] text-xs font-bold uppercase tracking-widest hover:bg-[#141414] hover:text-[#E4E3E0] transition-all">
                Close Incident
              </button>
              <button className="px-6 py-2 bg-[#141414] text-[#E4E3E0] text-xs font-bold uppercase tracking-widest hover:opacity-90 transition-all">
                Assign to Analyst
              </button>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-12 text-center opacity-30">
            <Shield className="w-16 h-16 mb-4" />
            <h3 className="text-xl font-bold uppercase tracking-tighter">No Incident Selected</h3>
            <p className="text-sm italic serif max-w-xs">Select an incident from the list to view detailed analysis and correlated evidence.</p>
          </div>
        )}
      </div>
    </div>
  );
}
