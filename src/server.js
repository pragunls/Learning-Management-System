import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://iovahfnpphcxgwrngxvy.supabase.co";
const supabaseKey = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImlvdmFoZm5wcGhjeGd3cm5neHZ5Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTgwNDQ3NDgsImV4cCI6MjA3MzYyMDc0OH0.FoiJCR-t2JBRLdPIesdL133bpepAv6x5dPCQQtJ-ITA";

if (!supabaseUrl || !supabaseKey) {
  throw new Error("Missing Supabase environment variables");
}

export const supabase = createClient(supabaseUrl, supabaseKey);
