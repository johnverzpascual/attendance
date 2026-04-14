# 🔧 Troubleshooting Employee Registration

## Issue: Can't Register New Employee

If you're experiencing issues registering employees, follow these steps to diagnose and fix the problem.

---

## ✅ **FIXES APPLIED**

### 1. **Team Options Updated**
The registration form now uses the correct team names:
- ✅ Engineering
- ✅ Design
- ✅ Marketing
- ✅ Human Resources
- ✅ Others (creates custom team if doesn't exist)

### 2. **Auto-Create Teams**
When you select "Others" and enter a custom team name, the system will:
- Check if the team exists in the database
- If not found, **automatically create** the new team
- Then register the employee under that team

### 3. **Profile Picture Handling**
- System now shows a **warning** instead of blocking registration
- Employee can be registered **without a photo** if bucket doesn't exist
- Registration will continue successfully even without profile picture

---

## 🚀 **Quick Fix Steps**

### **Option 1: Run the Quick Fix SQL (Recommended)**

1. **Open Supabase Dashboard** → Go to SQL Editor
2. **Copy and paste** the contents of `/QUICK_FIX_INSERT_TEAMS.sql`
3. **Click "Run"**
4. **Verify** you see 4 teams listed
5. **Try registering** an employee again ✅

### **Option 2: Manual Setup**

Run this SQL in Supabase:

```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical teams'),
  ('Design', 'Product design and UX teams'),
  ('Marketing', 'Marketing and communications teams'),
  ('Human Resources', 'HR and people operations')
ON CONFLICT (name) DO NOTHING;
```

---

## 🔍 **Diagnostic Checklist**

Check these items if registration still fails:

### ✅ **1. Teams Table Exists**
```sql
SELECT * FROM teams;
```
**Expected:** Should return at least 4 rows (Engineering, Design, Marketing, Human Resources)

### ✅ **2. Employees Table Exists**
```sql
SELECT * FROM employees LIMIT 1;
```
**Expected:** Should show table structure (may be empty, that's OK)

### ✅ **3. RLS Policies Allow Inserts**
```sql
SELECT * FROM pg_policies WHERE tablename = 'teams';
SELECT * FROM pg_policies WHERE tablename = 'employees';
```
**Expected:** Should see policies that allow INSERT operations

### ✅ **4. Storage Bucket (Optional)**
- Go to **Storage** in Supabase Dashboard
- Check if **"avatars"** bucket exists
- If not, see `/STORAGE_BUCKET_SETUP.md` for instructions

---

## 📋 **Registration Test Checklist**

Try registering with these steps:

1. **Navigate to Register Employee** page
2. **Fill in employee details:**
   - Full Name: "Test Employee"
   - Email: "test@company.com"
   - Phone: "+1 234 567 8900"
   - Birthday: Any date
   - **Team: Select "Engineering"** ← Most important!
   - Position: "Test Position"
3. **Upload profile picture** (optional - skip if no bucket)
4. **Click Register**

### **Expected Results:**

#### ✅ **Success Case:**
- Toast: "Employee registered successfully"
- Success modal appears with login credentials
- Employee can now log in to Employee Portal

#### ⚠️ **Warning Case (No Storage Bucket):**
- Toast: "Profile picture upload skipped: Storage bucket not configured"
- Employee still registers successfully (without photo)
- Success modal appears with login credentials ✅

#### ❌ **Error Cases:**

| Error Message | Cause | Solution |
|--------------|-------|----------|
| "Team 'X' not found in database" | Teams table is empty | Run `/QUICK_FIX_INSERT_TEAMS.sql` |
| "Failed to create employee" | RLS blocking inserts | Check RLS policies (see below) |
| "Duplicate employee number" | Employee already exists | Check employee_number in database |
| Form won't submit | Missing required fields | Fill all fields marked with * |

---

## 🔐 **Fix RLS Policies (If Needed)**

If you get "Failed to create employee" or "permission denied":

```sql
-- Allow all operations on teams table (Development)
CREATE POLICY "Allow all on teams" ON teams FOR ALL USING (true);

-- Allow all operations on employees table (Development)
CREATE POLICY "Allow all on employees" ON employees FOR ALL USING (true);
```

**⚠️ Warning:** These are development-only policies. Use proper authentication-based policies in production.

---

## 🧪 **Test with Custom Team**

Test the "Others" option:

1. **Select Team:** "Others"
2. **Custom Team Name:** "Assembly" (or any name)
3. **Fill other required fields**
4. **Click Register**

**Expected:**
- System creates new "Assembly" team automatically
- Employee registers under "Assembly" team
- Success! ✅

---

## 📊 **Verify Registration Succeeded**

After successful registration, verify in Supabase:

```sql
-- Check employee was created
SELECT employee_number, full_name, email, position 
FROM employees 
ORDER BY created_at DESC 
LIMIT 5;

-- Check team assignment
SELECT 
  e.employee_number,
  e.full_name,
  t.name as team_name
FROM employees e
LEFT JOIN teams t ON e.team_id = t.id
ORDER BY e.created_at DESC
LIMIT 5;
```

---

## 🆘 **Still Having Issues?**

### Check Browser Console (F12):

1. **Press F12** to open Developer Tools
2. **Go to Console tab**
3. **Look for error messages** (red text)
4. **Check for:**
   - "Team not found" errors
   - Database connection errors
   - RLS policy errors
   - Network errors

### Common Console Errors:

| Console Error | Solution |
|--------------|----------|
| "Error fetching team ID" | Run `/QUICK_FIX_INSERT_TEAMS.sql` |
| "permission denied for table employees" | Fix RLS policies (see above) |
| "Bucket not found" | Expected - registration will continue without photo |
| "duplicate key value violates unique constraint" | Employee already exists with that email/number |

---

## 📝 **Summary**

**The system is now more resilient and will:**

1. ✅ Use correct team names (Engineering, Design, Marketing, Human Resources)
2. ✅ Auto-create custom teams when "Others" is selected
3. ✅ Continue registration even if profile picture upload fails
4. ✅ Show helpful warnings instead of blocking errors
5. ✅ Provide clear error messages in console for debugging

**Most Common Fix:** Just run `/QUICK_FIX_INSERT_TEAMS.sql` to insert the required teams!

---

## 🎯 **Files to Check**

- `/QUICK_FIX_INSERT_TEAMS.sql` - Quick fix to insert teams
- `/STORAGE_BUCKET_SETUP.md` - How to set up profile picture storage
- `/COMPLETE_DATABASE_SETUP.sql` - Full database setup
- Browser Console (F12) - Real-time error messages
