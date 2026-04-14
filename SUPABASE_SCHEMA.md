# 🗄️ MNEMOSYNE - Supabase Database Schema

## Overview
This document describes the complete database schema required for the Mnemosyne QR Attendance System to work with Supabase.

---

## 📋 Required Tables

### 1. **`teams`** Table
Stores department/team information.

```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default teams
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical teams'),
  ('Design', 'Product design and UX teams'),
  ('Marketing', 'Marketing and communications teams'),
  ('Human Resources', 'HR and people operations');
```

---

### 2. **`employees`** Table
Stores employee information and credentials.

```sql
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number VARCHAR(50) NOT NULL UNIQUE,
  qr_token UUID NOT NULL UNIQUE DEFAULT gen_random_uuid(),
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(50),
  birthday DATE,
  position VARCHAR(255) NOT NULL,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index for faster queries
CREATE INDEX idx_employees_employee_number ON employees(employee_number);
CREATE INDEX idx_employees_qr_token ON employees(qr_token);
CREATE INDEX idx_employees_email ON employees(email);
CREATE INDEX idx_employees_team_id ON employees(team_id);
```

**Field Descriptions:**
- `employee_number`: Auto-generated ID (e.g., "EMP-1050")
- `qr_token`: Unique UUID for QR code generation
- `full_name`: Employee's full name
- `email`: Unique email address
- `phone_number`: Contact number
- `birthday`: Date of birth
- `position`: Job title
- `team_id`: Foreign key to teams table
- `profile_picture_url`: URL to profile photo in Supabase Storage
- `password_hash`: Hashed password (currently stored as plain text - **MUST HASH IN PRODUCTION!**)
- `status`: 'active' or 'inactive'

---

### 3. **`admins`** Table
Stores administrator account information.

```sql
CREATE TABLE admins (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_number VARCHAR(50) NOT NULL UNIQUE,
  username VARCHAR(255) NOT NULL UNIQUE,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  phone_number VARCHAR(50),
  department VARCHAR(255),
  role VARCHAR(50) NOT NULL CHECK (role IN ('admin', 'super-admin')),
  access_level VARCHAR(50) NOT NULL CHECK (access_level IN ('standard', 'full')),
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_admins_admin_number ON admins(admin_number);
CREATE INDEX idx_admins_username ON admins(username);
CREATE INDEX idx_admins_email ON admins(email);

-- Insert default Super Admin account
INSERT INTO admins (
  admin_number, 
  username, 
  full_name, 
  email, 
  phone_number, 
  department, 
  role, 
  access_level, 
  password_hash, 
  status
) VALUES (
  'ADM-001',
  'admin.super',
  'Super Admin',
  'super.admin@mnemosyne.com',
  '+1 234 567 9999',
  'Management',
  'super-admin',
  'full',
  'SuperAdmin123!', -- CHANGE THIS IN PRODUCTION!
  'active'
);
```

**Field Descriptions:**
- `admin_number`: Auto-generated ID (e.g., "ADM-001")
- `username`: Unique username for login
- `role`: Either 'admin' or 'super-admin'
- `access_level`: Either 'standard' or 'full'
- `password_hash`: Hashed password (**MUST HASH IN PRODUCTION!**)

---

### 4. **`attendance_records`** Table
Stores daily attendance check-in/check-out records.

```sql
CREATE TABLE attendance_records (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  date DATE NOT NULL,
  time_in TIMESTAMP WITH TIME ZONE,
  time_out TIMESTAMP WITH TIME ZONE,
  status VARCHAR(50) DEFAULT 'present',
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(employee_id, date)
);

-- Create indexes
CREATE INDEX idx_attendance_employee_id ON attendance_records(employee_id);
CREATE INDEX idx_attendance_date ON attendance_records(date);
CREATE INDEX idx_attendance_status ON attendance_records(status);
```

**Field Descriptions:**
- `employee_id`: Foreign key to employees table
- `date`: Date of attendance (YYYY-MM-DD)
- `time_in`: Timestamp when employee checked in
- `time_out`: Timestamp when employee checked out
- `status`: 'present', 'late', 'absent', 'half-day', etc.

---

### 5. **`leave_requests`** Table
Stores employee leave/vacation requests.

```sql
CREATE TABLE leave_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_id UUID REFERENCES employees(id) ON DELETE CASCADE,
  leave_type VARCHAR(100) NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT NOT NULL,
  status VARCHAR(50) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  reviewed_by UUID REFERENCES admins(id) ON DELETE SET NULL,
  reviewed_at TIMESTAMP WITH TIME ZONE,
  review_notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_leave_requests_employee_id ON leave_requests(employee_id);
CREATE INDEX idx_leave_requests_status ON leave_requests(status);
CREATE INDEX idx_leave_requests_dates ON leave_requests(start_date, end_date);
```

**Field Descriptions:**
- `leave_type`: 'Sick Leave', 'Vacation', 'Emergency', etc.
- `status`: 'pending', 'approved', or 'rejected'
- `reviewed_by`: Admin who approved/rejected the request

---

### 6. **`activity_logs`** Table
Audit trail for system actions.

```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type VARCHAR(100) NOT NULL,
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  admin_id UUID REFERENCES admins(id) ON DELETE SET NULL,
  details JSONB,
  performed_by VARCHAR(255),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes
CREATE INDEX idx_activity_logs_action_type ON activity_logs(action_type);
CREATE INDEX idx_activity_logs_timestamp ON activity_logs(timestamp);
CREATE INDEX idx_activity_logs_employee_id ON activity_logs(employee_id);
CREATE INDEX idx_activity_logs_admin_id ON activity_logs(admin_id);
```

