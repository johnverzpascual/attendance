# How to Clear All Attendance Records

## Simple Solution

To clear all attendance records and start from zero, use the **Database Setup** page which already has this functionality built-in.

## Steps

1. **Navigate to Database Setup Page**
   - Access the Database Setup page from your application routes

2. **Scroll to Bottom**
   - Find the "Clear All Database Records" section (red warning box)

3. **Click "Clear All Database Records" Button**
   - Read the warning carefully
   - This will delete:
     - ✅ All attendance records
     - ✅ All employees
     - ✅ All admins
     - ✅ All leave requests
     - ✅ All schedules
     - ⚠️ Teams table will remain intact

4. **Confirm the Action**
   - A confirmation dialog will appear
   - Click "OK" to proceed

5. **Wait for Success**
   - You'll see a success message
   - The operation typically takes a few seconds

6. **Start Fresh**
   - All attendance records are now cleared
   - You can register new employees and admins
   - Teams remain available for selection

## What Gets Deleted

| Data Type | Deleted? |
|-----------|----------|
| Attendance Records | ✅ YES |
| Employees | ✅ YES |
| Admins | ✅ YES |
| Leave Requests | ✅ YES |
| Schedules | ✅ YES |
| Teams | ❌ NO (kept intact) |

## After Clearing

Once you clear all records:
- **Teams remain** - Engineering, Creative, Marketing, HR, Sales, Product
- **Start registering** - You can immediately register new employees and admins
- **Fresh attendance tracking** - All attendance history is removed
- **No data loss risk for teams** - Your department structure is preserved

## Important Notes

⚠️ **This action is PERMANENT and cannot be undone**

✅ **Best for:**
- Testing the system
- Development and prototyping
- Resetting demo data
- Starting a new period

❌ **Not recommended for:**
- Production systems with real data
- When you need historical attendance records
- Active employee management systems

## Alternative: Database Setup Page Location

The Database Setup page can typically be accessed at:
- `/database-setup` route
- Or through Super Admin navigation
- Or through a direct link in your application

## Technical Details

This feature uses the existing `/make-server-df988758/database/clear-all` endpoint which:
- Deletes all leave requests from the database
- Deletes all attendance records from KV store
- Deletes all employees from the database
- Deletes all admins from the database
- Preserves the teams table
- Returns detailed results of the operation

## Troubleshooting

**Issue:** Can't find Database Setup page
- **Solution:** Check your application routes or access via Super Admin panel

**Issue:** Button doesn't work
- **Solution:** Ensure Supabase is properly configured and connected

**Issue:** Some data remains after clearing
- **Solution:** Check browser console for errors, verify server endpoint is accessible

**Issue:** Need to clear only attendance (not employees/admins)
- **Solution:** Currently, the system clears all data together. This is by design to ensure consistency. Individual record deletion would require custom development.

---
**Status:** ✅ Simple solution using existing functionality  
**No deployment needed:** Uses existing `/database/clear-all` endpoint  
**Last Updated:** March 23, 2026
