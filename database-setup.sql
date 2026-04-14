-- ============================================
-- MNEMOSYNE ATTENDANCE SYSTEM - DATABASE SETUP
-- ============================================
-- This SQL script creates all necessary tables for the Mnemosyne system
-- Run this in your Supabase SQL Editor (https://supabase.com/dashboard)

-- ============================================
-- CREATE TABLES
-- ============================================

-- 1. Teams Table (if not exists)
CREATE TABLE IF NOT EXISTS teams (
  id BIGSERIAL PRIMARY KEY,
  name TEXT UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. Employees Table (if not exists)
CREATE TABLE IF NOT EXISTS employees (
  employee_number TEXT PRIMARY KEY,
  qr_token TEXT UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  birthday DATE,
  position TEXT NOT NULL,
  team_id BIGINT REFERENCES teams(id),
  join_date DATE,
  status TEXT DEFAULT 'active',
  profile_picture_url TEXT,
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Admins Table (if not exists)
CREATE TABLE IF NOT EXISTS admins (
  admin_number TEXT PRIMARY KEY,
  full_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  phone_number TEXT,
  position TEXT NOT NULL,
  team_id BIGINT REFERENCES teams(id),
  join_date DATE,
  status TEXT DEFAULT 'active',
  profile_picture_url TEXT,
  password_hash TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Attendance Records Table (if not exists)
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number TEXT REFERENCES employees(employee_number) ON DELETE CASCADE,
  action_type TEXT NOT NULL, -- 'IN' or 'OUT'
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  device_type TEXT DEFAULT 'qr_scanner',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 5. Leave Requests Table (if not exists)
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number TEXT REFERENCES employees(employee_number) ON DELETE CASCADE,
  leave_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending', -- 'pending', 'approved', 'rejected'
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 6. Schedules Table (NEW - currently missing)
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number TEXT REFERENCES employees(employee_number) ON DELETE CASCADE,
  date DATE NOT NULL,
  shift_start TIME,
  shift_end TIME,
  is_day_off BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_number, date)
);

-- 7. Notifications Table (NEW - currently missing)
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_number TEXT NOT NULL, -- Can be employee_number or admin_number
  recipient_number TEXT NOT NULL, -- For backward compatibility
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info', -- 'info', 'warning', 'success', 'error'
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 8. Activity Logs Table (for audit trail)
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type TEXT NOT NULL,
  employee_id TEXT,
  details JSONB,
  performed_by TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- DISABLE RLS (for development/prototype)
-- ============================================
-- Row Level Security is disabled for easier development
-- Enable this in production with proper policies

ALTER TABLE teams DISABLE ROW LEVEL SECURITY;
ALTER TABLE employees DISABLE ROW LEVEL SECURITY;
ALTER TABLE admins DISABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records DISABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests DISABLE ROW LEVEL SECURITY;
ALTER TABLE schedules DISABLE ROW LEVEL SECURITY;
ALTER TABLE notifications DISABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs DISABLE ROW LEVEL SECURITY;

-- ============================================
-- INSERT DEFAULT TEAMS
-- ============================================

INSERT INTO teams (id, name, description) VALUES
  (1, 'Engineering', 'Software development and technical infrastructure'),
  (2, 'Creative', 'Design, branding, and creative content'),
  (3, 'Marketing', 'Marketing campaigns and brand strategy'),
  (4, 'Human Resources', 'Employee management and HR operations'),
  (5, 'Sales', 'Sales operations and client relations'),
  (6, 'Product', 'Product management and strategy')
ON CONFLICT (id) DO NOTHING;

-- ============================================
-- CREATE INDEXES FOR PERFORMANCE
-- ============================================

-- Employees indexes
CREATE INDEX IF NOT EXISTS idx_employees_team_id ON employees(team_id);
CREATE INDEX IF NOT EXISTS idx_employees_email ON employees(email);
CREATE INDEX IF NOT EXISTS idx_employees_status ON employees(status);

-- Admins indexes
CREATE INDEX IF NOT EXISTS idx_admins_team_id ON admins(team_id);
CREATE INDEX IF NOT EXISTS idx_admins_email ON admins(email);

-- Attendance indexes
CREATE INDEX IF NOT EXISTS idx_attendance_employee ON attendance_records(employee_number);
CREATE INDEX IF NOT EXISTS idx_attendance_timestamp ON attendance_records(timestamp);

-- Leave requests indexes
CREATE INDEX IF NOT EXISTS idx_leave_employee ON leave_requests(employee_number);
CREATE INDEX IF NOT EXISTS idx_leave_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_dates ON leave_requests(start_date, end_date);

-- Schedules indexes
CREATE INDEX IF NOT EXISTS idx_schedules_employee ON schedules(employee_number);
CREATE INDEX IF NOT EXISTS idx_schedules_date ON schedules(date);

-- Notifications indexes
CREATE INDEX IF NOT EXISTS idx_notifications_user ON notifications(user_number);
CREATE INDEX IF NOT EXISTS idx_notifications_recipient ON notifications(recipient_number);
CREATE INDEX IF NOT EXISTS idx_notifications_read ON notifications(is_read);

-- Activity logs indexes
CREATE INDEX IF NOT EXISTS idx_activity_logs_employee ON activity_logs(employee_id);
CREATE INDEX IF NOT EXISTS idx_activity_logs_timestamp ON activity_logs(timestamp);

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check all tables were created
SELECT 
  table_name,
  (SELECT COUNT(*) FROM information_schema.columns WHERE table_name = t.table_name) as column_count
FROM information_schema.tables t
WHERE table_schema = 'public' 
  AND table_type = 'BASE TABLE'
  AND table_name IN (
    'teams', 
    'employees', 
    'admins', 
    'attendance_records', 
    'leave_requests',
    'schedules',
    'notifications',
    'activity_logs'
  )
ORDER BY table_name;

-- Show teams
SELECT * FROM teams ORDER BY id;

-- ============================================
-- SETUP COMPLETE!
-- ============================================
-- All tables created successfully
-- You can now use the Mnemosyne Attendance System
-- ============================================
