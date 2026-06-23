const path = require('path');
global.WebSocket = require('ws');
const { createClient } = require('@supabase/supabase-js');

// Load .env from backend directory
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.error('ERROR: Supabase URL and key must be set in .env file');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey, { auth: { persistSession: false } });

const serverSecretKey =
  process.env.SUPABASE_SERVICE_KEY ||
  process.env.SUPABASE_SECRET_KEY ||
  process.env.SUPABASE_SERVICE_ROLE_KEY;

const supabaseAdmin = serverSecretKey
  ? createClient(supabaseUrl, serverSecretKey, { auth: { persistSession: false } })
  : supabase;

module.exports = { supabase, supabaseAdmin };
