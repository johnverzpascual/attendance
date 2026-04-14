# 📘 MNEMOSYNE QR Attendance System - Complete Guide

## 🎯 System Overview

Mnemosyne is a comprehensive QR-based attendance tracking system with role-based access control, supporting:
- **Employee Portal**: Personal dashboard, attendance tracking, leave requests
- **Admin Portal**: Employee management, attendance monitoring, leave approval
- **Super Admin Portal**: Full system control including admin account management
- **Kiosk Mode**: QR scanner for check-in/check-out

---

## 🏗️ Architecture

### **Dual-Mode Operation**

The system operates in two modes:

#### **1. Mock Mode (Default - No Supabase)**
- Uses in-memory data storage
- Perfect for testing and development
- Data resets on page refresh
- No database required

#### **2. Database Mode (Supabase Configured)**
- Persistent data storage
- Full CRUD operations
- Real-time updates
- Production-ready

**Mode Detection:**
```typescript
// Automatically switches based on environment variables
if (VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY) {
  // Database Mode - Supabase enabled
} else {
  // Mock Mode - Uses in-memory storage
}
```

---

## 👥 User Roles & Hierarchy

```
┌─────────────────────────────────────┐
│       👑 SUPER ADMIN                │
│  - Create/Manage Admins             │
│  - Create/Manage Employees          │
│  - Full System Access               │
│  - View All Analytics               │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│       🛡️ ADMIN                      │
│  - Create/Manage Employees          │
│  - Approve Leave Requests           │
│  - View Attendance Reports          │
│  - Manage Schedules                 │
│  ❌ Cannot manage other admins      │
└─────────────────────────────────────┘
              ↓
┌─────────────────────────────────────┐
│       👤 EMPLOYEE                   │
│  - View Personal Dashboard          │
│  - Check Attendance History         │
│  - Submit Leave Requests            │
│  - Access Personal QR Code          │
│  ❌ No admin privileges             │
└─────────────────────────────────────┘
```

---

## 🚀 Feature Breakdown

### **Super Admin Portal** (`/super-admin`)

**Exclusive Features:**
1. **Admin Management** (`/super-admin/admins`)
   - View all administrator accounts
   - See role badges (Admin vs Super Admin)
   - Access level indicators (Standard vs Full)
   - Search and filter admins

2. **Register Admin** (`/super-admin/register-admin`)
   - Create new admin accounts
   - Auto-generate Admin IDs (ADM-001, ADM-002...)
   - Assign roles: Admin or Super Admin
   - Set access levels: Standard or Full
   - Generate secure passwords
   - Upload profile pictures

**Standard Features (Shared with Admin):**
- Dashboard with analytics
- Employee management
- Register employees
- Attendance tracking
- Leave request management
- Schedule management
- QR Scanner
- Notifications
- Settings

---

### **Admin Portal** (`/admin`)

**Features:**
1. **Dashboard** (`/admin`)
   - Attendance overview charts
   - Team statistics
   - Recent activity feed

2. **Members** (`/admin/employees`)
   - View all employees
   - Search and filter
   - Click employee to view attendance history

3. **Register Employee** (`/admin/register`)
   - Create new employee accounts
   - Auto-generate Employee IDs (EMP-1050, EMP-1051...)
   - Generate unique QR codes
   - Set team and position
   - Create login credentials

4. **Attendance History** (`/admin/attendance`)
   - View all attendance records
   - Filter by date, team, status
   - Export reports

5. **Leave Requests** (`/admin/leaves`)
   - Review pending requests
   - Approve or reject leaves
   - Add review notes

6. **Manage Schedule** (`/admin/schedule`)
   - Set employee schedules
   - Define working hours
   - Manage shifts

7. **QR Scanner** (`/admin/scanner`)
   - Scan employee QR codes
   - Manual attendance marking
   - Real-time validation

8. **Notifications** (`/admin/notifications`)
   - System alerts
   - Leave request notifications
   - Attendance anomalies

9. **Settings** (`/admin/settings`)
   - Profile management
   - Notification preferences
   - System configuration

---

### **Employee Portal** (`/employee`)

**Features:**
1. **Dashboard** (`/employee`)
   - Personal QR code display
   - Today's attendance status
   - Upcoming schedule
   - Leave balance

