import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import 'dotenv/config';
import { Pool } from 'pg';
import { supabaseAdmin } from "./server/supabase";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

async function runMigration() {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.warn('DATABASE_URL not found, skipping migration');
    return;
  }

  if (connectionString.startsWith('https')) {
    console.warn('DATABASE_URL appears to be a Supabase API URL, not a Postgres connection string. Skipping manual migration.');
    return;
  }
  
  const poolConfig: any = { 
    connectionString,
    connectionTimeoutMillis: 5000, // 5 second timeout for migration
  };
  
  // Supabase and many cloud providers require SSL
  if (connectionString.includes('supabase.co') || connectionString.includes('database.azure.com') || connectionString.includes('amazonaws.com') || connectionString.includes('pooler.supabase.com')) {
    poolConfig.ssl = { rejectUnauthorized: false };
  }

  const pool = new Pool(poolConfig);
  try {
    console.log('Running manual schema migration...');
    
    // 1. Ensure instructor_assignments table exists and has correct columns
    // We do this individually to handle cases where some parts fail but others are needed
    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.instructors (
          instructor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          instructor_name TEXT NOT NULL,
          email TEXT UNIQUE NOT NULL,
          department TEXT
        );
      `);
      console.log('Instructors table verified');
    } catch (e: any) { console.warn('Instructors table verification warning:', e.message); }

    try {
      await pool.query(`
        CREATE TABLE IF NOT EXISTS public.instructor_assignments (
          assignment_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
          course_id UUID NOT NULL REFERENCES public.courses(course_id) ON DELETE CASCADE,
          instructor_id UUID REFERENCES public.instructors(instructor_id) ON DELETE SET NULL,
          section TEXT NOT NULL,
          schedule TEXT,
          room TEXT,
          capacity INTEGER DEFAULT 40,
          semester TEXT NOT NULL
        );
      `);
      console.log('Instructor assignments table verified');
    } catch (e: any) { console.warn('Instructor assignments table verification warning:', e.message); }

    // Alter instructor_assignments to make instructor_id nullable and add capacity (in case table already existed)
    try {
      await pool.query('ALTER TABLE IF EXISTS public.instructor_assignments ALTER COLUMN instructor_id DROP NOT NULL;');
      await pool.query('ALTER TABLE IF EXISTS public.instructor_assignments ADD COLUMN IF NOT EXISTS capacity INTEGER DEFAULT 40;');
      console.log('Instructor assignments columns altered');
    } catch (e: any) { console.warn('Instructor assignments column alteration warning:', e.message); }
    
    // Alter audit_logs to make course_id nullable
    try {
      await pool.query('ALTER TABLE IF EXISTS public.audit_logs ALTER COLUMN course_id DROP NOT NULL;');
      console.log('Audit logs course_id made nullable');
    } catch (e: any) { console.warn('Audit logs alteration warning:', e.message); }
    
    // Check if user_id is UUID or TEXT and convert properly
    try {
      const res = await pool.query("SELECT data_type FROM information_schema.columns WHERE table_name = 'audit_logs' AND column_name = 'user_id';");
      if (res.rows.length > 0 && res.rows[0].data_type !== 'text') {
         console.log('Converting audit_logs.user_id to TEXT...');
         await pool.query('ALTER TABLE IF EXISTS public.audit_logs ALTER COLUMN user_id TYPE TEXT USING user_id::text;');
      }
    } catch (e: any) { console.warn('Audit logs user_id conversion warning:', e.message); }
    
    // Try to reload PostgREST schema cache
    try {
      await pool.query("NOTIFY pgrst, 'reload schema';");
      console.log('PostgREST schema reload notified');
    } catch (e) {
      console.warn('Failed to notify PostgREST schema reload, this is often expected if permissions are restricted');
    }
    
    console.log('Manual migration completed.');
  } catch (err: any) {
    console.error('Manual migration failed (likely connection timeout):', err.message);
    console.info('Please ensure your DATABASE_URL is a valid PostgreSQL connection string and port 5432 is accessible.');
  } finally {
    await pool.end();
  }
}

async function startServer() {
  // Run migration before starting server
  await runMigration();

  const app = express();
  const PORT = 3000;
  
  // Reuse pool for fallback queries with SSL support
  const poolConfig: any = { 
    connectionString: process.env.DATABASE_URL,
    connectionTimeoutMillis: 10000 
  };
  if (process.env.DATABASE_URL?.includes('supabase.co') || process.env.DATABASE_URL?.includes('pooler.supabase.com')) {
    poolConfig.ssl = { rejectUnauthorized: false };
  }
  const pool = new Pool(poolConfig);

  // Helper for audit logging
  const logAction = async (payload: {
    user_id: string;
    user_role: string;
    action: string;
    course_id?: string | null;
    changed_fields: any;
  }) => {
    try {
      const { error } = await supabaseAdmin.from('audit_logs').insert(payload);
      if (error) throw error;
    } catch (error: any) {
      console.warn('Supabase audit log failed, trying direct PG:', error.message);
      try {
        await pool.query(
          `INSERT INTO public.audit_logs (user_id, user_role, action, course_id, changed_fields) 
           VALUES ($1, $2, $3, $4, $5)`,
          [payload.user_id, payload.user_role, payload.action, payload.course_id || null, JSON.stringify(payload.changed_fields)]
        );
      } catch (pgErr: any) {
        console.error('Final audit log fallback failed:', pgErr.message);
      }
    }
  };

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
      let { data, error } = await supabaseAdmin
        .from('instructor_assignments')
        .select('*, course:courses(*), instructor:instructors(*)');

      if (error) {
        console.warn('Supabase sections fetch failed, trying PG fallback:', error.message);
        const pgRes = await pool.query(`
          SELECT 
            ia.*,
            to_jsonb(c.*) as course,
            to_jsonb(i.*) as instructor
          FROM public.instructor_assignments ia
          JOIN public.courses c ON ia.course_id = c.course_id
          LEFT JOIN public.instructors i ON ia.instructor_id = i.instructor_id
        `);
        data = pgRes.rows;
        error = null;
      }
      res.json(data || []);
    } catch (error: any) {
      console.error('Sections endpoint error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.post("/api/v1/sections", async (req, res) => {
    console.log('POST /api/v1/sections', req.body);
    let { course_id, section, capacity, schedule, room, semester, instructor_id } = req.body;
    
    // Normalize instructor_id: empty string should be null
    if (instructor_id === "") instructor_id = null;

    try {
      // Attempt with Supabase first
      let { data, error } = await supabaseAdmin
        .from('instructor_assignments')
        .insert({ 
          course_id, 
          section, 
          schedule, 
          room, 
          capacity: Number(capacity) || 40,
          semester,
          instructor_id: instructor_id
        })
        .select(`
          *,
          course:courses(*),
          instructor:instructors(*)
        `)
        .single();
      
      // Fallback to direct pg insert if Supabase fails (schema cache or constraint issues)
      if (error) {
        console.warn('Supabase section insert failed, attempting PG fallback. Error:', error.message);
        try {
          const pgRes = await pool.query(
            `INSERT INTO public.instructor_assignments (course_id, section, schedule, room, capacity, semester, instructor_id) 
             VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
            [course_id, section, schedule, room, Number(capacity) || 40, semester, instructor_id]
          );
          
          if (pgRes.rows.length > 0) {
            console.log('PG Fallback insert SUCCESSFUL');
            // Try to refetch with joins
            const { data: refetched, error: refetchError } = await supabaseAdmin
              .from('instructor_assignments')
              .select('*, course:courses(*), instructor:instructors(*)')
              .eq('assignment_id', pgRes.rows[0].assignment_id)
              .single();
            
            if (refetchError) {
              console.warn('Supabase refetch failed after successful PG insert, returning flat data');
              data = pgRes.rows[0];
            } else {
              data = refetched;
            }
            error = null;
          }
        } catch (pgErr: any) {
          console.error('PG Fallback insert also failed:', pgErr.message);
          // throw original error if fallback fails
        }
      }

      if (error) {
        console.error('Section insert error details:', JSON.stringify(error));
        throw error;
      }

      // Audit log
      logAction({
        user_id: 'SYSTEM',
        user_role: 'Registrar',
        action: 'CREATE_SECTION',
        course_id: course_id,
        changed_fields: { 
          new: data,
          request_body: req.body 
        }
      });

      res.status(201).json(data);
    } catch (error: any) {
      console.error('Section post error (Exception):', error.message || error);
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
        console.error('Instructor insert error:', error);
        throw error;
      }

      // Audit log
      logAction({
        user_id: 'SYSTEM',
        user_role: 'Registrar',
        action: 'CREATE_INSTRUCTOR',
        course_id: null,
        changed_fields: { new: data }
      });

      res.status(201).json(data);
    } catch (error: any) {
      console.error('Instructor post error:', error.message || error);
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
        console.error('Course insert error:', courseErr);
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
        console.error('Pricing insert error:', pricingErr);
      }

      res.status(201).json(course);

      // Audit log
      logAction({
        user_id: 'SYSTEM',
        user_role: 'Registrar',
        action: 'CREATE_COURSE',
        course_id: course.course_id,
        changed_fields: { new: course }
      });
    } catch (error: any) {
      console.error('Course create endpoint error:', error);
      res.status(400).json({ error: error.message });
    }
  });

  app.get("/api/v1/courses/catalog", async (req, res) => {
    console.log('GET /api/v1/courses/catalog');
    try {
      let { data: courses, error } = await supabaseAdmin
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
        console.warn('Supabase catalog fetch failed, trying PG fallback:', error.message);
        const pgRes = await pool.query(`
          SELECT 
            c.*,
            (SELECT json_agg(cp.*) FROM public.course_pricing cp WHERE cp.course_id = c.course_id) as course_pricing,
            (
              SELECT json_agg(
                json_build_object(
                  'id', p.id,
                  'course_id', p.course_id,
                  'required_course_id', p.required_course_id,
                  'requirement_type', p.requirement_type,
                  'required_course', (SELECT to_jsonb(rc.*) FROM public.courses rc WHERE rc.course_id = p.required_course_id)
                )
              ) 
              FROM public.prerequisites p 
              WHERE p.course_id = c.course_id
            ) as prerequisites
          FROM public.courses c
        `);
        courses = pgRes.rows;
        error = null;
      }
      
      const formattedCourses = (courses || []).map((course: any) => ({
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

      // Audit log
      logAction({
        user_id: 'SYSTEM',
        user_role: 'Registrar',
        action: 'UPDATE_STATUS',
        course_id: req.params.id,
        changed_fields: { status }
      });

      res.json(data);
    } catch (error: any) {
      console.error('Status patch error:', error);
      res.status(500).json({ error: error.message });
    }
  });

  app.patch("/api/v1/sections/:id/instructor", async (req, res) => {
    try {
      const { instructor_id } = req.body;
      const { data, error } = await supabaseAdmin
        .from('instructor_assignments')
        .update({ 
          instructor_id: instructor_id || null
        })
        .eq('assignment_id', req.params.id)
        .select()
        .single();

      if (error) throw error;

      // Audit log
      logAction({
        user_id: 'SYSTEM',
        user_role: 'Registrar',
        action: 'ASSIGN_INSTRUCTOR',
        course_id: data.course_id,
        changed_fields: { instructor_id: instructor_id || null }
      });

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
