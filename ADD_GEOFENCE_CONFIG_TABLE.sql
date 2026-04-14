-- ============================================
-- MNEMOSYNE QR ATTENDANCE SYSTEM
-- GEOFENCE CONFIGURATION TABLE
-- ============================================
-- This migration adds the geofence_config table
-- for storing location-based access control settings
-- ============================================

-- DROP TABLE IF EXISTS (for clean reinstall)
-- Uncomment the line below if you need to recreate the table
-- DROP TABLE IF EXISTS geofence_config CASCADE;

-- ============================================
-- CREATE GEOFENCE_CONFIG TABLE
-- ============================================
CREATE TABLE IF NOT EXISTS geofence_config (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  center_latitude DECIMAL(10, 8) NOT NULL,
  center_longitude DECIMAL(11, 8) NOT NULL,
  radius_meters INTEGER NOT NULL CHECK (radius_meters >= 10 AND radius_meters <= 50000),
  enabled BOOLEAN NOT NULL DEFAULT false,
  location_name VARCHAR(255),
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ADD COMMENTS FOR DOCUMENTATION
-- ============================================
COMMENT ON TABLE geofence_config IS 'Stores geofence configuration for location-based attendance control';
COMMENT ON COLUMN geofence_config.id IS 'Unique identifier for the geofence configuration';
COMMENT ON COLUMN geofence_config.center_latitude IS 'Latitude of the center point (e.g., office location)';
COMMENT ON COLUMN geofence_config.center_longitude IS 'Longitude of the center point (e.g., office location)';
COMMENT ON COLUMN geofence_config.radius_meters IS 'Allowed radius in meters (10m to 50km)';
COMMENT ON COLUMN geofence_config.enabled IS 'Whether geofencing is currently active';
COMMENT ON COLUMN geofence_config.location_name IS 'Optional friendly name for the location';
COMMENT ON COLUMN geofence_config.created_at IS 'Timestamp when the configuration was created';
COMMENT ON COLUMN geofence_config.updated_at IS 'Timestamp when the configuration was last updated';

-- ============================================
-- CREATE INDEX FOR PERFORMANCE
-- ============================================
CREATE INDEX IF NOT EXISTS idx_geofence_config_enabled 
ON geofence_config(enabled) 
WHERE enabled = true;

-- ============================================
-- ENABLE ROW LEVEL SECURITY (RLS)
-- ============================================
ALTER TABLE geofence_config ENABLE ROW LEVEL SECURITY;

-- ============================================
-- RLS POLICIES
-- ============================================

-- Policy 1: Super Admins can view all geofence configurations
CREATE POLICY "Super admins can view geofence config"
ON geofence_config
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM super_admin
    WHERE super_admin.id = auth.uid()
  )
);

-- Policy 2: Super Admins can insert geofence configurations
CREATE POLICY "Super admins can insert geofence config"
ON geofence_config
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM super_admin
    WHERE super_admin.id = auth.uid()
  )
);

-- Policy 3: Super Admins can update geofence configurations
CREATE POLICY "Super admins can update geofence config"
ON geofence_config
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM super_admin
    WHERE super_admin.id = auth.uid()
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM super_admin
    WHERE super_admin.id = auth.uid()
  )
);

-- Policy 4: Super Admins can delete geofence configurations
CREATE POLICY "Super admins can delete geofence config"
ON geofence_config
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM super_admin
    WHERE super_admin.id = auth.uid()
  )
);

-- Policy 5: Allow public read access (for kiosk mode to check geofence)
-- This allows unauthenticated kiosk mode to read the geofence settings
CREATE POLICY "Public can read geofence config"
ON geofence_config
FOR SELECT
TO anon
USING (enabled = true);

-- ============================================
-- CREATE FUNCTION TO AUTO-UPDATE updated_at
-- ============================================
CREATE OR REPLACE FUNCTION update_geofence_config_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- CREATE TRIGGER FOR AUTO-UPDATE
-- ============================================
DROP TRIGGER IF EXISTS trigger_update_geofence_config_updated_at ON geofence_config;

CREATE TRIGGER trigger_update_geofence_config_updated_at
BEFORE UPDATE ON geofence_config
FOR EACH ROW
EXECUTE FUNCTION update_geofence_config_updated_at();

-- ============================================
-- SAMPLE DATA (OPTIONAL - COMMENTED OUT)
-- ============================================
-- Uncomment to insert sample geofence configuration
/*
INSERT INTO geofence_config (
  center_latitude,
  center_longitude,
  radius_meters,
  enabled,
  location_name
) VALUES (
  14.5995,  -- Example: Manila, Philippines latitude
  120.9842, -- Example: Manila, Philippines longitude
  500,      -- 500 meters radius
  false,    -- Disabled by default
  'Main Office'
) ON CONFLICT DO NOTHING;
*/

-- ============================================
-- VERIFICATION QUERIES
-- ============================================
-- Run these queries to verify the table was created successfully:

-- Check table structure
-- SELECT column_name, data_type, is_nullable
-- FROM information_schema.columns
-- WHERE table_name = 'geofence_config'
-- ORDER BY ordinal_position;

-- Check RLS policies
-- SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
-- FROM pg_policies
-- WHERE tablename = 'geofence_config';

-- Check if table exists and is empty
-- SELECT COUNT(*) as record_count FROM geofence_config;

-- ============================================
-- MIGRATION COMPLETE
-- ============================================
-- The geofence_config table is now ready to use!
-- Super Admins can create/read/update/delete configurations
-- Public (kiosk mode) can read enabled configurations
-- ============================================
