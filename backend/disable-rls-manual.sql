-- Disable Row Level Security for Development
-- Run this in your Supabase SQL Editor

-- Disable RLS on all tables
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE email_configurations DISABLE ROW LEVEL SECURITY;
ALTER TABLE rate_limits DISABLE ROW LEVEL SECURITY;
ALTER TABLE campaigns DISABLE ROW LEVEL SECURITY;
ALTER TABLE email_logs DISABLE ROW LEVEL SECURITY;

-- Verify RLS is disabled
SELECT schemaname, tablename, rowsecurity 
FROM pg_tables 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'email_configurations', 'rate_limits', 'campaigns', 'email_logs');

-- Test insert to verify it works
INSERT INTO users (id, email, name, grade, interests)
VALUES (gen_random_uuid(), 'test@example.com', 'Test User', 'College Senior', ARRAY['Computer Science', 'AI'])
ON CONFLICT (email) DO NOTHING;

-- Show the inserted user
SELECT * FROM users WHERE email = 'test@example.com';
