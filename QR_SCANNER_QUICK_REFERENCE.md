# QR Scanner Quick Reference Card

## 🎯 Purpose
Allow admins (team leaders) to scan employee QR codes and record attendance that automatically appears in their attendance history and dashboard.

---

## 📍 Scanner Location
**Route:** `/admin/scanner`
**Access:** Admin Portal → Sidebar → "QR Scanner" menu item

---

## ✨ What Happens When Admin Scans Employee QR?

```
1. Admin opens /admin/scanner
2. Scan employee QR code (camera or manual entry)
3. ✅ Attendance saved to database
4. ✅ Toast notification shown
5. ✅ Attendance History refreshes automatically
6. ✅ Dashboard stats update automatically
```

---

## 📋 Viewing Scanned Attendance

### Attendance History Tab
- **Route:** `/admin/attendance`
- **Shows:** All team members' attendance records
- **Filter:** Only displays employees from admin's department
- **Updates:** Auto-refresh every 30 seconds + instant on scan

### Dashboard
- **Route:** `/admin` (Admin Dashboard)
- **Shows:** Today's attendance summary
- **Stats:** Present count, absent count, late count
- **Updates:** Auto-refresh every 30 seconds + instant on scan

---

## 🔄 How Auto-Update Works

### Event System
```javascript
// QR Scanner dispatches event after saving attendance
window.dispatchEvent(new CustomEvent('attendanceUpdated', { 
  detail: { userId, action, timestamp } 
}));

// Attendance History listens and refreshes
window.addEventListener('attendanceUpdated', handleRefresh);

// Dashboard listens and refreshes
window.addEventListener('attendanceUpdated', handleRefresh);
```

---

## 🏢 Team-Based Filtering

### Admin Can See:
- ✅ Employees in their assigned department
- ✅ Their own team members' attendance
- ✅ Attendance records for their team only

### Admin CANNOT See:
- ❌ Employees from other departments
- ❌ Other team leaders' team members
- ❌ Cross-department attendance

### Filter Logic:
```
Admin Department = "Engineering"
  → Shows only employees where teams.name = "Engineering"

Admin Department = "Marketing"
  → Shows only employees where teams.name = "Marketing"
```

---

## 📱 Scanner Features

### Camera Scanner
- Real-time QR detection (150ms scan interval)
- Front/back camera toggle
- Visual scanning frame
- Instant feedback

### Manual Entry
- Backup input method
- Enter employee ID manually
- Same processing as QR scan

### Success Overlay
- Shows employee name, ID, department
- Displays Time IN or Time OUT
- Auto-closes after 4 seconds

---

## 🔍 Console Logs to Monitor

### QR Scanner
```
🔍 QR CODE SCANNED
✅ Employee verified: [Name] [Department]
💾 Saving attendance to database...
✅ Attendance saved to database
📢 Dispatched attendanceUpdated event
```

### Attendance History
```
📢 Attendance update event received
🔄 FETCHING ATTENDANCE HISTORY FROM DATABASE
✅ Loaded X employees
✅ Filtered to Y team members
✅ Loaded Z attendance records
```

### Dashboard
```
📢 Attendance update event received
🔍 Fetching dashboard data for admin
✅ Total employees: X
✅ Today's attendance records: Y
```

---

## ⚡ Quick Test

1. **Login as Admin** → `/admin/login`
2. **Check department** → Should see your team name in dashboard
3. **Open scanner** → `/admin/scanner`
4. **Scan employee QR** → From same department
5. **Check console** → Look for success logs
6. **Open attendance** → `/admin/attendance`
7. **Verify record** → Should see scanned employee's attendance
8. **Check dashboard** → `/admin` → Stats should update

---

## 🐛 Troubleshooting

| Issue | Check | Solution |
|-------|-------|----------|
| Attendance not showing | Team match | Verify admin and employee have same department |
| Dashboard not updating | Console logs | Check for 'attendanceUpdated' event |
| QR not scanning | Camera access | Grant camera permissions |
| "Employee not found" | Database | Verify employee exists in database |

---

## 💡 Tips

- **Manual refresh buttons** available on both Attendance History and Dashboard
- **Auto-refresh** happens every 30 seconds as backup
- **Event-driven** updates are instant (no delay)
- **Team filtering** is automatic (no configuration needed)
- **Mobile-friendly** scanner works on phones and tablets

---

## 📊 Data Flow Diagram

```
┌─────────────┐
│ Admin Scans │
│  QR Code    │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│  Validate   │
│  Employee   │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│    Save     │
│  Database   │
└─────┬───────┘
      │
      ▼
┌─────────────┐
│  Dispatch   │
│    Event    │
└─────┬───────┘
      │
      ├──────────────┬────────────────┐
      ▼              ▼                ▼
┌──────────┐  ┌──────────┐  ┌──────────┐
│Dashboard │  │Attendance│  │  Other   │
│ Updates  │  │ History  │  │Components│
└──────────┘  └──────────┘  └──────────┘
```

---

## ✅ System Status

**All components working correctly:**
- ✅ QR Scanner saves attendance to database
- ✅ Event system dispatches notifications
- ✅ Attendance History refreshes automatically
- ✅ Dashboard updates in real-time
- ✅ Team-based filtering active
- ✅ Manual refresh available
- ✅ Auto-refresh every 30 seconds
- ✅ Console logging for debugging

---

**Last Updated:** March 26, 2026
**System Version:** v2.0 - QR Scanner Enhancement
**Status:** ✅ Production Ready
