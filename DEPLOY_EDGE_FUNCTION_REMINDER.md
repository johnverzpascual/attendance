# ⚠️ IMPORTANT: DEPLOY EDGE FUNCTION

## What Changed

The backend edge function (`/supabase/functions/server/index.tsx`) was modified to create schedule entries when leave is approved.

## Required Action

You **MUST** deploy the edge function for the changes to take effect:

### Option 1: Deploy via Supabase Dashboard

1. Go to Supabase Dashboard
2. Navigate to **Edge Functions**
3. Find the function named `server` or `make-server-df988758`
4. Click **Deploy** or **Redeploy**
5. Wait for deployment to complete

### Option 2: Deploy via CLI

```bash
supabase functions deploy server
```

---

## How to Test It's Working

1. **Submit a leave request** as an employee
2. **Approve it** as an admin
3. **Check the backend logs** - you should see:
   ```
   ✅ Created X paid leave attendance record(s)
   ✅ Created X paid leave schedule entrie(s)  ← NEW!
   ```
4. **Check employee schedule** - should show purple "PAID LEAVE" badges
5. **Check admin schedule grid** - should show yellow paid leave cells

---

## If Changes Don't Appear

If you approve a leave request and don't see schedule entries:

1. **Check if edge function is deployed**
   - Go to Supabase Dashboard → Edge Functions
   - Verify the last deployment time

2. **Check backend logs**
   - Look for "Created X schedule entrie(s)" message
   - If missing, edge function wasn't deployed

3. **Redeploy the function**
   - Deploy again via dashboard or CLI
   - Try approving another leave request

---

## Backend Changes Summary

The leave approval endpoint now:
- ✅ Creates attendance records (as before)
- ✅ **Creates schedule entries** (NEW - requires deployment!)
- ✅ Deducts leave balance (as before)

---

## Status After Deployment

Once deployed:
- [x] Backend creates schedule entries ✅
- [x] Employee schedule shows paid leave ✅
- [x] Admin schedule shows paid leave ✅
- [x] Super admin schedule shows paid leave ✅

---

**🚀 Deploy the edge function to enable automatic schedule marking for approved leave!**
