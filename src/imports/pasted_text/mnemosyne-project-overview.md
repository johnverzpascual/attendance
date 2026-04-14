1. PROJECT OVERVIEW

Project Name: Mnemosyne Creation
Type: Responsive Web Application (Desktop-first, scaling down to mobile) + Tablet Kiosk Mode.
Core Function: A modern, QR-based employee attendance and HR management system.

2. DESIGN SYSTEM & BRANDING

Reference Logo: (Reference the uploaded image) A gold geometric faceted heart on a navy blue background, with the word "MNEMOSYNE" in an elegant serif font below it.

Color Palette:

Primary: #0B3060 (Navy Blue) - Use for sidebars, main headers, primary buttons.

Secondary/Accent: #F7B34C (Gold/Yellow) - Use for active states, highlights, logo elements.

Background: #F3F4F6 (Light Gray) - Main app background.

Surface: #FFFFFF (White) - Card backgrounds, modals.

Text (Primary): #1F2937 (Dark Gray) - Main readable text.

Status Colors: * Green (#16A34A text / #DCFCE7 bg) for Present, Approved, In Office.

Red (#DC2626 text / #FEE2E2 bg) for Absent, Rejected, Rest Day.

Yellow (#CA8A04 text / #FEF9C3 bg) for Late, Pending.

Typography:

Brand Font: Elegant Serif (e.g., Playfair Display) - strictly for the Logo text.

UI Font: Clean Sans-Serif (e.g., Inter or SF Pro) - for all dashboards, tables, and inputs.

UI Components: Rounded corners (12px on cards, 8px on buttons), soft drop shadows on white cards, clean dividing lines (#E5E7EB).

3. NAVIGATION ARCHITECTURE (SIDEBAR)

The left sidebar is fixed on desktop and turns into a hamburger menu on mobile. Top header contains Profile Avatar, Name, Role, and a Notification Bell.

A. Employee (Member) Navigation:

Dashboard (Includes QR Code)

My Schedule

Attendance History

Request Leave

Forgot Time In/Out (Messaging)

Settings

B. Admin (1 & 2) & Super Admin Navigation:

Dashboard (Real-time analytics)

Members (Directory)

Register Employee

Manage Schedule

Manage Attendance (History & Export)

Leave Requests

QR Scanner (Emergency backup)

Notifications (Red badge for new requests)

Settings

4. SCREEN-BY-SCREEN UI REQUIREMENTS

SCREEN 1: LOGIN PAGE

Left Side: Large graphic featuring the Navy Blue background and Gold Geometric Heart Logo.

Right Side: White form panel. Email input, Password input, "Forgot Password" link, and a large Navy Blue "Login" button.

SCREEN 2: EMPLOYEE DASHBOARD

Layout: 2-column grid.

Card 1 (The QR Code): Prominent white card showing a large generated QR Code. Text below: "Scan at the Kiosk to Time In/Out". Show Employee ID badge below the QR.

Card 2 (Today's Status): Big text showing current status ("Timed In at 08:00 AM" or "Not yet timed in").

Card 3 (Profile Info): Name, ID Num, Email, Phone Number, Team (1 or 2), and Position.

SCREEN 3: EMPLOYEE - FORGOT TIME IN/OUT (CRITICAL FEATURE)

Header: "Forgot to Time In/Out?"

Description: "Send a direct message to Admin/HR to correct your attendance record."

Form Box (White Card):

Input 1: Date Picker.

Input 2: Actual Time Input (e.g., 08:05 AM).

Input 3: Radio Buttons for Type: [ ] Time In  [ ] Time Out.

Input 4: Text Area Box (Reason / Message to Admin).

Button: "Send Message to Admin" (Navy Blue).

Bottom Section: A small table showing "Past Correction Requests" and their status (Pending, Approved, Rejected).

SCREEN 4: EMPLOYEE - REQUEST LEAVE & SCHEDULE

Request Leave Tab: Form with Leave Type dropdown (Sick, Vacation), Start Date, End Date, and Reason text box.

My Schedule Tab: A clean table showing Date | Day | Shift Schedule (e.g., 08:00 AM - 05:00 PM) or a red badge indicating "REST DAY".

SCREEN 5: ADMIN & SUPER ADMIN DASHBOARD

Top KPI Cards:

Total Employees

Present Today (Real-time)

Late / Absent

Middle Section - Today's Coverage: Donut chart showing the percentage of employees in the office vs absent.

Middle Section - Real-Time Status List: A scrollable list showing employee profile pics, names, and a badge ("In Office", "On Leave", "Not Scanned").

Super Admin ONLY Feature: Weekly Attendance Trends Chart. A bar chart at the bottom showing attendance volume from Monday to Sunday.

SCREEN 6: ADMIN - MEMBERS DIRECTORY & PROFILE VIEW

List View: A table showing Profile Pic, Employee Name, ID Num, Email, Number, Team (Team 1 or Team 2), and Position.

Interaction: Every row must be clickable.

Profile Detail View (Slide-out Drawer or New Page): When clicked, shows the employee's full details, their specific auto-generated QR code, and a mini-table of their specific attendance history.

SCREEN 7: ADMIN - REGISTER EMPLOYEE

Form: Inputs for Profile Picture upload, Name, Email, Phone Number, Team Dropdown (1 or 2), Position.

System Action Note for UI: Add a visual note saying "Username and Default Password will be generated. Employee can change this in their settings."

Success Modal: Upon clicking "Register", show a pop-up: "Employee Registered. ID: EMP-102. QR Code has been automatically generated and added to their account."

SCREEN 8: ADMIN - MANAGE SCHEDULE

Layout Constraint: Must be a ROW-BASED layout.

Row Design: * Column 1: Date Picker.

Column 2: Day (Auto-filled based on date).

Column 3: Name of Employee (Searchable dropdown).

Column 4: Toggle/Checkbox for "Is Rest Day?".

Column 5: Shift Time Input (Disabled if Rest Day is checked).

Action: "Add to Schedule" button at the end of the row. Below is the master table of all assigned schedules.

SCREEN 9: ADMIN - ATTENDANCE HISTORY & NOTIFICATIONS

Manage Attendance: A master table showing Date | Name | Time In | Time Out | Status. Must include a prominent "Export to CSV/Excel" button at the top right.

Notifications Panel: A dropdown or page showing incoming requests:

Message Alert: "Juan Dela Cruz forgot to Time In today. Reason: Kiosk Offline. [Review / Approve]"

Leave Alert: "Maria Santos requested Sick Leave. [Review]"

SCREEN 10: KIOSK CAMERA (TABLET VIEW)

Layout: Full-screen mode (iPad/Tablet landscape dimensions).

Background: Navy Blue (#0B3060) with Gold Logo at the top center.

Center Content: Huge Digital Clock displaying real-time hours, minutes, seconds.

Scanner Area: A large square camera viewport with dashed borders and an animated scanning line.

Interaction States:

Idle: "Please place your QR Code in front of the camera."

Success Overlay: Screen flashes green. Shows Employee Name, Profile Pic, and "TIME IN SUCCESSFUL - 08:00 AM".

Admin QR Scanner (Emergency Mode): Same as Kiosk, but includes a manual text input box: "Enter ID Manually" in case the camera is broken.