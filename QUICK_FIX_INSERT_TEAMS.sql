-- ============================================
-- QUICK FIX: Insert Required Teams
-- ============================================
-- Run this in Supabase SQL Editor to add the required teams
-- This will fix the "Team not found in database" error
-- ============================================

-- Insert the default teams used by the registration form
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical teams'),
  ('Design', 'Product design and UX teams'),
  ('Marketing', 'Marketing and communications teams'),
  ('Human Resources', 'HR and people operations')
ON CONFLICT (name) DO NOTHING;

-- Verify teams were inserted
SELECT * FROM teams ORDER BY name;

-- ============================================
-- Expected Result:
-- You should see 4 teams listed:
-- 1. Design
-- 2. Engineering
-- 3. Human Resources
-- 4. Marketing
-- ============================================
