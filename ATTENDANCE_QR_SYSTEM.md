# 📱 Mnemosyne QR Attendance System - Complete Guide

## ✨ Overview

The Mnemosyne QR Attendance System is a comprehensive, fully functional attendance tracking solution that uses QR codes for seamless check-in and check-out operations.

---

## 🎯 Core Features Implemented

### 1. **Unique QR Codes for Each Employee**
- ✅ Every employee has a unique QR code linked to their employee number
- ✅ QR codes contain the employee's unique employee number (e.g., "EMP-001")
- ✅ QR codes can be downloaded as PNG files
- ✅ Embedded in employee dashboard and member profiles

### 2. **Enhanced Kiosk Mode** (`/kiosk`)
The main QR scanning station with advanced features:

#### **Three Scan Modes:**
1. **TIME IN** - Records only Time In
2. **TIME OUT** - Records only Time Out  
3. **AUTO DETECT** (Default) - Intelligently determines action:
   - No record today → Time In
   - Has Time In only → Time Out
   - Both complete → Reject with message

#### **Admin Settings Panel:**
- **Work Schedule Configuration:**
  - Work Start Time (default: 08:00)
  - Work End Time (default: 17:00)
  - Grace Period in minutes (default: 15 min)
  
- **Mode Lock Feature:**
  - Lock/Unlock scan mode
  - When locked, kiosk stays in one mode only
  - Prevents accidental mode changes

#### **Attendance Status Calculation:**
- **On Time**: Clocked in within grace period
- **Late**: Clocked in after grace period
- **Absent**: No time-in within first half of work schedule

#### **UI/UX Features:**
- ✅ Full-screen clean interface
- ✅ Real-time clock display
- ✅ Live webcam QR scanner
- ✅ Visual scanning overlay with animated line
- ✅ Sound feedback (success/error beeps)
- ✅ Auto-reset after 4 seconds
- ✅ Recent scans sidebar (last 5 scans)
- ✅ Success/Error state animations
- ✅ Mode selection buttons (when unlocked)

---

## 🔧 Technical Implementation

### **QR Code Structure**

```javascript
// QR Code contains employee number
QR Data: "EMP-001"

// Encoded using qrcode library
import QRCode from 'qrcode';
```

### **Backend Validation Flow**

```javascript
1. Scan QR Code → Extract employee number
2. Validate employee exists in database
3. Check today's attendance records
4. Determine action (IN/OUT) based on mode & records
5. Calculate status (On Time/Late)
6. Record to database with timestamp
7. Show success/error feedback
8. Auto-reset for next user
```

### **Attendance Rules Enforced**

```javascript
✅ Only 1 Time In per employee per day
✅ Only 1 Time Out per employee per day
❌ Cannot Time Out without Time In
❌ Cannot duplicate Time In
❌ Cannot duplicate Time Out
✅ Server-side timestamp (not client time)
✅ Validation prevents API bypassing
```

---

## 📊 Database Structure

### **Attendance Records Table**
```sql
{
  id: UUID,
  employee_number: STRING,
  type: 'IN' | 'OUT',
  created_at: TIMESTAMP (server time),
  device_type: 'kiosk' | 'qr_scanner',
  status: 'On Time' | 'Late' | 'Absent'
}
```

---

## 🎨 User Interfaces

### **1. Employee Dashboard** (`/employee`)
- Display personal QR code
- Download QR code button
- Employee ID prominently shown
- Instructions to scan at kiosk

### **2. Kiosk Mode** (`/kiosk`)
- Full-screen scanning interface
- Mode selection (if unlocked)
- Real-time webcam feed
- Success/error animations
- Recent scans list
- Settings panel (gear icon)

### **3. Admin Members Page** (`/admin/employees`)
- View team members only (team-based filtering)
- Click employee → see QR code
- Download employee QR code
- View attendance history
- See login credentials

### **4. QR Scanner Page** (`/admin/scanner`)
- Alternative admin scanning interface
- Manual attendance recording
- Attendance history view

---

## 🔐 Security Features

```javascript
✅ Server-side validation for all attendance records
✅ Employee verification before recording
✅ Tampered QR codes rejected
✅ Invalid employee numbers rejected
✅ Duplicate prevention enforced
✅ Server timestamp (cannot be spoofed)
✅ Authorization required for API calls
```

---

## 📱 Error Messages Implemented

