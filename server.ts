import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';

const connectionString = `${process.env.DATABASE_URL}`;

const pool = new Pool({ connectionString });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });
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
    const activeCount = await prisma.courses.count({ where: { status: 'Active' } });
    const draftCount = await prisma.courses.count({ where: { status: 'Draft' } });
    const facultyCount = await prisma.instructors.count();
    res.json({ active: activeCount, review: draftCount, faculty: facultyCount });
  });

  app.get("/api/v1/audit-logs", async (req, res) => {
    const logs = await prisma.audit_logs.findMany({
      orderBy: { performed_at: 'desc' },
      include: { course: true }
    });
    res.json(logs);
  });

  app.get("/api/v1/instructors", async (req, res) => {
    const instructors = await prisma.instructors.findMany();
    res.json(instructors);
  });

  // Example proxy for courses
  app.get("/api/v1/courses/catalog", async (req, res) => {
    const courses = await prisma.courses.findMany();
    res.json({ semester: "2024-2025-1", total: courses.length, page: 1, limit: 20, courses });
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