**Common Action Types:**
- `CREATED_EMPLOYEE`
- `CREATED_ADMIN`
- `CLOCK_IN`
- `CLOCK_OUT`
- `LEAVE_REQUEST_SUBMITTED`
- `LEAVE_REQUEST_APPROVED`
- `LEAVE_REQUEST_REJECTED`

---

## 📦 Supabase Storage Buckets

### 1. **`avatars`** Bucket
Stores profile pictures for employees and admins.

**Setup in Supabase Dashboard:**
1. Go to Storage
2. Create new bucket named `avatars`
3. Set to **Public** (or configure RLS policies)
4. Allow file uploads: JPG, PNG, GIF
5. Set max file size: 2MB

**Access Pattern:**
```typescript
// Upload
const { data, error } = await supabase.storage
  .from('avatars')
  .upload('EMP-1050-timestamp.jpg', file);

// Get public URL
const { data: { publicUrl } } = supabase.storage
  .from('avatars')
  .getPublicUrl('EMP-1050-timestamp.jpg');
```

---

## 🔐 Row Level Security (RLS) Policies

### Enable RLS on all tables:

```sql
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE attendance_records ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;
```

### Example Policies (Adjust based on your authentication setup):

```sql
-- Allow public read access to teams
CREATE POLICY "Public teams read access" ON teams
  FOR SELECT USING (true);

-- Allow authenticated users to read employees
CREATE POLICY "Authenticated employees read" ON employees
  FOR SELECT TO authenticated USING (true);

-- Allow admins to insert/update employees
CREATE POLICY "Admins can manage employees" ON employees
  FOR ALL TO authenticated USING (
    EXISTS (
      SELECT 1 FROM admins 
      WHERE admins.id = auth.uid() 
      AND admins.status = 'active'
    )
  );

-- Employees can read their own attendance records
CREATE POLICY "Employees read own attendance" ON attendance_records
  FOR SELECT TO authenticated USING (
    employee_id IN (
      SELECT id FROM employees WHERE id = auth.uid()
    )
  );
```

---

## 🚀 Quick Setup Steps

### 1. **Create Supabase Project**
1. Go to [supabase.com](https://supabase.com)
2. Click "New Project"
3. Enter project name: "Mnemosyne Attendance"
4. Set database password
5. Choose region closest to you

### 2. **Run SQL Schema**
1. Go to SQL Editor in Supabase Dashboard
2. Copy and paste all table creation scripts above
3. Execute them in order:
   - teams
   - employees
   - admins
   - attendance_records
   - leave_requests
   - activity_logs

### 3. **Create Storage Bucket**
1. Go to Storage section
2. Create `avatars` bucket
3. Set to Public access

### 4. **Configure Environment Variables**
1. Get your project URL and anon key from Settings > API
2. Create `.env` file in project root:

```env
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 5. **Test Connection**
1. Restart your development server
2. Try registering a new employee
3. Check Supabase Dashboard > Table Editor to verify data was saved

---

## ✅ Verification Checklist

- [ ] All 6 tables created successfully
- [ ] `teams` table has default entries (Engineering, Design, Marketing, HR)
- [ ] `admins` table has default Super Admin account
- [ ] `avatars` storage bucket created and set to public
- [ ] Environment variables configured in `.env`
- [ ] Development server restarted
- [ ] Test employee registration works
- [ ] Test admin registration works (Super Admin only)
- [ ] Data appears in Supabase Table Editor

---

## 🔧 Troubleshooting

### "Team not found in database" error
**Solution:** Make sure you inserted the default teams into the `teams` table.

### "Failed to upload profile picture" error
**Solution:** 
1. Check if `avatars` bucket exists
2. Make sure bucket is set to Public or has proper RLS policies
3. Verify file size is under 2MB

### "Supabase is not configured" message
**Solution:**
1. Verify `.env` file exists in project root
2. Check that `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` are set
3. Restart development server after adding `.env`

### Employees not showing in Members tab
**Solution:**
1. Check browser console for errors
2. Verify data exists in `employees` table in Supabase
3. Make sure foreign key `team_id` is valid and points to existing team

---

## 📝 Production Considerations

### **CRITICAL SECURITY IMPROVEMENTS NEEDED:**

1. **Password Hashing**
   - Currently passwords are stored as plain text
   - **MUST implement bcrypt or similar hashing before production**
   - Example: Use `bcrypt.hash(password, 10)` before saving

2. **Authentication**
   - Implement Supabase Auth for login
   - Use JWT tokens for session management
   - Add password reset functionality

3. **Row Level Security**
   - Configure proper RLS policies
   - Employees should only see their own data
   - Admins should have elevated permissions

4. **API Key Protection**
   - Never commit `.env` to version control
   - Use environment-specific keys
   - Rotate keys regularly

5. **Input Validation**
   - Add server-side validation
   - Sanitize all user inputs
   - Implement rate limiting

---

## 📞 Support

If you encounter issues setting up the database:
1. Check Supabase documentation: https://supabase.com/docs
2. Review SQL error messages in Supabase Dashboard
3. Verify all foreign key relationships are correct
4. Ensure UUIDs are properly generated

---

**Last Updated:** March 17, 2026  
**Schema Version:** 1.0.0
