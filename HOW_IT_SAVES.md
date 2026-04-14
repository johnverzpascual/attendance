# 🔍 How Register Employee Saves to Supabase

## The Exact Code That Saves to Database

### **Location:** `/src/app/pages/RegisterEmployee.tsx` (Lines 230-235)

```typescript
const { data: employeeData, error: employeeError } =
  await supabase
    .from("employees")        // ← THIS IS THE TABLE NAME
    .insert([employeePayload]) // ← THIS IS THE DATA
    .select()                  // ← GET BACK THE SAVED EMPLOYEE
    .single();                 // ← RETURN AS SINGLE OBJECT
```

---

## Step-by-Step Breakdown

### **Step 1: Check if Supabase is Configured**
```typescript
if (isSupabaseConfigured && supabase) {
  // ✅ YES - Save to database
  console.log('🔵 SUPABASE MODE ACTIVATED');
} else {
  // ❌ NO - Mock mode only
  console.log('📦 MOCK MODE');
}
```

### **Step 2: Generate Employee Data**
```typescript
const employeePayload = {
  employee_number: "EMP-1050",
  qr_token: "uuid-v4",
  full_name: "John Doe",
  email: "john@company.com",
  phone_number: "+63 912 345 6789",
  birthday: "1990-01-15",
  position: "Software Developer",
  team_id: "team-uuid",
  profile_picture_url: null,
  password_hash: "ABCD1234",
  status: "active",
  created_at: "2026-03-17T10:30:00Z"
};
```

### **Step 3: Save to Supabase**
```typescript
const { data: employeeData, error: employeeError } =
  await supabase
    .from("employees")        // Table: employees
    .insert([employeePayload]) // Insert the data
    .select()                  // Return inserted row
    .single();                 // As single object
```

This is **EXACTLY** like running this SQL:
```sql
INSERT INTO employees (
  employee_number,
  qr_token,
  full_name,
  email,
  phone_number,
  birthday,
  position,
  team_id,
  profile_picture_url,
  password_hash,
  status,
  created_at
) VALUES (
  'EMP-1050',
  'uuid-v4',
  'John Doe',
  'john@company.com',
  '+63 912 345 6789',
  '1990-01-15',
  'Software Developer',
  'team-uuid',
  NULL,
  'ABCD1234',
  'active',
  '2026-03-17T10:30:00Z'
)
RETURNING *;
```

### **Step 4: Check for Errors**
```typescript
if (employeeError) {
  console.error('❌ Error inserting employee:', employeeError);
  toast.error(`Failed to create employee: ${employeeError.message}`);
  return; // Stop here, don't continue
}
```

### **Step 5: Success!**
```typescript
console.log('✅ Employee created successfully in Supabase:', employeeData);
toast.success('✅ Employee registered successfully in Supabase!');
```

---

## Full Function Flow

```
User submits form
      ↓
handleSubmit() called
      ↓
Generate password & QR token
      ↓
Check: Is Supabase configured?
      ↓
   YES ──────────→ NO
      ↓                ↓
SUPABASE MODE      MOCK MODE
      ↓                ↓
Upload photo      Log to console
      ↓                ↓
Lookup team ID    Add to memory
      ↓                ↓
Create payload    Show modal
      ↓
INSERT INTO
employees table  ← THIS SAVES TO DATABASE!
      ↓
Check for errors
      ↓
Create audit log
      ↓
Show success modal
      ↓
Reset form
```

---

## The EXACT Insert Statement

When you click "Register", this code runs:

```typescript
// Line 230-235 in RegisterEmployee.tsx
const { data: employeeData, error: employeeError } =
  await supabase
    .from("employees")  // ← employees TABLE
    .insert([{
      employee_number: employeeNumber,
      qr_token: qrToken,
      full_name: formData.fullName,
      email: formData.email,
      phone_number: formData.phone,
      birthday: formData.birthday,
      position: formData.position,
      team_id: teamId,
      profile_picture_url: profilePictureUrl,
      password_hash: defaultPassword,
      status: "active",
      created_at: new Date().toISOString(),
    }])
    .select()
    .single();
```

---

## What Gets Saved

### **employees Table Row:**

| Column | Value | Source |
|--------|-------|--------|
| `id` | auto-generated UUID | Supabase auto |
| `employee_number` | EMP-1050 | Auto-incremented |
| `qr_token` | uuid-v4 | `crypto.randomUUID()` |
| `full_name` | John Doe | Form input |
| `email` | john@company.com | Form input |
| `phone_number` | +63 912 345 6789 | Form input |
| `birthday` | 1990-01-15 | Form input |
| `position` | Software Developer | Form input |
| `team_id` | uuid-of-team | Looked up from `teams` table |
| `profile_picture_url` | https://storage... | Uploaded to Storage |
| `password_hash` | ABCD1234 | Generated password |
| `status` | active | Hardcoded |
| `created_at` | 2026-03-17T10:30:00Z | `new Date()` |

---

## Console Output During Save

