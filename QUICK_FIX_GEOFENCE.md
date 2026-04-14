# 🚀 Quick Fix - Run This SQL in Supabase NOW

## 📍 Step-by-Step (5 minutes)

### 1️⃣ Open Supabase SQL Editor
- Go to: https://supabase.com/dashboard
- Select your project: **Mnemosyne**
- Click: **SQL Editor** (left sidebar)

### 2️⃣ Copy & Paste This SQL
```sql
-- Create geofence_config table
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

-- Enable RLS
ALTER TABLE geofence_config ENABLE ROW LEVEL SECURITY;

-- Super Admins can do everything
CREATE POLICY "Super admins full access"
ON geofence_config
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM super_admin
    WHERE super_admin.id = auth.uid()
  )
);

-- Public can read enabled configs (for kiosk mode)
CREATE POLICY "Public can read geofence config"
ON geofence_config
FOR SELECT
TO anon
USING (enabled = true);

-- Auto-update timestamp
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
```

### 3️⃣ Click "Run" (or Ctrl+Enter)

### 4️⃣ Verify Success
Run this to check:
```sql
SELECT * FROM geofence_config;
```
Should show empty table (no error)

### 5️⃣ Go Back to Your App
- Refresh the page
- Go to **Geofence Settings**
- Set location & radius
- Click **Save**
- Should see: ✅ **"Geofence settings saved successfully!"**

---

## ✅ Done! 
Your geofence settings will now save to the database and work across all devices!

---

## 🔍 Troubleshooting

### Still seeing errors?
1. Make sure you're logged in as **Super Admin**
2. Hard refresh: `Ctrl+Shift+R` (Windows) or `Cmd+Shift+R` (Mac)
3. Check console for new errors
4. Try saving again

### Need the full migration?
See: `ADD_GEOFENCE_CONFIG_TABLE.sql` for complete version with all comments
