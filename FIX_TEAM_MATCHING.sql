-- ============================================
-- FIX TEAM MATCHING FOR LEAVE REQUESTS
-- ============================================
-- This SQL fixes the team assignment issue so admins can see their team's leave requests

-- Step 1: Check current employee team assignments
-- Run this to see which employees don't have team_id assigned
SELECT 
  employee_number,
  full_name,
  position,
  team_id,
  CASE 
    WHEN team_id IS NULL THEN '❌ NO TEAM ASSIGNED'
    ELSE '✅ Has Team'
  END as status
FROM employees
ORDER BY team_id NULLS FIRST;

-- Step 2: Check what teams exist
SELECT id, name FROM teams ORDER BY id;

-- Step 3: Assign team_id to employees based on their team name (if you have a 'team' column)
-- If you have a 'team' text column in employees table, run this:
-- UPDATE employees SET team_id = 1 WHERE LOWER(team) LIKE '%messaging%';
-- UPDATE employees SET team_id = 2 WHERE LOWER(team) LIKE '%production%';
-- UPDATE employees SET team_id = 3 WHERE LOWER(team) LIKE '%creator%';

-- Step 4: Manual assignment for specific employees
-- Replace 'EMP-XXXX' with actual employee numbers
-- UPDATE employees SET team_id = 1 WHERE employee_number = 'EMP-1051'; -- Messaging
-- UPDATE employees SET team_id = 2 WHERE employee_number = 'EMP-XXXX'; -- Production
-- UPDATE employees SET team_id = 3 WHERE employee_number = 'EMP-XXXX'; -- Creator

-- Step 5: Verify leave requests with employee team info
SELECT 
  lr.id as leave_request_id,
  lr.employee_number,
  e.full_name,
  e.team_id,
  t.name as team_name,
  lr.leave_type,
  lr.status,
  lr.created_at
FROM leave_requests lr
LEFT JOIN employees e ON lr.employee_number = e.employee_number
LEFT JOIN teams t ON e.team_id = t.id
ORDER BY lr.created_at DESC;

-- Step 6: Check which admins manage which teams
SELECT 
  employee_number,
  full_name,
  email,
  position,
  team,
  team_id
FROM employees 
WHERE role = 'admin' OR position LIKE '%Admin%' OR position LIKE '%Leader%'
ORDER BY team_id;
