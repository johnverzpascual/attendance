# 🗄️ Mnemosyne Database Setup Guide

## Problem: Employees Not Saving to Database

If you're experiencing issues where registered employees aren't showing up in your Supabase database, follow this complete setup guide.

---

## 📋 Prerequisites

1. ✅ Supabase account created
2. ✅ Supabase project created
3. ✅ SUPABASE_URL and SUPABASE_ANON_KEY configured in your environment

---

## 🚀 Quick Setup (3 Steps)

### Step 1: Run the Database Schema

1. **Open Supabase Dashboard**
   - Go to your project at https://app.supabase.com
   
2. **Navigate to SQL Editor**
   - Click on "SQL Editor" in the left sidebar
   - Click "New query"

3. **Copy and Paste Schema**
   - Open the file `/database-schema.sql` in this project
   - Copy ALL the SQL code
   - Paste it into the Supabase SQL Editor
   - Click "Run" or press `Ctrl+Enter`

4. **Verify Success**
   - You should see a success message
   - Check the "Table Editor" tab - you should see 8 new tables:
     - `teams`
     - `employees`
     - `admins`
     - `attendance_records`
     - `schedules`
     - `leave_requests`
     - `activity_logs`
     - `notifications`

### Step 2: Verify Database Setup

1. **Visit the Database Setup Page**
   - Go to `/setup` in your browser
   - Example: `http://localhost:5173/setup`

2. **Check Status**
   - ✅ All tables should show green checkmarks
   - ✅ Teams count should show `6`
   - ✅ Database should show "Connected"

3. **If Teams Count is 0**
   - Click the "Seed Default Teams" button
   - This will populate the teams table with:
     - Engineering
     - Creative
     - Marketing
     - Human Resources
     - Sales
     - Product

### Step 3: Register an Employee

1. **Navigate to Register Employee**
   - Admin Portal: `/admin/register`
   - Super Admin Portal: `/super-admin/register`

2. **Fill Out the Form**
   - Enter employee details
   - Select a team (required!)
   - Click "Register"

3. **Verify in Supabase**
   - Go to Supabase Dashboard → Table Editor → `employees`
   - You should see the new employee record

---

## 🔍 Troubleshooting

### Issue: "Team not found in database"

**Solution:**
- The teams table is empty
- Go to `/setup` and click "Seed Default Teams"
- Or run this SQL in Supabase:

```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical operations'),
  ('Creative', 'Design and creative content production'),
  ('Marketing', 'Marketing and brand management'),
  ('Human Resources', 'HR and employee management'),
  ('Sales', 'Sales and business development'),
  ('Product', 'Product management and strategy')
ON CONFLICT (name) DO NOTHING;
```

### Issue: Employee Registers but Doesn't Save

**Check Browser Console:**
1. Open browser DevTools (F12)
2. Go to Console tab
3. Look for error messages
4. Common errors:
   - `❌ Error inserting employee` - Check error details
   - `Team not found` - Seed teams first
   - `Foreign key violation` - Team ID is invalid

**Check Supabase Logs:**
1. Go to Supabase Dashboard → Logs → Edge Functions
2. Look for `POST /make-server-df988758/employees/create` logs
3. Check for errors in the response

### Issue: Table Already Exists Error

**Solution:**
If you get "table already exists" errors, you can either:

1. **Drop existing tables** (WARNING: This deletes all data!):
```sql
DROP TABLE IF EXISTS notifications CASCADE;
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS leave_requests CASCADE;
DROP TABLE IF EXISTS schedules CASCADE;
DROP TABLE IF EXISTS attendance_records CASCADE;
DROP TABLE IF EXISTS admins CASCADE;
DROP TABLE IF EXISTS employees CASCADE;
DROP TABLE IF EXISTS teams CASCADE;
```

2. **Or just run the INSERT statements** for teams:
```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical operations'),
  ('Creative', 'Design and creative content production'),
  ('Marketing', 'Marketing and brand management'),
  ('Human Resources', 'HR and employee management'),
  ('Sales', 'Sales and business development'),
  ('Product', 'Product management and strategy')
ON CONFLICT (name) DO NOTHING;
```

---

## 📊 Database Schema Overview

### Tables Created

1. **teams** - Department/team information
   - Stores: Engineering, Creative, Marketing, HR, Sales, Product

2. **employees** - Employee records
   - Includes: QR token, contact info, position, team assignment

3. **admins** - Admin user accounts
   - Includes: Role (admin/super_admin), team assignment

4. **attendance_records** - Clock in/out records
   - Tracks: IN/OUT actions with timestamps

5. **schedules** - Work schedules
   - Manages: Shift times, day offs

6. **leave_requests** - Leave applications
   - Types: Sick, Vacation, Emergency, Personal

7. **activity_logs** - Audit trail
   - Logs: All system activities

8. **notifications** - User notifications
   - Stores: Alerts and messages

---

## 🔐 Security Notes

- Row Level Security (RLS) is enabled on all tables
- Default policies allow all operations for authenticated users
- **IMPORTANT:** Adjust RLS policies based on your security requirements
- Never expose SUPABASE_SERVICE_ROLE_KEY to the frontend

---

## 📝 Verification Checklist

After setup, verify:

- [ ] All 8 tables exist in Supabase
- [ ] Teams table has 6 default teams
- [ ] `/setup` page shows all green checkmarks
- [ ] Can register a new employee
- [ ] Employee appears in Supabase `employees` table
- [ ] Employee appears in Admin Portal Members list

---

## 🆘 Still Having Issues?

1. **Check Supabase Connection**
   - Verify SUPABASE_URL and SUPABASE_ANON_KEY are correct
   - Test connection at `/setup`

2. **Check Browser Console**
   - Look for error messages
   - Check network requests

3. **Check Supabase Logs**
   - Dashboard → Logs → Edge Functions
   - Look for error responses

4. **Verify Table Structure**
   - Go to Table Editor
   - Check that all columns exist
   - Verify foreign key relationships

---

## ✅ Success Indicators

When everything is working correctly:

1. **Database Setup Page (`/setup`)**
   - Shows "Supabase Connected"
   - All tables show green checkmarks
   - Teams count shows `6`
   - Employees count updates after registration

2. **Employee Registration**
   - Form submits without errors
   - Success modal appears with login credentials
   - Browser console shows: `✅ Employee created successfully in Supabase`
   - Browser console shows: `✅ VERIFICATION: Employee exists in database`

3. **Supabase Dashboard**
   - `employees` table shows the new record
   - All fields are populated correctly
   - `team_id` is a valid UUID referencing the teams table

4. **Admin Portal**
   - Newly registered employee appears in Members list
   - Employee details are correct
   - Team assignment is correct

---

## 🎉 You're All Set!

Once setup is complete, you can:
- Register employees
- Assign schedules
- Track attendance
- Manage leave requests
- Monitor system activity

Happy coding! 🚀
