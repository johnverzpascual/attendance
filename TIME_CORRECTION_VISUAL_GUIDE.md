# 🎯 Time Correction System - Visual Setup Guide

## Step-by-Step Setup (5 Minutes)

---

## 🗄️ STEP 1: Create Database Table

### Copy this SQL and run it in Supabase:

```sql
-- ============================================
-- TIME CORRECTION REQUESTS TABLE
-- ============================================

CREATE TABLE IF NOT EXISTS time_correction_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number VARCHAR(50) NOT NULL,
  employee_name VARCHAR(255) NOT NULL,
  team_name VARCHAR(255),
  admin_number VARCHAR(50),
  correction_date DATE NOT NULL,
  correction_time TIME NOT NULL,
  correction_type VARCHAR(20) NOT NULL CHECK (correction_type IN ('Time In', 'Time Out')),
  reason TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by VARCHAR(50),
  reviewed_at TIMESTAMP WITH TIME ZONE,
  rejection_reason TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_time_correction_employee_number ON time_correction_requests(employee_number);
CREATE INDEX IF NOT EXISTS idx_time_correction_admin_number ON time_correction_requests(admin_number);
CREATE INDEX IF NOT EXISTS idx_time_correction_team_name ON time_correction_requests(team_name);
CREATE INDEX IF NOT EXISTS idx_time_correction_status ON time_correction_requests(status);

-- Enable RLS
ALTER TABLE time_correction_requests ENABLE ROW LEVEL SECURITY;

-- Allow all operations (development)
CREATE POLICY "Allow all on time_correction_requests" 
  ON time_correction_requests 
  FOR ALL 
  USING (true);
```

**Where to run it:**
1. Open Supabase Dashboard
2. Click "SQL Editor" in left sidebar
3. Paste the SQL above
4. Click "RUN" button
5. Should see: "Success. No rows returned"

---

## 🔄 STEP 2: Reload Schema Cache

**In Supabase Dashboard:**
1. Click ⚙️ **Settings** (gear icon at bottom left)
2. Click **API** in the settings menu
3. Scroll down to "Schema Cache"
4. Click **"Reload schema cache"** button
5. Wait 3-5 seconds

✅ **Done! The database is ready.**

---

## 👤 STEP 3: Test as Employee

### A. Login
1. Go to `/employee/login`
2. Enter employee credentials
3. Click "Login"

### B. Submit Request
1. Look at sidebar (left side)
2. Click **"Forgot Time In/Out"** (has message icon 💬)
3. Fill in the form:
   ```
   Date: [Select today]
   Time: 09:15
   Type: ● Time In
   Reason: "The kiosk was offline when I arrived this morning"
   ```
4. Click **"Send Message to Admin"**
5. See green success toast: "Correction request submitted successfully!"

### C. View Request
1. Scroll down to **"Past Correction Requests"** table
2. You should see your request:
   ```
   Request ID | Date        | Time  | Type    | Status
   -------------------------------------------------------
   [UUID]     | Mar 28, 2026| 09:15 | Time In | 🟡 pending
   ```
3. Click **"View Details"** to see full information

✅ **Employee side working!**

---

## 👨‍💼 STEP 4: Test as Admin

### A. Login
1. Logout from employee account
2. Go to `/admin/login`
3. Enter admin credentials (must be in same team as employee)
4. Click "Login"

### B. View Requests
1. Look at sidebar (left side)
2. Click **"Time Corrections"** (has clipboard-check icon ✓📋)
3. You should see:
   ```
   ┌──────────────────────────────────────────┐
   │ Total Requests  │ Pending  │ Approved  │ Rejected │
   │       1         │    1     │     0     │    0     │
   └──────────────────────────────────────────┘
   ```
4. Below that, see the table with employee's request

### C. Approve Request
1. Find the employee's request in the table
2. Click the **green checkmark (✅)** button on the right
3. Modal pops up showing request details
4. Review the information
5. Click **"Approve"** button
6. See green toast: "Correction request approved successfully"
7. Table updates automatically - status now shows 🟢 **approved**

### D. (Optional) Test Rejection
1. Have employee submit another request
2. Click the **red X (❌)** button
3. Modal asks for rejection reason
4. Type: "Please verify the actual time with your supervisor first"
5. Click **"Reject"**
6. Status updates to 🔴 **rejected**

