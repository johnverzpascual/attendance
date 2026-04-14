-- ============================================
-- GEOFENCE TROUBLESHOOTING CHECKLIST
-- Run these queries one by one in Supabase SQL Editor
-- ============================================

-- 1️⃣ CHECK IF TABLE EXISTS
-- Expected: Should return 1 row showing the table
SELECT 
  table_name, 
  table_schema
FROM information_schema.tables 
WHERE table_name = 'geofence_config';

-- If empty, the table wasn't created. Run ADD_GEOFENCE_CONFIG_TABLE.sql first!

-- ============================================

-- 2️⃣ CHECK TABLE STRUCTURE
-- Expected: Should show 8 columns
SELECT 
  column_name, 
  data_type, 
  is_nullable,
  column_default
FROM information_schema.columns
WHERE table_name = 'geofence_config'
ORDER BY ordinal_position;

-- ============================================

-- 3️⃣ CHECK RLS IS ENABLED
-- Expected: Should return TRUE
SELECT 
  tablename,
  rowsecurity
FROM pg_tables
WHERE tablename = 'geofence_config';

-- ============================================

-- 4️⃣ CHECK RLS POLICIES
-- Expected: Should show 4-5 policies
SELECT 
  policyname,
  permissive,
  roles,
  cmd,
  qual
FROM pg_policies
WHERE tablename = 'geofence_config';

-- ============================================

-- 5️⃣ CHECK CURRENT USER (Are you authenticated?)
-- Expected: Should show your user ID
SELECT 
  auth.uid() as current_user_id,
  auth.role() as current_role;

-- ============================================

-- 6️⃣ CHECK IF YOU'RE A SUPER ADMIN
-- Expected: Should return your super admin record
SELECT 
  id,
  admin_number,
  full_name,
  email
FROM super_admin
WHERE id = auth.uid();

-- If empty, you're not logged in as Super Admin!

-- ============================================

-- 7️⃣ TRY MANUAL INSERT (Test if RLS allows it)
-- This will fail if you're not a Super Admin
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
  'Test Location'
) RETURNING *;

-- ============================================

-- 8️⃣ CHECK IF ANY DATA EXISTS
-- Expected: Should show your test record from step 7
SELECT * FROM geofence_config ORDER BY created_at DESC;

-- ============================================

-- 9️⃣ CLEAN UP TEST DATA
-- Run this after testing to remove test records
DELETE FROM geofence_config 
WHERE location_name = 'Test Location';

-- ============================================

-- 🔟 CHECK SUPABASE CONNECTION FROM APP
-- Run this in your browser console (F12) while on the GeofenceSettings page:
/*
console.log('Supabase Client:', supabase);
console.log('Is Configured:', isSupabaseConfigured);
console.log('Current User:', await supabase.auth.getUser());
*/

-- ============================================
-- COMMON ISSUES & SOLUTIONS
-- ============================================

/*

ISSUE 1: "Table not found"
SOLUTION: Run the complete SQL migration from ADD_GEOFENCE_CONFIG_TABLE.sql

ISSUE 2: "Permission denied" or "new row violates row-level security policy"
SOLUTION: You're not logged in as a Super Admin in the app
  - Log out of the app
  - Log in as Super Admin
  - Try saving again

ISSUE 3: "duplicate key value violates unique constraint"
SOLUTION: Multiple configs exist, delete all and try again:
  DELETE FROM geofence_config;

ISSUE 4: Policies don't exist
SOLUTION: Drop and recreate policies:

  -- Drop all policies
  DROP POLICY IF EXISTS "Super admins can view geofence config" ON geofence_config;
  DROP POLICY IF EXISTS "Super admins can insert geofence config" ON geofence_config;
  DROP POLICY IF EXISTS "Super admins can update geofence config" ON geofence_config;
  DROP POLICY IF EXISTS "Super admins can delete geofence config" ON geofence_config;
  DROP POLICY IF EXISTS "Public can read geofence config" ON geofence_config;

  -- Recreate combined policy for Super Admins
  CREATE POLICY "Super admins full access"
  ON geofence_config
  FOR ALL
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

  -- Recreate public read policy
  CREATE POLICY "Public can read geofence config"
  ON geofence_config
  FOR SELECT
  TO anon
  USING (enabled = true);

ISSUE 5: "auth.uid() is null"
SOLUTION: The Supabase client in the app isn't authenticated
  - Check /src/lib/supabaseClient.ts is properly configured
  - Check /utils/supabase/info.tsx has correct credentials
  - Log out and log back in as Super Admin

*/

-- ============================================
-- NUCLEAR OPTION: Complete Reset
-- ============================================
-- Only use if nothing else works!
/*

-- 1. Drop everything
DROP TABLE IF EXISTS geofence_config CASCADE;

-- 2. Re-run the complete migration from ADD_GEOFENCE_CONFIG_TABLE.sql

-- 3. Refresh your app (Ctrl+Shift+R)

-- 4. Log out and log back in as Super Admin

-- 5. Try saving again

*/
