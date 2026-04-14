# 🔧 ATTENDANCE HISTORY FIX GUIDE

## Problem
Attendance history is not showing for employees and admins in the Super Admin and Admin portals. The system displays "No attendance records found" even when employees should have check-in/check-out records.

## Root Causes

The issue can be caused by one or more of the following:

### 1. **Missing `attendance` Table**
The code queries from a table called `attendance`, but your database might only have `attendance_records`.

### 2. **No Attendance Data**
No attendance records exist in the database because:
- Employees haven't checked in via Kiosk Mode yet
- The Kiosk Mode isn't saving records to the database
- Records exist in a different table name

### 3. **Wrong Column Names**
The table structure doesn't match what the code expects:
```typescript
// Expected columns:
- employee_number (TEXT)
- attendance_date (DATE)
- check_in_time (TIME)
- check_out_time (TIME)
- attendance_status (TEXT: 'present', 'late', 'absent', 'paid_leave')
- leave_request_id (UUID, nullable)
```

### 4. **Row Level Security (RLS) Blocking Queries**
RLS policies might be preventing Super Admins and Admins from reading attendance records.

### 5. **Database Connection Issues**
Supabase client not properly configured or connection failing silently.

---

## 🚀 QUICK FIX (Step-by-Step)

### **STEP 1: Run the Diagnostic SQL**

1. Go to your Supabase Dashboard
2. Navigate to **SQL Editor**
3. Open the file `/FIX_ATTENDANCE_HISTORY_DISPLAY.sql`
4. Copy and paste the entire contents into the SQL Editor
5. Click **RUN**

This will:
- ✅ Create the `attendance` table if it doesn't exist
- ✅ Add all required columns
- ✅ Disable RLS (or create permissive policies)
- ✅ Create indexes for performance
- ✅ Show you diagnostic information

### **STEP 2: Verify Table Structure**

Run this query to check the table exists:
```sql
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'attendance'
ORDER BY ordinal_position;
```

**Expected Output:**
```
column_name          | data_type
---------------------|----------------
id                   | uuid
employee_number      | text
admin_number         | text
attendance_date      | date
check_in_time        | time without time zone
check_out_time       | time without time zone
attendance_status    | text
leave_request_id     | uuid
notes                | text
created_at           | timestamp with time zone
updated_at           | timestamp with time zone
```

### **STEP 3: Check for Existing Data**

```sql
SELECT COUNT(*) as total_records 
FROM attendance;
```

**If COUNT = 0:** No attendance records exist. Users need to check in via Kiosk Mode to create records.

**If COUNT > 0:** Records exist. Proceed to Step 4.

### **STEP 4: Test Direct Query**

Try querying attendance for a specific employee:
```sql
SELECT 
  a.*,
  lr.leave_type,
  lr.reason
FROM attendance a
LEFT JOIN leave_requests lr ON lr.id = a.leave_request_id
WHERE a.employee_number = 'EMP-1001'  -- Replace with actual employee number
ORDER BY a.attendance_date DESC
LIMIT 10;
```

**If this works:** The issue is in the RLS policies or the frontend code.

**If this fails:** Check the employee_number format.

### **STEP 5: Check Employee Numbers**

Make sure the employee numbers in the `attendance` table match those in the `employees` table:

```sql
-- Check employee numbers in employees table
SELECT employee_number FROM employees LIMIT 10;

-- Check employee numbers in attendance table
SELECT DISTINCT employee_number FROM attendance LIMIT 10;
```

They should match exactly (e.g., `'EMP-1001'`, not `'1001'` or `'emp-1001'`).

### **STEP 6: Disable RLS (Temporary Testing)**

If the queries work in SQL Editor but not in the app:

```sql
ALTER TABLE attendance DISABLE ROW LEVEL SECURITY;
```

⚠️ **Important:** This is for testing only. In production, you should use proper RLS policies:

```sql
ALTER TABLE attendance ENABLE ROW LEVEL SECURITY;

-- Allow all authenticated users to read attendance
CREATE POLICY "Allow authenticated users to read attendance"
ON attendance FOR SELECT
TO authenticated
USING (true);

-- Allow system to insert attendance
CREATE POLICY "Allow system to insert attendance"
ON attendance FOR INSERT
TO authenticated
WITH CHECK (true);

-- Allow system to update attendance
CREATE POLICY "Allow system to update attendance"
ON attendance FOR UPDATE
TO authenticated
USING (true);
```

### **STEP 7: Add Sample Data (Testing)**

If you want to test with sample data:

