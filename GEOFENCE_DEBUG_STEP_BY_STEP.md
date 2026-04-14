# 🔍 GEOFENCE DATABASE DEBUG GUIDE

## Issue: "Saved locally only. Database connection not available yet"

This means the app tried to save to the database but failed. Let's find out why!

---

## 🎯 **STEP 1: Open Browser Console**

1. Open your app in the browser
2. Press **F12** (or right-click → Inspect)
3. Click the **"Console"** tab
4. Keep it open while testing

---

## 🎯 **STEP 2: Check What's Happening**

### In the browser console, run these commands:

```javascript
// Check if Supabase is initialized
console.log('Supabase Client:', window.supabase);

// Check if you're authenticated
supabase.auth.getUser().then(({ data, error }) => {
  console.log('Current User:', data);
  console.log('Auth Error:', error);
});
```

### ✅ **Expected Result:**
- Supabase Client should be an object (not null)
- Current User should show your user info with an ID
- Auth Error should be null

### ❌ **If Current User is null:**
You're not logged in! → Go back to the app and log in as Super Admin

---

## 🎯 **STEP 3: Verify Table Exists in Supabase**

1. Go to Supabase Dashboard: https://supabase.com/dashboard
2. Select your project: **aoctrfafybrkzupfjbwj**
3. Go to **Table Editor** (left sidebar)
4. Look for **geofence_config** table

### ✅ **If you see the table:**
Great! Move to Step 4

### ❌ **If you DON'T see the table:**
The migration didn't run! Do this:

1. Go to **SQL Editor** in Supabase
2. Click **"New Query"**
3. Open file: `/SIMPLIFIED_GEOFENCE_SETUP.sql`
4. Copy ALL the SQL code
5. Paste into Supabase SQL Editor
6. Click **"Run"** (or Ctrl+Enter)
7. Should see: "Success. No rows returned"

---

## 🎯 **STEP 4: Test Manual Insert in Supabase**

In Supabase SQL Editor, run:

```sql
-- Check if YOU are a super admin
SELECT * FROM super_admin WHERE id = auth.uid();
```

### ✅ **If you see your record:**
You're a Super Admin ✓

### ❌ **If empty:**
**PROBLEM FOUND!** You're not logged in to Supabase as the Super Admin user!

**Solution:**
1. Go back to your app
2. **Log out** completely
3. **Log in** using your Super Admin credentials
4. Go back to Geofence Settings
5. Try saving again

---

## 🎯 **STEP 5: Test Database Insert**

Still in Supabase SQL Editor, run:

```sql
-- Try to insert a test record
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
  'Manual Test'
) RETURNING *;
```

### ✅ **If you see the inserted record:**
Database works! The problem is in the app connection.

### ❌ **If you get an error:**
Note the error message and see "Common Errors" section below.

---

## 🎯 **STEP 6: Check App Console Logs**

1. Go back to your app
2. Open Geofence Settings page
3. Click "Save Geofence Settings"
4. Watch the browser console (F12)

### Look for these logs:

```
💾 [GeofenceSettings] SAVING CONFIGURATION
📡 Attempting to save to Supabase...
```

### What happens next?

#### ✅ **Good:**
```
✅ [GeofenceSettings] Geofence config saved to database successfully
```
→ It works!

#### ❌ **Bad:**
```
⚠️ [GeofenceSettings] Database save error: [error message]
```
→ Copy the error message and see "Common Errors" below

---

## 🔧 **COMMON ERRORS & SOLUTIONS**

### Error: "new row violates row-level security policy"
**Meaning:** RLS is blocking you  
**Solution:**
1. Make sure you're logged in as Super Admin in the app
2. Run `/SIMPLIFIED_GEOFENCE_SETUP.sql` (has simpler policies)
3. Log out and log back in

---

