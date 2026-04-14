# 🔧 FIX: Foreign Key Relationship Error

## ❌ Error Message:
```
Could not find a relationship between 'leave_requests' and 'employees' in the schema cache
Code: PGRST200
```

## ✅ Solution Steps:

### **Step 1: Run the Foreign Key Migration SQL**

1. Go to your **Supabase Dashboard**
2. Navigate to **SQL Editor**
3. Click **"New Query"**
4. Copy and paste the SQL from `/ADD_FOREIGN_KEY_RELATIONSHIP.sql`
5. Click **"Run"** to execute

### **Step 2: Reload Schema Cache (CRITICAL!)**

⚠️ **This step is MANDATORY - the error will persist without it!**

1. In Supabase Dashboard, go to **Settings → API**
2. Scroll down and click **"Reload schema cache"** button
3. Wait **10-15 seconds** for the cache to refresh
4. You should see a success message

### **Step 3: Redeploy the Edge Function**

Since the auto-deployment failed with 403 error, manually deploy:

**Option A: Via Supabase Dashboard (Easiest)**
1. Go to **Edge Functions** in Supabase Dashboard
2. Find the `make-server` function
3. Click **"Edit"**
4. Copy the entire content from `/supabase/functions/server/index.tsx`
5. Paste and click **"Deploy"**

**Option B: Via Supabase CLI**
```bash
# Install Supabase CLI if you haven't
npm install -g supabase

# Login to Supabase
supabase login

# Link your project
supabase link --project-ref YOUR_PROJECT_ID

# Deploy the function
supabase functions deploy make-server
```

### **Step 4: Verify the Fix**

1. Try **approving a leave request** as Admin
2. Check the browser console - you should see:
   ```
   ✅ Leave request status updated to: approved
   💼 CREATING PAID LEAVE ATTENDANCE RECORDS
   ✅ Created paid leave record for 2026-XX-XX (8 hours)
   ✅ Leave balance updated successfully
   ```
3. Check **Employee Portal → Attendance History** - you should see paid leave entries!

---

## 🎯 What This Fix Does:

1. **Creates Foreign Key** - Links `leave_requests.employee_number` → `employees.employee_number`
2. **Adds Leave Balance Column** - Each employee gets 12 days of paid leave
3. **Updates Backend Logic** - Fetches employee data separately (no reliance on foreign keys)
4. **Enables Automatic Processing** - When admin approves leave:
   - Creates 8-hour paid leave attendance records
   - Deducts days from employee balance
   - Shows in attendance history

---

## 🐛 Still Getting Errors?

**If you see "column leave_balance does not exist":**
- Run `/ADD_LEAVE_BALANCE_COLUMN.sql` in SQL Editor
- Reload schema cache again

**If deployment still fails with 403:**
- Check your Supabase project permissions
- Ensure you're logged into the correct Supabase account
- Try manual deployment via Dashboard (Option A above)

**If paid leave records don't show in attendance:**
- Check browser console for backend logs
- Verify the edge function was successfully deployed
- Test with a fresh leave request

---

## ✨ Expected Result:

After fixing, when an admin approves a 3-day leave request:
- ✅ Employee sees **3 paid leave entries** in attendance history
- ✅ Each entry shows **8 hours worked** (paid time)
- ✅ Employee's leave balance reduces from **12 → 9 days**
- ✅ Leave balance card updates automatically
