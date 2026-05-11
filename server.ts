import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

let prisma: PrismaClient | null = null;

function getPrisma() {
  if (!prisma) {
    if (!process.env.DATABASE_URL) {
      console.warn("DATABASE_URL is not set. Database operations will fail.");
      return null;
    }
    const connectionString = `${process.env.DATABASE_URL}`;
    const pool = new Pool({ connectionString });
    const adapter = new PrismaPg(pool);
    prisma = new PrismaClient({ adapter });
  }
  return prisma;
}
const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API routes
  app.get("/api/health", (req, res) => {
    res.json({ status: "healthy", timestamp: new Date().toISOString(), version: "1.0.0" });
  });

  app.get("/api/v1/dashboard/stats", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.json({ active: 0, review: 0, faculty: 0 });
    const activeCount = await db.courses.count({ where: { status: 'Active' } });
    const draftCount = await db.courses.count({ where: { status: 'Draft' } });
    const facultyCount = await db.instructors.count();
    res.json({ active: activeCount, review: draftCount, faculty: facultyCount });
  });

  app.get("/api/v1/audit-logs", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.json([]);
    const logs = await db.audit_logs.findMany({
      orderBy: { performed_at: 'desc' },
      include: { course: true }
    });
    res.json(logs);
  });

  app.get("/api/v1/instructors", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.json([]);
    const instructors = await db.instructors.findMany();
    res.json(instructors);
  });

  app.post("/api/v1/courses", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.status(500).json({ error: "Database not configured" });
    const { course_code, course_name, course_type, units, semester, classification, section_capacity } = req.body;
    const course = await db.courses.create({
      data: { course_code, course_name, course_type, units, semester, classification, section_capacity }
    });
    res.status(201).json(course);
  });

  app.get("/api/v1/courses/catalog", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.json({ semester: "2024-2025-1", total: 0, page: 1, limit: 20, courses: [] });
    const courses = await db.courses.findMany();
    res.json({ semester: "2024-2025-1", total: courses.length, page: 1, limit: 20, courses });
  });

  app.patch("/api/v1/courses/:id/status", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.status(500).json({ error: "Database not configured" });
    const { status } = req.body;
    const course = await db.courses.update({
      where: { course_id: req.params.id },
      data: { status }
    });
    res.json(course);
  });

  app.patch("/api/v1/courses/:id/instructor", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.status(500).json({ error: "Database not configured" });
    const { instructor_id, section } = req.body;
    const assignment = await db.instructor_assignments.create({
      data: { course_id: req.params.id, instructor_id, section, semester: '2024-2025-1' }
    });
    res.json(assignment);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
