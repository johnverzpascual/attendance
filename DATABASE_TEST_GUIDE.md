# Quick Database Integration Test Guide 🧪

## How to Test Database Functionality

Follow these simple steps to verify that all database operations are working correctly.

---

## 🚀 Quick Test (5 Minutes)

### 1. Test Attendance Recording (QR Scanner)

**Steps:**
1. Navigate to **QR Scanner** page (Emergency Mode)
2. Click **"Test Scan"** button (or scan an actual QR code)
3. Watch the success animation

**What to Check:**
- ✅ Browser Console: Look for `✅ Attendance saved to database: { employeeId, action }`
- ✅ Supabase Dashboard: 
  - Go to Table Editor → `attendance_records`
  - You should see a new row with:
    - `employee_number`: The scanned employee ID
    - `action_type`: "IN" or "OUT"
    - `timestamp`: Current time
    - `device_type`: "qr_scanner"

---

### 2. Test Attendance Recording (Kiosk)

**Steps:**
1. Navigate to **Kiosk Mode** page
2. Click **"Test Scan"** button
3. Watch the full-screen success message

**What to Check:**
- ✅ Browser Console: Look for `✅ Kiosk attendance saved to database`
- ✅ Supabase Dashboard: 
  - Check `attendance_records` table again
  - New row with `device_type`: "kiosk"

---

### 3. Test Leave Request Submission

**Steps:**
1. Navigate to **Employee Portal** → **Request Leave**
2. Fill out the form:
   - Leave Type: Annual Leave
   - Start Date: Select a future date
   - End Date: Select a date after start
   - Reason: "Testing database integration"
3. Click **"Submit Request"**

**What to Check:**
- ✅ Toast notification: "Leave request submitted successfully!"
- ✅ Browser Console: Look for `✅ Leave request saved to database`
- ✅ Form resets to empty state
- ✅ Supabase Dashboard:
  - Go to `leave_requests` table
  - New row with:
    - `employee_number`: Current employee ID
    - `leave_type`: "annual"
    - `status`: "pending"
    - Your dates and reason

---

### 4. Test Leave Request Approval

**Steps:**
1. Navigate to **Admin Portal** → **Leave Requests**
2. Find a "Pending" leave request
3. Click **"Approve"** button

**What to Check:**
- ✅ Toast notification: "Leave request approved successfully"
- ✅ Browser Console: Look for `✅ Leave request approved and saved to database`
- ✅ Badge changes from "Pending" to "Approved" (yellow → green)
- ✅ Approve/Reject buttons disappear
- ✅ Supabase Dashboard:
  - Refresh `leave_requests` table
  - Status changed to "approved"
  - `reviewed_by` field populated
  - `reviewed_at` timestamp added

---

### 5. Test Leave Request Rejection

**Steps:**
1. Stay on **Leave Requests** page
2. Find another "Pending" request
3. Click **"Reject"** button

**What to Check:**
- ✅ Toast notification: "Leave request rejected"
- ✅ Browser Console: Look for `✅ Leave request rejected and saved to database`
- ✅ Badge changes to "Rejected" (red)
- ✅ Supabase Dashboard:
  - Status changed to "rejected"

---

### 6. Test Schedule Management

**Steps:**
1. Navigate to **Admin Portal** → **Manage Schedule**
2. Click the **pencil icon** on any schedule cell
3. In the modal:
   - Either check "Mark as OFF day"
   - Or change the shift time (e.g., "9:00 AM - 6:00 PM")
4. Click **"Save Changes"**

**What to Check:**
- ✅ Toast notification: "Schedule updated successfully"
- ✅ Modal closes
- ✅ Schedule grid updates immediately
- ✅ Browser Console: Look for `✅ Schedule saved to database`
- ✅ Supabase Dashboard:
  - Go to `schedules` table
  - New or updated row with:
    - `employee_number`
    - `schedule_date`
    - `is_day_off` or `shift_start`/`shift_end`

---

## 🔍 Detailed Verification Steps

### Check Browser Console

**How to Open:**
- Chrome/Edge: Press `F12` or `Ctrl+Shift+I`
- Firefox: Press `F12` or `Ctrl+Shift+K`
- Safari: `Cmd+Option+I`

**What to Look For:**
```
✅ Attendance saved to database: { employeeId: 'EMP001', action: 'IN' }
✅ Kiosk attendance saved to database: { employeeId: 'EMP002', action: 'OUT' }
✅ Leave request saved to database
✅ Leave request approved and saved to database
✅ Schedule saved to database: { employeeId: 'EMP001', date: '2026-03-15' }
```

**Error Messages (if something fails):**
```
❌ Error saving attendance to database: [error details]
❌ Error approving leave request: [error details]
```

---

### Check Supabase Dashboard

