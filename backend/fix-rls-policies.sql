-- Fix RLS Policies for Custom Authentication
-- Run this in your Supabase SQL Editor

-- Drop existing restrictive policies
DROP POLICY IF EXISTS "Users can view own data" ON users;
DROP POLICY IF EXISTS "Users can update own data" ON users;
DROP POLICY IF EXISTS "Users can view own email configs" ON email_configurations;
DROP POLICY IF EXISTS "Users can insert own email configs" ON email_configurations;
DROP POLICY IF EXISTS "Users can update own email configs" ON email_configurations;
DROP POLICY IF EXISTS "Users can delete own email configs" ON email_configurations;
DROP POLICY IF EXISTS "Users can view own rate limits" ON rate_limits;
DROP POLICY IF EXISTS "Users can update own rate limits" ON rate_limits;

-- Create permissive policies for development
-- Note: In production, you should implement proper authentication checks

-- Users table policies
CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);

-- Email configurations table policies  
CREATE POLICY "Allow all operations on email_configurations" ON email_configurations FOR ALL USING (true);

-- Rate limits table policies
CREATE POLICY "Allow all operations on rate_limits" ON rate_limits FOR ALL USING (true);

-- Campaigns table policies (if exists)
CREATE POLICY "Allow all operations on campaigns" ON campaigns FOR ALL USING (true);

-- Email logs table policies (if exists)
CREATE POLICY "Allow all operations on email_logs" ON email_logs FOR ALL USING (true);

-- Verify policies are created
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
FROM pg_policies 
WHERE schemaname = 'public' 
AND tablename IN ('users', 'email_configurations', 'rate_limits', 'campaigns', 'email_logs')
ORDER BY tablename, policyname;
