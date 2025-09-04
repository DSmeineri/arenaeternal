import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://opipaopqwfldztubbyrc.supabase.co';
const supabaseAnonKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im9waXBhb3Bxd2ZsZHp0dWJieXJjIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTMwOTUwMTQsImV4cCI6MjA2ODY3MTAxNH0.Vi2OyPCgyDLJXke2A_NwoNzVdHVWmr6RvwzxMV0l3N0';

export const supabase = createClient(supabaseUrl, supabaseAnonKey);