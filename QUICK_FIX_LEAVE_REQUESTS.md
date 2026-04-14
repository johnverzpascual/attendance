# Quick Fix Guide: Leave Requests Not Showing

## 🚨 Problem
Leave requests filed by employees don't appear in admin/super admin portal.

## ✅ Solution (3 Simple Steps)

### Step 1: Register the Employee First
**Go to: Super Admin → Register Employee**

Make sure the employee exists in the database:
- Employee Number: EMP001 (or whatever ID you're using)
- Full Name: Sarah Johnson
- Email: sarah.j@mnemosyne.com
- Phone: +1 234 567 8901
- Position: Senior Designer
- Department: Creative

**Important**: The employee MUST be registered in the database BEFORE submitting leave requests.

### Step 2: Submit Leave Request
**Go to: Employee → Request Leave**

Fill in the form and submit. Check browser console for:
```
✅ Leave request saved to database with ID: xxx
```

### Step 3: Refresh Admin Portal
**Go to: Admin/Super Admin → Leave Requests**

Click the **"Refresh"** button (top right corner)

The leave request should now appear with the employee name!

---

## 🔍 Still Not Working?

### Check Console Logs

**In Employee Portal (after submitting):**
```
📤 Submitting leave request: {...}
📥 Leave request response: {...}
✅ Leave request saved to database with ID: xxx
```

**In Admin Portal (when viewing leave requests):**
```
🔄 Fetching leave requests from database...
📥 Leave requests response: {...}
✅ Found X leave requests
```

### Common Issues

| Issue | Solution |
|-------|----------|
| Shows "Unknown Employee" | Employee not in database - Register employee first |
| No requests appear | Click "Refresh" button or reload page |
| Error in console | Check Supabase credentials are configured |
| Request not saving | Check server logs in Supabase dashboard |

---

## 📝 Quick Test

1. ✅ Register employee (Super Admin portal)
2. ✅ Submit leave request (Employee portal)  
3. ✅ Click "Refresh" in Admin portal
4. ✅ See leave request with employee name

---

## 🆘 Need More Help?

See detailed guides:
- `LEAVE_REQUEST_TROUBLESHOOTING.md` - Detailed debugging guide
- `LEAVE_REQUEST_FIX_SUMMARY.md` - Complete technical documentation

---

## 🎯 Key Points

- **Employee must exist in database first**
- **Use "Refresh" button to see new requests**
- **Check console logs for errors**
- **Ensure Supabase is configured**

---

**Updated:** All leave request functionality now includes comprehensive logging and error handling for easy debugging!
