# 🔄 INTEGRATION HELPER: Update Existing Leave Request Pages

## Files to Update

This guide shows you exactly what to change in your existing leave request pages to use the new leave management system.

---

## ✅ STEP 1: Import the New Service

### File: `/src/app/pages/LeaveRequests.tsx` (Admin)

**At the top of the file, add:**
```typescript
import { LeaveManagementService } from '../../services/leaveManagementService';
```

---

## ✅ STEP 2: Replace Approval Logic

### Find the `handleApprove` function and replace it:

**OLD CODE (Remove this):**
```typescript
const handleApprove = async (id: string) => {
  try {
    // Get leave request details
    const { data: leaveRequest, error: fetchError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !leaveRequest) {
      toast.error('Failed to fetch leave request details');
      return;
    }

    // Manual balance checking...
    // Manual attendance creation...
    // Complex logic...
  } catch (error) {
    // ...
  }
};
```

**NEW CODE (Use this instead):**
```typescript
const handleApprove = async (id: string) => {
  try {
    // Get admin name from session
    const adminName = currentAdminData.full_name || currentAdminData.name || 'Admin';

    // Show confirmation
    if (!window.confirm('Are you sure you want to approve this leave request?')) {
      return;
    }

    setIsLoading(true);

    // Single line approval - handles everything automatically!
    const result = await LeaveManagementService.approveLeaveRequest(id, adminName);

    if (result.success) {
      // Show detailed success message
      toast.success(result.message, { duration: 5000 });
      
      // Show additional info based on paid/unpaid status
      if (result.is_paid) {
        toast.info(`✅ Balance updated: ${result.new_balance} days remaining`, { duration: 3000 });
      } else {
        toast.warning('⚠️ Marked as UNPAID LEAVE (insufficient balance)', { duration: 4000 });
      }

      // Reload requests
      await loadLeaveRequests();
    } else {
      toast.error(result.message || 'Failed to approve leave request');
    }
  } catch (error: any) {
    console.error('❌ Error approving leave:', error);
    toast.error('An error occurred while approving the request');
  } finally {
    setIsLoading(false);
  }
};
```

---

## ✅ STEP 3: Replace Rejection Logic

### Find the `handleReject` function and replace it:

**OLD CODE (Remove this):**
```typescript
const handleReject = async (id: string) => {
  const reason = prompt('Reason for rejection:');
  if (!reason) return;

  try {
    const { error } = await supabase
      .from('leave_requests')
      .update({ status: 'rejected' })
      .eq('id', id);

    if (error) throw error;
    toast.success('Leave request rejected');
    loadLeaveRequests();
  } catch (error) {
    // ...
  }
};
```

**NEW CODE (Use this instead):**
```typescript
const handleReject = async (id: string) => {
  // Prompt for rejection reason
  const reason = prompt('Please provide a reason for rejection:');
  
  if (!reason || reason.trim() === '') {
    toast.error('Rejection reason is required');
    return;
  }

  try {
    setIsLoading(true);

    // Get admin name from session
    const adminName = currentAdminData.full_name || currentAdminData.name || 'Admin';

    // Reject using the service
    const result = await LeaveManagementService.rejectLeaveRequest(id, adminName, reason);

    if (result.success) {
      toast.success('Leave request rejected');
      
      // Reload requests
      await loadLeaveRequests();
    } else {
      toast.error(result.message || 'Failed to reject leave request');
    }
  } catch (error: any) {
    console.error('❌ Error rejecting leave:', error);
    toast.error('An error occurred while rejecting the request');
  } finally {
    setIsLoading(false);
  }
};
```

---

## ✅ STEP 4: Show Balance Information in UI

### Add balance display in the leave request details:

**Add this state at the top:**
```typescript
const [employeeBalances, setEmployeeBalances] = useState<Map<string, number>>(new Map());
```

**Add this function to load balances:**
```typescript
const loadEmployeeBalance = async (employeeNumber: string) => {
  const result = await LeaveManagementService.getEmployeeBalance(employeeNumber);
  if (result.success && result.balance !== undefined) {
    setEmployeeBalances(prev => new Map(prev).set(employeeNumber, result.balance));
  }
};
```

