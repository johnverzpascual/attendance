-- ============================================
-- ADD LEAVE BALANCE COLUMN TO EMPLOYEES TABLE
-- ============================================
-- This migration adds a leave_balance column to track
-- each employee's remaining paid leave days (default: 12 days per year)

-- Add leave_balance column to employees table
ALTER TABLE employees 
ADD COLUMN IF NOT EXISTS leave_balance INTEGER DEFAULT 12;

-- Add comment to explain the column
COMMENT ON COLUMN employees.leave_balance IS 'Number of paid leave days remaining for the employee (default: 12 days per year)';

-- Update existing employees to have 12 days leave balance if NULL
UPDATE employees 
SET leave_balance = 12 
WHERE leave_balance IS NULL;

-- Optional: Create an index for faster queries
CREATE INDEX IF NOT EXISTS idx_employees_leave_balance ON employees(leave_balance);

-- Verify the column was added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'employees' AND column_name = 'leave_balance';

-- ============================================
-- MIGRATION COMPLETE ✅
-- ============================================
-- All employees now have a leave_balance field (default: 12 days)
-- The balance will be automatically deducted when leave is approved
