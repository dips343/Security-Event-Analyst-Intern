import { FileText, Award, BookOpen, Target, Cpu, Zap } from "lucide-react";

export default function DocumentationView() {
  const sections = [
    {
      title: "Problem Statement",
      icon: Target,
      content: "Modern organizations face an overwhelming volume of security logs from diverse sources. Manual analysis is impossible at scale, leading to 'alert fatigue' and missed critical threats. There is a need for an automated system that can ingest, categorize, and correlate events to detect complex attack patterns in real-time."
    },
    {
      title: "Project Objectives",
      icon: BookOpen,
      content: "1. Develop a centralized log ingestion engine.\n2. Implement rule-based correlation for common attack vectors (Brute Force, Port Scanning).\n3. Utilize Large Language Models (LLMs) for intelligent incident summarization and remediation guidance.\n4. Provide a high-fidelity dashboard for SOC analysts to monitor system health and threat landscape."
    },
    {
      title: "System Architecture",
      icon: Cpu,
      content: "The system follows a 3-tier architecture:\n- **Frontend**: React-based dashboard for visualization and interaction.\n- **Backend**: Node.js/Express server handling business logic and correlation engine.\n- **Database**: SQLite for persistent storage of normalized event data and incident reports.\n- **AI Layer**: Google Gemini API for contextual threat analysis."
    },
    {
      title: "Methodology",
      icon: Zap,
      content: "1. **Data Normalization**: Converting raw logs into a structured JSON format.\n2. **Correlation Engine**: Applying sliding-window algorithms to detect frequency-based anomalies.\n3. **Risk Scoring**: Assigning severity based on attack type and target criticality.\n4. **AI Augmentation**: Sending correlated clusters to Gemini for deep analysis."
    }
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-12 pb-20">
      <div className="text-center space-y-4">
        <div className="inline-block p-3 bg-[#141414] text-[#E4E3E0] rounded-full mb-4">
          <Award className="w-8 h-8" />
        </div>
        <h2 className="text-4xl font-bold tracking-tighter uppercase">Academic Project Report</h2>
        <p className="text-lg italic serif opacity-60">Intelligent Security Event Monitoring and Incident Detection System</p>
        <div className="flex justify-center gap-8 pt-4">
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Role</p>
            <p className="text-sm font-bold">Security Analyst Intern</p>
          </div>
          <div className="text-center">
            <p className="text-[10px] font-bold uppercase tracking-widest opacity-40">Status</p>
            <p className="text-sm font-bold text-green-600">Final Submission Ready</p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {sections.map((section, i) => (
          <div key={i} className="bg-white p-8 border border-[#141414] shadow-[6px_6px_0px_0px_rgba(20,20,20,1)]">
            <div className="flex items-center gap-3 mb-6">
              <section.icon className="w-5 h-5 opacity-40" />
              <h3 className="text-xs font-bold uppercase tracking-widest">{section.title}</h3>
            </div>
            <div className="text-sm leading-relaxed whitespace-pre-line opacity-80">
              {section.content}
            </div>
          </div>
        ))}
      </div>

      <div className="bg-[#141414] text-[#E4E3E0] p-10 shadow-[12px_12px_0px_0px_rgba(20,20,20,0.2)]">
        <h3 className="text-xl font-bold uppercase tracking-tighter mb-6 flex items-center gap-3">
          <FileText className="w-6 h-6" />
          Technical Implementation Details
        </h3>
        <div className="space-y-6 text-sm opacity-80">
          <p>
            <strong>Correlation Algorithm:</strong> Uses a time-series sliding window (5-10 minutes) to count occurrences of specific event types per unique identifier (IP/Username).
          </p>
          <p>
            <strong>AI Integration:</strong> Leverages Gemini-3-Flash for zero-shot threat classification. The model is provided with the full context of correlated events to reduce false positives.
          </p>
          <p>
            <strong>Tech Stack:</strong> TypeScript, React 19, Express 4, SQLite 3, Tailwind CSS 4, Google GenAI SDK.
          </p>
        </div>
      </div>

      <div className="text-center pt-8">
        <button className="px-8 py-3 bg-[#141414] text-[#E4E3E0] font-bold uppercase tracking-widest text-xs hover:opacity-90 transition-all">
          Download Full PDF Report
        </button>
      </div>
    </div>
  );
}
