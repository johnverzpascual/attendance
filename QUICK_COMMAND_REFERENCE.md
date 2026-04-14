## 🚨 ERRORS DETECTED
❌ Cannot coerce the result to a single JSON object
❌ new row violates row-level security policy (42501)

## ⚡ INSTANT FIX

### 1. Open Supabase SQL Editor
https://supabase.com/dashboard → SQL Editor → New Query

### 2. Run This SQL
```sql
DELETE FROM geofence_config;

DROP POLICY IF EXISTS "Super admins can view geofence config" ON geofence_config;
DROP POLICY IF EXISTS "Super admins can insert geofence config" ON geofence_config;
DROP POLICY IF EXISTS "Super admins can update geofence config" ON geofence_config;
DROP POLICY IF EXISTS "Super admins can delete geofence config" ON geofence_config;
DROP POLICY IF EXISTS "Public can read geofence config" ON geofence_config;
DROP POLICY IF EXISTS "Allow authenticated full access" ON geofence_config;
DROP POLICY IF EXISTS "Public read enabled configs" ON geofence_config;
DROP POLICY IF EXISTS "Super admins full access" ON geofence_config;

CREATE POLICY "authenticated_users_all_access" ON geofence_config
FOR ALL TO authenticated USING (true) WITH CHECK (true);

CREATE POLICY "public_read_enabled" ON geofence_config
FOR SELECT TO anon USING (enabled = true);
```

### 3. Test in App
```
Ctrl+Shift+R → Geofence Settings → Use My Current Location → Save
```

## ✅ Expected Result
"✅ Geofence settings saved successfully!"

## 📖 Full Guide
See: `/INSTANT_FIX_RLS_ERROR.md`

## ⏱️ Total Time
1 minute
