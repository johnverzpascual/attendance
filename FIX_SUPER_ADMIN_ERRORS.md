# 🔧 Fix Super Admin Database Errors

This guide will help you resolve the two errors:
1. ❌ `404 - User not found in database after retries`
2. ❌ `403 - Edge function deployment failed`

---

## 📋 Prerequisites

Before starting, make sure you have:
- ✅ Access to your Supabase Dashboard
- ✅ Your Supabase Project URL and Anon Key configured
- ✅ SQL Editor access in Supabase

---

## 🎯 Solution Overview

The 404 error occurs because the `super_admin` table doesn't exist in your database yet. We'll create it using SQL migrations.

The 403 error is a deployment permission issue - we'll work around it by ensuring the database queries work correctly.

---

## 📝 Step-by-Step Instructions

### ✅ **Step 1: Create the Super Admin Table**

1. **Open Supabase Dashboard**
   - Go to your Supabase project: https://supabase.com/dashboard
   - Navigate to **SQL Editor** (left sidebar)

2. **Run the Migration Script**
   - Click **"New Query"**
   - Copy the entire contents of `/ADD_SUPER_ADMIN_TABLE.sql` file
   - Paste into the SQL Editor
   - Click **"Run"** (or press `Ctrl/Cmd + Enter`)

3. **Verify the Table Was Created**
   - You should see success messages in the Results panel
   - The verification queries at the bottom will show:
     ```
     tablename: super_admin
     ```
   - And the super admin account:
     ```
     admin_number: SA-001
     username: superadmin
     full_name: Super Admin
     ```

---

### ✅ **Step 2: Verify Database Connection**

1. **Check Supabase Configuration**
   - Open `/utils/supabase/info.ts`
   - Ensure your `projectId` and `publicAnonKey` are correct
   - Format should be:
     ```typescript
     export const projectId = "your-project-id-here";
     export const publicAnonKey = "your-anon-key-here";
     ```

2. **Test Connection in Browser Console**
   - Open your app in the browser
   - Open Developer Tools (F12)
   - Go to Console tab
   - You should see logs confirming Supabase is configured

---

### ✅ **Step 3: Login to Super Admin Account**

1. **Navigate to Super Admin Login**
   - Go to your app's landing page
   - Click **"Super Admin Portal"**

2. **Use Quick Access (Recommended)**
   - Click the **"Quick Access (1-Click Login)"** button
   - This will automatically create/fetch the super admin from the `super_admin` table
   - Wait for the success message

3. **Or Use Manual Login**
   - Username: `superadmin`
   - Password: `superadmin123`
   - Click "Sign In"

---

## 🔍 Troubleshooting

### Issue: Still getting 404 errors

**Solution:**
1. Double-check the table was created:
   ```sql
   SELECT * FROM super_admin;
   ```
2. Make sure Row Level Security (RLS) policy exists:
   ```sql
   SELECT * FROM pg_policies WHERE tablename = 'super_admin';
   ```
3. If no policy exists, run:
   ```sql
   CREATE POLICY "Allow all on super_admin" ON super_admin FOR ALL USING (true);
   ```

### Issue: 403 Deployment Error Persists

**Solution:**
This error is about edge function deployment permissions, but it **doesn't affect** the super admin login functionality. The important part is that the database queries work correctly.

To verify everything works:
1. ✅ Super admin table created
2. ✅ Super admin account inserted
3. ✅ RLS policies configured
4. ✅ Login works using Quick Access or manual credentials

The 403 deployment error can be safely ignored if the above 4 points work correctly.

### Issue: Can't Access Supabase Dashboard

**Solution:**
1. Make sure you're logged into the correct Supabase account
2. Check your project URL is correct
3. Verify you have Owner or Admin permissions on the project

---

## ✅ Success Checklist

After completing the steps above, verify:

- [x] `super_admin` table exists in database
- [x] Default super admin account (SA-001) is created
- [x] RLS policies are enabled and configured
- [x] Quick Access login works without 404 errors
- [x] Super admin dashboard loads correctly
- [x] Settings page loads super admin data

---

## 🎉 You're All Set!

If all checkboxes above are checked, your Super Admin system is properly configured and the 404 error is resolved!

**Default Super Admin Credentials:**
- 👤 Username: `superadmin`
- 🔑 Password: `superadmin123`
- 📧 Email: `superadmin@mnemosyne.com`
- 🆔 Admin Number: `SA-001`

---

## 📚 Additional Information

### Database Structure

```
Tables:
├── teams              (Team management)
├── employees          (Employee accounts)
├── admins            (Admin team leaders)
├── super_admin       (Super administrators) ⭐ NEW
├── attendance_records (Attendance tracking)
├── leave_requests    (Leave management)
└── activity_logs     (System activity)
```

### API Endpoints

```
Super Admin Endpoints:
├── POST   /admin/create-super-admin      (Create/fetch super admin)
├── GET    /super-admins                  (Get all super admins)
├── GET    /super-admins/:admin_number    (Get specific super admin)
└── PUT    /super-admins/:admin_number    (Update super admin profile)
```

---

## 🆘 Still Need Help?

If you're still experiencing issues:

1. Check browser console for detailed error messages
2. Check Supabase logs in Dashboard → Logs
3. Verify your `.env` or `/utils/supabase/info.ts` configuration
4. Ensure your Supabase project is on a paid plan if using edge functions extensively

---

**Last Updated:** March 30, 2026
**System:** Mnemosyne QR Attendance System
