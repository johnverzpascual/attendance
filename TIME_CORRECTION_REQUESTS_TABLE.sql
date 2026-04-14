-- ============================================
-- TIME CORRECTION REQUESTS TABLE SETUP
-- ============================================
-- Execute this script in Supabase SQL Editor
-- ============================================

-- Create time_correction_requests table
CREATE TABLE IF NOT EXISTS time_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255) NOT NULL,
  team_name VARCHAR(255),
  admin_number VARCHAR(50),
  correction_date DATE NOT NULL,
  correction_time TIME NOT NULL,
  correction_type VARCHAR(20) NOT NULL CHECK (correction_type IN ('Time In', 'Time Out')),
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by VARCHAR(50),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_time_correction_employee_number ON time_correction_requests(employee_number);
CREATE INDEX IF NOT EXISTS idx_time_correction_admin_number ON time_correction_requests(admin_number);
CREATE INDEX IF NOT EXISTS idx_time_correction_team_name ON time_correction_requests(team_name);
CREATE INDEX IF NOT EXISTS idx_time_correction_status ON time_correction_requests(status);
CREATE INDEX IF NOT EXISTS idx_time_correction_date ON time_correction_requests(correction_date);

-- Enable Row Level Security
ALTER TABLE time_correction_requests ENABLE ROW LEVEL SECURITY;

-- Allow all operations (for development)
-- Replace with proper policies in production
CREATE POLICY "Allow all on time_correction_requests" 
  ON time_correction_requests 
  FOR ALL 
  USING (true);

-- Add comments for documentation
COMMENT ON TABLE time_correction_requests IS 'Stores employee requests to correct forgotten time in/out records';
COMMENT ON COLUMN time_correction_requests.employee_number IS 'Reference to the employee who submitted the request';
COMMENT ON COLUMN time_correction_requests.admin_number IS 'Reference to the admin team leader who will review';
COMMENT ON COLUMN time_correction_requests.correction_type IS 'Whether correcting Time In or Time Out';
COMMENT ON COLUMN time_correction_requests.status IS 'Current status: pending, approved, or rejected';
COMMENT ON COLUMN time_correction_requests.rejection_reason IS 'Admin explanation if request is rejected';

-- Verification query
SELECT 
  'time_correction_requests table created successfully' as message,
  COUNT(*) as initial_record_count
FROM 
  time_correction_requests;
