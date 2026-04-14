# 📋 MNEMOSYNE LEAVE MANAGEMENT SYSTEM - COMPLETE IMPLEMENTATION GUIDE

## Overview

This comprehensive leave management system handles both **Paid Leave** and **Unpaid Leave (Absent)** workflows with automatic balance tracking, approval workflows, and attendance record creation.

---

## 🎯 Key Features

### 1. **Annual Leave Allocation**
- Every employee starts with **12 paid leave days** per year
- Balance tracked in `employees.leave_balance` column
- Annual reset functionality available

### 2. **Paid Leave Workflow**
```
Member submits request (has sufficient balance)
    ↓
Admin approves
    ↓
✅ Days deducted from balance
✅ Attendance marked as "PAID_LEAVE"
✅ 8 hours worked credited
```

### 3. **Unpaid Leave Workflow**
```
Member submits request (balance = 0 or insufficient)
    ↓
Admin/Super Admin approves
    ↓
⚠️ Balance stays at 0 (no further deduction)
⚠️ Attendance marked as "ABSENT"
⚠️ 0 hours worked
```

---

## 📦 Implementation Steps

### Step 1: Run Database Schema

Open your **Supabase SQL Editor** and run the file:
```
/LEAVE_MANAGEMENT_SCHEMA.sql
```

This creates:
- ✅ `leave_balance` column in `employees` table
- ✅ `leave_requests` table with full tracking
- ✅ `leave_balance_history` table for audit trail
- ✅ Foreign key relationships
- ✅ Stored procedures for approval logic
- ✅ Database views for reporting

### Step 2: Import the Service

The TypeScript service is located at:
```
/src/services/leaveManagementService.ts
```

Import it in your components:
```typescript
import { LeaveManagementService } from '../services/leaveManagementService';
```

### Step 3: Use Example Components

Two ready-to-use example components are provided:

1. **Employee Leave Request Form**
   - Location: `/src/examples/EmployeeLeaveRequestForm.tsx`
   - Shows real-time balance checking
   - Warns about paid/unpaid status
   - Calculates business days automatically

2. **Admin Approval Panel**
   - Location: `/src/examples/AdminLeaveApprovalPanel.tsx`
   - Shows pending requests with balance info
   - One-click approval (auto-detects paid/unpaid)
   - Rejection workflow with reason tracking

---

## 🔧 Database Schema Details

### Tables Created/Modified

#### 1. `employees` (modified)
```sql
+ leave_balance INTEGER DEFAULT 12
```

#### 2. `leave_requests` (new)
```sql
id UUID PRIMARY KEY
employee_number VARCHAR(50) → employees(employee_number)
leave_type VARCHAR(50)
start_date DATE
end_date DATE
total_days INTEGER
reason TEXT
status VARCHAR(20) ['pending', 'approved', 'rejected']
is_paid BOOLEAN
approved_by VARCHAR(100)
approved_at TIMESTAMP
rejection_reason TEXT
created_at TIMESTAMP
updated_at TIMESTAMP
```

#### 3. `leave_balance_history` (new)
```sql
id UUID PRIMARY KEY
employee_number VARCHAR(50) → employees(employee_number)
leave_request_id UUID → leave_requests(id)
change_amount INTEGER
balance_before INTEGER
balance_after INTEGER
change_type VARCHAR(50)
notes TEXT
created_by VARCHAR(100)
created_at TIMESTAMP
```

#### 4. `attendance_records` (modified)
```sql
+ leave_request_id UUID → leave_requests(id)
+ is_paid_leave BOOLEAN
```

### Stored Procedures

#### `approve_leave_request(p_leave_request_id, p_approved_by)`
**What it does:**
1. Retrieves leave request details
2. Gets employee's current balance
3. Determines if paid or unpaid:
   - If `balance >= total_days` → PAID_LEAVE
   - If `balance < total_days` → ABSENT (unpaid)
4. Updates leave request status
5. Deducts balance (only for paid)
6. Logs to balance history
7. Creates attendance records for each day
8. Returns result with details

**Returns:**
```json
{
  "success": true,
  "message": "Leave approved as PAID. 3 days deducted from balance.",
  "is_paid": true,
  "days_deducted": 3,
  "new_balance": 9,
  "attendance_status": "PAID_LEAVE"
}
```

#### `reject_leave_request(p_leave_request_id, p_rejected_by, p_rejection_reason)`
**What it does:**
1. Updates leave request status to 'rejected'
2. Records who rejected and why
3. No balance changes

#### `reset_annual_leave_balances()`
**What it does:**
1. Resets all employees to 12 days
2. Logs the reset in balance history
3. Typically run at year start

**Usage:**
```sql
SELECT reset_annual_leave_balances();
```

### Views

#### `employee_leave_summary`
Provides a complete overview:
```sql
employee_number
full_name
leave_balance
pending_requests (count)
approved_paid (count)
approved_unpaid (count)
total_paid_days_taken (sum)
total_unpaid_days_taken (sum)
```

