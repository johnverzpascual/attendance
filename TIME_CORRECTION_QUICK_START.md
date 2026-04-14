# Quick Start: Time Correction Requests

## 🚀 Setup (One-Time Only)

### Step 1: Create the Database Table
1. Open Supabase Dashboard
2. Go to **SQL Editor**
3. Copy and paste this SQL:

```sql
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

CREATE INDEX IF NOT EXISTS idx_time_correction_employee_number ON time_correction_requests(employee_number);
CREATE INDEX IF NOT EXISTS idx_time_correction_admin_number ON time_correction_requests(admin_number);
CREATE INDEX IF NOT EXISTS idx_time_correction_team_name ON time_correction_requests(team_name);
CREATE INDEX IF NOT EXISTS idx_time_correction_status ON time_correction_requests(status);

ALTER TABLE time_correction_requests ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Allow all on time_correction_requests" ON time_correction_requests FOR ALL USING (true);
```

4. Click **RUN**
5. You should see: "Success. No rows returned"

### Step 2: Reload Schema Cache
1. In Supabase Dashboard, click **Settings** (gear icon)
2. Go to **API** section
3. Scroll down and click **"Reload schema cache"** button
4. Wait a few seconds

## ✅ Done! Now you can use the feature.

---

## 👤 For Employees

### How to Submit a Correction Request

1. **Login** to your employee account
2. In the sidebar, click **"Forgot Time In/Out"**
3. Fill in the form:
   - **Date**: When you forgot to scan
   - **Time**: What time you actually arrived/left
   - **Type**: Choose "Time In" or "Time Out"
   - **Reason**: Explain why you forgot (e.g., "Kiosk was offline")
4. Click **"Send Message to Admin"**
5. Done! Your team admin will review it

### How to Check Status

1. Scroll down to **"Past Correction Requests"** table
2. Look at the **Status** column:
   - 🟡 **Pending** - Admin hasn't reviewed yet
   - 🟢 **Approved** - Your request was approved!
   - 🔴 **Rejected** - Admin rejected it (see reason)
3. Click **"View Details"** to see more information

### If Your Request is Rejected

1. Click **"View Details"** on the rejected request
2. Read the **Admin's Rejection Reason** (shown in red box)
3. You can submit a new request with corrections

---

## 👨‍💼 For Admin Team Leaders

### How to Review Requests

1. **Login** to your admin account
2. In the sidebar, click **"Time Corrections"**
3. You'll see 4 stat cards at the top:
   - **Total Requests** - All requests from your team
   - **Pending** - Need your review
   - **Approved** - You've approved
   - **Rejected** - You've rejected
4. Click any card to filter the list

### How to Approve a Request

1. Find the request in the table
2. Click the **green checkmark** ✅ button
3. Review the details in the popup
4. Click **"Approve"**
5. Done! Employee will see it's approved

### How to Reject a Request

1. Find the request in the table
2. Click the **red X** ❌ button
3. **Important**: Type a detailed rejection reason
   - Example: "Please verify the actual time with your supervisor"
4. Click **"Reject"**
5. The employee will see your rejection reason

---

## 🔍 How It Works

```
Employee                    System                      Admin
   |                          |                           |
   |-- Submit Request ------->|                           |
   |                          |-- Find Team Admin ------->|
   |                          |                           |
   |                          |<----- Admin Reviews ------|
   |                          |                           |
   |<-- Status Updated -------|<----- Approve/Reject -----|
   |                          |                           |
```

1. **Employee submits** correction request
2. **System automatically routes** to their team admin
3. **Admin reviews** and approves or rejects
4. **Employee sees** the result immediately

---

## ⚙️ Team Matching

The system automatically sends requests to the right admin:

- **Employee** has a **Team** (e.g., "Engineering")
- **Admin** has a **Department** (e.g., "Engineering")
- If they match → Admin gets the request

**Example:**
- Employee "John" is in team "Engineering"
- Admin "Jane" manages department "Engineering"
- John's requests go to Jane ✅

---

## ❓ Troubleshooting

### "Table does not exist" error
👉 Run the SQL script from Step 1 above

### Request doesn't appear for admin
👉 Check that:
- Employee has a team assigned
- Admin's department matches the employee's team name

### Can't see the menu item
👉 Make sure you're logged in to the correct portal:
- Employees: `/employee/forgot-time`
- Admins: `/admin/time-correction-requests`

---

## 📱 Mobile Support

✅ Fully responsive on all devices
✅ Touch-friendly buttons
✅ Readable on small screens

---

## 🎉 That's It!

The feature is fully functional. Employees can submit correction requests and admins can review them. Everything is stored in the database and updates in real-time.

**Need more details?** See `/TIME_CORRECTION_SYSTEM_COMPLETE.md` for comprehensive documentation.
