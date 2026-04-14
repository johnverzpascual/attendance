-- ============================================
-- SIMPLIFIED GEOFENCE SETUP (If the first one didn't work)
-- ============================================
-- This version has simpler RLS policies
-- Run this if you're still seeing "Saved locally only"
-- ============================================

-- Step 1: Drop existing table if it exists
DROP TABLE IF EXISTS geofence_config CASCADE;

-- Step 2: Create table
CREATE TABLE geofence_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_latitude DECIMAL(10, 8) NOT NULL,
  center_longitude DECIMAL(11, 8) NOT NULL,
  radius_meters INTEGER NOT NULL CHECK (radius_meters >= 10 AND radius_meters <= 50000),
  enabled BOOLEAN NOT NULL DEFAULT false,
  location_name VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Step 3: Enable RLS
ALTER TABLE geofence_config ENABLE ROW LEVEL SECURITY;

-- Step 4: Create SIMPLE policy - allow authenticated users full access
-- (We'll rely on application logic to restrict to Super Admins)
CREATE POLICY "Allow authenticated full access"
ON geofence_config
FOR ALL
TO authenticated
USING (true)
WITH CHECK (true);

-- Step 5: Allow public read for enabled configs (for kiosk mode)
CREATE POLICY "Public read enabled configs"
ON geofence_config
FOR SELECT
TO anon
USING (enabled = true);

-- Step 6: Create auto-update trigger
CREATE OR REPLACE FUNCTION update_geofence_config_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_geofence_config_updated_at
BEFORE UPDATE ON geofence_config
FOR EACH ROW
EXECUTE FUNCTION update_geofence_config_updated_at();

-- ============================================
-- TEST IT
-- ============================================
-- Try inserting a test record
INSERT INTO geofence_config (
  center_latitude,
  center_longitude,
  radius_meters,
  enabled,
  location_name
) VALUES (
  14.5995,
  120.9842,
  500,
  false,
  'Test Office Location'
) RETURNING *;

-- Check if it worked
SELECT * FROM geofence_config;

-- If you see the record, it works! Now delete the test:
DELETE FROM geofence_config;

-- ============================================
-- NOW TRY IN YOUR APP
-- ============================================
-- 1. Refresh your app page (Ctrl+Shift+R)
-- 2. Go to Geofence Settings
-- 3. Click "Save Geofence Settings"
-- 4. Should now work!
-- ============================================
