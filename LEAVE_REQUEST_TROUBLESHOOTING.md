# Leave Request Troubleshooting Guide

## Issue: Leave Requests Not Appearing in Admin/Super Admin Portals

### Common Causes

#### 1. **Employee Not Registered in Database** (Most Common)
   - **Problem**: When an employee submits a leave request, the employee_number must exist in the `employees` table
   - **Symptom**: Leave request submission shows error: "Employee XXX not found in database"
   - **Solution**: 
     1. Go to "Register Employee" page
     2. Create an employee record with the exact employee number being used (e.g., EMP001)
     3. Fill in all required fields (full name, email, position, etc.)
     4. Submit the registration
     5. Try submitting the leave request again

#### 2. **Foreign Key Constraint**
   - **Problem**: The `leave_requests` table has a foreign key to `employees.employee_number`
   - **Symptom**: Database error mentioning "foreign key constraint"
   - **Solution**: Same as #1 - register the employee first

#### 3. **Stale Data in Admin Portal**
   - **Problem**: Admin portal not refreshing to show new requests
   - **Symptom**: Leave requests exist but don't appear
   - **Solution**: Click the "Refresh" button in the Leave Requests page

### Step-by-Step Debugging Process

1. **Open Browser Console** (F12 or Right-click → Inspect → Console)

2. **Submit a Leave Request as Employee**
   - Navigate to Employee Portal → Request Leave
   - Fill out the form and submit
   - Watch the console for detailed logs:
     ```
     📤 SUBMITTING LEAVE REQUEST
     Current Employee: { id: 'EMP001', name: 'Sarah Johnson', ... }
     Leave Request Payload: { employee_number: 'EMP001', ... }
     ```

3. **Check Server Logs**
   - Look for the server response in the console:
     ```
     📥 LEAVE REQUEST RESPONSE
     Success: true/false
     Data: { ... }
     Error: ...
     ```

4. **If Error Occurs**:
   - **"Employee XXX not found in database"**
     → Register the employee first
   
   - **"foreign key constraint"**
     → Same as above - employee needs to be registered
   
   - **Network error**
     → Check Supabase configuration

5. **Navigate to Admin Portal**
   - Go to Leave Requests page
   - Click "Refresh" button
   - Watch console for fetch logs:
     ```
     🔄 FETCHING LEAVE REQUESTS FROM DATABASE
     📥 LEAVE REQUESTS RAW RESPONSE
     Data count: X
     ```

6. **Check Retrieved Data**
   - Console will show each leave request with:
     - Employee Number
     - Employee Name (or "NOT FOUND")
     - Leave Type, Status, Dates
     - Employee Data: ✅ Found or ❌ Missing

### Quick Fix Checklist

- [ ] Is Supabase configured? (Check for SUPABASE_URL and keys)
- [ ] Does the employee exist in the employees table?
- [ ] Does the employee_number match exactly? (case-sensitive)
- [ ] Has the admin portal been refreshed?
- [ ] Are there any errors in the browser console?
- [ ] Are there any errors in the Supabase edge function logs?

### Testing the System

1. **Register Test Employee**:
   ```
   Employee Number: EMP001
   Full Name: Sarah Johnson
   Email: sarah.j@mnemosyne.com
   Position: Senior Designer
   Phone: +1 234 567 8901
   ```

2. **Submit Test Leave Request**:
   ```
   Leave Type: Annual Leave
   Start Date: [Future date]
   End Date: [Future date + 1 day]
   Reason: Testing leave request system
   ```

3. **Verify in Admin Portal**:
   - Should appear immediately after clicking Refresh
   - Should show "Sarah Johnson" as employee name
   - Status should be "Pending"

### Enhanced Logging

The system now includes comprehensive logging at every step:

**Frontend (Employee Leave Submission)**:
- Shows current employee info at the top of the form
- Logs full payload being sent
- Logs complete server response
- Shows helpful error messages

**Frontend (Admin Leave Requests)**:
- Logs fetch request
- Logs raw API response
- Logs each leave request being mapped
- Warns if employee data is missing

**Backend (Server)**:
- Validates employee exists before creating request
- Returns clear error if employee not found
- Logs all leave requests being fetched
- Flags missing employee data

### Contact Support

If issues persist after following this guide:
1. Copy all console logs (both frontend and backend)
2. Note the exact steps to reproduce
3. Include employee number being used
4. Include any error messages
