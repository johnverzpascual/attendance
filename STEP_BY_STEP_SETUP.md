# 🚀 Step-by-Step Database Setup (For Errors)

If you're getting errors when running the full SQL schema, follow these individual steps:

---

## ⚠️ Common Error: RLS Policies

If you get an error about RLS policies (Row Level Security), it's because we tried to create a policy with a duplicate name.

**Solution:** Use the simplified schema file `/database-schema-simple.sql` which removes the RLS policy creation.

---

## 📝 Manual Step-by-Step Setup

Run these SQL commands **one section at a time** in Supabase SQL Editor:

### **Step 1: Enable UUID Extension**
```sql
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
```

### **Step 2: Create Teams Table**
```sql
CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Step 3: Insert Default Teams**
```sql
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development and technical operations'),
  ('Creative', 'Design and creative content production'),
  ('Marketing', 'Marketing and brand management'),
  ('Human Resources', 'HR and employee management'),
  ('Sales', 'Sales and business development'),
  ('Product', 'Product management and strategy')
ON CONFLICT (name) DO NOTHING;
```

### **Step 4: Create Employees Table**
```sql
CREATE TABLE IF NOT EXISTS employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number TEXT NOT NULL UNIQUE,
  qr_token TEXT UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone_number TEXT,
  birthday DATE,
  position TEXT,
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  profile_picture_url TEXT,
  password_hash TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Step 5: Create Attendance Records Table**
```sql
CREATE TABLE IF NOT EXISTS attendance_records (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number TEXT NOT NULL REFERENCES employees(employee_number) ON DELETE CASCADE,
  action_type TEXT NOT NULL,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  device_type TEXT DEFAULT 'qr_scanner',
  location TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Step 6: Create Schedules Table**
```sql
CREATE TABLE IF NOT EXISTS schedules (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number TEXT NOT NULL REFERENCES employees(employee_number) ON DELETE CASCADE,
  schedule_date DATE NOT NULL,
  shift_start TIME,
  shift_end TIME,
  is_day_off BOOLEAN DEFAULT FALSE,
  notes TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(employee_number, schedule_date)
);
```

### **Step 7: Create Leave Requests Table**
```sql
CREATE TABLE IF NOT EXISTS leave_requests (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number TEXT NOT NULL REFERENCES employees(employee_number) ON DELETE CASCADE,
  leave_type TEXT NOT NULL,
  start_date DATE NOT NULL,
  end_date DATE NOT NULL,
  reason TEXT,
  status TEXT DEFAULT 'pending',
  reviewed_by TEXT,
  reviewed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Step 8: Create Activity Logs Table**
```sql
CREATE TABLE IF NOT EXISTS activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action_type TEXT NOT NULL,
  employee_id UUID REFERENCES employees(id) ON DELETE SET NULL,
  details JSONB,
  performed_by TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW(),
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Step 9: Create Admins Table (Optional - for future use)**
```sql
CREATE TABLE IF NOT EXISTS admins (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  admin_number TEXT NOT NULL UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone_number TEXT,
  role TEXT DEFAULT 'admin',
  team_id UUID REFERENCES teams(id) ON DELETE SET NULL,
  password_hash TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);
```

### **Step 10: Create Notifications Table (Optional)**
```sql
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  recipient_number TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  type TEXT DEFAULT 'info',
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);
```

---

## ✅ Verify Setup

After running all steps:

1. **Check Tables in Supabase:**
   - Go to "Table Editor" tab
   - You should see: `teams`, `employees`, `attendance_records`, `schedules`, `leave_requests`, `activity_logs`

2. **Verify Teams Data:**
   - Click on `teams` table
   - You should see 6 rows (Engineering, Creative, Marketing, etc.)

3. **Test in Your App:**
   - Visit `/setup` in your browser
   - All checkmarks should be green
   - Teams count should show `6`

---

## 🔧 If You Still Get Errors

### Error: "table already exists"
**Solution:** Tables already exist! Skip to verifying your setup.

### Error: "relation already exists"
**Solution:** This is fine - it means the table is already created. Continue to the next step.

### Error: "policy already exists"
**Solution:** Skip the RLS policy section, or use the simplified schema.

### Error: "foreign key violation"
**Solution:** Make sure you create `teams` table BEFORE `employees` table.

---

## 🎯 Minimal Required Tables

If you only want to get employee registration working, you only need these 3 tables:

1. ✅ **teams** - Required for employee team assignment
2. ✅ **employees** - Main employee data
3. ✅ **activity_logs** - For audit logging (optional but recommended)

The other tables can be created later when you need them.

---

## 🆘 Quick Fix: Copy Just This

If you want the absolute minimum to get started, run this:

```sql
-- Enable UUID
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Create Teams
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add Default Teams
INSERT INTO teams (name, description) VALUES
  ('Engineering', 'Software development'),
  ('Creative', 'Design and creative'),
  ('Marketing', 'Marketing and brand'),
  ('Human Resources', 'HR and employee management'),
  ('Sales', 'Sales and business'),
  ('Product', 'Product management')
ON CONFLICT (name) DO NOTHING;

-- Create Employees
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  employee_number TEXT NOT NULL UNIQUE,
  qr_token TEXT UNIQUE,
  full_name TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  phone_number TEXT,
  birthday DATE,
  position TEXT,
  team_id UUID REFERENCES teams(id),
  profile_picture_url TEXT,
  password_hash TEXT,
  status TEXT DEFAULT 'active',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create Activity Logs
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  action_type TEXT NOT NULL,
  employee_id UUID REFERENCES employees(id),
  details JSONB,
  performed_by TEXT,
  timestamp TIMESTAMPTZ DEFAULT NOW()
);
```

This creates the 3 essential tables. The rest can be added later!

---

## ✅ Success Checklist

- [ ] Ran SQL commands in Supabase
- [ ] See `teams` table in Table Editor with 6 rows
- [ ] See `employees` table in Table Editor (empty)
- [ ] Visited `/setup` page - shows green checkmarks
- [ ] Teams count shows `6`
- [ ] Ready to register employees!

---

**Next:** After setup is complete, go to `/admin/register` to register your first employee! 🎉
