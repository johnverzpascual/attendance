-- ============================================
-- ADD ATTACHMENT_URL COLUMN TO LEAVE_REQUESTS
-- ============================================
-- Optional migration to enable file attachments for leave requests
-- Run this in Supabase SQL Editor if you want to enable file upload functionality

-- Add attachment_url column for file attachments (if not exists)
ALTER TABLE leave_requests 
ADD COLUMN IF NOT EXISTS attachment_url TEXT;

-- Add attachment_filename column for displaying the original filename
ALTER TABLE leave_requests 
ADD COLUMN IF NOT EXISTS attachment_filename TEXT;

-- Verify the new columns exist
SELECT column_name, data_type, is_nullable 
FROM information_schema.columns 
WHERE table_name = 'leave_requests' 
AND column_name IN ('attachment_url', 'attachment_filename')
ORDER BY ordinal_position;

-- ============================================
-- AFTER RUNNING THIS MIGRATION:
-- ============================================
-- 1. Go to Supabase Dashboard → Settings → API
-- 2. Click "Reload schema cache" button
-- 3. Wait a few seconds
-- 4. File attachments will now work in leave requests
-- ============================================

-- NOTE: This is OPTIONAL. Leave requests work without this column.
-- File attachments require the edge function to be deployed.
