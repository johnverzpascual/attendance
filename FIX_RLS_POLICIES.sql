-- =====================================================
-- FIX ROW LEVEL SECURITY POLICIES
-- =====================================================
-- This script disables RLS or creates permissive policies
-- Run this in Supabase SQL Editor if employees aren't saving
-- =====================================================

-- OPTION 1: Disable RLS (Quick Fix for Development)
-- WARNING: This makes your tables publicly accessible
-- Only use this for development/testing!

ALTER TABLE teams DISABLE ROW LEVEL SECURITY;
ALTER TABLE employees DISABLE ROW LEVEL SECURITY;
ALTER TABLE admins DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE schedules DISABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;

-- =====================================================
-- OPTION 2: Create Permissive Policies (Better for Production)
-- Comment out OPTION 1 above and use this instead
-- =====================================================

-- First, drop existing policies if they exist
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON teams;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON employees;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON admins;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON attendance_records;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON schedules;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON leave_requests;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON activity_logs;
-- DROP POLICY IF EXISTS "Allow all operations for authenticated users" ON notifications;

-- Then enable RLS
-- ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE schedules ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
-- ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Create new permissive policies
-- CREATE POLICY "Enable all for service role" ON teams FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON employees FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON admins FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON attendance_records FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON schedules FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON leave_requests FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON activity_logs FOR ALL USING (true) WITH CHECK (true);
-- CREATE POLICY "Enable all for service role" ON notifications FOR ALL USING (true) WITH CHECK (true);

-- =====================================================
-- COMPLETION
-- =====================================================

SELECT 'RLS DISABLED - Employees should now save successfully!' AS status;