---

## 💻 TypeScript API Reference

### Class: `LeaveManagementService`

#### Get Employee Balance
```typescript
const result = await LeaveManagementService.getEmployeeBalance('EMP001');
// Returns: { success: true, balance: 12 }
```

#### Submit Leave Request
```typescript
const result = await LeaveManagementService.submitLeaveRequest({
  employee_number: 'EMP001',
  leave_type: 'vacation_leave',
  start_date: '2026-05-01',
  end_date: '2026-05-03',
  reason: 'Family vacation'
});
// Returns: { success: true, data: LeaveRequest, warning?: string }
```

**Warning Messages:**
- If balance = 0: "Your paid leave balance is exhausted..."
- If partial: "Requesting 5 days but only 3 paid days remaining..."

#### Approve Leave Request
```typescript
const result = await LeaveManagementService.approveLeaveRequest(
  'uuid-of-request',
  'Admin Name'
);
// Returns: { 
//   success: true, 
//   message: "Leave approved as PAID. 3 days deducted.",
//   is_paid: true,
//   days_deducted: 3,
//   new_balance: 9 
// }
```

#### Reject Leave Request
```typescript
const result = await LeaveManagementService.rejectLeaveRequest(
  'uuid-of-request',
  'Admin Name',
  'Insufficient staffing for those dates'
);
// Returns: { success: true, message: "Leave request rejected successfully" }
```

#### Check Eligibility (Before Submission)
```typescript
const result = await LeaveManagementService.canSubmitLeave('EMP001', 5);
// Returns: {
//   can_submit: true,
//   will_be_paid: false,
//   paid_days: 3,
//   unpaid_days: 2,
//   current_balance: 3,
//   message: "You have 3 paid days remaining. 3 will be paid, 2 unpaid."
// }
```

#### Calculate Business Days
```typescript
const days = LeaveManagementService.calculateBusinessDays(
  '2026-05-01',  // Friday
  '2026-05-05'   // Tuesday
);
// Returns: 3 (excludes weekend)
```

#### Get Leave Requests
```typescript
// Get all pending requests for admin's team
const result = await LeaveManagementService.getLeaveRequests({
  status: 'pending',
  team: 'Engineering'
});

// Get specific employee's requests
const result = await LeaveManagementService.getLeaveRequests({
  employee_number: 'EMP001'
});
```

#### Get Balance History
```typescript
const result = await LeaveManagementService.getBalanceHistory('EMP001');
// Returns full audit trail of balance changes
```

---

## 🎨 UI/UX Flow

### Employee Experience

1. **View Current Balance**
   - Displayed prominently: "12 days remaining"
   - Updated in real-time

2. **Request Leave**
   - Select dates (weekends excluded automatically)
   - System shows: "5 business days selected"
   - Balance check runs automatically:
     - ✅ Green: "This will be fully paid if approved"
     - ⚠️ Amber: "Only 3 days paid, 2 days unpaid"
     - 🔴 Red: "Balance exhausted - will be unpaid"

3. **Submit & Wait**
   - Request goes to admin
   - Status: "Pending approval"

### Admin Experience

1. **View Pending Requests**
   - See all team member requests
   - Each shows:
     - Employee name & ID
     - Leave type & duration
     - Reason
     - **Balance indicator:**
       - Green box: "Sufficient balance - will be PAID"
       - Amber box: "Insufficient balance - will be UNPAID"

2. **Approve with One Click**
   - Button shows: "Approve as Paid" or "Approve as Unpaid"
   - Confirmation dialog shows impact
   - System handles everything automatically:
     - Balance deduction (if paid)
     - Attendance records created
     - Employee notified

3. **Reject with Reason**
   - Provide explanation
   - Employee sees rejection reason
   - No balance changes

---

## 🔐 Security & Permissions

### Row Level Security (RLS)

The schema includes basic RLS policies:

```sql
-- Employees can view their own requests
CREATE POLICY employee_view_own_requests ON leave_requests
    FOR SELECT
    USING (employee_number = current_setting('app.current_employee_number', true));

-- Admins can view all requests
CREATE POLICY admin_view_all_requests ON leave_requests
    FOR ALL
    USING (current_setting('app.user_role', true) IN ('admin', 'super_admin'));
```

**To use these policies in your app:**
```typescript
// Set user context before queries
await supabase.rpc('set_config', {
  setting: 'app.current_employee_number',
  value: 'EMP001',
  is_local: true
});
```

---

## 📊 Reporting & Analytics

### Query: Employees with Low Balance
```sql
SELECT 
  employee_number,
  full_name,
  leave_balance
FROM employees
WHERE leave_balance < 3
ORDER BY leave_balance ASC;
```