```sql
INSERT INTO attendance (
  employee_number,
  attendance_date,
  check_in_time,
  check_out_time,
  attendance_status
) VALUES
  ('EMP-1001', CURRENT_DATE, '08:30:00', '17:00:00', 'present'),
  ('EMP-1001', CURRENT_DATE - INTERVAL '1 day', '08:00:00', '17:00:00', 'present'),
  ('EMP-1001', CURRENT_DATE - INTERVAL '2 days', '09:15:00', '17:00:00', 'late'),
  ('EMP-1001', CURRENT_DATE - INTERVAL '3 days', '08:30:00', '17:00:00', 'present'),
  ('EMP-1001', CURRENT_DATE - INTERVAL '4 days', NULL, NULL, 'absent')
ON CONFLICT (employee_number, attendance_date) DO NOTHING;
```

⚠️ Replace `'EMP-1001'` with an actual employee number from your `employees` table.

### **STEP 8: Verify in the Application**

1. Log in as **Super Admin**
2. Go to **Members** page
3. Click on an employee
4. Click the **📅 Calendar** button to expand attendance history
5. You should now see the attendance records

---

## 🔍 Advanced Troubleshooting

### Issue: "relation 'attendance' does not exist"

**Solution:** The table hasn't been created. Run the CREATE TABLE statement in Step 1.

### Issue: "column 'employee_number' does not exist"

**Solution:** The table structure is wrong. Drop and recreate:
```sql
DROP TABLE IF EXISTS attendance CASCADE;
-- Then run the CREATE TABLE from FIX_ATTENDANCE_HISTORY_DISPLAY.sql
```

### Issue: "No attendance records found" even with data

**Possible causes:**
1. **Wrong employee number format:** Check the employee_number values match exactly
2. **RLS blocking:** Disable RLS or check policies
3. **JavaScript error:** Check browser console for errors
4. **Supabase client not configured:** Check `/src/lib/supabaseClient.ts` configuration

### Issue: Attendance shows for some employees but not others

**Solution:** Check which employees have records:
```sql
SELECT 
  e.employee_number,
  e.full_name,
  COUNT(a.id) as attendance_count
FROM employees e
LEFT JOIN attendance a ON a.employee_number = e.employee_number
GROUP BY e.employee_number, e.full_name
ORDER BY attendance_count DESC;
```

---

## 📋 Checklist

Before reporting the issue as "not fixed", please verify:

- [ ] `attendance` table exists in Supabase
- [ ] Table has columns: `employee_number`, `attendance_date`, `check_in_time`, `check_out_time`, `attendance_status`
- [ ] At least one attendance record exists in the table
- [ ] RLS is disabled OR permissive policies are created
- [ ] Employee numbers match between `employees` and `attendance` tables
- [ ] Direct SQL query returns data
- [ ] Browser console shows no JavaScript errors
- [ ] Supabase client is properly configured with correct Project ID and API key

---

## 🎯 Expected Behavior

After fixing:

### For Super Admin:
1. Go to **Members** page
2. See a list of all employees and admins
3. Click the **📅** button next to any member
4. See the last 10 attendance records displayed inline with:
   - Date
   - Check-in time
   - Check-out time
   - Status (Present/Late/Absent/Paid Leave)
   - Leave details (if applicable)

### For Admin:
1. Go to **My Team** page
2. See a list of employees in your department
3. Click the **📅** button next to any employee
4. See the last 10 attendance records

### For Employee Detail View:
1. Click on an employee's name/card
2. See detailed employee information
3. Scroll to "Attendance History" section
4. See up to 100 recent attendance records in a table

---

## 🔗 Related Files

- `/FIX_ATTENDANCE_HISTORY_DISPLAY.sql` - Main diagnostic and fix script
- `/src/app/pages/SuperAdminMembers.tsx` - Super Admin members page
- `/src/app/pages/Members.tsx` - Admin members page
- `/src/lib/supabaseClient.ts` - Supabase configuration
- `/SUPABASE_SCHEMA.md` - Database schema documentation

---

## 💡 Prevention

To prevent this issue in the future:

1. **Always use the correct table name** (`attendance`, not `attendance_records`)
2. **Test Kiosk Mode** to ensure it's creating attendance records
3. **Check console logs** for database errors
4. **Monitor RLS policies** when deploying
5. **Validate employee_number format** is consistent across all tables

---

## ✅ Success Criteria

You'll know the fix worked when:

1. ✅ Clicking the calendar button shows attendance records (not "No records found")
2. ✅ Records display with correct dates, times, and status
3. ✅ Leave records show leave type and reason
4. ✅ Data matches what's in the database
5. ✅ No errors in browser console

---

**Need more help?** Check the browser console for error messages and run the diagnostic queries above.
