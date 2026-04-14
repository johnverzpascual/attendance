-- ============================================
-- ADD FOREIGN KEY RELATIONSHIP FOR LEAVE REQUESTS
-- ============================================
-- This creates the proper relationship between leave_requests and employees

-- First, ensure the leave_balance column exists
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS leave_balance INTEGER DEFAULT 12;

-- Update existing employees to have 12 days leave balance if NULL
UPDATE employees 
SET leave_balance = 12 
WHERE leave_balance IS NULL;

-- Add foreign key constraint from leave_requests to employees
-- This allows Supabase to understand the relationship for joins
ALTER TABLE leave_requests
DROP CONSTRAINT IF EXISTS leave_requests_employee_number_fkey;

ALTER TABLE leave_requests
ADD CONSTRAINT leave_requests_employee_number_fkey
FOREIGN KEY (employee_number)
REFERENCES employees(employee_number)
ON DELETE CASCADE;

-- Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_number 
ON leave_requests(employee_number);

CREATE INDEX IF NOT EXISTS idx_employees_leave_balance 
ON employees(leave_balance);

-- Verify the foreign key was created
SELECT
    tc.table_name, 
    kcu.column_name, 
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name 
FROM information_schema.table_constraints AS tc 
JOIN information_schema.key_column_usage AS kcu
  ON tc.constraint_name = kcu.constraint_name
  AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
  ON ccu.constraint_name = tc.constraint_name
  AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY' 
  AND tc.table_name='leave_requests';

-- ============================================
-- AFTER RUNNING THIS SQL:
-- ============================================
-- 1. Go to Supabase Dashboard
-- 2. Settings → API
-- 3. Click "Reload schema cache" button ⚠️ IMPORTANT!
-- 4. Wait 5-10 seconds
-- 5. Try approving a leave request again
-- ============================================
