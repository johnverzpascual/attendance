Figma Design Prompt: MNEMOSYNE CREATION QR Attendance System

Context:
Design a modern, responsive web-based QR Attendance System for "MNEMOSYNE CREATION". The system includes portals for Employees, Admins, Super Admins, and a dedicated full-screen Kiosk mode for scanning. The UI should be clean, professional, and utilize a modern "card-based" layout with ample whitespace.

1. Design System & Global Styles

Color Palette

Primary Brand Color (Navy Blue): #0B3060 (Use for sidebars, primary buttons, headers, and the Kiosk background).

Secondary Brand Color (Gold/Yellow): #F7B34C (Use for active states, important accents, and the brand logo icon).

Background (Light): #F3F4F6 (Main app background color for portals).

Surface (White): #FFFFFF (Use for all cards, containers, and content panels).

Text (Dark): #1F2937 (Primary text, headings).

Text (Muted): #6B7280 (Secondary text, table headers, subtitles).

Status Colors:

Success/Present: Green (#16A34A text, #DCFCE7 background).

Warning/Late/Pending: Yellow (#CA8A04 text, #FEF9C3 background).

Error/Absent/Rest: Red (#DC2626 text, #FEE2E2 background).

Typography

Brand Font: Elegant Serif (e.g., Playfair Display or Merriweather). Use ONLY for the "MNEMOSYNE" logo text.

UI Font: Clean Sans-Serif (e.g., Inter, Roboto, or SF Pro). Use for all dashboards, data, and general UI text.

Weights: Regular (400) for body text, Medium (500) for labels/buttons, Bold (700) for headings.

UI Components (Auto Layout is highly recommended)

Cards: White background, 12px border radius (xl), very soft drop shadow (0 1px 2px rgba(0,0,0,0.05)), 1px light gray border (#F3F4F6).

Buttons: 8px border radius, Medium font weight. Primary buttons use #0B3060 with white text.

Inputs/Selects: 8px border radius, 1px border (#D1D5DB), 40px height, 16px padding inside.

Icons: Use a consistent, clean line-icon set (like Lucide or Feather Icons) at 20px or 24px sizes.

2. Screen Requirements (Frames to Design)

Screen 1: Landing / Role Selection (Desktop: 1440x900)

Background: #0B3060

Center Card: A white floating card (400px wide, rounded corners, soft drop shadow).

Logo Area: A geometric heart vector (filled with #F7B34C) with "MNEMOSYNE" written below it in a classic Serif font in Navy Blue.

Content: A subtitle "Select Demo Mode" in uppercase gray text. Four full-width buttons stacked vertically: "Employee Portal", "Admin Portal", "Super Admin Portal", and "Kiosk Mode".

Screen 2: App Shell / Layout Structure (Applies to all portals)

Left Sidebar (Width: 260px): * Background: #0B3060.

Top: Logo text in Gold (#F7B34C).

Navigation Items: Left-aligned, icon + text. Active state has a semi-transparent white background and Gold text. Inactive state is white at 80% opacity.

Top Header (Height: 64px):

Background: #0B3060.

Right side: Notification Bell icon (with a red dot indicator) and a User Profile section (small circular avatar, Name, and Role).

Main Content Area: Background #F3F4F6 with 24px or 32px padding all around.

Screen 3: Employee Dashboard View

Greeting: Large bold text "Welcome back, [Name]".

Grid Layout: 2 columns.

Left Column (QR Card): A card titled "Your Attendance QR Code". Center a large QR code inside a light gray bordered box. Below it, a pill-shaped badge displaying the Employee ID (e.g., "ID: EMP001").

Right Column (Status & Profile):

Top Card (Today's Status): Title "Today's Status" with a clock icon. Show a large green checkmark icon, the text "Timed In", and subtitle "08:00 AM • On Time".

Bottom Card (Profile Info): Title "Profile Info" with a user icon. List rows with borders underneath: Position, Team, Email.

Screen 4: Admin / Super Admin Dashboard

Top Row (Summary Stats): Three horizontal cards.

Card 1: "Total Employees" (Icon: Users) -> Number (e.g., 45).

Card 2: "Present Today" (Icon: CheckCircle) -> Number (e.g., 42).

Card 3: "Late / Absent" (Icon: Clock) -> Number (e.g., 3).

Middle Row (Splits 1/3 and 2/3):

Left Card (Today's Coverage): A minimalist Donut Chart showing the percentage of present employees (e.g., 90%). Include a legend below (Present: Navy, Late: Gold, Absent: Gray).

Right Card (Real-time Status): A list view of employees. Each row has an Avatar, Name, Role, and a status badge (e.g., a green "In Office" pill).

Bottom Row (Super Admin Only):

Card (Weekly Trends): A bar chart showing attendance percentages from Monday to Sunday. Navy blue bars, highlighting current day in Gold.

Screen 5: Form UI (Register Employee / Request Leave)

Card Design: A large, centered white card.

Inputs: 2-column grid layout for desktop forms. Show labels above inputs (e.g., Full Name, Email, Phone, Position).

Select Dropdowns: Show standard UI dropdowns with a chevron arrow.

Submit Button: Full width or right-aligned primary button (Navy Blue) at the bottom.

Screen 6: Table UI (Attendance History / Member List)

Card Design: Edge-to-edge table inside a white card with a header row.

Table Header: Light gray background (#F9FAFB), uppercase muted text.

Table Rows: White background, 1px bottom border. Include Avatar + Name combinations for user columns. Use colored pill badges for Status columns (Present, Late, Absent, Approved, Pending).

Screen 7: Full-Screen Kiosk Mode (Tablet/Device View)

Background: Solid #0B3060 (Navy Blue).

Top Left: Geometric Heart logo and "MNEMOSYNE CREATION" in white/gold.

Center Content:

Huge digital clock (e.g., "08:15:30 AM") in Gold (#F7B34C).

Date below the clock in white/muted text.

Camera Frame: A large square box in the center with a semi-transparent dark background, blurred effect, and dashed borders.

Scanner Animation State: Show a green horizontal line overlay simulating a scanner beam. Add text inside: "Scanning...".

Success State (Overlay): A full green overlay inside the camera box showing a large Check icon, the Employee's Name, Position, and a badge saying "TIME IN RECORDED".