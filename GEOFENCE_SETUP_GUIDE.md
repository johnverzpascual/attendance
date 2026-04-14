# 🗺️ Geofence Configuration Database Setup Guide

## ⚠️ Error You're Seeing
```
⚠️ Database load error: Could not find the table 'public.geofence_config' in the schema cache
```

This means the `geofence_config` table doesn't exist in your Supabase database yet.

---

## ✅ Solution: Run the SQL Migration

### **Step 1: Open Supabase Dashboard**
1. Go to [https://supabase.com/dashboard](https://supabase.com/dashboard)
2. Select your **Mnemosyne** project
3. Click on the **SQL Editor** tab in the left sidebar (icon looks like `</>`)

### **Step 2: Run the Migration SQL**
1. Click **"New Query"** button
2. Copy the **entire contents** of the file `ADD_GEOFENCE_CONFIG_TABLE.sql`
3. Paste it into the SQL editor
4. Click **"Run"** or press `Ctrl+Enter` (Windows) / `Cmd+Enter` (Mac)

### **Step 3: Verify the Table Was Created**
After running the migration, run this verification query:
```sql
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_name = 'geofence_config'
ORDER BY ordinal_position;
```

You should see 8 columns:
- `id` (uuid)
- `center_latitude` (numeric)
- `center_longitude` (numeric)
- `radius_meters` (integer)
- `enabled` (boolean)
- `location_name` (character varying)
- `created_at` (timestamp with time zone)
- `updated_at` (timestamp with time zone)

### **Step 4: Test in Your App**
1. Go back to your **Mnemosyne** app
2. Navigate to **Super Admin Portal → Geofence Settings**
3. Set up your location and radius
4. Click **"Save Geofence Settings"**
5. You should now see: **✅ "Geofence settings saved successfully!"**

---

## 📋 What This Migration Creates

### **Table: `geofence_config`**
Stores location-based access control settings for Kiosk Mode.

**Columns:**
- `id` - Unique identifier (UUID)
- `center_latitude` - Center point latitude (decimal)
- `center_longitude` - Center point longitude (decimal)
- `radius_meters` - Allowed radius (10m to 50km)
- `enabled` - Whether geofencing is active
- `location_name` - Optional friendly name
- `created_at` - Creation timestamp
- `updated_at` - Last update timestamp

### **Security (RLS Policies)**
✅ **Super Admins** - Full CRUD access (Create, Read, Update, Delete)  
✅ **Public/Kiosk Mode** - Can read enabled configurations  
✅ **Employees** - No direct access (enforced via application logic)

### **Features**
- ✅ Automatic `updated_at` timestamp updates
- ✅ Validation constraints (radius 10m - 50km)
- ✅ Performance indexes for queries
- ✅ Full documentation comments

---

## 🧪 Testing the Setup

### **Test 1: Save Configuration**
1. Go to **Super Admin Portal → Geofence Settings**
2. Click **"Use My Current Location"**
3. Set radius to `500` meters
4. Toggle **"Enable Geofence"** to ON
5. Click **"Save Geofence Settings"**
6. ✅ Should see: "Geofence settings saved successfully!"

### **Test 2: Verify Database Saved**
Run this query in Supabase SQL Editor:
```sql
SELECT * FROM geofence_config ORDER BY created_at DESC LIMIT 1;
```
You should see your saved configuration!

### **Test 3: Test Geofence**
1. In the app, click **"Test Now"** button
2. ✅ Should show if you're within or outside the radius

---

## 🔧 Troubleshooting

### **Problem: "permission denied for table geofence_config"**
**Solution:** Make sure you're logged in as a Super Admin in the app.

### **Problem: "duplicate key value violates unique constraint"**
**Solution:** Delete all existing configs first:
```sql
DELETE FROM geofence_config;
```

### **Problem: Still seeing "Table not found"**
**Solution:** 
1. Check if the table exists:
```sql
SELECT * FROM information_schema.tables 
WHERE table_name = 'geofence_config';
```
2. If empty result, re-run the migration SQL
3. Refresh your app page (hard refresh: Ctrl+Shift+R)

---

## 📊 Database Schema Diagram

```
┌─────────────────────────────────┐
│      geofence_config            │
├─────────────────────────────────┤
│ id (PK)                   UUID  │
│ center_latitude        DECIMAL  │
│ center_longitude       DECIMAL  │
│ radius_meters          INTEGER  │
│ enabled                BOOLEAN  │
│ location_name          VARCHAR  │
│ created_at          TIMESTAMPTZ │
│ updated_at          TIMESTAMPTZ │
└─────────────────────────────────┘
        ↑
        │
   Used by Kiosk Mode
   to check if user is
   within allowed area
```

---

## ✨ After Setup Complete

Once the table is created and you've saved your first configuration:

1. **Kiosk Mode** will automatically load the geofence settings
2. **Time In/Out buttons** will be enabled/disabled based on location
3. **Real-time distance checking** will work
4. **Test Now** button will show accurate results
5. **Settings persist** across page refreshes and app restarts

---

## 🎯 Next Steps After Database Setup

1. ✅ Run the SQL migration in Supabase
2. ✅ Configure your office location and radius
3. ✅ Enable the geofence
4. ✅ Test with "Test Now" button
5. ✅ Try Kiosk Mode from different locations
6. ✅ Monitor attendance logs to verify it's working

---

## 📞 Need Help?

If you encounter any issues:
1. Check the browser console for detailed error messages
2. Verify your Supabase project is active
3. Ensure you're logged in as a Super Admin
4. Try clearing browser cache and localStorage
5. Re-run the migration SQL if needed

---

**Created:** April 1, 2026  
**For:** Mnemosyne QR Attendance System  
**Version:** 1.0
