# 🔧 LEAVE BALANCE ERROR FIX GUIDE

## ❌ Error Description

```
Error: Insufficient leave balance. You have 0 day(s) remaining but requesting 1 day(s). 
Please reduce your leave duration or contact HR.
```

**Cause:** Employee EMP-1054 (and possibly other employees) has a `leave_balance` of 0 or NULL in the database.

---

## ✅ Solution Implemented

### **1. Backend API Endpoint Created**

Added a new endpoint to reset leave balances:

**Endpoint:** `POST /make-server-df988758/leave-balance/reset`

**Features:**
- Reset all employees with 0 or NULL balance
- Reset specific employee by employee number
- Configurable balance amount (default: 12 days)

**File Modified:** `/supabase/functions/server/index.tsx`

---

### **2. Super Admin UI Page Created**

Created a new page for Super Admins to reset leave balances:

**Page:** `/src/app/pages/ResetLeaveBalances.tsx`

**Features:**
- Reset all employees with 0/NULL balance in bulk
- Reset specific employee by employee number
- Set custom leave balance amount
- View detailed results of reset operation

**Route:** `/super-admin/reset-leave-balance`

---

### **3. Navigation Updated**

Added link to sidebar navigation:

**File:** `/src/app/components/Sidebar.tsx`
**Route:** `/src/app/routes.tsx`

**Menu Item:** "Reset Leave Balance" with RefreshCw icon

---

## 🚀 How to Use

### **Option 1: Reset All Employees (Recommended)**

1. **Login as Super Admin**
2. **Navigate to:** "Reset Leave Balance" in sidebar
3. **Click:** "Reset All Employees" button
4. **Confirm:** The action in the popup
5. **Result:** All employees with 0 or NULL balance will be set to 12 days

### **Option 2: Reset Specific Employee**

1. **Login as Super Admin**
2. **Navigate to:** "Reset Leave Balance" in sidebar
3. **Enter:** Employee number (e.g., EMP-1054)
4. **Optional:** Change balance amount (default: 12)
5. **Click:** "Reset This Employee" button
6. **Confirm:** The action in the popup

### **Option 3: Via API (Direct)**

```bash
# Reset all employees
curl -X POST \
  https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-df988758/leave-balance/reset \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"balance": 12}'

# Reset specific employee
curl -X POST \
  https://YOUR_PROJECT_ID.supabase.co/functions/v1/make-server-df988758/leave-balance/reset \
  -H "Authorization: Bearer YOUR_ANON_KEY" \
  -H "Content-Type: application/json" \
  -d '{"employee_number": "EMP-1054", "balance": 12}'
```

---

## 📋 Quick Fix for EMP-1054

### **Immediate Steps:**

1. **Deploy Edge Function** (if not already deployed):
   - Go to Supabase Dashboard → Edge Functions
   - Deploy the `server` function

2. **Login as Super Admin**

3. **Navigate to Reset Leave Balance page:**
   - Click "Reset Leave Balance" in sidebar

4. **Enter Employee Number:**
   - Type: `EMP-1054`
   - Leave balance at: `12`

5. **Click "Reset This Employee"**

6. **Verify:**
   - You should see success message
   - Check result table showing update

7. **Test:**
   - Login as employee EMP-1054
   - Submit a leave request
   - Should now work without error

---

## 🔍 How It Works

### **Backend Logic:**

```javascript
// For all employees
1. Query: Find all employees with leave_balance = NULL or 0
2. Update: Set leave_balance = 12 for each
3. Return: List of updated employees

// For specific employee
1. Update: Set leave_balance = 12 for employee_number
2. Return: Confirmation message
```

### **Database Update:**

```sql
-- What happens behind the scenes
UPDATE employees 
SET leave_balance = 12 
WHERE leave_balance IS NULL 
   OR leave_balance = 0;
```

---

## 📊 Expected Results

### **After Reset All Employees:**

```json
{
  "success": true,
  "updated_count": 5,
  "total_found": 5,
  "updates": [
    {
      "employee_number": "EMP-1054",
      "name": "John Doe",
      "old_balance": 0,
      "new_balance": 12
    },
    // ... more employees
  ],
  "message": "Successfully reset leave balance for 5 employee(s)"
}
```

### **After Reset Specific Employee:**

```json
{
  "success": true,
  "message": "Leave balance for EMP-1054 reset to 12 days",
  "employee_number": "EMP-1054",
  "new_balance": 12
}
```

---

## ⚠️ Important Notes

1. **Deploy Required:** The edge function MUST be deployed for the API to work
2. **Super Admin Only:** Only Super Admins can access this page
3. **Confirmation Required:** Both actions require user confirmation
4. **No Undo:** Once reset, the old balance is permanently changed
5. **Batch Processing:** Reset all processes employees one by one (may take a few seconds)

---

## 🐛 Troubleshooting

### **Problem: Still getting 0 balance error**

**Solution:**
1. Check if edge function is deployed
2. Verify employee was actually updated (check backend logs)
3. Try logging out and back in as employee
4. Hard refresh browser (Ctrl+F5)

### **Problem: Reset button disabled**

**Solution:**
- For specific employee: Enter valid employee number
- Check browser console for errors

### **Problem: API returns 500 error**

**Solution:**
1. Check edge function deployment status
2. Check Supabase logs for errors
3. Verify database has `leave_balance` column
4. Run SQL migration if column is missing

---

## 🎯 Prevention

### **For New Employees:**

When registering new employees, ensure `leave_balance` is set:

```javascript
// In employee registration
{
  employee_number: "EMP-XXX",
  full_name: "New Employee",
  leave_balance: 12  // ← Always set this!
}
```

### **Annual Reset:**

At the start of each year, use "Reset All Employees" to refresh balances for all employees.

---

## 📝 Files Changed

1. `/supabase/functions/server/index.tsx` - Added reset endpoint
2. `/src/app/pages/ResetLeaveBalances.tsx` - New page (created)
3. `/src/app/routes.tsx` - Added route
4. `/src/app/components/Sidebar.tsx` - Added navigation link

---

## ✅ Status

- [x] Backend endpoint created
- [x] Frontend page created
- [x] Navigation added
- [x] Route configured
- [x] Documentation complete
- [ ] **Edge function deployed** ← YOU MUST DO THIS!
- [ ] **Leave balances reset** ← USE THE PAGE!

---

## 🎉 After Fix

Once you've reset the leave balance:
- ✅ Employee can submit leave requests
- ✅ Leave balance shown correctly (12 days)
- ✅ Deductions work properly when leave approved
- ✅ No more "insufficient balance" errors

---

**Need Help?** Check the Super Admin → Reset Leave Balance page for a user-friendly interface!
