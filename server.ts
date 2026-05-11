import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import { Pool } from 'pg';
import { PrismaPg } from '@prisma/adapter-pg';
import { supabaseAdmin } from "./server/supabase";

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
      const { count: activeCount, error: activeErr } = await supabaseAdmin
        .from('courses')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Active');
      
      const { count: draftCount, error: draftErr } = await supabaseAdmin
        .from('courses')
        .select('*', { count: 'exact', head: true })
        .eq('status', 'Draft');
        
      const { count: facultyCount, error: facultyErr } = await supabaseAdmin
        .from('instructors')
        .select('*', { count: 'exact', head: true });

      if (activeErr || draftErr || facultyErr) {
        console.error('Stats fetch error:', JSON.stringify({ activeErr, draftErr, facultyErr }, null, 2));
        throw new Error(activeErr?.message || draftErr?.message || facultyErr?.message || 'Unknown database error');
      }

      res.json({ 
        active: activeCount || 0, 
        review: draftCount || 0, 
        faculty: facultyCount || 0 
      });
    } catch (error: any) {
      console.error('Stats endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/v1/audit-logs", async (req, res) => {
    console.log('GET /api/v1/audit-logs');
    try {
      const { data, error } = await supabaseAdmin
        .from('audit_logs')
        .select('*, course:courses(*)')
        .order('performed_at', { ascending: false });

      if (error) {
        console.error('Audit logs fetch error:', JSON.stringify(error, null, 2));
        throw error;
      }
      res.json(data || []);
    } catch (error: any) {
      console.error('Audit logs endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.get("/api/v1/sections", async (req, res) => {
    console.log('GET /api/v1/sections');
    try {
      const { data, error } = await supabaseAdmin
        .from('instructor_assignments')
        .select('*, course:courses(*), instructor:instructors(*)');

      if (error) {
        console.error('Sections fetch error:', JSON.stringify(error, null, 2));
        throw error;
      }
      res.json(data || []);
    } catch (error: any) {
      console.error('Sections endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/v1/sections", async (req, res) => {
    console.log('POST /api/v1/sections', req.body);
    const { course_id, section, capacity, schedule, room, semester, instructor_id } = req.body;
    try {
      const { data, error } = await supabaseAdmin
        .from('instructor_assignments')
        .insert({ 
          course_id, 
          section, 
          schedule, 
          room, 
          semester,
          instructor_id: instructor_id || null
        })
        .select()
        .single();
      
      if (error) {
        console.error('Section insert error:', JSON.stringify(error, null, 2));
        throw error;
      }
      res.status(201).json(data);
    } catch (error: any) {
      console.error('Section post error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/v1/instructors", async (req, res) => {
    console.log('GET /api/v1/instructors');
    try {
      const { data, error } = await supabaseAdmin
        .from('instructors')
        .select('*, assignments:instructor_assignments(*, course:courses(*))');

      if (error) {
        console.error('Instructors fetch error:', JSON.stringify(error, null, 2));
        throw error;
      }
      res.json(data || []);
    } catch (error: any) {
      console.error('Instructors endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/v1/instructors", async (req, res) => {
    console.log('POST /api/v1/instructors', req.body);
    const { instructor_name, email, department } = req.body;
    try {
      const { data, error } = await supabaseAdmin
        .from('instructors')
        .insert({ 
          instructor_name, 
          email, 
          department,
        })
        .select()
        .single();
        
      if (error) {
        console.error('Instructor insert error:', JSON.stringify(error, null, 2));
        throw error;
      }
      res.status(201).json(data);
    } catch (error: any) {
      console.error('Instructor post error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  app.post("/api/v1/courses", async (req, res) => {
    console.log('POST /api/v1/courses', req.body);
    const { course_code, course_name, course_type, units, semester, classification, section_capacity, tuition } = req.body;
    try {
      // First create the course
      const { data: course, error: courseErr } = await supabaseAdmin
        .from('courses')
        .insert({ 
          course_code, 
          course_name, 
          course_type, 
          units: Number(units) || 0, 
          semester, 
          classification: classification || "General", 
          section_capacity: Number(section_capacity) || 0,
          status: 'Draft'
        })
        .select()
        .single();
        
      if (courseErr) {
        console.error('Course insert error:', JSON.stringify(courseErr, null, 2));
        throw courseErr;
      }

      // Then create pricing
      const { error: pricingErr } = await supabaseAdmin
        .from('course_pricing')
        .insert({
          course_id: course.course_id,
          base_fee: Number(tuition) || 0,
          lab_fee: 0
        });

      if (pricingErr) {
        console.error('Pricing insert error:', JSON.stringify(pricingErr, null, 2));
        // We don't throw here to at least return the course
      }

      res.status(201).json(course);

      // Audit log (fire and forget)
      supabaseAdmin.from('audit_logs').insert({
        user_id: 'SYSTEM',
        user_role: 'Registrar',
        action: 'CREATE_COURSE',
        course_id: course.course_id,
        changed_fields: { new: course }
      }).then(({ error }) => {
        if (error) console.error('Audit log failed:', JSON.stringify(error, null, 2));
      });
    } catch (error: any) {
      console.error('Course create endpoint error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/v1/courses/catalog", async (req, res) => {
    console.log('GET /api/v1/courses/catalog');
    try {
      // Use specific foreign key names from PostgREST hint to resolve ambiguities
      const { data: courses, error } = await supabaseAdmin
        .from('courses')
        .select(`
          *,
          course_pricing(*),
          prerequisites:prerequisites!prerequisites_course_id_fkey(
            *,
            required_course:courses!prerequisites_required_course_id_fkey(*)
          )
        `);

      if (error) {
        console.error('Catalog fetch error:', JSON.stringify(error, null, 2));
        throw error;
      }
      
      // Ensure mapped correctly if structure differs
      const formattedCourses = (courses || []).map(course => ({
        ...course,
        course_pricing: course.course_pricing || [],
        prerequisites: course.prerequisites || []
      }));

      res.json({ 
        semester: "2024-2025-1", 
        total: formattedCourses.length, 
        page: 1, 
        limit: 20, 
        courses: formattedCourses 
      });
    } catch (error: any) {
      console.error('Catalog endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/v1/courses/:id/status", async (req, res) => {
    try {
      const { status } = req.body;
      const { data, error } = await supabaseAdmin
        .from('courses')
        .update({ status })
        .eq('course_id', req.params.id)
        .select()
        .single();

      if (error) throw error;
      res.json(data);
    } catch (error: any) {
      console.error('Status patch error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/v1/courses/:id/instructor", async (req, res) => {
    try {
      const { instructor_id, section } = req.body;
      const { data, error } = await supabaseAdmin
        .from('instructor_assignments')
        .insert({ 
          course_id: req.params.id, 
          instructor_id: instructor_id || null, 
          section, 
          semester: '2024-2025-1' 
        })
        .select()
        .single();

      if (error) throw error;
      res.json(data);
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
