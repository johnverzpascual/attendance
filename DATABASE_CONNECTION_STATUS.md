# 🗄️ Mnemosyne Database Connection Status

## ✅ **FULLY CONNECTED TO SUPABASE**

All system functions are now connected to Supabase and will automatically save to the database when Supabase is properly configured.

---

## 📊 **Connection Status Overview**

### **Visual Indicator**
- A status badge appears in the top-right corner of the application:
  - 🟢 **Green Badge**: "Database Connected" - All actions save to Supabase
  - 🟡 **Yellow Badge**: "Demo Mode" - Using mock data (Supabase not configured)

---

## 🔌 **Connected Features**

### **1. Employee Management** ✅
**Page**: Register Employee (`/register-employee`)
- ✅ Create new employees → Saves to `employees` table
- ✅ Auto-increment employee numbers → Prevents duplicates
- ✅ Profile picture upload → Saves to Supabase Storage
- ✅ QR code generation → Saved with employee record

**Page**: Members (`/members`)
- ✅ View all employees → Fetched from `employees` table
- ✅ Filter by team → Team-based access control
- ✅ Search employees → Real-time filtering

**API Endpoints**:
- `POST /employees/create` - Create new employee
- `GET /employees` - Get all employees (with team JOIN)
- `PUT /employees/:employee_number` - Update employee
- `DELETE /employees/:employee_number` - Delete employee

---

### **2. Attendance Tracking** ✅
**Page**: Attendance History (`/attendance-history`)
- ✅ View attendance records → Fetched from `attendance_records` table
- ✅ Filter by team → Shows only team members
- ✅ Real-time data loading
- ✅ Check-in/Check-out records

**API Endpoints**:
- `POST /attendance/record` - Record check-in/check-out
- `GET /attendance/records` - Get attendance records (with filters)

---

### **3. Leave Request Management** ✅
**Page**: Leave Requests (`/leave-requests`)
- ✅ View leave requests → Fetched from `leave_requests` table
- ✅ Approve/Reject requests → Updates `status` and `reviewed_by`
- ✅ Delete leave requests → Removes from database
- ✅ Filter by team → Shows only team members' requests
- ✅ Real-time updates

**API Endpoints**:
- `POST /leave-requests/create` - Create new leave request
- `GET /leave-requests` - Get leave requests (with employee JOIN)
- `PUT /leave-requests/:id/status` - Approve/reject leave request
- `DELETE /leave-requests/:id` - Delete leave request

---

### **4. Admin Management** ✅
**API Endpoints**:
- `GET /admins` - Get all admins
- `PUT /admins/:admin_number` - Update admin
- `DELETE /admins/:admin_number` - Delete admin

---

### **5. Schedule Management** ✅
**API Endpoints**:
- `GET /schedules` - Get schedules (with filters)
- `POST /schedules/upsert` - Create or update schedule

---

### **6. Notifications** ✅
**API Endpoints**:
- `GET /notifications/:user_number` - Get user notifications
- `PUT /notifications/:id/read` - Mark notification as read

---

### **7. Database Utilities** ✅
**Page**: Database Setup (`/setup`)
- ✅ SQL scripts for RLS configuration
- ✅ Teams data insertion
- ✅ Verification scripts
- ✅ **Clear All Records** button → Deletes all data (except teams)

**API Endpoints**:
- `POST /database/clear-all` - Delete all records from database
- `POST /setup/auto-fix` - Auto-configure database (disable RLS, insert teams)

---

## 📁 **Database Tables**

### **1. employees**
- Stores all employee information
- Foreign key: `team_id` → `teams.id`
- Includes: full_name, email, phone, position, profile picture, QR code

### **2. teams**
- Pre-populated with 6 teams
- Teams: Engineering, Creative, Marketing, Human Resources, Sales, Product

### **3. attendance_records**
- Stores check-in/check-out records
- Foreign key: `employee_number` → `employees.employee_number`
- Tracks: timestamp, action_type (IN/OUT), device_type

### **4. leave_requests**
- Stores leave requests
- Foreign key: `employee_number` → `employees.employee_number`
- Tracks: leave_type, start_date, end_date, status, reviewed_by

