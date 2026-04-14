# Leave Requests Table Setup

## ⚠️ IMPORTANT: The `leave_requests` table is missing!

Your leave request functionality is not working because the `leave_requests` table doesn't exist in your Supabase database.

## Quick Fix - Create the Table

### Option 1: Using Supabase Dashboard (Recommended)

1. Go to your Supabase Dashboard: https://supabase.com/dashboard
2. Select your project
3. Click on **"Table Editor"** in the left sidebar
4. Click **"Create a new table"**
5. Use these settings:

**Table Name:** `leave_requests`

**Columns:**

| Name | Type | Default Value | Primary | Nullable | Unique |
|------|------|---------------|---------|----------|--------|
| `id` | int8 | Auto-increment | ✅ Yes | No | Yes |
| `employee_number` | text | - | No | No | No |
| `leave_type` | text | - | No | No | No |
| `start_date` | date | - | No | No | No |
| `end_date` | date | - | No | No | No |
| `reason` | text | - | No | No | No |
| `status` | text | `'pending'` | No | No | No |
| `reviewed_by` | text | - | No | ✅ Yes | No |
| `reviewed_at` | timestamptz | - | No | ✅ Yes | No |
| `created_at` | timestamptz | `now()` | No | No | No |
| `updated_at` | timestamptz | `now()` | No | No | No |

### Option 2: Using SQL Editor

1. Go to your Supabase Dashboard
2. Click on **"SQL Editor"** in the left sidebar
3. Click **"New query"**
4. Copy and paste this SQL:

```sql
-- Create leave_requests table
CREATE TABLE leave_requests (
  id BIGSERIAL PRIMARY KEY,
  employee_number TEXT NOT NULL,
  leave_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending',
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_leave_requests_employee ON leave_requests(employee_number);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);

-- Enable Row Level Security (RLS)
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;

-- Create policy to allow all operations for now (you can restrict this later)
CREATE POLICY "Allow all operations on leave_requests" 
  ON leave_requests 
  FOR ALL 
  USING (true) 
  WITH CHECK (true);

-- Add comment to table
COMMENT ON TABLE leave_requests IS 'Stores employee leave requests for Mnemosyne attendance system';
```

5. Click **"Run"** to execute the query

## Verify the Table Was Created

After creating the table:

1. Go back to **"Table Editor"**
2. Look for `leave_requests` in the list of tables
3. Click on it to see the columns

## Test Leave Requests

1. **Login as an Employee** in your Mnemosyne app
2. **Go to "Request Leave"** page
3. **Submit a leave request**
4. **Check the console** - you should see:
   - ✅ "Leave request submitted successfully!"
   - The leave request ID

5. **Login as Admin** (team leader)
6. **Go to "Leave Requests"** page
7. **You should see the leave request** in the list

## Still Having Issues?

If you still don't see leave requests after creating the table:

### Check Employee Team Assignment

The most common issue is that employees don't have a `team_id` assigned:

1. Go to Supabase Dashboard → **Table Editor** → **employees** table
2. Find the employee who submitted the leave request
3. Check the `team_id` column
4. If it's NULL or empty, click to edit and assign a team_id (1, 2, or 3)

### Check Admin Team Assignment

Make sure the admin account has the correct team name:

1. Check what team name is in the admin account (check the localStorage or adminSession)
2. Go to Supabase Dashboard → **Table Editor** → **teams** table
3. Make sure the team name matches EXACTLY (case-insensitive matching is enabled)

### Enable Debug Panel

The debug panel in the Leave Requests page will show you:
- ✅ Which leave requests match your team
- ❌ Which leave requests don't match (and why)
- 🔍 Exact team name comparisons

## Questions?

If you're still having trouble, check the browser console for detailed error messages. The system logs every step of the process!
