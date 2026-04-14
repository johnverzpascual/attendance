# ⚡ QUICK FIX: Leave Balance Error

## Problem
```
❌ Insufficient leave balance. You have 0 day(s) remaining
```

## Solution (3 Steps)

### 1️⃣ Deploy Edge Function
```
Supabase Dashboard → Edge Functions → Deploy "server"
```

### 2️⃣ Login as Super Admin
```
Username: Your super admin credentials
```

### 3️⃣ Reset Leave Balance
```
Navigate to: "Reset Leave Balance" in sidebar

For EMP-1054 specifically:
1. Enter: EMP-1054
2. Balance: 12
3. Click: "Reset This Employee"
4. Confirm

OR reset all employees:
1. Click: "Reset All Employees"
2. Confirm
```

## Test Fix
```
1. Login as employee (EMP-1054)
2. Submit leave request
3. ✅ Should work now!
```

## New Page Added
- **Route:** `/super-admin/reset-leave-balance`
- **Icon:** RefreshCw (Refresh icon)
- **Location:** Super Admin sidebar

---

**That's it! Simple 3-step fix.** 🎉