**How to Access:**
1. Go to [supabase.com](https://supabase.com)
2. Log in to your account
3. Select your Mnemosyne project
4. Click **"Table Editor"** in the left sidebar

**Tables to Check:**

#### 1. `attendance_records`
**Columns to verify:**
- `id` - Auto-generated UUID
- `employee_number` - Should match scanned employee
- `action_type` - Should be "IN" or "OUT"
- `timestamp` - Should be recent timestamp
- `device_type` - Should be "qr_scanner" or "kiosk"
- `created_at` - Auto-generated

#### 2. `leave_requests`
**Columns to verify:**
- `id` - Auto-generated UUID
- `employee_number` - Employee who requested
- `leave_type` - Type of leave
- `start_date` - Leave start date
- `end_date` - Leave end date
- `reason` - Reason for leave
- `status` - "pending", "approved", or "rejected"
- `reviewed_by` - Admin who reviewed (if approved/rejected)
- `reviewed_at` - When it was reviewed
- `created_at` - When request was submitted

#### 3. `schedules`
**Columns to verify:**
- `id` - Auto-generated UUID
- `employee_number` - Employee scheduled
- `schedule_date` - Date of schedule
- `shift_start` - Start time (if not day off)
- `shift_end` - End time (if not day off)
- `is_day_off` - Boolean for OFF days
- `created_at` - Auto-generated

---

## 🛠️ Troubleshooting

### Issue: No Console Messages

**Solution:**
1. Make sure you're looking at the Console tab, not Elements or Network
2. Clear the console and try again
3. Check if there are any error messages in red

### Issue: Data Not Appearing in Supabase

**Possible Causes:**
1. **Supabase not configured** - Check if credentials are set
2. **Network error** - Check your internet connection
3. **Server error** - Check the Network tab for failed requests
4. **Table doesn't exist** - Verify tables are created in Supabase

**How to Check:**
1. Open Network tab in browser DevTools
2. Perform the action (e.g., submit leave request)
3. Look for requests to `supabase.co/functions/v1/make-server-df988758/...`
4. Click on the request to see:
   - Status code (should be 200)
   - Response body (should have `success: true`)
   - If error, check the error message

### Issue: "Failed to save to database" Toast

**What to Do:**
1. Check browser console for the detailed error
2. Check Network tab for the failed request
3. Look at the error response from the server
4. Common issues:
   - Table not found: Run the database setup SQL
   - Permission error: Check Supabase RLS policies
   - Network timeout: Check internet connection

---

## ✅ Success Criteria

Your database integration is working correctly if:

- [x] All console logs show ✅ success messages
- [x] No ❌ error messages in console
- [x] All toast notifications are success messages (green)
- [x] Data appears in Supabase tables immediately
- [x] UI updates reflect database changes
- [x] No failed requests in Network tab

---

## 📊 Sample Test Data

### Test Attendance Record (Expected in Database)
```json
{
  "id": "uuid-here",
  "employee_number": "EMP001",
  "action_type": "IN",
  "timestamp": "2026-03-18T14:30:00.000Z",
  "device_type": "qr_scanner",
  "created_at": "2026-03-18T14:30:00.000Z"
}
```

### Test Leave Request (Expected in Database)
```json
{
  "id": "uuid-here",
  "employee_number": "EMP001",
  "leave_type": "annual",
  "start_date": "2026-03-25",
  "end_date": "2026-03-27",
  "reason": "Testing database integration",
  "status": "pending",
  "created_at": "2026-03-18T14:30:00.000Z"
}
```

### Test Schedule (Expected in Database)
```json
{
  "id": "uuid-here",
  "employee_number": "EMP001",
  "schedule_date": "2026-03-20",
  "shift_start": "9:00 AM",
  "shift_end": "6:00 PM",
  "is_day_off": false,
  "created_at": "2026-03-18T14:30:00.000Z"
}
```

---

## 🎯 Complete Test Sequence (10 Minutes)

**Do these in order to test everything:**

1. ✅ **Attendance (QR Scanner)** - Test scan → Check database
2. ✅ **Attendance (Kiosk)** - Test scan → Check database  
3. ✅ **Leave Submit** - Submit request → Check database
4. ✅ **Leave Approve** - Approve request → Check database
5. ✅ **Leave Reject** - Reject request → Check database
6. ✅ **Schedule Edit** - Change schedule → Check database
7. ✅ **Console Logs** - All show ✅ messages
8. ✅ **Supabase Tables** - All have new data
9. ✅ **No Errors** - No ❌ messages anywhere
10. ✅ **UI Updates** - Everything reflects changes

---

## 🎉 When Everything Works

You should see:
- ✨ Green toast notifications
- ✅ Success messages in console
- 📊 Data in Supabase tables
- 🔄 UI updates immediately
- 😊 Happy users!

Your database integration is **COMPLETE AND WORKING!** 🚀

---

## 📞 Need Help?

If something isn't working:
1. Check the console for error messages
2. Look at the Network tab for failed requests
3. Verify your Supabase credentials are correct
4. Make sure all database tables exist
5. Check that you have internet connection

**Common Error Messages:**
- `Table 'attendance_records' does not exist` → Run database setup SQL
- `Network request failed` → Check internet connection
- `Invalid token` → Check Supabase credentials
- `Permission denied` → Check RLS policies in Supabase
