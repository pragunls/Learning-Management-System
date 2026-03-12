/* eslint-env node */
import { createClient } from '@supabase/supabase-js';
import dotenv from 'dotenv';

// Load environment variables from the project's `.env.secret` file.
// This must run before we access process.env.
// Ensure env values from the file override any existing values so we get
// the intended credentials during local development.
dotenv.config({ path: '.env.secret' });

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_KEY;

if (!supabaseUrl) {
	throw new Error('SUPABASE_URL is required in environment (check .env.secret)');
}
if (!supabaseKey) {
	throw new Error('SUPABASE_KEY is required in environment (check .env.secret)');
}

export const supabase = createClient(supabaseUrl, supabaseKey);
