-- ============================================
-- FIX ATTENDANCE HISTORY DISPLAY ISSUE
-- ============================================
-- This script will diagnose and fix the attendance history display
-- for Super Admin and Admin accounts
-- ============================================

-- STEP 1: Check if attendance table exists and its structure
-- ============================================
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns 
WHERE table_name = 'attendance'
ORDER BY ordinal_position;

-- STEP 2: Count existing attendance records
-- ============================================
SELECT 
  COUNT(*) as total_attendance_records,
  COUNT(DISTINCT employee_number) as unique_employees_with_attendance
FROM attendance;

-- STEP 3: Check if attendance table has the required columns
-- ============================================
-- The code expects these columns:
-- - id
-- - employee_number (TEXT or VARCHAR)
-- - attendance_date (DATE)
-- - check_in_time (TIME)
-- - check_out_time (TIME)
-- - attendance_status (TEXT)
-- - leave_request_id (UUID, nullable)

-- STEP 4: Create attendance table if it doesn't exist
-- ============================================
CREATE TABLE IF NOT EXISTS attendance (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number TEXT NOT NULL,
  admin_number TEXT, -- For admin attendance
  attendance_date DATE NOT NULL,
  check_in_time TIME,
  check_out_time TIME,
  attendance_status TEXT DEFAULT 'present' CHECK (attendance_status IN ('present', 'late', 'absent', 'paid_leave', 'PAID_LEAVE', 'ABSENT')),
  leave_request_id UUID REFERENCES leave_requests(id) ON DELETE SET NULL,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_number, attendance_date)
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_attendance_employee_number ON attendance(employee_number);
CREATE INDEX IF NOT EXISTS idx_attendance_admin_number ON attendance(admin_number);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance(attendance_date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance(attendance_status);
CREATE INDEX IF NOT EXISTS idx_attendance_leave_request_id ON attendance(leave_request_id);

-- STEP 5: Add leave_request_id column if it doesn't exist
-- ============================================
ALTER TABLE attendance 
ADD COLUMN IF NOT EXISTS leave_request_id UUID REFERENCES leave_requests(id) ON DELETE SET NULL;

-- STEP 6: Check RLS policies on attendance table
-- ============================================
-- Ensure Super Admin and Admin can read attendance records
-- Drop existing policies if any
DROP POLICY IF EXISTS "Allow authenticated users to read attendance" ON attendance;
DROP POLICY IF EXISTS "Allow authenticated users to insert attendance" ON attendance;
DROP POLICY IF EXISTS "Allow authenticated users to update attendance" ON attendance;

-- Disable RLS temporarily for testing (ENABLE IT BACK IN PRODUCTION!)
ALTER TABLE attendance DISABLE ROW LEVEL SECURITY;

-- OR create permissive policies (recommended for production):
-- ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;
-- 
-- CREATE POLICY "Allow all authenticated users to read attendance"
-- ON attendance FOR SELECT
-- TO authenticated
-- USING (true);
--
-- CREATE POLICY "Allow system to insert attendance"
-- ON attendance FOR INSERT
-- TO authenticated
-- WITH CHECK (true);
--
-- CREATE POLICY "Allow system to update attendance"
-- ON attendance FOR UPDATE
-- TO authenticated
-- USING (true);

-- STEP 7: Sample data insertion for testing (OPTIONAL)
-- ============================================
-- Uncomment the following to add sample attendance records for testing

-- INSERT INTO attendance (
--   employee_number,
--   attendance_date,
--   check_in_time,
--   check_out_time,
--   attendance_status
-- ) VALUES
--   ('EMP-1001', CURRENT_DATE, '08:30:00', '17:00:00', 'present'),
--   ('EMP-1001', CURRENT_DATE - INTERVAL '1 day', '08:00:00', '17:00:00', 'present'),
--   ('EMP-1001', CURRENT_DATE - INTERVAL '2 days', '09:15:00', '17:00:00', 'late'),
--   ('EMP-1001', CURRENT_DATE - INTERVAL '3 days', '08:30:00', '17:00:00', 'present'),
--   ('EMP-1001', CURRENT_DATE - INTERVAL '4 days', NULL, NULL, 'absent'),
--   ('EMP-1001', CURRENT_DATE - INTERVAL '5 days', '08:00:00', '17:00:00', 'paid_leave'),
--   ('EMP-1002', CURRENT_DATE, '08:00:00', '17:00:00', 'present'),
--   ('EMP-1002', CURRENT_DATE - INTERVAL '1 day', '08:30:00', '17:00:00', 'present')
-- ON CONFLICT (employee_number, attendance_date) DO NOTHING;

-- STEP 8: Verify attendance records are now queryable
-- ============================================
SELECT 
  employee_number,
  attendance_date,
  check_in_time,
  check_out_time,
  attendance_status,
  leave_request_id
FROM attendance
ORDER BY attendance_date DESC
LIMIT 20;

-- STEP 9: Check for employees with attendance
-- ============================================
SELECT 
  e.employee_number,
  e.full_name,
  COUNT(a.id) as attendance_count
FROM employees e
LEFT JOIN attendance a ON a.employee_number = e.employee_number
GROUP BY e.employee_number, e.full_name
ORDER BY attendance_count DESC
LIMIT 20;

-- ============================================
-- TROUBLESHOOTING GUIDE
-- ============================================
/*
If attendance history is still not showing:

1. CHECK TABLE EXISTS:
   Run: SELECT * FROM attendance LIMIT 1;
   If error "relation does not exist", run the CREATE TABLE statement above.

2. CHECK DATA EXISTS:
   Run: SELECT COUNT(*) FROM attendance;
   If 0, no attendance records exist. Users need to check in via Kiosk Mode.

3. CHECK RLS POLICIES:
   Run: SELECT * FROM pg_policies WHERE tablename = 'attendance';
   If blocking, disable RLS with: ALTER TABLE attendance DISABLE ROW LEVEL SECURITY;

4. CHECK COLUMN NAMES:
   The code expects: employee_number, attendance_date, check_in_time, check_out_time, attendance_status
   Run: \d attendance
   Or the SELECT from information_schema.columns above

5. CHECK EMPLOYEE_NUMBER FORMAT:
   Run: SELECT DISTINCT employee_number FROM attendance;
   It should match the format in employees table (e.g., 'EMP-1001')

6. CHECK JOIN WITH LEAVE_REQUESTS:
   If the join fails, run:
   ALTER TABLE attendance ADD COLUMN IF NOT EXISTS leave_request_id UUID REFERENCES leave_requests(id) ON DELETE SET NULL;

7. TEST DIRECT QUERY:
   SELECT 
     a.*,
     lr.leave_type,
     lr.reason
   FROM attendance a
   LEFT JOIN leave_requests lr ON lr.id = a.leave_request_id
   WHERE a.employee_number = 'EMP-1001'
   ORDER BY a.attendance_date DESC
   LIMIT 10;
*/

-- ============================================
-- EXPECTED RESULT
-- ============================================
-- After running this script:
-- 1. Attendance table will exist with correct structure
-- 2. RLS will be disabled (or permissive policies created)
-- 3. Indexes will be optimized for querying
-- 4. You can verify data with the SELECT statements above
-- 5. The attendance history should now display in both Super Admin and Admin portals
-- ============================================
