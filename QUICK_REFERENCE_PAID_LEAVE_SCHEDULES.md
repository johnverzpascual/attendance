# 🚀 QUICK REFERENCE: Paid Leave in Schedules

## How It Works

```
Leave Approved → Backend Creates → Schedule Shows
     ↓              ↓                    ↓
  Admin          2 Things:          Visual
 Clicks        1. Attendance      Indicators
 "Approve"     2. Schedule      Automatically
                 Entry          Appear
```

---

## What Gets Created

When leave is approved, the system creates **TWO** things:

### 1. Attendance Record (KV Store)
```javascript
Key: attendance:EMP-001:paid-leave:timestamp:0
Value: {
  type: 'PAID_LEAVE',
  hours_worked: 8,
  timestamp: '2026-04-15T08:00:00.000Z'
}
```

### 2. Schedule Entry (KV Store) 🆕 NEW
```javascript
Key: schedule:EMP-001:2026-04-15
Value: {
  is_paid_leave: true,  ← This is the key!
  shift_start: null,
  shift_end: null
}
```

---

## Where You See It

### 📱 **Employee View** (My Schedule)
```
┌─────────────────────────────────┐
│ Apr 15  Monday  Paid Leave      │
│ Status: 🏖️ PAID LEAVE (Purple) │
└─────────────────────────────────┘
```

### 📊 **Admin View** (Manage Team Schedule)
```
┌──────────────┐
│ Paid Leave   │ ← Yellow cell
│ 8 Hours      │
└──────────────┘
```

### 🔧 **Super Admin View** (same as Admin)
```
┌──────────────┐
│ Paid Leave   │ ← Yellow cell
│ 8 Hours      │
└──────────────┘
```

---

## Files Modified

| File | What Changed |
|------|--------------|
| `/supabase/functions/server/index.tsx` | ✅ Creates schedule entries when leave approved (lines 1079-1140) |
| `/src/app/pages/EmployeeSchedule.tsx` | ✅ Checks `is_paid_leave` flag and shows purple badge |
| `/src/app/pages/SuperAdminSchedule.tsx` | ✅ Displays yellow paid leave cells in grid |
| `/src/app/pages/ManageSchedule_new.tsx` | ✅ Displays yellow paid leave cells in grid |

---

## Backend Logic (Simplified)

```javascript
// In: PUT /leave-requests/:id/status
if (status === 'approved') {
  for each day in leave period {
    // 1. Create attendance record
    await set(`attendance:...`, { type: 'PAID_LEAVE' });
    
    // 2. Create schedule entry 🆕
    await set(`schedule:...`, { is_paid_leave: true });
  }
  
  // 3. Deduct from balance
  await updateLeaveBalance(newBalance);
}
```

---

## Testing Checklist

- [ ] Submit leave request for tomorrow
- [ ] Admin approves the request
- [ ] Employee sees purple "PAID LEAVE" badge in schedule
- [ ] Admin sees yellow paid leave cell in team schedule
- [ ] Leave balance decreased by correct amount
- [ ] Backend logs show "Created X schedule entrie(s)"

---

## Color Guide

| View | Color | Purpose |
|------|-------|---------|
| Employee Schedule | Purple (#8B5CF6) | Clear personal indicator |
| Admin Grid | Yellow (gradient) | Stands out in schedule grid |
| Super Admin Grid | Yellow (gradient) | Consistent with admin view |

---

## Key Points

✅ **Automatic** - No manual schedule updates needed
✅ **Dual Storage** - Both attendance & schedule updated
✅ **Visual** - Clear indicators in all views
✅ **Auditable** - Links to original leave request
✅ **Secure** - Cannot be manually edited (read-only)

---

## Troubleshooting

**Q: Leave approved but not showing in schedule?**
A: Check backend logs for "Created X schedule entrie(s)" message. Make sure edge function is deployed.

**Q: Schedule shows paid leave but no attendance record?**
A: Both should exist. Check KV store with keys starting with `attendance:` and `schedule:`

**Q: Color not showing correctly?**
A: Clear browser cache. Check that `is_paid_leave` flag is true in schedule data.

---

## Next Steps

After approving a leave request:
1. Refresh employee schedule page → Should see purple badges
2. Check admin team schedule → Should see yellow cells
3. Verify in backend logs → Should see creation messages
4. Check leave balance → Should be deducted correctly

---

**🎉 System Complete! Approved leave automatically appears in all schedules.**
