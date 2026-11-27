const { createClient } = require('@supabase/supabase-js');
require('dotenv').config();

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseSecretKey = process.env.SUPABASE_SECRET_KEY;

if (!supabaseUrl || !supabaseSecretKey) {
  throw new Error(
    'Missing SUPABASE_URL or SUPABASE_SECRET_KEY. Copy backend/.env.example to backend/.env and fill in your project values.'
  );
}

const supabase = createClient(supabaseUrl, supabaseSecretKey, {
  auth: {
    persistSession: false,
    autoRefreshToken: false,
    detectSessionInUrl: false,
  },
});

function mapSupabaseError(error, fallbackMessage = 'Database request failed') {
  if (!error) return null;

  const message = error.message || fallbackMessage;
  const err = new Error(message);
  err.statusCode = 500;
  err.code = error.code;

  if (error.code === '23505') {
    err.statusCode = 409;
    if (/email/i.test(message)) {
      err.message = 'Email already exists';
    } else if (/department_name/i.test(message)) {
      err.message = 'Department name already exists';
    } else {
      err.message = 'Duplicate record';
    }
  } else if (error.code === '23503') {
    err.statusCode = 400;
    err.message = 'Related record not found';
  } else if (error.code === 'PGRST116') {
    err.statusCode = 404;
    err.message = 'Record not found';
  }

  return err;
}

module.exports = { supabase, mapSupabaseError };
