# 🚀 MNEMOSYNE - Quick Reference Card

## 📌 Portal URLs

```
Landing Page:        http://localhost:5173/
Employee Portal:     http://localhost:5173/employee
Admin Portal:        http://localhost:5173/admin
Super Admin Portal:  http://localhost:5173/super-admin
Kiosk Mode:          http://localhost:5173/kiosk
```

---

## 🔑 Default Test Accounts

### **Super Admin**
```
Username: admin.super
Password: SuperAdmin123!
Portal: /super-admin
```

### **Mock Admin**
```
Username: lisa.anderson
Password: [Mock mode only - no password needed]
Portal: /admin
```

### **Mock Employees**
```
Available in mock mode (see mockData.ts)
Access via /employee portal
```

---

## 🗄️ Database Quick Setup

### **1. Create Supabase Project**
```
1. Go to https://supabase.com
2. Create project: "Mnemosyne Attendance"
3. Note: URL and Anon Key
```

### **2. Run SQL (Copy from SUPABASE_SCHEMA.md)**
```sql
-- Execute in order:
1. CREATE TABLE teams + INSERT defaults
2. CREATE TABLE employees
3. CREATE TABLE admins + INSERT Super Admin
4. CREATE TABLE attendance_records
5. CREATE TABLE leave_requests
6. CREATE TABLE activity_logs
```

### **3. Create Storage**
```
Storage > Create Bucket: "avatars"
Set to: Public
```

### **4. Configure .env**
```env
VITE_SUPABASE_URL=https://xxxxx.supabase.co
VITE_SUPABASE_ANON_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **5. Restart Server**
```bash
npm run dev
```

---

## 📋 Common Tasks

### **Register New Employee**
```
1. Login as Admin or Super Admin
2. Click "Register Employee" in sidebar
3. Fill form (all fields required)
4. Submit → Success modal appears
5. Copy credentials to share with employee
6. Employee appears in Members tab
```

### **Register New Admin** (Super Admin Only)
```
1. Login as Super Admin
2. Click "Register Admin" in sidebar
3. Fill form:
   - Select role: Admin or Super Admin
   - Select access: Standard or Full
4. Submit → Success modal with credentials
5. Share credentials securely
6. Admin appears in Admin Management tab
```

### **View Employee Details**
```
1. Login as Admin or Super Admin
2. Click "Members" in sidebar
3. Click on any employee row
4. View full attendance history
5. Click "Back to Members" to return
```

### **Approve Leave Request**
```
1. Login as Admin or Super Admin
2. Click "Leave Requests" in sidebar
3. Review pending requests
4. Click Approve or Reject
5. Add optional notes
6. Employee receives notification
```

---

## 🔧 Troubleshooting

### **"No employees found"**
```
✓ Register a test employee first
✓ Check Supabase connection
✓ Verify .env file exists
```

### **"Team not found in database"**
```sql
-- Run this SQL in Supabase:
INSERT INTO teams (name) VALUES
  ('Engineering'),
  ('Design'),
  ('Marketing'),
  ('Human Resources');
```

### **"Failed to upload profile picture"**
```
✓ Create 'avatars' bucket in Supabase Storage
✓ Set bucket to Public
✓ Check file size < 2MB
```

### **QR Code not showing**
```
✓ Package already installed (qrcode@1.5.4)
✓ Check browser console for errors
✓ Verify crypto.randomUUID() is supported
```

---

## 📊 Database Tables

| Table | Purpose | Key Fields |
|-------|---------|------------|
| `teams` | Departments | id, name |
| `employees` | Staff accounts | employee_number, qr_token, team_id |
| `admins` | Admin accounts | admin_number, role, access_level |
| `attendance_records` | Daily logs | employee_id, date, time_in, time_out |
| `leave_requests` | Leave apps | employee_id, status, start_date, end_date |
| `activity_logs` | Audit trail | action_type, details, timestamp |

---

## 🎨 Color Codes

```css
Navy Blue (Primary):  #0B3060
Gold (Accent):        #F7B34C
Light Gray:           #F3F4F6
Dark Text:            #1F2937
Medium Gray:          #6B7280
Success:              #16A34A
Warning:              #CA8A04
Error:                #DC2626
```

---

## 📦 Key Packages

```json
"@supabase/supabase-js": "^2.99.2"    // Database
"qrcode": "^1.5.4"                    // QR generation
"react-webcam": "^7.2.0"              // Camera
"jsqr": "^1.4.0"                      // QR scanning
"recharts": "2.15.2"                  // Charts
"sonner": "2.0.3"                     // Toasts
"lucide-react": "0.487.0"             // Icons
```

---

## 🚦 Mode Detection

```typescript
// System automatically detects mode:
if (VITE_SUPABASE_URL && VITE_SUPABASE_ANON_KEY) {
  // 🟢 DATABASE MODE - Uses Supabase
} else {
  // 🟡 MOCK MODE - Uses in-memory data
}
```

---

## 📁 Important Files

```
/src
  /app
    /pages
      RegisterEmployee.tsx     ← Register employees
      RegisterAdmin.tsx        ← Register admins (Super Admin)
      Members.tsx              ← View employees
      AdminManagement.tsx      ← View admins (Super Admin)
      EmployeeDashboard.tsx    ← Employee home
      AdminDashboard.tsx       ← Admin home
      SuperAdminDashboard.tsx  ← Super Admin home
    /components
      Sidebar.tsx              ← Navigation
      Header.tsx               ← Top bar
    routes.tsx                 ← All routes
  /services
    employeeService.ts         ← Employee CRUD
    adminService.ts            ← Admin CRUD
  /lib
    supabaseClient.ts          ← DB connection
  /data
    mockData.ts                ← Sample data