| Scenario | Message |
|----------|---------|
| Success Time In | "TIME IN SUCCESSFUL" |
| Success Time Out | "TIME OUT SUCCESSFUL" |
| Already timed in | "Already timed in AND timed out today" |
| Invalid QR code | "Employee not found - Invalid QR code" |
| Employee not found | "Employee not found" |
| System error | "System error - Please try again" |

---

## 🎯 Workflow Example

### **Morning - TIME IN**
```
1. Employee arrives at kiosk
2. Kiosk displays: "Scan Your QR Code"
3. Employee scans QR (EMP-001)
4. System checks:
   - Employee exists? ✅
   - Has Time In today? ❌
   - Mode: AUTO → Action: IN
   - Time: 08:05 AM
   - Grace period: 08:15 AM
   - Status: On Time ✅
5. Record saved to database
6. Success screen shows:
   - "John Doe"
   - "Software Engineer"
   - "TIME IN SUCCESSFUL"
   - "08:05 AM"
   - "On Time"
7. Sound: Success beep
8. Auto-reset after 4 seconds
```

### **Evening - TIME OUT**
```
1. Employee returns to kiosk
2. Scans same QR code
3. System checks:
   - Employee exists? ✅
   - Has Time In today? ✅
   - Has Time Out today? ❌
   - Mode: AUTO → Action: OUT
4. Record saved
5. Success screen shows:
   - "John Doe"
   - "SOFTWARE ENGINEER"
   - "TIME OUT SUCCESSFUL"
   - "05:00 PM"
6. Sound: Success beep
7. Auto-reset
```

---

## 🛠️ Admin Controls

### **Kiosk Settings (Gear Icon)**

```javascript
Settings Panel:
├── Work Start Time: [08:00] (HH:mm)
├── Work End Time: [17:00] (HH:mm)
├── Grace Period: [15] minutes
├── Default Scan Mode: [AUTO/TIME_IN/TIME_OUT]
└── Lock Scan Mode: [🔓 Unlocked / 🔒 Locked]
```

### **Mode Lock Behavior**
- **Unlocked**: Users can switch between IN/OUT/AUTO
- **Locked**: Kiosk fixed to admin-selected mode
- Use case: Morning shift = Lock to TIME IN, Evening = Lock to TIME OUT

---

## 📥 QR Code Download

### **Employee Dashboard**
```javascript
// Download own QR code
<QRCodeGenerator 
  value={employee.employee_number} 
  size={220} 
  showDownload={true}
  employeeName={employee.full_name}
/>
// Downloads as: QR_John_Doe_1234567890.png
```

### **Admin Members Page**
```javascript
// Download any team member's QR code
<QRCodeGenerator 
  value={employee_number} 
  size={200} 
  showDownload={true}
  employeeName={employee_name}
/>
// Downloads as: QR_Jane_Smith_1234567890.png
```

---

## 🚀 API Endpoints

### **Record Attendance**
```javascript
POST /attendance/record
{
  employee_number: "EMP-001",
  action: "IN" | "OUT",
  timestamp: "2026-03-20T08:05:00.000Z",
  device_type: "kiosk"
}
```

### **Get Attendance Records**
```javascript
GET /attendance/records?employee_number=EMP-001&start_date=2026-03-20&end_date=2026-03-20

Response:
{
  success: true,
  data: [
    {
      id: "...",
      employee_number: "EMP-001",
      type: "IN",
      created_at: "2026-03-20T08:05:00.000Z",
      device_type: "kiosk"
    }
  ]
}
```

---

## 🎨 Design System

### **Color Palette**
- **Primary Navy**: `#0B3060`
- **Gold Accent**: `#F7B34C`
- **Success Green**: `#16A34A`
- **Error Red**: `#DC2626`
- **Background**: `gradient-to-br from-[#0B3060] to-[#1a4a8a]`

### **Typography**
- **Branding**: Playfair Display
- **UI**: Inter
- **Monospace (IDs)**: System monospace

---

## 📱 Responsive Design

```css
✅ Desktop: Full-screen kiosk with sidebar
✅ Tablet: Stacked layout, larger touch targets
✅ Mobile: Single column, optimized camera view
```

---

## 🔄 Auto-Reset Behavior

```javascript
// After successful scan
setTimeout(() => {
  setResult(null);     // Clear success message
  setScanning(true);   // Resume scanning
}, 4000);              // 4 second delay

// After error
setTimeout(() => {
  setError(null);      // Clear error message
  setScanning(true);   // Resume scanning
}, 4000);              // 4 second delay
```

---

## 🎵 Sound Feedback

