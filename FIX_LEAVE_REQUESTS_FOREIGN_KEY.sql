-- ============================================
-- FIX LEAVE REQUESTS FOREIGN KEY RELATIONSHIP
-- ============================================
-- This migration adds the proper foreign key constraint
-- between leave_requests and employees tables

-- Step 1: Add foreign key constraint if it doesn't exist
DO $$ 
BEGIN
    -- Check if the constraint already exists
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'leave_requests_employee_number_fkey'
    ) THEN
        -- Add foreign key constraint
        ALTER TABLE leave_requests
        ADD CONSTRAINT leave_requests_employee_number_fkey
        FOREIGN KEY (employee_number)
        REFERENCES employees(employee_number)
        ON DELETE CASCADE;
        
        RAISE NOTICE '✅ Foreign key constraint added successfully';
    ELSE
        RAISE NOTICE 'ℹ️ Foreign key constraint already exists';
    END IF;
END $$;

-- Step 2: Create index for better query performance
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee_number 
ON leave_requests(employee_number);

-- Step 3: Verify the foreign key relationship
SELECT
    tc.table_name AS source_table,
    kcu.column_name AS source_column,
    ccu.table_name AS target_table,
    ccu.column_name AS target_column,
    tc.constraint_name AS constraint_name
FROM information_schema.table_constraints AS tc
JOIN information_schema.key_column_usage AS kcu
    ON tc.constraint_name = kcu.constraint_name
    AND tc.table_schema = kcu.table_schema
JOIN information_schema.constraint_column_usage AS ccu
    ON ccu.constraint_name = tc.constraint_name
    AND ccu.table_schema = tc.table_schema
WHERE tc.constraint_type = 'FOREIGN KEY'
    AND tc.table_name = 'leave_requests'
    AND ccu.table_name = 'employees';

-- ============================================
-- IMPORTANT: AFTER RUNNING THIS MIGRATION
-- ============================================
-- 1. Go to Supabase Dashboard → Settings → API
-- 2. Click "Reload schema cache" button
-- 3. Wait a few seconds for the cache to refresh
-- 4. Test the leave request functionality again
-- ============================================
