import { SecurityEvent, Incident, DashboardStats } from "../types";

export const api = {
  async getEvents(): Promise<SecurityEvent[]> {
    const res = await fetch("/api/events");
    return res.json();
  },
  async postEvent(event: Omit<SecurityEvent, "id" | "timestamp">): Promise<{ id: number }> {
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(event),
    });
    return res.json();
  },
  async getIncidents(): Promise<Incident[]> {
    const res = await fetch("/api/incidents");
    return res.json();
  },
  async getStats(): Promise<DashboardStats> {
    const res = await fetch("/api/stats");
    return res.json();
  },
};