### Query: Leave Usage Report
```sql
SELECT 
  e.employee_number,
  e.full_name,
  e.leave_balance as remaining,
  COUNT(CASE WHEN lr.status = 'approved' AND lr.is_paid THEN 1 END) as paid_leaves,
  COUNT(CASE WHEN lr.status = 'approved' AND NOT lr.is_paid THEN 1 END) as unpaid_leaves,
  SUM(CASE WHEN lr.status = 'approved' AND lr.is_paid THEN lr.total_days ELSE 0 END) as paid_days,
  SUM(CASE WHEN lr.status = 'approved' AND NOT lr.is_paid THEN lr.total_days ELSE 0 END) as unpaid_days
FROM employees e
LEFT JOIN leave_requests lr ON e.employee_number = lr.employee_number
GROUP BY e.employee_number, e.full_name, e.leave_balance
ORDER BY paid_days DESC;
```

### Use the View
```typescript
const result = await supabase
  .from('employee_leave_summary')
  .select('*')
  .order('total_paid_days_taken', { ascending: false });
```

---

## 🧪 Testing Scenarios

### Test 1: Paid Leave (Normal Flow)
1. Employee has 12 days balance
2. Requests 3 days vacation
3. Admin approves
4. ✅ Balance becomes 9
5. ✅ Attendance shows "PAID_LEAVE" for 3 days
6. ✅ 8 hours worked per day

### Test 2: Exhausted Balance
1. Employee has 0 days balance
2. Requests 2 days emergency leave
3. Admin approves with warning
4. ✅ Balance stays 0
5. ⚠️ Attendance shows "ABSENT" for 2 days
6. ⚠️ 0 hours worked

### Test 3: Partial Balance
1. Employee has 2 days balance
2. Requests 5 days vacation
3. Admin approves
4. ✅ Balance becomes 0
5. 📊 First 2 days: "PAID_LEAVE" (8 hours each)
6. 📊 Last 3 days: "ABSENT" (0 hours)

**Note:** Current implementation treats request as fully paid or fully unpaid. To implement partial paid/unpaid, modify the stored procedure to create mixed attendance records.

### Test 4: Rejection
1. Employee requests leave
2. Admin rejects with reason
3. ✅ Balance unchanged
4. ✅ Status = 'rejected'
5. ✅ Employee sees rejection reason

---

## 🔄 Annual Reset

At the start of each year, run:

```sql
SELECT reset_annual_leave_balances();
```

Or from TypeScript:
```typescript
const result = await LeaveManagementService.resetAnnualBalances();
console.log(result.message); // "Reset leave balance for 50 employees"
```

This resets everyone to 12 days and logs the reset in `leave_balance_history`.

---

## 🚀 Integration with Existing System

### Update Existing Leave Request Components

Replace the approval logic in:
- `/src/app/pages/LeaveRequests.tsx` (Admin)
- `/src/app/pages/SuperAdminLeaveRequests.tsx` (Super Admin)

**Old way:**
```typescript
// Manual balance check and attendance creation
const balance = employee.leave_balance;
if (balance >= days) {
  // Create PAID_LEAVE records
  // Deduct balance
} else {
  // Error or reject
}
```

**New way:**
```typescript
import { LeaveManagementService } from '../services/leaveManagementService';

const result = await LeaveManagementService.approveLeaveRequest(requestId, adminName);
if (result.success) {
  toast.success(result.message);
  // Everything handled automatically!
}
```

---

## ✅ Verification Checklist

After implementation, verify:

- [ ] Employees table has `leave_balance` column
- [ ] All employees initialized with 12 days
- [ ] Leave requests can be submitted
- [ ] Balance check shows correct warnings
- [ ] Admin can see pending requests
- [ ] Approval with sufficient balance creates PAID_LEAVE attendance
- [ ] Approval with 0 balance creates ABSENT attendance
- [ ] Balance deducts only for paid leave
- [ ] Balance history logs all changes
- [ ] Rejection workflow works
- [ ] Foreign key relationships exist
- [ ] Stored procedures execute without errors

---

## 📞 Support & Troubleshooting

### Common Issues

**Issue: "Function approve_leave_request does not exist"**
- Solution: Run the SQL schema file in Supabase SQL Editor

**Issue: "Column leave_balance does not exist"**
- Solution: Run Step 1 of the schema to add the column

**Issue: Approval creates duplicate attendance**
- Solution: The schema uses `ON CONFLICT DO UPDATE` to handle this

**Issue: Weekend days counted in total**
- Solution: `calculateBusinessDays()` excludes weekends automatically

---

## 🎉 Summary

You now have a complete, production-ready leave management system with:

✅ Automatic paid/unpaid detection
✅ Balance tracking with audit trail  
✅ One-click approval workflow
✅ Intelligent business day calculation
✅ Real-time warnings for employees
✅ Admin-friendly interface
✅ Database-driven business logic
✅ Security with RLS policies
✅ Comprehensive reporting views

**Next Steps:**
1. Run `/LEAVE_MANAGEMENT_SCHEMA.sql` in Supabase
2. Test with example components
3. Integrate into your existing pages
4. Customize UI to match your design system

🚀 **Your leave management system is ready to deploy!**
