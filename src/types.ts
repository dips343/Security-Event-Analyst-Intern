export type EventCategory = 'Authentication' | 'Network' | 'Malware' | 'System';
export type RiskLevel = 'Low' | 'Medium' | 'High';

export interface SecurityEvent {
  id?: number;
  timestamp: string;
  source: string;
  category: EventCategory;
  username?: string;
  sourceIp?: string;
  destinationIp?: string;
  action: string;
  status: 'Success' | 'Failure' | 'Alert';
  details: string;
}

export interface Incident {
  id?: number;
  title: string;
  description: string;
  riskScore: RiskLevel;
  status: 'Open' | 'Investigating' | 'Resolved';
  createdAt: string;
  updatedAt: string;
  relatedEventIds: string; // Comma separated IDs
  aiSummary?: string;
}

export interface DashboardStats {
  totalEvents: number;
  totalIncidents: number;
  eventsByCategory: { category: string; count: number }[];
  incidentsByRisk: { risk: string; count: number }[];
  timelineData: { time: string; events: number; incidents: number }[];
}