2. **My Schedule** (`/employee/schedule`)
   - Weekly/monthly view
   - Working hours
   - Days off

3. **Attendance History** (`/employee/attendance`)
   - Personal attendance records
   - Time in/out logs
   - Monthly summary

4. **Request Leave** (`/employee/leave`)
   - Submit leave requests
   - Select leave type
   - Track request status

5. **Forgot Time In/Out** (`/employee/forgot-time`)
   - Request manual time adjustments
   - Provide reason for missing punch
   - Admin approval required

6. **Settings** (`/employee/settings`)
   - Update profile
   - Change password
   - Notification preferences

---

### **Kiosk Mode** (`/kiosk`)

**Features:**
- Full-screen QR scanner interface
- Check-in/Check-out functionality
- Real-time employee verification
- Success/error feedback
- No navigation (locked mode)

---

## 📋 Complete Workflow Examples

### **Workflow 1: Onboarding a New Employee**

**Step 1: Admin/Super Admin Creates Account**
1. Login to Admin or Super Admin portal
2. Navigate to "Register Employee"
3. Fill form:
   - Full Name: "Sarah Johnson"
   - Email: sarah.johnson@company.com
   - Phone: +1 555 123 4567
   - Birthday: 1995-06-15
   - Team: Engineering
   - Position: Software Developer
4. Upload profile picture (optional)
5. Click "Create Account"

**Step 2: System Generates Credentials**
- Employee Number: EMP-1052
- Username: EMP-1052
- Password: AB3C5GH9 (auto-generated)
- QR Code: Unique UUID token

**Step 3: Admin Shares Credentials**
- Click "Copy Login Details to Share"
- Send credentials to Sarah via secure channel
- Inform her to change password on first login

**Step 4: Employee First Login**
1. Sarah visits employee portal
2. Logs in with EMP-1052 / AB3C5GH9
3. Changes password immediately
4. Views personal QR code on dashboard

**Step 5: Daily Attendance**
1. Sarah arrives at office
2. Opens QR code on phone or prints it
3. Scans QR code at kiosk
4. System records time-in
5. Repeats for time-out when leaving

---

### **Workflow 2: Creating a New Admin**

**Prerequisites:** Must be logged in as Super Admin

**Step 1: Navigate to Register Admin**
1. Login to Super Admin portal (`/super-admin`)
2. Click "Register Admin" in sidebar

**Step 2: Fill Admin Details**
- Full Name: "Michael Chen"
- Email: michael.chen@company.com
- Phone: +1 555 987 6543
- Department: IT Department
- Role: **Administrator** (or Super Administrator)
- Access Level: **Standard** (or Full)

**Step 3: Submit & Generate Credentials**
- System generates Admin ID: ADM-003
- Username: michael.adm-003
- Password: XY7Z9KLM4NP2 (12-character secure password)

**Step 4: Share Admin Credentials**
- Copy credentials using "Copy Login Credentials" button
- Securely share with Michael
- Emphasize password change requirement

**Step 5: Admin Portal Access**
- Michael logs into Admin portal (`/admin`)
- Changes password on first login
- Begins managing employees

---

### **Workflow 3: Employee Leave Request**

**Step 1: Employee Submits Request**
1. Employee logs into portal
2. Goes to "Request Leave"
3. Fills form:
   - Leave Type: Vacation
   - Start Date: 2026-04-15
   - End Date: 2026-04-17
   - Reason: "Family vacation"
4. Submits request

**Step 2: Admin Reviews**
1. Admin receives notification
2. Goes to "Leave Requests" tab
3. Reviews request details
4. Checks employee's leave balance
5. Either:
   - **Approves**: "Enjoy your vacation!"
   - **Rejects**: "We have a deadline that week"

**Step 3: Employee Gets Notification**
- Employee sees updated status
- Receives email notification (if configured)
- Can view decision in portal

---

## 🗄️ Database Integration

### **Setting Up Supabase**

**1. Create Supabase Project**
```bash
# Visit https://supabase.com
# Create new project: "Mnemosyne Attendance"
```

**2. Run Database Schema**
```sql
-- See SUPABASE_SCHEMA.md for complete SQL scripts
-- Execute in Supabase SQL Editor:
1. Create teams table + insert default teams
2. Create employees table
3. Create admins table + insert Super Admin
4. Create attendance_records table
5. Create leave_requests table
6. Create activity_logs table
```