```javascript
// Step 1
🔵 SUPABASE MODE ACTIVATED - Saving to database...

// Step 2 (if photo uploaded)
Uploading profile picture: EMP-1050-1710691200000.jpg
Profile picture uploaded successfully: { path: "..." }
Profile picture URL: https://xxxxx.supabase.co/storage/v1/object/public/avatars/...

// Step 3
Looking up team ID for: Engineering
Team ID found: a1b2c3d4-e5f6-7890-abcd-ef1234567890

// Step 4
Inserting employee into database...
Employee payload: {
  employee_number: "EMP-1050",
  qr_token: "12345678-1234-1234-1234-123456789abc",
  full_name: "John Doe",
  email: "john@company.com",
  phone_number: "+63 912 345 6789",
  birthday: "1990-01-15",
  position: "Software Developer",
  team_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  profile_picture_url: "https://...",
  password_hash: "ABCD1234",
  status: "active",
  created_at: "2026-03-17T10:30:00.000Z"
}

// Step 5
✅ Employee created successfully in Supabase: {
  id: "98765432-abcd-efgh-ijkl-123456789xyz",
  employee_number: "EMP-1050",
  qr_token: "12345678-1234-1234-1234-123456789abc",
  full_name: "John Doe",
  email: "john@company.com",
  phone_number: "+63 912 345 6789",
  birthday: "1990-01-15",
  position: "Software Developer",
  team_id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
  profile_picture_url: "https://...",
  password_hash: "ABCD1234",
  status: "active",
  created_at: "2026-03-17T10:30:00.000Z"
}
```

---

## Database Tables Involved

### **1. employees (Main Table)**
```sql
CREATE TABLE employees (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  employee_number VARCHAR(50) UNIQUE NOT NULL,
  qr_token UUID UNIQUE NOT NULL,
  full_name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  phone_number VARCHAR(50),
  birthday DATE,
  position VARCHAR(255),
  team_id UUID REFERENCES teams(id),
  profile_picture_url TEXT,
  password_hash VARCHAR(255) NOT NULL,
  status VARCHAR(50) DEFAULT 'active',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

### **2. teams (Referenced Table)**
```sql
CREATE TABLE teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(255) UNIQUE NOT NULL,
  description TEXT
);
```

### **3. activity_logs (Audit Trail)**
```sql
CREATE TABLE activity_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type VARCHAR(100) NOT NULL,
  employee_id UUID REFERENCES employees(id),
  details JSONB,
  performed_by VARCHAR(255),
  timestamp TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);
```

---

## How to Verify It Saved

### **Method 1: Supabase Dashboard**
1. Go to https://app.supabase.com
2. Select your project
3. Click **Table Editor**
4. Click `employees` table
5. See your employee in the list

### **Method 2: SQL Query**
In Supabase SQL Editor:
```sql
SELECT * FROM employees 
ORDER BY created_at DESC 
LIMIT 5;
```

### **Method 3: Browser Console**
```javascript
const { data } = await supabase
  .from('employees')
  .select('*')
  .order('created_at', { ascending: false })
  .limit(5);

console.table(data);
```

---

## Error Handling

### **If Insert Fails:**
```typescript
if (employeeError) {
  console.error('❌ Error inserting employee:', employeeError);
  toast.error(`Failed to create employee: ${employeeError.message}`);
  setIsLoading(false);
  return; // Stops execution
}
```

### **Common Errors:**

1. **Duplicate Email:**
   ```
   Failed to create employee: duplicate key value violates unique constraint "employees_email_key"
   ```

2. **Invalid Team ID:**
   ```
   Failed to create employee: insert or update on table "employees" violates foreign key constraint "employees_team_id_fkey"
   ```

3. **Missing Required Field:**
   ```
   Failed to create employee: null value in column "full_name" violates not-null constraint
   ```

---

## Success Response

When successful, `employeeData` contains:
```javascript
{
  id: "uuid-here",                    // Auto-generated by Supabase
  employee_number: "EMP-1050",        // From payload
  qr_token: "uuid-v4",                // From payload
  full_name: "John Doe",              // From payload
  email: "john@company.com",          // From payload
  phone_number: "+63 912 345 6789",   // From payload
  birthday: "1990-01-15",             // From payload
  position: "Software Developer",     // From payload
  team_id: "team-uuid",               // From payload
  profile_picture_url: "https://...", // From payload
  password_hash: "ABCD1234",          // From payload
  status: "active",                   // From payload
  created_at: "2026-03-17T10:30:00Z"  // From payload
}
```

---

## Summary

**The employee IS saved to Supabase when:**

1. ✅ `.env` file exists with valid credentials
2. ✅ `isSupabaseConfigured` returns `true`
3. ✅ Team exists in `teams` table
4. ✅ No validation errors
5. ✅ Form is submitted successfully

**The code that saves it:**
```typescript
await supabase
  .from("employees")  // ← TABLE NAME
  .insert([employeePayload])  // ← DATA TO SAVE
```

**Where to verify:**
- Supabase Dashboard → Table Editor → `employees`
- SQL Editor: `SELECT * FROM employees;`
- Browser Console: Check logs

**Your button text:** "Register" ✅

**It's ready to use!** 🎉
