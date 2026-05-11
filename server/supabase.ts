import { createClient } from '@supabase/supabase-js';

const supabaseUrl = process.env.SUPABASE_URL || '';
const supabaseServiceKey = process.env.SUPABASE_SERVICE_KEY || ''; // Should be a service_role key for backend

export const supabaseServer = createClient(supabaseUrl, supabaseServiceKey);
