# 🚀 Quick Test Guide - Register Employee

## ⚡ 30-Second Test

### **1. Fill the Form**
```
Full Name:    John Doe
Email:        john@company.com
Phone:        +63 912 345 6789
Birthday:     1990-01-15
Team:         Engineering
Position:     Software Developer
```

### **2. Click "Register" Button** 
(Button text changed from "Create Account" to "Register" ✅)

### **3. Watch Console (F12)**
Expected output:
```
🔵 SUPABASE MODE ACTIVATED - Saving to database...
Looking up team ID for: Engineering
Team ID found: [uuid]
Inserting employee into database...
Employee payload: {...}
✅ Employee created successfully in Supabase: {...}
```

### **4. Check Supabase**
Go to: **Supabase Dashboard → Table Editor → employees**

You should see:
```
employee_number: EMP-1050
full_name:       John Doe
email:           john@company.com
status:          active
```

---

## ✅ If You See This = SUCCESS

- ✅ Console: `🔵 SUPABASE MODE ACTIVATED`
- ✅ Toast: `✅ Employee registered successfully in Supabase!`
- ✅ Modal shows employee credentials
- ✅ Employee appears in Supabase `employees` table

---

## ❌ If You See This = Need .env File

- ❌ Console: `📦 MOCK MODE`
- ❌ Toast: `Employee registered successfully! (Mock Mode - Configure Supabase...)`
- ❌ Employee NOT in Supabase table

**Fix:** Create `.env` file with:
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOi...
```
Then restart server and refresh browser.

---

## 🔧 Quick Fixes

### **"Team not found"**
Run in Supabase SQL Editor:
```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software Development Team'),
  ('Design', 'UX/UI Design Team'),
  ('Marketing', 'Marketing and Sales Team'),
  ('Human Resources', 'HR Team');
```

### **"Duplicate email"**
Use a different email address.

### **No console logs**
Open browser console: Right-click → Inspect → Console tab

---

## 📊 Where It Saves

**Table:** `employees`
**File:** `/src/app/pages/RegisterEmployee.tsx`
**Line:** 232 → `.from("employees")`

**Full Code:**
```typescript
const { data: employeeData, error: employeeError } =
  await supabase
    .from("employees")  // ← Saves here!
    .insert([employeePayload])
    .select()
    .single();
```

---

## 🎯 Button Changed

**Before:** "Create Account"
**After:** "Register" ✅

**With Loading State:**
- Idle: "Register"
- Loading: "Registering..." (with spinner)

---

## ✨ Summary

Your employee registration is **100% ready** to save to Supabase!

**Requirements:**
1. ✅ `.env` file with Supabase credentials
2. ✅ `employees` table exists
3. ✅ `teams` table populated
4. ✅ Development server restarted

**It will save to:** `employees` table in Supabase

**Button text:** "Register" ✅

**See full details:** `/REGISTER_EMPLOYEE_READY.md`
