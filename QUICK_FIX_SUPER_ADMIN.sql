-- ============================================
-- QUICK FIX - Super Admin Setup
-- ============================================
-- 🚀 COPY AND PASTE THIS ENTIRE SCRIPT INTO SUPABASE SQL EDITOR
-- This will fix the 404 error by creating the super_admin table
-- ============================================

-- Step 1: Create the super_admin table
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

-- Step 2: Create indexes
CREATE INDEX IF NOT EXISTS idx_super_admin_admin_number ON super_admin(admin_number);
CREATE INDEX IF NOT EXISTS idx_super_admin_username ON super_admin(username);
CREATE INDEX IF NOT EXISTS idx_super_admin_email ON super_admin(email);

-- Step 3: Enable Row Level Security
ALTER TABLE super_admin ENABLE ROW LEVEL SECURITY;

-- Step 4: Create policy (allow all operations for development)
DROP POLICY IF EXISTS "Allow all on super_admin" ON super_admin;
CREATE POLICY "Allow all on super_admin" ON super_admin FOR ALL USING (true);

-- Step 5: Insert default super admin account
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
-- ✅ DONE! Now verify by running this query:
-- ============================================
SELECT 
  '✅ SUCCESS - Super Admin Setup Complete!' AS message,
  admin_number,
  username,
  full_name,
  email,
  status
FROM 
  super_admin 
WHERE 
  admin_number = 'SA-001';

-- ============================================
-- 🎉 NEXT STEPS:
-- ============================================
-- 1. Go to your Super Admin Login page
-- 2. Click "Quick Access (1-Click Login)"
-- 3. You should now be logged in without 404 errors!
--
-- Credentials (if using manual login):
-- Username: superadmin
-- Password: superadmin123
-- ============================================