✅ **Admin side working!**

---

## 🔁 STEP 5: Verify Employee Sees Update

### Back to Employee Account
1. Login as employee again
2. Go to **"Forgot Time In/Out"**
3. Look at **"Past Correction Requests"** table
4. Status should now show:
   - First request: 🟢 **approved**
   - Second request (if you did rejection test): 🔴 **rejected**
5. Click **"View Details"** on rejected request
6. See admin's rejection reason in red box:
   ```
   ╔═══════════════════════════════════════════╗
   ║ ❌ Admin's Rejection Reason:              ║
   ║                                           ║
   ║ Please verify the actual time with        ║
   ║ your supervisor first                     ║
   ╚═══════════════════════════════════════════╝
   ```

✅ **Full cycle working!**

---

## 📍 Navigation Map

### Employee Portal
```
Login → Employee Dashboard → Sidebar
                               └─ Forgot Time In/Out (/employee/forgot-time)
                                   ├─ Submit Correction Request Form
                                   └─ Past Correction Requests Table
```

### Admin Portal
```
Login → Admin Dashboard → Sidebar
                           └─ Time Corrections (/admin/time-correction-requests)
                               ├─ Statistics Dashboard (Total/Pending/Approved/Rejected)
                               ├─ Filter Buttons
                               └─ Requests Table (with Approve/Reject buttons)
```

---

## 🎨 What You'll See

### Employee View - Request Form
```
┌─────────────────────────────────────────────────────┐
│ 💬 Forgot to Time In/Out?                           │
│                                                      │
│ Submit Correction Request                           │
│                                                      │
│ 📅 Date: [2026-03-28]    🕐 Time: [09:15]          │
│                                                      │
│ Type: ● Time In  ○ Time Out                         │
│                                                      │
│ Reason / Message to Admin:                          │
│ ┌─────────────────────────────────────────────┐    │
│ │ The kiosk was offline when I arrived        │    │
│ │                                             │    │
│ └─────────────────────────────────────────────┘    │
│                                                      │
│ [Send Message to Admin]                             │
└─────────────────────────────────────────────────────┘
```

### Admin View - Request Table
```
┌───────────────────────────────────────────────────────────────────┐
│ Employee      | Date        | Time  | Type    | Reason      | Status  | Actions │
├───────────────────────────────────────────────────────────────────┤
│ 👤 John Doe  | Mar 28, 2026| 09:15 | Time In | Kiosk was.. | 🟡 pending | ✅ ❌ │
│ EMP-001      |             |       |         |             |         |       │
└───────────────────────────────────────────────────────────────────┘
```

---

## ✅ Success Indicators

You'll know it's working when:

1. **Employee submits request** → Green toast appears
2. **Request appears in table** → With yellow "pending" badge
3. **Admin sees request** → In their "Time Corrections" page
4. **Admin approves/rejects** → Green/Red toast appears
5. **Employee sees updated status** → Badge color changes
6. **If rejected** → Employee can view rejection reason

---

## 🔍 Troubleshooting Checklist

### ❌ "Table does not exist"
- [ ] Did you run the SQL script?
- [ ] Did you reload schema cache?

### ❌ Request not showing for admin
- [ ] Is employee assigned to a team?
- [ ] Does admin's department match employee's team name?
- [ ] Example: Employee in "Engineering" team → Admin must have "Engineering" department

### ❌ Can't find menu items
- [ ] Employee: Look for "Forgot Time In/Out" with 💬 icon
- [ ] Admin: Look for "Time Corrections" with ✓📋 icon

### ❌ Button doesn't work
- [ ] Check browser console (F12) for errors
- [ ] Check Supabase function logs
- [ ] Verify you're logged in

---

## 🎉 You're Done!

The system is fully functional. Employees can now submit time correction requests, and admins can review and respond to them. Everything is stored in the database and works across all devices.

**Features working:**
- ✅ Submit requests
- ✅ View request history
- ✅ Approve requests
- ✅ Reject with reason
- ✅ Real-time status updates
- ✅ Team-based routing
- ✅ Loading states
- ✅ Toast notifications
- ✅ Responsive design

**Next:** Just use the system normally. No additional setup needed!
