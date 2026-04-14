-- ============================================
-- DIAGNOSTIC SCRIPT
-- Quick Check for Super Admin Setup
-- ============================================
-- Run this in Supabase SQL Editor to verify
-- your super admin setup is correct
-- ============================================

-- 1. Check if super_admin table exists
SELECT 
  'super_admin table' AS check_name,
  CASE 
    WHEN EXISTS (
      SELECT FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename = 'super_admin'
    ) 
    THEN '✅ EXISTS' 
    ELSE '❌ NOT FOUND - Run ADD_SUPER_ADMIN_TABLE.sql'
  END AS status;

-- 2. Check if RLS is enabled
SELECT 
  'RLS on super_admin' AS check_name,
  CASE 
    WHEN EXISTS (
      SELECT FROM pg_tables 
      WHERE schemaname = 'public' 
      AND tablename = 'super_admin'
      AND rowsecurity = true
    ) 
    THEN '✅ ENABLED' 
    ELSE '❌ DISABLED - Run ALTER TABLE super_admin ENABLE ROW LEVEL SECURITY;'
  END AS status;

-- 3. Check if policy exists
SELECT 
  'RLS Policy' AS check_name,
  CASE 
    WHEN EXISTS (
      SELECT FROM pg_policies 
      WHERE tablename = 'super_admin'
    ) 
    THEN '✅ CONFIGURED' 
    ELSE '❌ MISSING - Run CREATE POLICY command from migration script'
  END AS status;

-- 4. Check if default super admin exists
SELECT 
  'Default Super Admin (SA-001)' AS check_name,
  CASE 
    WHEN EXISTS (
      SELECT FROM super_admin 
      WHERE admin_number = 'SA-001'
    ) 
    THEN '✅ EXISTS' 
    ELSE '❌ NOT FOUND - Run INSERT command from migration script'
  END AS status;

-- 5. Show all super admins (if table exists)
SELECT 
  '-------- SUPER ADMINS --------' AS divider;

SELECT 
  admin_number,
  username,
  full_name,
  email,
  role,
  access_level,
  status,
  created_at
FROM 
  super_admin
ORDER BY 
  created_at DESC;

-- 6. Show indexes
SELECT 
  '-------- INDEXES --------' AS divider;

SELECT 
  indexname,
  indexdef
FROM 
  pg_indexes
WHERE 
  tablename = 'super_admin';

-- ============================================
-- INTERPRETATION OF RESULTS
-- ============================================
-- All checks should show ✅ 
-- If any show ❌, follow the instructions provided
-- ============================================
