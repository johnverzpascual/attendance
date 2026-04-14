# Supabase Integration Setup Guide

## Overview
This document explains how the Register Employee form integrates with Supabase for data persistence.

## Setup Instructions

### 1. Create Supabase Project
1. Go to [https://supabase.com](https://supabase.com)
2. Create a new project
3. Wait for the project to be provisioned

### 2. Configure Environment Variables
1. Copy `.env.example` to `.env`
2. Get your Supabase credentials:
   - Go to Project Settings > API
   - Copy the `Project URL` → `VITE_SUPABASE_URL`
   - Copy the `anon public` key → `VITE_SUPABASE_ANON_KEY`
3. Update your `.env` file with these values

### 3. Database Schema

#### Required Tables

**employees table:**
```sql
CREATE TABLE employees (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  employee_number VARCHAR(50) UNIQUE NOT NULL,
  qr_token UUID UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone_number VARCHAR(50),
  birthday DATE,
  position VARCHAR(100),
  team_id UUID REFERENCES teams(id),
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(20) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

**teams table:**
```sql
CREATE TABLE teams (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  name VARCHAR(100) UNIQUE NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default teams
INSERT INTO teams (name) VALUES 
  ('Engineering'),
  ('Design'),
  ('Marketing'),
  ('Human Resources');
```

**activity_logs table:**
```sql
CREATE TABLE activity_logs (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  action_type VARCHAR(50) NOT NULL,
  employee_id UUID REFERENCES employees(id),
  details JSONB,
  performed_by VARCHAR(255),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### 4. Storage Setup

**Create Storage Bucket:**
1. Go to Storage in Supabase Dashboard
2. Create a new bucket named `avatars`
3. Set it to **public** (or configure appropriate policies)

**Storage Policy (Public Access):**
```sql
-- Allow public read access
CREATE POLICY "Public Access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Allow authenticated users to upload
CREATE POLICY "Authenticated users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (bucket_id = 'avatars');
```

### 5. Row Level Security (RLS)

Enable RLS on your tables and create appropriate policies:

```sql
-- Enable RLS
ALTER TABLE employees ENABLE ROW LEVEL SECURITY;
ALTER TABLE teams ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- Example policy: Allow authenticated users to read
CREATE POLICY "Allow authenticated read"
ON employees FOR SELECT
TO authenticated
USING (true);

-- Example policy: Allow authenticated users to insert
CREATE POLICY "Allow authenticated insert"
ON employees FOR INSERT
TO authenticated
WITH CHECK (true);
```

## Form Submission Flow

### Step-by-Step Process:

1. **Form Validation** → React form validates all required fields
2. **Password Generation** → Auto-generates secure 8-character password
3. **QR Token Generation** → Creates unique UUID for QR code
4. **Image Upload** (Optional):
   - Uploads profile picture to `avatars` bucket
   - Retrieves public URL
5. **Team ID Mapping** → Looks up team UUID from team name
6. **QR Code Generation** → Creates QR code image from token
7. **Database Insert** → Inserts employee record into `employees` table
8. **Audit Log** → Records action in `activity_logs` table
9. **Success Feedback** → Shows success modal with credentials

## Code Structure

```
src/
├── lib/
│   ├── supabaseClient.ts      # Supabase client configuration
│   └── teamMapping.ts          # Team name → UUID mapping
├── app/
│   └── pages/
│       └── RegisterEmployee.tsx  # Main form component
```

## Key Features

### 🔐 Security
- Passwords should be hashed in production (currently storing plain text for demo)
- QR tokens are unique UUIDs
- Row Level Security policies protect data

### 📸 Image Upload
- Supports JPG, PNG, GIF
- Stores in Supabase Storage
- Returns public URL for database reference

### 📝 Audit Trail
- All employee creations logged
- Tracks who performed the action
- Stores details in JSONB format

### ✅ Error Handling
- Toast notifications for success/failure
- Detailed error messages
- Graceful fallbacks

## Team Mapping Options

### Option 1: Dynamic Lookup (Recommended)
```typescript
const teamId = await getTeamIdByName(formData.team);
```

### Option 2: Static Map
Update `teamMapping.ts` with your actual UUIDs:
```typescript
export const TEAM_MAP = {
  'Engineering': 'uuid-from-database',
  'Design': 'uuid-from-database',
  'Marketing': 'uuid-from-database',
  'Human Resources': 'uuid-from-database',
};
```

## Production Considerations

### 🔒 Password Hashing
Replace plain text password storage with bcrypt:

```typescript
import bcrypt from 'bcryptjs';

const hashedPassword = await bcrypt.hash(defaultPassword, 10);

// Then use hashedPassword in the insert
password_hash: hashedPassword
```

### 👤 Admin Context
Replace `'current_admin_id'` with actual authenticated admin ID:

```typescript
const { data: { user } } = await supabase.auth.getUser();
performed_by: user?.id || 'system'
```

### 🚀 Validation
- Add server-side validation
- Check for duplicate emails
- Validate phone number format
- Sanitize inputs

## Troubleshooting

### Common Issues:

**"Team not found in database"**
- Ensure teams table has data
- Check team names match exactly (case-sensitive)

**"Failed to upload profile picture"**
- Verify `avatars` bucket exists
- Check storage policies
- Ensure file size < 2MB

**"Failed to create employee"**
- Check database schema matches
- Verify all required fields are provided
- Review RLS policies

**Connection errors**
- Verify environment variables are set
- Check Supabase project URL is correct
- Ensure anon key has proper permissions

## Next Steps

1. Set up authentication for admin users
2. Implement password hashing
3. Add email verification
4. Create employee portal login
5. Build attendance tracking features

## Support

For issues or questions:
- Check Supabase logs in Dashboard
- Review browser console for errors
- Consult Supabase documentation: https://supabase.com/docs
