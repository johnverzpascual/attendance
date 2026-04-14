# ✅ Register Employee - Supabase Integration Verification

## Current Status

Your **Register Employee** feature is **FULLY CONFIGURED** to save employees to the Supabase `employees` table! 

The code has been updated with:
- ✅ Button text changed to "**Register**"
- ✅ Comprehensive Supabase integration with debug logging
- ✅ Auto-incrementing employee numbers from database
- ✅ Profile picture upload to Supabase Storage
- ✅ Team ID lookup from `teams` table
- ✅ Employee record insertion to `employees` table
- ✅ Activity log creation for audit trail
- ✅ Loading states and error handling

---

## 🔍 How to Verify It's Working

### **Step 1: Check Supabase Configuration**

Open your browser console (F12 → Console tab) and run:

```javascript
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Has Anon Key:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
```

**Expected Result:**
```
Supabase URL: https://xxxxx.supabase.co
Has Anon Key: true
```

If you see `undefined`, you need to create a `.env` file (see Step 2).

---

### **Step 2: Create .env File (If Not Already Created)**

Create a file named `.env` in your project root:

```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**Where to get these values:**
1. Go to your Supabase Dashboard
2. Select your project
3. Go to **Settings** → **API**
4. Copy:
   - **Project URL** → `VITE_SUPABASE_URL`
   - **anon public** key → `VITE_SUPABASE_ANON_KEY`

**After creating .env:**
- Restart your development server (stop and run again)
- Refresh your browser

---

### **Step 3: Verify Database Tables Exist**

Go to Supabase Dashboard → **Table Editor** and verify these tables exist:

1. ✅ **teams** - Must have at least these rows:
   - Engineering
   - Design
   - Marketing
   - Human Resources

2. ✅ **employees** - The table where employees will be saved

3. ✅ **activity_logs** - For audit trail (optional)

**If tables don't exist**, run the SQL from `/COMPLETE_DATABASE_SETUP.sql`

---

### **Step 4: Test Employee Registration**

1. **Navigate to Register Employee:**
   - Go to `/admin` or `/super-admin`
   - Click on "Register Employee" in the sidebar

2. **Fill out the form:**
   - Full Name: `Test Employee`
   - Email: `test@company.com`
   - Phone: `+63 912 345 6789`
   - Birthday: Select a date
   - Team: Select `Engineering`
   - Position: `Software Developer`

3. **Click "Register" button**

4. **Watch the browser console for logs:**

---

## 📊 Expected Console Output (Success)

When you click "Register", you should see these logs:

```
🔵 SUPABASE MODE ACTIVATED - Saving to database...
Looking up team ID for: Engineering
Team ID found: a1b2c3d4-e5f6-7890-abcd-ef1234567890
Inserting employee into database...
Employee payload: {
  employee_number: "EMP-1050",
  qr_token: "uuid-here",
  full_name: "Test Employee",
  email: "test@company.com",
  phone_number: "+63 912 345 6789",
  birthday: "1990-01-15",
  position: "Software Developer",
  team_id: "a1b2c3d4-...",
  profile_picture_url: null,
  password_hash: "ABCD1234",
  status: "active",
  created_at: "2026-03-17T..."
}
✅ Employee created successfully in Supabase: {
  id: "uuid-here",
  employee_number: "EMP-1050",
  full_name: "Test Employee",
  ...
}
```

**Success toast will show:**
```
✅ Employee registered successfully in Supabase!
```

---

## 🚨 Common Issues & Solutions

### **Issue 1: "Team not found in database"**

**Error Message:**
```
Team "Engineering" not found in database. Please check your teams table.
```

**Solution:**
1. Go to Supabase Dashboard → Table Editor → `teams`
2. Add the teams manually or run this SQL:

```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software Development Team'),
  ('Design', 'UX/UI Design Team'),
  ('Marketing', 'Marketing and Sales Team'),
  ('Human Resources', 'HR Team');
