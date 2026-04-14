-- ==========================================
-- INITIALIZE LEAVE BALANCES FOR ALL EMPLOYEES
-- ==========================================
-- This migration sets leave_balance to 12 days for all employees
-- who currently have NULL or 0 leave balance.
--
-- Run this ONCE after adding the leave_balance column.
--
-- Purpose:
-- - Fix the "Insufficient leave balance" error
-- - Set default 12 days paid leave for all employees
-- - Initialize new employees with proper balance
--
-- Usage:
-- 1. Go to Supabase Dashboard → SQL Editor
-- 2. Paste this entire SQL script
-- 3. Click "Run" button
-- 4. Verify success message
--
-- ==========================================

-- Update all employees with NULL leave balance
UPDATE employees
SET leave_balance = 12
WHERE leave_balance IS NULL;

-- Update all employees with 0 leave balance
UPDATE employees
SET leave_balance = 12
WHERE leave_balance = 0;

-- Show results
SELECT 
  COUNT(*) as total_employees,
  COUNT(CASE WHEN leave_balance = 12 THEN 1 END) as employees_with_12_days,
  COUNT(CASE WHEN leave_balance IS NULL THEN 1 END) as employees_with_null,
  COUNT(CASE WHEN leave_balance = 0 THEN 1 END) as employees_with_zero
FROM employees;

-- ==========================================
-- Expected Output:
-- All employees should now have leave_balance set to 12 days
-- The "employees_with_null" and "employees_with_zero" should be 0
-- ==========================================
