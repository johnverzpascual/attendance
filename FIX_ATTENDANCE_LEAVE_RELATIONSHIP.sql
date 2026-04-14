-- ============================================
-- FIX: Add Foreign Key Relationship Between attendance_records and leave_requests
-- ============================================
-- This fixes the error: "Could not find a relationship between 'attendance_records' and 'leave_requests'"
-- Run this in your Supabase SQL Editor

-- Step 1: Check if leave_request_id column exists in attendance_records
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'leave_request_id'
    ) THEN
        -- Add leave_request_id column if it doesn't exist
        ALTER TABLE attendance_records 
        ADD COLUMN leave_request_id UUID NULL;
        
        RAISE NOTICE '✅ Added leave_request_id column to attendance_records';
    ELSE
        RAISE NOTICE 'ℹ️ leave_request_id column already exists';
    END IF;
END $$;

-- Step 2: Drop existing foreign key constraint if it exists (with wrong name)
DO $$ 
BEGIN
    IF EXISTS (
        SELECT 1 
        FROM information_schema.table_constraints 
        WHERE constraint_name = 'attendance_records_leave_request_id_fkey'
        AND table_name = 'attendance_records'
    ) THEN
        ALTER TABLE attendance_records 
        DROP CONSTRAINT attendance_records_leave_request_id_fkey;
        
        RAISE NOTICE '✅ Dropped old foreign key constraint';
    END IF;
END $$;

-- Step 3: Add the foreign key constraint with proper relationship
ALTER TABLE attendance_records
ADD CONSTRAINT fk_attendance_leave_request
FOREIGN KEY (leave_request_id)
REFERENCES leave_requests(id)
ON DELETE SET NULL;

-- Step 4: Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_attendance_leave_request 
ON attendance_records(leave_request_id) 
WHERE leave_request_id IS NOT NULL;

-- Step 5: Verify the relationship
SELECT 
    tc.constraint_name,
    tc.table_name,
    kcu.column_name,
    ccu.table_name AS foreign_table_name,
    ccu.column_name AS foreign_column_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'attendance_records'
    AND kcu.column_name = 'leave_request_id';

-- ============================================
-- RESULT
-- ============================================
-- ✅ Foreign key relationship created
-- ✅ Index created for performance
-- ✅ Relationship now visible to Supabase PostgREST
-- ============================================

SELECT '✅ Foreign key relationship between attendance_records and leave_requests created successfully!' AS status;
