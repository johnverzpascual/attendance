# MNEMOSYNE CREATION - QR Attendance System

A comprehensive, responsive web-based QR attendance tracking system with multiple user portals and real-time status monitoring.

## 🎯 Features

### Multi-Role System
- **Employee Portal**: View QR code, check attendance status, request leave
- **Admin Portal**: Monitor team attendance, manage employees, review leave requests
- **Super Admin Portal**: Full system access with analytics and employee registration
- **Kiosk Mode**: Full-screen QR scanning station with live camera feed

### Key Functionality
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- 🔐 **Role-Based Access**: Separate portals for different user types
- 📊 **Real-time Analytics**: Live attendance tracking with visual charts
- 📋 **Leave Management**: Request and approve leave applications
- 🎨 **Modern UI**: Clean, card-based design with professional color scheme

## 🎨 Design System

### Color Palette
- **Primary Navy**: `#0B3060` - Sidebars, headers, primary buttons
- **Secondary Gold**: `#F7B34C` - Accents, active states, highlights
- **Background Light**: `#F3F4F6` - Main application background
- **Surface White**: `#FFFFFF` - Cards and content panels
- **Text Dark**: `#1F2937` - Primary text
- **Text Muted**: `#6B7280` - Secondary text

### Typography
- **Brand Font**: Playfair Display (serif) - Logo only
- **UI Font**: Inter (sans-serif) - All interface elements

## 📱 Portal Access

### Landing Page
Select your demo mode:
1. **Employee Portal** - `/employee`
2. **Admin Portal** - `/admin`
3. **Super Admin Portal** - `/super-admin`
4. **Kiosk Mode** - `/kiosk`

### Employee Portal Routes
- Dashboard: `/employee` - View QR code and today's status
- My Attendance: `/employee/attendance` - Personal attendance history
- Request Leave: `/employee/leave` - Submit leave applications

### Admin Portal Routes
- Dashboard: `/admin` - Team overview and real-time status
- Employees: `/admin/employees` - Employee directory
- Attendance: `/admin/attendance` - Full attendance history
- Leave Requests: `/admin/leaves` - Review and approve leaves

### Super Admin Portal Routes
- Dashboard: `/super-admin` - Full analytics with weekly trends
- Employees: `/super-admin/employees` - Complete employee directory
- Register Employee: `/super-admin/register` - Add new employees
- Attendance: `/super-admin/attendance` - System-wide attendance
- Leave Requests: `/super-admin/leaves` - Manage all leave requests
- Reports: `/super-admin/reports` - Detailed reporting
- Settings: `/super-admin/settings` - System configuration

## 🛠️ Technical Stack

### Core Technologies
- **React 18** - UI framework
- **React Router 7** - Client-side routing
- **TypeScript** - Type safety
- **Tailwind CSS v4** - Styling system
- **Vite** - Build tool

### Key Libraries
- **qrcode** - QR code generation
- **react-webcam** - Camera access for kiosk
- **recharts** - Data visualization
- **lucide-react** - Icon library
- **sonner** - Toast notifications
- **date-fns** - Date formatting

## 📊 Data Structure

### Mock Data Includes
- 8 Sample employees with various roles and teams
- Attendance records with check-in/check-out times
- Leave requests with different statuses
- Weekly attendance statistics

### Employee Status Types
- `in-office` - Currently present
- `late` - Arrived after scheduled time
- `absent` - Not present
- `on-leave` - Approved leave

### Leave Request Status
- `pending` - Awaiting review
- `approved` - Accepted by admin
- `rejected` - Denied by admin

## 🎯 Key Components

### Reusable Components
- `Logo` - Brand identity with heart icon
- `Sidebar` - Responsive navigation with role-based menu
- `Header` - Top bar with notifications and user info
- `Card` - Container with optional title and icon
- `StatusBadge` - Color-coded status indicators
- `QRCodeGenerator` - Dynamic QR code creation

### Layout Components
- `PortalLayout` - Main layout wrapper with sidebar and header

## 📱 Responsive Behavior

### Mobile (< 1024px)
- Collapsible sidebar with hamburger menu
- Stacked card layouts
- Simplified table views
- Touch-optimized buttons

### Tablet (768px - 1024px)
- Optimized 2-column grids
- Accessible sidebar toggle
- Responsive charts

### Desktop (> 1024px)
- Full sidebar always visible
- Multi-column dashboards
- Enhanced data tables
- Large chart displays

## 🎨 UI/UX Highlights

### Kiosk Mode
- Full-screen immersive experience
- Large, readable clock display
- Live camera preview
- Animated scanning feedback
- Success confirmation overlay
- Simulate scan button for demo

### Dashboard Features
- Real-time status updates
- Visual attendance metrics
- Donut charts for coverage
- Bar charts for trends
- Color-coded status badges

### Forms
- Clean 2-column layouts
- Inline validation
- Clear labels and placeholders
- Accessible form controls
- Success toast notifications

## 🔄 Future Enhancements

Potential database integration features:
- User authentication system
- Real-time QR code scanning
- Persistent attendance records
- Advanced reporting and exports
- Email notifications
- Mobile app integration
- Biometric verification
- GPS location tracking

## 🎭 Demo Mode

The system currently runs with mock data for demonstration purposes. All features are fully functional with simulated data that represents real-world usage patterns.

### Current Demo Users
- **Employee**: Sarah Johnson (Senior Designer)
- **Admin**: Lisa Anderson (HR Manager)
- **Super Admin**: Admin User (Super Administrator)

---

**© 2026 Mnemosyne Creation. All rights reserved.**
