-- SQL Setup for Higher Ed Portal

-- 1. Profiles Table
CREATE TABLE IF NOT EXISTS public.profiles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    email TEXT UNIQUE NOT NULL,
    full_name TEXT,
    role TEXT DEFAULT 'Registrar',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 2. Instructors Table
CREATE TABLE IF NOT EXISTS public.instructors (
    instructor_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    instructor_name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    department TEXT
);

-- 3. Courses Table
CREATE TABLE IF NOT EXISTS public.courses (
    course_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_code TEXT UNIQUE NOT NULL,
    course_name TEXT NOT NULL,
    course_type TEXT NOT NULL, -- e.g. Lecture, Lab
    units INTEGER NOT NULL DEFAULT 3,
    semester TEXT NOT NULL,
    classification TEXT NOT NULL DEFAULT 'General',
    status TEXT NOT NULL DEFAULT 'Draft',
    section_capacity INTEGER DEFAULT 40,
    enrolled_count INTEGER DEFAULT 0,
    room_requirement TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 4. Course Pricing Table
CREATE TABLE IF NOT EXISTS public.course_pricing (
    pricing_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.courses(course_id) ON DELETE CASCADE,
    base_fee DECIMAL(12, 2) NOT NULL DEFAULT 0,
    lab_fee DECIMAL(12, 2) DEFAULT 0,
    currency TEXT DEFAULT 'PHP'
);

-- 5. Prerequisites Table
CREATE TABLE IF NOT EXISTS public.prerequisites (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    course_id UUID NOT NULL REFERENCES public.courses(course_id) ON DELETE CASCADE,
    required_course_id UUID NOT NULL REFERENCES public.courses(course_id) ON DELETE CASCADE,
    requirement_type TEXT NOT NULL DEFAULT 'Hard Prerequisite'
);

-- 6. Instructor Assignments (Sections) Table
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

-- 7. Audit Logs Table
CREATE TABLE IF NOT EXISTS public.audit_logs (
    log_id SERIAL PRIMARY KEY,
    user_id TEXT NOT NULL, -- Changed from UUID to TEXT to allow 'SYSTEM'
    user_role TEXT NOT NULL,
    action TEXT NOT NULL,
    course_id UUID, -- Made NULLABLE for better synchronization
    changed_fields JSONB NOT NULL,
    ip_address TEXT,
    performed_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Note: In Supabase, make sure to enable RLS or use the Service Role key as currently implemented in server.ts