/SUPABASE_SCHEMA.md           ← Database setup
/SYSTEM_GUIDE.md              ← Full guide
/REVISION_SUMMARY.md          ← What was fixed
/QUICK_REFERENCE.md           ← This file
```

---

## ⚡ Quick Commands

```bash
# Start development server
npm run dev

# Build for production
npm run build

# Install missing packages (if needed)
npm install

# Clear cache and restart
rm -rf node_modules/.vite
npm run dev
```

---

## 🔐 Security Reminders

### **⚠️ BEFORE PRODUCTION:**
```
❌ Hash passwords (use bcrypt)
❌ Implement Supabase Auth
❌ Enable Row Level Security
❌ Sanitize all inputs
❌ Add rate limiting
❌ Use environment-specific keys
❌ Enable 2FA for admins
```

---

## 📈 Feature Availability

| Feature | Employee | Admin | Super Admin |
|---------|:--------:|:-----:|:-----------:|
| View Dashboard | ✅ | ✅ | ✅ |
| Personal QR Code | ✅ | ✅ | ✅ |
| Request Leave | ✅ | ✅ | ✅ |
| **View All Employees** | ❌ | ✅ | ✅ |
| **Register Employee** | ❌ | ✅ | ✅ |
| **Approve Leaves** | ❌ | ✅ | ✅ |
| **QR Scanner** | ❌ | ✅ | ✅ |
| **View All Admins** | ❌ | ❌ | ✅ |
| **Register Admin** | ❌ | ❌ | ✅ |

---

## 🎯 Success Indicators

### **Employee Registration Works When:**
- ✅ Success modal appears with credentials
- ✅ Toast shows confirmation
- ✅ Employee appears in Members tab
- ✅ Team name displays correctly
- ✅ Supabase table has new row (DB mode)
- ✅ Profile picture shows (if uploaded)

### **Supabase Integration Works When:**
- ✅ No errors in browser console
- ✅ Toast says "created successfully in Supabase!"
- ✅ Data visible in Supabase Table Editor
- ✅ team_id is a valid UUID
- ✅ Images in Storage bucket
- ✅ Data persists after refresh

---

## 🆘 Emergency Fixes

### **Reset Mock Data**
```typescript
// In browser console:
localStorage.clear();
location.reload();
```

### **Check Supabase Connection**
```typescript
// In browser console:
console.log('Supabase URL:', import.meta.env.VITE_SUPABASE_URL);
console.log('Has Key:', !!import.meta.env.VITE_SUPABASE_ANON_KEY);
```

### **Force Database Mode**
```bash
# Verify .env file:
cat .env

# Should show:
# VITE_SUPABASE_URL=https://...
# VITE_SUPABASE_ANON_KEY=eyJ...
```

---

## 📞 Support Resources

**Documentation:**
- `SUPABASE_SCHEMA.md` - Database setup (500+ lines)
- `SYSTEM_GUIDE.md` - Complete guide (600+ lines)
- `REVISION_SUMMARY.md` - Recent changes
- `QUICK_REFERENCE.md` - This file

**External:**
- Supabase Docs: https://supabase.com/docs
- React Router: https://reactrouter.com/
- Tailwind CSS: https://tailwindcss.com/

---

## ✅ Daily Checklist

**For Developers:**
- [ ] Server running (`npm run dev`)
- [ ] No errors in console
- [ ] .env configured (if using Supabase)
- [ ] Mock data loading correctly

**For Testing:**
- [ ] Can register employee
- [ ] Can register admin (Super Admin)
- [ ] Members tab shows employees
- [ ] Team names display correctly
- [ ] QR codes generate
- [ ] Profile pictures upload

---

## 🎉 Quick Wins

**To Impress a Demo:**
1. Register new employee with photo
2. Show QR code generation
3. Display in Members tab instantly
4. Open Supabase Dashboard
5. Show real-time data sync
6. Register admin account (Super Admin)
7. Show role-based access control

---

**Version:** 1.0.0  
**Last Updated:** March 17, 2026  
**Print & Pin Near Monitor!** 📌