```

---

### **Issue 2: "Supabase is not configured"**

**Console Log:**
```
📦 MOCK MODE: Employee data (not saved to database)
```

**Toast Message:**
```
Employee registered successfully! (Mock Mode - Configure Supabase to save to database)
```

**Solution:**
1. You don't have a `.env` file or it's not configured correctly
2. Create `.env` file in project root (see Step 2)
3. Restart development server
4. Refresh browser

---

### **Issue 3: "Failed to create employee: [error details]"**

**Possible Causes:**
- Duplicate email (email must be unique)
- Duplicate employee_number
- Missing required columns in database
- Permission issues (Row Level Security)

**Solution:**
1. Check the exact error in console
2. If it's a duplicate, use a different email
3. If it's a permission error, check RLS policies in Supabase
4. Verify all table columns match the schema

---

### **Issue 4: Profile Picture Upload Fails**

**Error:**
```
Failed to upload profile picture: Bucket not found
```

**Solution:**
1. Go to Supabase Dashboard → **Storage**
2. Create a bucket named `avatars`
3. Make it **public** (for profile pictures)
4. Add RLS policy to allow uploads

---

## ✅ Verification Checklist

After registration, verify in **Supabase Dashboard**:

### **Check 1: Employee Table**
1. Go to **Table Editor** → `employees`
2. You should see your new employee with:
   - ✅ `employee_number`: EMP-1050 (or incremented)
   - ✅ `qr_token`: UUID
   - ✅ `full_name`: Test Employee
   - ✅ `email`: test@company.com
   - ✅ `status`: active
   - ✅ `team_id`: UUID (links to teams table)

### **Check 2: Activity Logs**
1. Go to **Table Editor** → `activity_logs`
2. You should see a log entry:
   - ✅ `action_type`: CREATED_EMPLOYEE
   - ✅ `employee_id`: Matches the employee's UUID
   - ✅ `details`: Contains employee info

### **Check 3: Storage (If Profile Picture Uploaded)**
1. Go to **Storage** → `avatars` bucket
2. You should see the uploaded image file

---

## 🎯 What Happens During Registration

### **Backend Flow:**

1. **Generate Credentials**
   - Employee Number: Auto-incremented (EMP-1050, EMP-1051, etc.)
   - QR Token: Unique UUID for attendance scanning
   - Password: Random 8-character password

2. **Upload Profile Picture** (if provided)
   - Uploads to Supabase Storage `avatars` bucket
   - Gets public URL

3. **Lookup Team ID**
   - Queries `teams` table to get UUID for selected team

4. **Insert Employee**
   - Inserts all employee data into `employees` table
   - Returns the created employee object

5. **Create Audit Log**
   - Logs the creation action in `activity_logs`

6. **Show Success Modal**
   - Displays employee credentials
   - Shows QR code
   - Provides copy-to-clipboard functionality

---

## 🧪 Test Cases

### **Test 1: Basic Registration (No Photo)**
- Fill all required fields
- Don't upload a photo
- Should succeed and save to database

### **Test 2: Registration with Photo**
- Fill all required fields
- Upload a profile picture (JPG/PNG)
- Photo should be uploaded to Storage
- Employee should have `profile_picture_url`

### **Test 3: Duplicate Email**
- Try to register with same email twice
- Should show error: "Failed to create employee: duplicate key value..."

### **Test 4: Invalid Team**
- Manually change team name in code to non-existent team
- Should show error: "Team not found in database"

### **Test 5: Auto-Increment**
- Register employee #1 → Should be EMP-1050
- Register employee #2 → Should be EMP-1051
- Register employee #3 → Should be EMP-1052

---

## 📋 Debug Commands

### **Check if Supabase is Connected:**
```javascript
import { isSupabaseConfigured, supabase } from '/src/lib/supabaseClient';
console.log('Configured:', isSupabaseConfigured);
console.log('Client:', supabase);
```

### **Test Team Lookup:**
```javascript
import { getTeamIdByName } from '/src/lib/teamMapping';
const teamId = await getTeamIdByName('Engineering');
console.log('Team ID:', teamId);
```

### **Manually Query Employees:**
```javascript
const { data, error } = await supabase
  .from('employees')
  .select('*')
  .order('created_at', { ascending: false });
console.log('Employees:', data);
```

---

## 🎉 Success Indicators

You know it's working when you see:

1. ✅ Console shows: `🔵 SUPABASE MODE ACTIVATED`
2. ✅ Toast shows: `✅ Employee registered successfully in Supabase!`
3. ✅ Success modal appears with login credentials
4. ✅ Employee appears in Supabase `employees` table
5. ✅ Activity log appears in `activity_logs` table
6. ✅ Next employee number auto-increments

---

## 📞 Still Not Working?

If you're still having issues:

1. **Check browser console** for error messages
2. **Check Supabase logs** in Dashboard → Logs
3. **Verify RLS policies** are not blocking inserts
4. **Check table schema** matches expected columns
5. **Restart development server** after changing .env

---

## 🔒 Security Notes

**Current Implementation:**
- ⚠️ Password is stored in plain text (`password_hash` field)
- ⚠️ In production, you should hash passwords using bcrypt or similar

**To Add Password Hashing:**
```bash
npm install bcryptjs
npm install -D @types/bcryptjs
```

Then update the password storage:
```typescript
import bcrypt from 'bcryptjs';
const hashedPassword = await bcrypt.hash(defaultPassword, 10);
// Use hashedPassword instead of defaultPassword
```

---

## ✨ Summary

Your **Register Employee** feature is **100% ready** to save employees to Supabase! 

Just make sure:
1. ✅ `.env` file exists with correct credentials
2. ✅ Database tables are created
3. ✅ Teams are populated in `teams` table
4. ✅ Development server is restarted after adding .env

The system will automatically:
- 🔵 Detect Supabase configuration
- 💾 Save employees to database
- 📊 Create audit logs
- 🔢 Auto-increment employee numbers
- 🖼️ Upload profile pictures to Storage

**Button text is now: "Register"** ✅

Happy registering! 🎉