### **5. admins**
- Stores admin information
- Foreign key: `team_id` → `teams.id`
- Team-based access control

### **6. schedules**
- Stores employee schedules
- Foreign key: `employee_number` → `employees.employee_number`

### **7. notifications**
- Stores user notifications
- Tracks: user_number, message, read status

---

## 🔧 **How It Works**

### **Automatic Mode Switching**
The system automatically detects if Supabase is configured:

```typescript
import { isSupabaseConfigured } from '../../lib/supabaseClient';

if (isSupabaseConfigured) {
  // Use Supabase API
  const result = await employeeApi.getAll();
} else {
  // Use mock data
  const employees = mockEmployees;
}
```

### **API Service Layer**
All database operations go through `/src/services/apiService.ts`:
- Centralized error handling
- Automatic authentication headers
- Consistent response format
- Detailed console logging for debugging

### **Server Architecture**
Edge function at `/supabase/functions/server/index.tsx`:
- Hono web framework
- CORS enabled
- Service role authentication
- Comprehensive error logging

---

## 🚀 **Testing Database Connection**

### **Step 1: Check Status Badge**
- Look at top-right corner
- Should show **"Database Connected"** (green) if Supabase is configured

### **Step 2: Register a New Employee**
1. Go to **Register Employee** page
2. Fill in employee details
3. Click **Register Employee**
4. Check browser console (F12) for success messages
5. Go to **Members** page - new employee should appear
6. **Refresh the page** - employee should still be there (persisted)

### **Step 3: Submit a Leave Request**
1. Create a leave request (if form exists)
2. Go to **Leave Requests** page
3. See the request appear
4. Click **Approve** or **Reject**
5. Status should update in database

### **Step 4: Delete a Leave Request**
1. Go to **Leave Requests** page
2. Click the red trash icon on any request
3. Confirm deletion
4. Request should disappear from UI and database

### **Step 5: View Attendance**
1. Go to **Attendance History** page
2. Should see attendance records for your team
3. Filtered by current admin's team

---

## 🐛 **Debugging**

### **Enable Detailed Logging**
All database operations log to browser console (F12):
- ✅ Success messages with green checkmarks
- ❌ Error messages with red X marks
- 📊 Data counts and details
- 🔄 Loading states

### **Common Issues**

#### **Issue**: "Database Connected" but data not saving
**Solution**: 
1. Check RLS is disabled (see Database Setup page)
2. Run verification SQL scripts
3. Check browser console for errors

#### **Issue**: "Demo Mode" showing instead of "Database Connected"
**Solution**:
1. Check Supabase environment variables are set
2. Verify SUPABASE_URL and SUPABASE_ANON_KEY exist
3. Check `/utils/supabase/info.tsx` for values

#### **Issue**: Employees not appearing after registration
**Solution**:
1. Go to **Database Setup** page
2. Follow Step 2: Disable RLS
3. Copy and run the RLS disable script in Supabase SQL Editor

---

## 📝 **Summary**

**All CRUD Operations Connected**:
- ✅ **Create**: Employee registration, leave requests, attendance, schedules
- ✅ **Read**: All list pages load from database
- ✅ **Update**: Leave request approval/rejection, employee updates
- ✅ **Delete**: Leave request deletion, employee deletion
- ✅ **Approve/Reject**: Leave request status updates

**Team-Based Access Control**:
- ✅ Admins only see their team's data
- ✅ Leave requests filtered by team
- ✅ Attendance history filtered by team
- ✅ Members list filtered by team

**Real-Time Feedback**:
- ✅ Toast notifications for all actions
- ✅ Loading states during operations
- ✅ Detailed console logging
- ✅ Visual status indicator

---

## 🎉 **You're All Set!**

Your Mnemosyne Attendance System is now fully connected to Supabase. Every action you perform (add, edit, delete, update, create, approve, reject) will automatically save to the database when Supabase is properly configured.

**Next Steps**:
1. Complete database setup (if not done): Go to `/setup` page
2. Start registering employees
3. Submit and manage leave requests
4. Track attendance
5. Monitor your team's activity

**Need Help?**
- Check browser console (F12) for detailed logs
- Review Database Setup page for SQL scripts
- Verify "Database Connected" status badge is showing