**3. Create Storage Bucket**
```bash
# In Supabase Dashboard:
# Storage > Create Bucket: "avatars"
# Set to Public access
```

**4. Configure Environment**
```bash
# Create .env file in project root:
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

**5. Restart Development Server**
```bash
# Stop server (Ctrl+C)
# Start again
npm run dev
```

**6. Verify Connection**
- Register a new employee
- Check Supabase Dashboard > Table Editor
- Verify employee appears in `employees` table

---

## 🎨 Design System

### **Color Palette**
```css
Navy Blue (Primary):    #0B3060
Gold (Accent):          #F7B34C
Light Background:       #F3F4F6
White:                  #FFFFFF
Text Dark:              #1F2937
Text Gray:              #6B7280
Success Green:          #16A34A
Warning Yellow:         #CA8A04
Error Red:              #DC2626
```

### **Typography**
- **Branding**: Playfair Display (headings, logo)
- **UI Text**: Inter (body, buttons, forms)

### **Component Library**
- Custom components in `/src/app/components/`
- Tailwind CSS v4 for styling
- Lucide React for icons
- Recharts for data visualization

---

## 📱 Responsive Design

The system is fully responsive across devices:

**Desktop (1920px+)**
- Full sidebar navigation
- Multi-column layouts
- Large charts and tables

**Tablet (768px - 1920px)**
- Collapsible sidebar
- 2-column layouts adapt to single column
- Touch-friendly buttons

**Mobile (< 768px)**
- Hamburger menu
- Single column layouts
- Stacked form fields
- Larger touch targets

---

## 🔐 Security Features

### **Current Implementation**
✅ Role-based access control (RBAC)
✅ Super Admin-only admin creation
✅ Unique QR token per employee (UUID)
✅ Auto-generated secure passwords
✅ Profile picture upload validation
✅ Form input validation

### **Production Requirements**
⚠️ **MUST IMPLEMENT:**
1. **Password Hashing**
   - Use bcrypt or similar
   - Salt rounds: 10+
   
2. **Authentication**
   - Supabase Auth integration
   - JWT token management
   - Session timeout
   
3. **Row Level Security (RLS)**
   - Employees can only see own data
   - Admins have elevated permissions
   
4. **Input Sanitization**
   - XSS prevention
   - SQL injection protection
   
5. **Rate Limiting**
   - Prevent brute force attacks
   - API request limits

---

## 🧪 Testing

### **Mock Mode Testing**
```typescript
// No Supabase setup required
// Just run: npm run dev
// All features work with in-memory data
```

### **Database Mode Testing**
```typescript
// 1. Set up Supabase (see SUPABASE_SCHEMA.md)
// 2. Configure .env
// 3. Restart server
// 4. Test CRUD operations
```

### **Test Accounts**

**Super Admin (Default):**
- Username: `admin.super`
- Password: `SuperAdmin123!` (change in production!)

**Mock Admin:**
- Username: `lisa.anderson`
- Password: Mock mode only

**Mock Employees:**
- Several pre-configured in mockData.ts

---

## 📊 Analytics & Reports

### **Dashboard Metrics**
- Total employees
- Present today count
- Late arrivals
- Absent employees
- On leave count

### **Charts & Visualizations**
- Attendance trends (line chart)
- Department breakdown (bar chart)
- Leave statistics
- Punctuality reports

### **Export Capabilities**
- CSV export (future feature)
- PDF reports (future feature)
- Date range filtering

---

## 🔄 Data Flow

### **Employee Registration Flow**
```
Admin fills form → 
Generate employee number (EMP-XXX) → 
Generate QR token (UUID) → 
Generate QR code image → 
Upload profile picture to Supabase Storage (if provided) → 
Get team_id from team name → 
Insert into employees table → 
Create activity log → 
Show success modal with credentials → 
Add to in-memory store (mock mode) OR fetch from database
```

### **Admin Registration Flow**
```
Super Admin fills form → 
Generate admin number (ADM-XXX) → 
Generate secure password (12 chars) → 
Upload profile picture to Supabase Storage (if provided) → 
Insert into admins table → 
Create activity log → 
Show success modal with credentials → 
Add to in-memory store (mock mode) OR fetch from database
```

### **Attendance Check-In Flow**
```
Employee scans QR code at kiosk → 
System validates QR token → 
Look up employee in database → 
Check if already checked in today → 
Record time_in in attendance_records table → 
Update employee status to 'in-office' → 
Create activity log → 
Show success message
```

---

## 🛠️ Troubleshooting

### **"No employees found"**
**Cause:** Database is empty or not connected
**Fix:** 
1. Register a test employee
2. Check Supabase connection
3. Verify `.env` configuration

### **"Team not found in database"**
**Cause:** Teams table is empty
**Fix:**
```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development'),
  ('Design', 'Product design'),
  ('Marketing', 'Marketing teams'),
  ('Human Resources', 'HR operations');
