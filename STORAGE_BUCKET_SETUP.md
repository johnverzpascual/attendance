# Storage Bucket Setup for Profile Pictures

## Issue
When registering employees, you might see this warning:
```
Profile picture upload skipped: Storage bucket not configured. Employee will be registered without photo.
```

This happens because the **avatars** storage bucket hasn't been created in Supabase yet.

**GOOD NEWS:** This is just a warning! ✅ The employee will still be registered successfully (just without a profile picture).

## Solution: Create the Avatars Storage Bucket (Optional)

If you want to enable profile picture uploads, follow these steps:

### Step 1: Go to Supabase Dashboard
1. Open your Supabase project dashboard
2. Navigate to **Storage** in the left sidebar

### Step 2: Create New Bucket
1. Click **"Create a new bucket"** or **"New Bucket"**
2. Fill in the details:
   - **Name:** `avatars`
   - **Public bucket:** ✅ **YES** (check this box)
   - **File size limit:** Leave default or set to 5MB
   - **Allowed MIME types:** Leave default or set to `image/*`

3. Click **"Create bucket"**

### Step 3: Configure Bucket Policies
1. Click on the newly created **avatars** bucket
2. Go to **Policies** tab
3. Click **"New Policy"**
4. Select the **"Allow all operations"** template (for development)
5. Click **"Review"**
6. Click **"Save policy"**

### Step 4: Verify Setup
After creating the bucket and policy:
1. Try registering a new employee with a profile picture
2. The profile picture should upload successfully ✅
3. The employee will be created with the photo

## Alternative: Skip Profile Pictures
If you don't want to set up the storage bucket right now:
- The system will automatically skip profile picture uploads
- Show a warning toast instead of an error
- Employee will still be registered successfully (just without a photo)
- You can add profile pictures later after setting up the bucket

## Production Security Notes
For production environments, you should:
1. Create more restrictive storage policies
2. Add authentication checks to verify only authenticated users can upload
3. Add file size and type validation
4. Consider using authenticated buckets instead of public

## Team Names
The registration form now includes these team options:
- **Engineering** - Software development and technical teams
- **Design** - Product design and UX teams
- **Marketing** - Marketing and communications teams
- **Human Resources** - HR and people operations
- **Others** - Custom team name (creates new team if "Others" selected)

Make sure these teams exist in your `teams` table (they should be created automatically by the database setup script).

## Need Help?
If you still see errors:
1. Check browser console (F12) for detailed error messages
2. Verify your Supabase project is connected
3. Ensure RLS policies allow inserts on the employees table
4. Check that the teams table has data