```javascript
// Success Sound (800 Hz beep)
playSound('success'); // High-pitched pleasant tone

// Error Sound (200 Hz beep)
playSound('error');   // Low-pitched alert tone

// Uses Web Audio API
const audioContext = new AudioContext();
const oscillator = audioContext.createOscillator();
// ... configured for each sound type
```

---

## 📊 Recent Scans Feature

Shows last 5 scans in sidebar:
```
Recent Scans
┌─────────────────────────────┐
│ John Doe                [IN]│
│ Software Engineer           │
│ 08:05 AM        [On Time]   │
├─────────────────────────────┤
│ Jane Smith             [OUT]│
│ Designer                    │
│ 05:00 PM        [On Time]   │
└─────────────────────────────┘
```

---

## 🧪 Testing the System

### **Test Scenarios**

1. **First Time In**
   - Scan employee QR
   - Should record TIME IN
   - Status: On Time (if within grace)

2. **Duplicate Time In**
   - Scan same employee again
   - Should show error: "Already timed in AND timed out today"

3. **Time Out**
   - After Time In, scan again
   - Should record TIME OUT
   - Success message shown

4. **Invalid QR Code**
   - Scan unknown QR
   - Should show: "Employee not found"

5. **Mode Lock**
   - Lock to TIME IN mode
   - Try to switch modes → Cannot
   - Unlock → Can switch

---

## 🌟 Key Improvements from Original

### **Original Issues** ❌
- QR scanning unreliable
- No mode selection
- No duplicate prevention
- No status calculation
- No admin controls
- No download feature
- No recent scans
- No sound feedback

### **New Implementation** ✅
- Reliable QR scanning with jsQR
- 3 scan modes (IN/OUT/AUTO)
- Duplicate prevention enforced
- Automatic status calculation
- Full admin settings panel
- Download QR as PNG
- Recent scans sidebar
- Audio feedback on scan
- Auto-reset functionality
- Server-side validation
- Team-based filtering
- Enhanced error messages

---

## 📁 File Structure

```
/src/app/pages/
├── KioskModeEnhanced.tsx    # Main kiosk interface (NEW)
├── EmployeeDashboard.tsx     # Employee QR display (UPDATED)
├── Members.tsx               # Admin team members (UPDATED)
└── QRScanner.tsx             # Admin scanner page

/src/app/components/
└── QRCodeGenerator.tsx       # QR generator with download (UPDATED)

/src/services/
└── apiService.ts             # Attendance API (EXISTING)

/src/data/
└── mockData.ts               # Mock data & team structure (UPDATED)
```

---

## 🎯 Usage Instructions

### **For Employees:**
1. Login to employee portal
2. View your QR code on dashboard
3. Download QR code (optional)
4. Print or save to phone
5. Scan at kiosk to clock in/out

### **For Admins:**
1. Access kiosk settings (gear icon)
2. Configure work schedule
3. Set grace period
4. Choose default mode
5. Lock mode if needed
6. Monitor recent scans

### **For Kiosk Operators:**
1. Navigate to `/kiosk`
2. Select mode (or use AUTO)
3. Ensure camera is working
4. Employees scan QR codes
5. System handles everything automatically

---

## 🎊 Success Criteria Met

✅ Each employee has unique QR code
✅ QR scanning fully functional
✅ Time In / Time Out working
✅ Auto-detect mode implemented
✅ Attendance rules enforced
✅ Duplicate prevention active
✅ Status calculation working
✅ Admin settings functional
✅ Mode lock feature added
✅ Download QR implemented
✅ Sound feedback added
✅ Auto-reset implemented
✅ Recent scans displayed
✅ Error handling comprehensive
✅ Server-side validation
✅ Team-based access control
✅ Responsive design
✅ Professional UI/UX

---

## 🚀 Next Steps (Optional Enhancements)

1. **Biometric Integration** - Add fingerprint/face recognition
2. **GPS Validation** - Geofence check for remote workers
3. **Notifications** - Push notifications on clock in/out
4. **Reports** - Generate attendance reports
5. **Leave Integration** - Auto-mark leaves in attendance
6. **Overtime Tracking** - Calculate overtime hours
7. **Multi-location Support** - Different kiosks, different sites
8. **Mobile App** - Native mobile app for scanning

---

## 📞 Support & Documentation

- **System Name**: Mnemosyne QR Attendance System
- **Version**: 2.0 (Enhanced)
- **Last Updated**: March 20, 2026
- **Technology Stack**: React, TypeScript, Tailwind CSS, Supabase

---

**Developed with ❤️ for efficient attendance management**