```

### **"Failed to upload profile picture"**
**Cause:** Storage bucket doesn't exist or wrong permissions
**Fix:**
1. Create `avatars` bucket in Supabase
2. Set to Public access
3. Check file size < 2MB

### **QR Code not generating**
**Cause:** `qrcode` package not installed
**Fix:**
```bash
npm install qrcode
npm install --save-dev @types/qrcode
```

---

## 📈 Future Enhancements

### **Planned Features**
- [ ] Biometric authentication option
- [ ] Mobile app (React Native)
- [ ] Geolocation verification
- [ ] Automated payroll integration
- [ ] Advanced analytics dashboard
- [ ] Email notifications
- [ ] SMS alerts
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Export to Excel/PDF
- [ ] Shift scheduling automation
- [ ] Overtime calculation
- [ ] Holiday calendar integration

---

## 📞 Support & Resources

### **Documentation**
- `SUPABASE_SCHEMA.md` - Complete database schema
- `SYSTEM_GUIDE.md` - This file
- Code comments throughout project

### **Key Files**
```
/src
  /app
    /pages
      RegisterEmployee.tsx    ← Employee registration
      RegisterAdmin.tsx       ← Admin registration
      Members.tsx             ← Employee list
      AdminManagement.tsx     ← Admin list
    /components
      Sidebar.tsx             ← Navigation
      Header.tsx              ← Top bar
    routes.tsx                ← Route definitions
  /services
    employeeService.ts        ← Employee data operations
    adminService.ts           ← Admin data operations
  /lib
    supabaseClient.ts         ← Supabase configuration
    teamMapping.ts            ← Team ID lookup
  /data
    mockData.ts               ← Sample data for mock mode
```

---

## ✅ Quick Start Checklist

### **For Mock Mode (No Database)**
- [ ] Clone repository
- [ ] Run `npm install`
- [ ] Run `npm run dev`
- [ ] Access portals:
  - Employee: `/employee`
  - Admin: `/admin`
  - Super Admin: `/super-admin`
  - Kiosk: `/kiosk`

### **For Database Mode (With Supabase)**
- [ ] Create Supabase project
- [ ] Run SQL schema from `SUPABASE_SCHEMA.md`
- [ ] Create `avatars` storage bucket
- [ ] Configure `.env` file
- [ ] Restart development server
- [ ] Test employee registration
- [ ] Verify data in Supabase Dashboard

---

## 🎯 System Capabilities Summary

| Feature | Employee | Admin | Super Admin |
|---------|----------|-------|-------------|
| View own dashboard | ✅ | ✅ | ✅ |
| View own attendance | ✅ | ✅ | ✅ |
| Request leave | ✅ | ✅ | ✅ |
| View all employees | ❌ | ✅ | ✅ |
| Register employees | ❌ | ✅ | ✅ |
| Approve leave requests | ❌ | ✅ | ✅ |
| View attendance reports | ❌ | ✅ | ✅ |
| Manage schedules | ❌ | ✅ | ✅ |
| Use QR scanner | ❌ | ✅ | ✅ |
| View all admins | ❌ | ❌ | ✅ |
| Register admins | ❌ | ❌ | ✅ |
| Manage system settings | ❌ | ⚠️ Limited | ✅ Full |

---

**Version:** 1.0.0  
**Last Updated:** March 17, 2026  
**Built with:** React + TypeScript + Tailwind CSS + Supabase
