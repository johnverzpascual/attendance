-- ============================================
-- MNEMOSYNE QR ATTENDANCE SYSTEM
-- Add Super Admin Table Migration
-- ============================================
-- Execute this script in Supabase SQL Editor
-- This creates a dedicated super_admin table
-- ============================================

-- ============================================
-- CREATE SUPER_ADMIN TABLE (DEDICATED)
-- ============================================
CREATE TABLE IF NOT EXISTS super_admin (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_number VARCHAR(50) NOT NULL UNIQUE,
  username VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(50),
  department VARCHAR(255),
  role VARCHAR(50) NOT NULL DEFAULT 'super-admin',
  access_level VARCHAR(50) NOT NULL DEFAULT 'full',
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for super_admin table
CREATE INDEX IF NOT EXISTS idx_super_admin_admin_number ON super_admin(admin_number);
CREATE INDEX IF NOT EXISTS idx_super_admin_username ON super_admin(username);
CREATE INDEX IF NOT EXISTS idx_super_admin_email ON super_admin(email);

-- Enable Row Level Security
ALTER TABLE super_admin ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations (DEVELOPMENT ONLY)
-- REPLACE WITH PROPER POLICIES IN PRODUCTION
DROP POLICY IF EXISTS "Allow all on super_admin" ON super_admin;
CREATE POLICY "Allow all on super_admin" ON super_admin FOR ALL USING (true);

-- Insert default Super Admin account in dedicated table
INSERT INTO super_admin (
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
  'SA-001',
  'superadmin',
  'Super Admin',
  'superadmin@mnemosyne.com',
  '+1234567890',
  'Management',
  'super-admin',
  'full',
  'superadmin123',
  'active'
)
ON CONFLICT (username) DO NOTHING;

-- ============================================
-- VERIFICATION
-- ============================================
-- Check if super_admin table was created
SELECT 
  tablename 
FROM 
  pg_tables 
WHERE 
  schemaname = 'public' 
  AND tablename = 'super_admin';

-- Check if Super Admin was inserted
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
  super_admin;

-- ============================================
-- MIGRATION COMPLETE!
-- ============================================
-- Super Admin credentials:
-- Username: superadmin
-- Password: superadmin123
-- Admin Number: SA-001
-- ============================================