**Call it when loading requests:**
```typescript
const loadLeaveRequests = async () => {
  // ... existing code to load requests ...
  
  // Load balances for each employee
  const uniqueEmployeeNumbers = [...new Set(requests.map(r => r.employee_number))];
  for (const empNum of uniqueEmployeeNumbers) {
    await loadEmployeeBalance(empNum);
  }
};
```

**Display in the UI:**
```tsx
{/* Add this in your request details section */}
<div className={`p-4 rounded-lg ${
  (employeeBalances.get(request.employee_number) || 0) >= calculateDays(request.start_date, request.end_date)
    ? 'bg-green-50 border border-green-200'
    : 'bg-amber-50 border border-amber-200'
}`}>
  <div className="flex items-center gap-2">
    {(employeeBalances.get(request.employee_number) || 0) >= calculateDays(request.start_date, request.end_date) ? (
      <>
        <CheckCircle className="w-5 h-5 text-green-600" />
        <p className="text-sm font-semibold text-green-900">
          Sufficient Balance - Will be PAID LEAVE
        </p>
      </>
    ) : (
      <>
        <AlertTriangle className="w-5 h-5 text-amber-600" />
        <p className="text-sm font-semibold text-amber-900">
          Insufficient Balance - Will be UNPAID LEAVE (Absent)
        </p>
      </>
    )}
  </div>
  <p className="text-xs text-gray-700 mt-1">
    Current balance: <strong>{employeeBalances.get(request.employee_number) || 0} days</strong> | 
    Requesting: <strong>{calculateDays(request.start_date, request.end_date)} days</strong>
  </p>
</div>
```

**Add this helper function:**
```typescript
const calculateDays = (startDate: string, endDate: string): number => {
  return LeaveManagementService.calculateBusinessDays(startDate, endDate);
};
```

---

## ✅ STEP 5: Update SuperAdminLeaveRequests.tsx

### File: `/src/app/pages/SuperAdminLeaveRequests.tsx`

Apply the **exact same changes** as above:
1. Import `LeaveManagementService`
2. Replace `handleApprove` function
3. Replace `handleReject` function
4. Add balance display

The code is identical - just copy from the admin version.

---

## ✅ STEP 6: Update Employee Leave Request Form

### File: `/src/app/pages/EmployeeLeave.tsx`

**Add real-time balance checking:**

**At the top:**
```typescript
import { LeaveManagementService } from '../../services/leaveManagementService';

const [currentBalance, setCurrentBalance] = useState(0);
const [eligibilityInfo, setEligibilityInfo] = useState<any>(null);
const [businessDays, setBusinessDays] = useState(0);
```

**Load balance on mount:**
```typescript
useEffect(() => {
  const loadBalance = async () => {
    const employeeData = localStorage.getItem('mnemosyne_employee_session');
    if (employeeData) {
      const employee = JSON.parse(employeeData);
      const result = await LeaveManagementService.getEmployeeBalance(employee.employee_number);
      if (result.success) {
        setCurrentBalance(result.balance || 0);
      }
    }
  };
  loadBalance();
}, []);
```

**Calculate and check when dates change:**
```typescript
useEffect(() => {
  if (startDate && endDate && employeeNumber) {
    const days = LeaveManagementService.calculateBusinessDays(startDate, endDate);
    setBusinessDays(days);

    if (days > 0) {
      checkEligibility(days);
    }
  }
}, [startDate, endDate]);

const checkEligibility = async (requestedDays: number) => {
  const result = await LeaveManagementService.canSubmitLeave(employeeNumber, requestedDays);
  setEligibilityInfo(result);
};
```

**Display balance and warnings:**
```tsx
{/* Add at top of form */}
<div className="flex items-center gap-2 p-3 bg-[#F7F9FB] rounded-lg mb-4">
  <CheckCircle className="w-5 h-5 text-[#10B981]" />
  <div>
    <p className="text-sm text-[#6B7280]">Your Paid Leave Balance</p>
    <p className="text-2xl font-bold text-[#0B3060]">{currentBalance} days</p>
  </div>
</div>

{/* Add after date selection */}
{businessDays > 0 && (
  <div className="p-3 bg-blue-50 rounded-lg">
    <p className="text-sm text-blue-900">
      <strong>{businessDays}</strong> business day{businessDays !== 1 ? 's' : ''} selected
    </p>
  </div>
)}

{/* Add warning if applicable */}
{eligibilityInfo && !eligibilityInfo.will_be_paid && (
  <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
    <div className="flex items-start gap-3">
      <AlertCircle className="w-5 h-5 text-amber-600" />
      <div>
        <p className="text-sm font-medium text-amber-900">
          {eligibilityInfo.message}
        </p>
        {eligibilityInfo.unpaid_days > 0 && (
          <p className="text-xs text-amber-800 mt-2">
            ⚠️ {eligibilityInfo.unpaid_days} day{eligibilityInfo.unpaid_days !== 1 ? 's' : ''} will be unpaid if approved
          </p>
        )}
      </div>
    </div>
  </div>
)}
```

