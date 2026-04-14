-- ============================================
-- MNEMOSYNE QR ATTENDANCE SYSTEM
-- Complete Database Setup Script
-- ============================================
-- Execute this entire script in Supabase SQL Editor
-- Copy and paste everything below, then click RUN
-- ============================================

-- ============================================
-- 1. CREATE TEAMS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default teams
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical teams'),
  ('Design', 'Product design and UX teams'),
  ('Marketing', 'Marketing and communications teams'),
  ('Human Resources', 'HR and people operations')
ON CONFLICT (name) DO NOTHING;

-- ============================================
-- 2. CREATE EMPLOYEES TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number VARCHAR(50) NOT NULL UNIQUE,
  qr_token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(50),
  birthday DATE,
  position VARCHAR(255) NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for employees table
CREATE INDEX IF NOT EXISTS idx_employees_employee_number ON employees(employee_number);
CREATE INDEX IF NOT EXISTS idx_employees_qr_token ON employees(qr_token);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_team_id ON employees(team_id);

-- ============================================
-- 3. CREATE ADMINS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_number VARCHAR(50) NOT NULL UNIQUE,
  username VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(50),
  department VARCHAR(255),
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'super-admin')),
  access_level VARCHAR(50) NOT NULL CHECK (access_level IN ('standard', 'full')),
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for admins table
CREATE INDEX IF NOT EXISTS idx_admins_admin_number ON admins(admin_number);
CREATE INDEX IF NOT EXISTS idx_admins_username ON admins(username);
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);

-- Insert default Super Admin account
INSERT INTO admins (
  admin_number, 
  username, 
  full_name, 
  email, 
  phone_number, 
  department, 
  role, 
  access_level, 
  password_hash, 
  status
) VALUES (
  'ADM-001',
  'admin.super',
  'Super Admin',
  'super.admin@mnemosyne.com',
  '+1 234 567 9999',
  'Management',
  'super-admin',
  'full',
  'SuperAdmin123!',
  'active'
)
ON CONFLICT (username) DO NOTHING;

-- ============================================
-- 4. CREATE ATTENDANCE RECORDS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_in TIMESTAMP WITH TIME ZONE,
  time_out TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'present',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, date)
);

-- Create indexes for attendance_records table
CREATE INDEX IF NOT EXISTS idx_attendance_employee_id ON attendance_records(employee_id);
CREATE INDEX IF NOT EXISTS idx_attendance_date ON attendance_records(date);
CREATE INDEX IF NOT EXISTS idx_attendance_status ON attendance_records(status);

-- ============================================
-- 5. CREATE LEAVE REQUESTS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  leave_type VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES admins(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  review_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for leave_requests table
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_id ON leave_requests(employee_id);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON leave_requests(start_date, end_date);

-- ============================================
-- 6. CREATE ACTIVITY LOGS TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type VARCHAR(100) NOT NULL,
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  admin_id UUID REFERENCES admins(id) ON DELETE SET NULL,
  details JSONB,
  performed_by VARCHAR(255),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for activity_logs table
CREATE INDEX IF NOT EXISTS idx_activity_logs_action_type ON activity_logs(action_type);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp);
CREATE INDEX IF NOT EXISTS idx_activity_logs_employee_id ON activity_logs(employee_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_admin_id ON activity_logs(admin_id);

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================
-- Note: Policies need to be configured based on your auth setup
-- For now, we'll enable RLS but allow all operations
-- You should configure proper policies in production

ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Temporary policies to allow all operations (DEVELOPMENT ONLY)
-- REPLACE THESE WITH PROPER POLICIES IN PRODUCTION

CREATE POLICY "Allow all on teams" ON teams FOR ALL USING (true);
CREATE POLICY "Allow all on employees" ON employees FOR ALL USING (true);
CREATE POLICY "Allow all on admins" ON admins FOR ALL USING (true);
CREATE POLICY "Allow all on attendance_records" ON attendance_records FOR ALL USING (true);
CREATE POLICY "Allow all on leave_requests" ON leave_requests FOR ALL USING (true);
CREATE POLICY "Allow all on activity_logs" ON activity_logs FOR ALL USING (true);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these to verify everything was created successfully

-- Check all tables exist
SELECT 
  tablename 
FROM 
  pg_tables 
WHERE 
  schemaname = 'public' 
  AND tablename IN ('teams', 'employees', 'admins', 'attendance_records', 'leave_requests', 'activity_logs')
ORDER BY 
  tablename;

-- Check teams were inserted
SELECT * FROM teams;

-- Check Super Admin was created
SELECT admin_number, username, full_name, role, access_level, status FROM admins;

-- ============================================
-- SETUP COMPLETE!
-- ============================================
-- Next steps:
-- 1. Create Storage Bucket named 'avatars' (Public)
--    Go to Storage section in Supabase Dashboard:
--    - Click "Create a new bucket"
--    - Name: avatars
--    - Public bucket: YES (checked)
--    - Click "Create bucket"
--    - Click on the bucket → Policies → New Policy
--    - Select "Allow all operations" template
--    - Click "Review" → "Save policy"
--
-- 2. Restart your development server
-- 3. Register a test employee
-- 4. Check this dashboard to see the data!
-- ============================================