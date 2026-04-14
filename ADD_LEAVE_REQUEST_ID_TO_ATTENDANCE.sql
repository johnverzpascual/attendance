-- ============================================
-- ADD LEAVE_REQUEST_ID TO ATTENDANCE TABLE
-- ============================================
-- This migration adds a leave_request_id column to link
-- attendance records with their corresponding leave requests

-- Add leave_request_id column to attendance table
ALTER TABLE attendance 
ADD COLUMN IF NOT EXISTS leave_request_id UUID REFERENCES leave_requests(id) ON DELETE SET NULL;

-- Add comment to explain the column
COMMENT ON COLUMN attendance.leave_request_id IS 'Links PAID_LEAVE and ABSENT attendance records to their original leave request';

-- Create an index for faster queries
CREATE INDEX IF NOT EXISTS idx_attendance_leave_request_id ON attendance(leave_request_id);

-- Verify the column was added
SELECT column_name, data_type, column_default 
FROM information_schema.columns 
WHERE table_name = 'attendance' AND column_name = 'leave_request_id';

-- ============================================
-- MIGRATION COMPLETE ✅
-- ============================================
-- The attendance table now has a leave_request_id field
-- This will allow admins to see which leave request created each PAID_LEAVE record