**Update submit function:**
```typescript
const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!startDate || !endDate || !reason.trim()) {
    toast.error('Please fill in all required fields');
    return;
  }

  setIsSubmitting(true);

  try {
    const result = await LeaveManagementService.submitLeaveRequest({
      employee_number: employeeNumber,
      leave_type: leaveType,
      start_date: startDate,
      end_date: endDate,
      reason: reason
    });

    if (result.success) {
      toast.success('Leave request submitted successfully!');
      
      // Show warning if applicable
      if (result.warning) {
        toast.warning(result.warning, { duration: 5000 });
      }

      // Reset form
      setStartDate('');
      setEndDate('');
      setReason('');
      
      // Reload balance
      const balanceResult = await LeaveManagementService.getEmployeeBalance(employeeNumber);
      if (balanceResult.success) {
        setCurrentBalance(balanceResult.balance || 0);
      }
    } else {
      toast.error(result.error || 'Failed to submit leave request');
    }
  } catch (error: any) {
    console.error('Submit error:', error);
    toast.error('An error occurred while submitting your request');
  } finally {
    setIsSubmitting(false);
  }
};
```

---

## ✅ STEP 7: Add Missing Icons

If you don't have these icons imported, add them:

```typescript
import { CheckCircle, AlertTriangle, AlertCircle } from 'lucide-react';
```

---

## 📝 CHECKLIST

After making these changes, verify:

- [ ] LeaveManagementService imported in all 3 files
- [ ] Admin approval uses `LeaveManagementService.approveLeaveRequest()`
- [ ] Admin rejection uses `LeaveManagementService.rejectLeaveRequest()`
- [ ] Super Admin approval uses same service
- [ ] Employee form shows current balance
- [ ] Employee form shows real-time warnings
- [ ] Employee form uses `LeaveManagementService.submitLeaveRequest()`
- [ ] Balance indicators display correctly (green/amber)
- [ ] Business days calculated correctly (weekends excluded)
- [ ] Toast messages show success/error properly

---

## 🧪 TESTING

After integration, test these scenarios:

1. **Employee submits with sufficient balance**
   - Should show green "Will be PAID" indicator
   - Should submit successfully

2. **Employee submits with zero balance**
   - Should show amber "Will be UNPAID" warning
   - Should still allow submission

3. **Admin approves paid leave**
   - Should show success message with balance update
   - Should deduct days from balance

4. **Admin approves unpaid leave**
   - Should show "Marked as UNPAID" message
   - Should not change balance

5. **Admin rejects request**
   - Should prompt for reason
   - Should not change balance

---

## 💡 TIPS

### Console Logging
The service includes extensive console logging. Open browser console to see:
- Balance checks
- Approval processing
- Attendance record creation
- Balance deductions

### Error Handling
All service methods return `{ success: boolean, ... }` format. Always check `success` before proceeding:

```typescript
const result = await LeaveManagementService.approveLeaveRequest(id, adminName);
if (result.success) {
  // Handle success
} else {
  // Handle error - result.message contains details
}
```

### Toast Messages
The service provides detailed messages. Show them to users:
```typescript
if (result.success) {
  toast.success(result.message);
  if (result.warning) toast.warning(result.warning);
}
```

---

## 🚀 DONE!

After completing these steps, your leave management system will:

✅ Automatically detect paid vs unpaid leave
✅ Show real-time warnings to employees
✅ Deduct balance correctly
✅ Create attendance records automatically
✅ Log all changes to history
✅ Prevent negative balances

**Integration time:** ~30 minutes per page
**Complexity:** Low (mostly find-and-replace)

🎉 **Your existing pages are now powered by the new leave management system!**
