import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import Database from "better-sqlite3";
import { fileURLToPath } from "url";
import { SecurityEvent, Incident, EventCategory, RiskLevel } from "./src/types.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database("security.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS events (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    timestamp DATETIME DEFAULT CURRENT_TIMESTAMP,
    source TEXT,
    category TEXT,
    username TEXT,
    sourceIp TEXT,
    destinationIp TEXT,
    action TEXT,
    status TEXT,
    details TEXT
  );

  CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT,
    description TEXT,
    riskScore TEXT,
    status TEXT,
    createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP,
    relatedEventIds TEXT,
    aiSummary TEXT
  );
`);

async function startServer() {
  const app = express();
  app.use(express.json());
  const PORT = 3000;

  // API Routes
  app.get("/api/events", (req, res) => {
    const events = db.prepare("SELECT * FROM events ORDER BY timestamp DESC LIMIT 100").all();
    res.json(events);
  });

  app.post("/api/events", (req, res) => {
    const event: SecurityEvent = req.body;
    const stmt = db.prepare(`
      INSERT INTO events (source, category, username, sourceIp, destinationIp, action, status, details)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    const result = stmt.run(
      event.source,
      event.category,
      event.username || null,
      event.sourceIp || null,
      event.destinationIp || null,
      event.action,
      event.status,
      event.details
    );
    
    // Trigger Correlation Logic
    correlateEvents(result.lastInsertRowid as number);
    
    res.json({ id: result.lastInsertRowid });
  });

  app.get("/api/incidents", (req, res) => {
    const incidents = db.prepare("SELECT * FROM incidents ORDER BY createdAt DESC").all();
    res.json(incidents);
  });

  app.get("/api/stats", (req, res) => {
    const totalEvents = db.prepare("SELECT COUNT(*) as count FROM events").get() as any;
    const totalIncidents = db.prepare("SELECT COUNT(*) as count FROM incidents").get() as any;
    
    const eventsByCategory = db.prepare("SELECT category, COUNT(*) as count FROM events GROUP BY category").all();
    const incidentsByRisk = db.prepare("SELECT riskScore as risk, COUNT(*) as count FROM incidents GROUP BY riskScore").all();
    
    // Simple timeline (last 24 hours grouped by hour)
    const timelineData = db.prepare(`
      SELECT strftime('%H:00', timestamp) as time, COUNT(*) as events 
      FROM events 
      WHERE timestamp > datetime('now', '-24 hours')
      GROUP BY time
    `).all();

    res.json({
      totalEvents: totalEvents.count,
      totalIncidents: totalIncidents.count,
      eventsByCategory,
      incidentsByRisk,
      timelineData
    });
  });

  // Correlation Logic
  function correlateEvents(newEventId: number) {
    const event = db.prepare("SELECT * FROM events WHERE id = ?").get(newEventId) as SecurityEvent;
    
    // 1. Brute Force Detection
    if (event.category === 'Authentication' && event.status === 'Failure') {
      const recentFailures = db.prepare(`
        SELECT id FROM events 
        WHERE category = 'Authentication' 
        AND status = 'Failure' 
        AND (username = ? OR sourceIp = ?)
        AND timestamp > datetime('now', '-5 minutes')
      `).all(event.username, event.sourceIp);

      if (recentFailures.length >= 5) {
        createIncident(
          "Potential Brute Force Attack",
          `Multiple failed login attempts detected for user ${event.username} from IP ${event.sourceIp}`,
          "High",
          recentFailures.map((f: any) => f.id).join(",")
        );
      }
    }

    // 2. Port Scanning Detection
    if (event.category === 'Network') {
      const recentConnections = db.prepare(`
        SELECT COUNT(DISTINCT destinationIp) as uniqueTargets FROM events 
        WHERE category = 'Network' 
        AND sourceIp = ?
        AND timestamp > datetime('now', '-10 minutes')
      `).get(event.sourceIp) as any;

      if (recentConnections.uniqueTargets >= 10) {
        createIncident(
          "Network Reconnaissance Detected",
          `Host ${event.sourceIp} is attempting to connect to multiple destinations in a short period.`,
          "Medium",
          newEventId.toString()
        );
      }
    }
  }

  function createIncident(title: string, description: string, riskScore: RiskLevel, relatedIds: string) {
    // Check if a similar open incident exists to avoid duplicates
    const existing = db.prepare("SELECT id FROM incidents WHERE title = ? AND status = 'Open'").get(title) as any;
    if (existing) return;

    db.prepare(`
      INSERT INTO incidents (title, description, riskScore, status, relatedEventIds)
      VALUES (?, ?, ?, 'Open', ?)
    `).run(title, description, riskScore, relatedIds);
  }

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