### Error: "relation 'geofence_config' does not exist"
**Meaning:** Table wasn't created  
**Solution:**
1. Run `/SIMPLIFIED_GEOFENCE_SETUP.sql` in Supabase SQL Editor
2. Refresh app page (Ctrl+Shift+R)

---

### Error: "JWT expired" or "invalid JWT"
**Meaning:** Your session expired  
**Solution:**
1. Log out of the app
2. Log back in as Super Admin
3. Try again

---

### Error: "null value in column 'center_latitude'"
**Meaning:** You didn't set a location first  
**Solution:**
1. Click "Use My Current Location" button first
2. Wait for coordinates to load
3. Then click Save

---

### Error: No error in console, but still shows "Saved locally only"
**Meaning:** The `dbSaveSuccess` flag isn't being set  
**Solution:**
1. Check if `isSupabaseConfigured` is true:
   ```javascript
   console.log('Is Supabase Configured:', isSupabaseConfigured);
   ```
2. If false, something is wrong with `/utils/supabase/info.tsx`
3. If true but still failing, check auth:
   ```javascript
   supabase.auth.getSession().then(console.log);
   ```

---

## 🚨 **NUCLEAR OPTION - If Nothing Works**

Try this clean slate approach:

### 1. **Clean Database:**
```sql
-- In Supabase SQL Editor
DROP TABLE IF EXISTS geofence_config CASCADE;
```

### 2. **Recreate with Simple Policies:**
Run entire `/SIMPLIFIED_GEOFENCE_SETUP.sql` file

### 3. **Clear App Storage:**
In browser console (F12):
```javascript
localStorage.clear();
sessionStorage.clear();
location.reload();
```

### 4. **Fresh Login:**
1. Log out of app
2. Close all browser tabs of the app
3. Open app in new tab
4. Log in as Super Admin
5. Go to Geofence Settings
6. Set location
7. Save

---

## 📋 **CHECKLIST - Before Asking for More Help**

Run through this checklist:

- [ ] Table `geofence_config` exists in Supabase (check Table Editor)
- [ ] RLS is enabled on the table (check in Supabase)
- [ ] You're logged in as Super Admin in the app (check current page URL/navbar)
- [ ] You clicked "Use My Current Location" before saving
- [ ] You see latitude/longitude values filled in the form
- [ ] Browser console shows `isSupabaseConfigured: true`
- [ ] Browser console shows current user with valid ID
- [ ] You can manually insert into the table via SQL Editor
- [ ] You ran `/SIMPLIFIED_GEOFENCE_SETUP.sql` to create the table
- [ ] You hard-refreshed the app (Ctrl+Shift+R)

---

## 📸 **What to Share for Help**

If still not working, share:

1. Screenshot of browser console when you click Save
2. Screenshot of Supabase Table Editor showing geofence_config table
3. Result of this SQL query:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'geofence_config';
   ```
4. Result of this command in browser console:
   ```javascript
   await supabase.auth.getUser()
   ```

---

## 💡 **Quick Test Command**

Run this in browser console to test everything at once:

```javascript
(async () => {
  console.log('=== GEOFENCE DEBUG INFO ===');
  console.log('1. Supabase Client:', !!window.supabase);
  
  const { data: user } = await supabase.auth.getUser();
  console.log('2. Current User ID:', user?.user?.id || 'NOT LOGGED IN');
  
  const { data: admin } = await supabase
    .from('super_admin')
    .select('*')
    .eq('id', user?.user?.id)
    .single();
  console.log('3. Is Super Admin:', !!admin);
  
  const { data: config, error } = await supabase
    .from('geofence_config')
    .select('*')
    .limit(1);
  console.log('4. Can Read Table:', !error);
  console.log('5. Error if any:', error);
  
  console.log('=== END DEBUG INFO ===');
})();
```

Copy the output and share it if you need help!

---

**Last Updated:** April 1, 2026  
**Status:** Debugging Mode  
**Goal:** Find why database save is failing
