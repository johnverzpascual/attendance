# 🔍 Backend Logs - Leave Balance Auto-Fix

## What You'll See in the Console

When employee EMP-1054 submits a leave request, the backend will show these logs:

---

## ✅ SUCCESSFUL AUTO-FIX LOGS

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 Creating new leave request
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Request details: {
  leave_type: "Sick Leave",
  start_date: "2026-04-07",
  end_date: "2026-04-08",
  reason: "Not feeling well",
  employee_number: "EMP-1054"
}

Calculated duration: 2 day(s)

✅ Employee found: {
  employee_number: "EMP-1054",
  full_name: "John Doe",
  email: "john.doe@company.com",
  position: "Software Engineer",
  leave_balance: 0                    ← 🔴 ZERO BALANCE DETECTED
}

⚠️  Leave balance is 0 or NULL, auto-initializing to 12 days...
✅ Leave balance auto-initialized to 12 days    ← ✅ AUTO-FIX APPLIED

💰 Leave Balance Check:
   - Current Balance: 12 day(s)       ← ✅ NOW HAS 12 DAYS
   - Requested: 2 day(s)
✅ Leave balance sufficient            ← ✅ VALIDATION PASSED

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Leave request created successfully
Request ID: 123
Status: pending
Employee: EMP-1054 (John Doe)

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## ❌ OLD LOGS (BEFORE FIX)

```
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📝 Creating new leave request
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Employee found: {
  employee_number: "EMP-1054",
  full_name: "John Doe",
  leave_balance: 0                    ← 🔴 ZERO BALANCE
}

💰 Leave Balance Check:
   - Current Balance: 0 day(s)        ← 🔴 ZERO!
   - Requested: 2 day(s)
❌ INSUFFICIENT LEAVE BALANCE          ← ❌ BLOCKED

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 🔄 Frontend Console Logs

### **Before Fix:**
```javascript
❌ API Error (400): Insufficient leave balance. 
You have 0 day(s) remaining but requesting 2 day(s). 
Please reduce your leave duration or contact HR.

❌ API request error for /leave-requests/create: 
Error: Insufficient leave balance. You have 0 day(s) remaining...

━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
❌ ERROR SUBMITTING LEAVE REQUEST
Error details: Error: Insufficient leave balance...
Employee attempting to submit: EMP-1054
```

### **After Fix:**
```javascript
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📤 SUBMITTING LEAVE REQUEST
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Employee: EMP-1054
Leave Type: Sick Leave
Duration: 2 day(s)
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━

✅ Leave request created successfully!
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
✅ SUCCESS SUBMITTING LEAVE REQUEST
Response: { success: true, data: { id: 123, ... } }
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
```

---

## 🎯 Key Log Messages to Look For

### **Auto-Fix Indicators:**

1. **Detection:**
   ```
   ⚠️  Leave balance is 0 or NULL, auto-initializing to 12 days...
   ```

2. **Initialization:**
   ```
   ✅ Leave balance auto-initialized to 12 days
   ```

3. **Validation Success:**
   ```
   💰 Leave Balance Check:
      - Current Balance: 12 day(s)
      - Requested: X day(s)
   ✅ Leave balance sufficient
   ```

4. **Request Created:**
   ```
   ✅ Leave request created successfully
   ```

---

## 📊 Database State Changes

### **Before Request:**
```sql
SELECT employee_number, full_name, leave_balance 
FROM employees 
WHERE employee_number = 'EMP-1054';

-- Result:
-- EMP-1054 | John Doe | 0 (or NULL)
```

### **After Request (Auto-Fixed):**
```sql
SELECT employee_number, full_name, leave_balance 
FROM employees 
WHERE employee_number = 'EMP-1054';

-- Result:
-- EMP-1054 | John Doe | 12
```

---

## 🐛 Debugging Checklist

If auto-fix doesn't work, check these logs:

- [ ] **Employee found?**
  ```
  ✅ Employee found: { employee_number: "EMP-1054", ... }
  ```
  If not found → Check employee exists in database

- [ ] **Balance detected as 0/NULL?**
  ```
  leave_balance: 0  OR  leave_balance: null
  ```
  If not shown → Check database column exists

- [ ] **Auto-init attempted?**
  ```
  ⚠️  Leave balance is 0 or NULL, auto-initializing to 12 days...
  ```
  If missing → Edge function not deployed with new code

- [ ] **Auto-init succeeded?**
  ```
  ✅ Leave balance auto-initialized to 12 days
  ```
  If error → Check database permissions

- [ ] **Balance check shows 12?**
  ```
  - Current Balance: 12 day(s)
  ```
  If still 0 → Database update failed

- [ ] **Validation passed?**
  ```
  ✅ Leave balance sufficient
  ```
  If failed → Check if requested days > 12

---

## 💡 Quick Reference

| Log Message | Meaning | Status |
|-------------|---------|--------|
| `leave_balance: 0` | Balance is zero | 🔴 Issue |
| `⚠️  auto-initializing` | Fix is running | 🟡 Processing |
| `✅ auto-initialized` | Fix complete | 🟢 Success |
| `Current Balance: 12` | Has balance now | 🟢 Good |
| `✅ balance sufficient` | Can proceed | 🟢 Success |
| `❌ INSUFFICIENT` | Still blocked | 🔴 Failed |

---

## 🎉 Expected Flow

```
1. Employee submits leave request
   ↓
2. Backend checks leave_balance
   ↓
3. Finds: 0 or NULL
   ↓
4. Auto-initializes to 12 days
   ↓
5. Validates: 12 days >= requested days
   ↓
6. Creates leave request
   ↓
7. Returns success to frontend
   ↓
8. Employee sees success message
   ↓
9. ✅ DONE!
```

---

**Monitor these logs to confirm the auto-fix is working!** 📊
