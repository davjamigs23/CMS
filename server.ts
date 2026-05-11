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

  console.log('Registering API routes...');
  // API routes
  app.get("/api/health", (req, res) => {
    console.log('Health check requested');
    res.json({ status: "healthy", timestamp: new Date().toISOString(), version: "1.0.0" });
  });

  app.get("/api/v1/dashboard/stats", async (req, res) => {
    console.log('GET /api/v1/dashboard/stats');
    try {
      const db = getPrisma();
      if (!db) {
        console.warn('DB not initialized for stats');
        return res.json({ active: 0, review: 0, faculty: 0 });
      }
      const activeCount = await db.courses.count({ where: { status: 'Active' } });
      const draftCount = await db.courses.count({ where: { status: 'Draft' } });
      const facultyCount = await db.instructors.count();
      res.json({ active: activeCount, review: draftCount, faculty: facultyCount });
    } catch (error: any) {
      console.error('Stats error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/v1/audit-logs", async (req, res) => {
    console.log('GET /api/v1/audit-logs');
    try {
      const db = getPrisma();
      if (!db) return res.json([]);
      const logs = await db.audit_logs.findMany({
        orderBy: { performed_at: 'desc' },
        include: { course: true }
      });
      res.json(logs);
    } catch (error: any) {
      console.error('Audit logs error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/v1/sections", async (req, res) => {
    console.log('GET /api/v1/sections');
    try {
      const db = getPrisma();
      if (!db) return res.json([]);
      const sections = await db.instructor_assignments.findMany({
        include: {
          course: true,
          instructor: true
        }
      });
      res.json(sections);
    } catch (error: any) {
      console.error('Sections error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/v1/sections", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.status(500).json({ error: "Database not configured" });
    const { course_id, section, capacity, schedule, room, semester, instructor_id } = req.body;
    try {
      const assignment = await db.instructor_assignments.create({
        data: { 
          course_id, 
          section, 
          schedule, 
          room, 
          semester,
          instructor_id: instructor_id || null
        }
      });
      res.status(201).json(assignment);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/v1/instructors", async (req, res) => {
    console.log('GET /api/v1/instructors');
    try {
      const db = getPrisma();
      if (!db) return res.json([]);
      const instructors = await db.instructors.findMany({
        include: {
          assignments: {
            include: {
              course: true
            }
          }
        }
      });
      res.json(instructors);
    } catch (error: any) {
      console.error('Instructors error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/v1/instructors", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.status(500).json({ error: "Database not configured" });
    const { instructor_name, email, department } = req.body;
    try {
      const instructor = await db.instructors.create({
        data: { 
          instructor_name, 
          email, 
          department,
        }
      });
      res.status(201).json(instructor);
    } catch (error: any) {
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/v1/courses", async (req, res) => {
    const db = getPrisma();
    if (!db) return res.status(500).json({ error: "Database not configured" });
    const { course_code, course_name, course_type, units, semester, classification, section_capacity, tuition } = req.body;
    try {
      const course = await db.courses.create({
        data: { 
          course_code, 
          course_name, 
          course_type, 
          units: Number(units) || 0, 
          semester, 
          classification: classification || "General", 
          section_capacity: Number(section_capacity) || 0,
          course_pricing: {
            create: {
              base_fee: Number(tuition) || 0,
              lab_fee: 0
            }
          }
        },
        include: {
          course_pricing: true
        }
      });
      res.status(201).json(course);
    } catch (error: any) {
      console.error('Course create error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/v1/courses/catalog", async (req, res) => {
    console.log('GET /api/v1/courses/catalog');
    try {
      const db = getPrisma();
      if (!db) return res.json({ semester: "2024-2025-1", total: 0, page: 1, limit: 20, courses: [] });
      const courses = await db.courses.findMany({
        include: {
          course_pricing: true,
          prerequisites: {
            include: {
              required_course: true
            }
          }
        }
      });
      res.json({ semester: "2024-2025-1", total: courses.length, page: 1, limit: 20, courses });
    } catch (error: any) {
      console.error('Catalog error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/v1/courses/:id/status", async (req, res) => {
    try {
      const db = getPrisma();
      if (!db) return res.status(500).json({ error: "Database not configured" });
      const { status } = req.body;
      const course = await db.courses.update({
        where: { course_id: req.params.id },
        data: { status }
      });
      res.json(course);
    } catch (error: any) {
      console.error('Status patch error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/v1/courses/:id/instructor", async (req, res) => {
    try {
      const db = getPrisma();
      if (!db) return res.status(500).json({ error: "Database not configured" });
      const { instructor_id, section } = req.body;
      const assignment = await db.instructor_assignments.create({
        data: { course_id: req.params.id, instructor_id: instructor_id || null, section, semester: '2024-2025-1' }
      });
      res.json(assignment);
    } catch (error: any) {
      console.error('Instructor patch error:', error);
      res.status(500).json({ error: error.message });
    }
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
