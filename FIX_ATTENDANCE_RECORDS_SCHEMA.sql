-- ============================================
-- FIX ATTENDANCE RECORDS SCHEMA ISSUES
-- Resolves column naming and relationship errors
-- ============================================

-- STEP 1: Check current schema and add missing columns
-- ============================================

DO $$ 
BEGIN
    -- Check if employee_number column exists
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'employee_number'
    ) THEN
        -- Check if employee_id exists instead
        IF EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'attendance_records' 
            AND column_name = 'employee_id'
        ) THEN
            -- Add employee_number column and populate from employee_id
            RAISE NOTICE '⚙️ Adding employee_number column to attendance_records...';
            
            ALTER TABLE attendance_records 
            ADD COLUMN employee_number TEXT;
            
            -- Populate employee_number from employees table via employee_id
            UPDATE attendance_records ar
            SET employee_number = e.employee_number
            FROM employees e
            WHERE ar.employee_id = e.id;
            
            -- Make it NOT NULL after populating
            ALTER TABLE attendance_records 
            ALTER COLUMN employee_number SET NOT NULL;
            
            -- Add foreign key constraint
            ALTER TABLE attendance_records
            ADD CONSTRAINT fk_attendance_employee_number
            FOREIGN KEY (employee_number)
            REFERENCES employees(employee_number)
            ON DELETE CASCADE;
            
            RAISE NOTICE '✅ Added employee_number column and constraint';
        ELSE
            RAISE EXCEPTION 'Neither employee_id nor employee_number column exists in attendance_records table';
        END IF;
    ELSE
        RAISE NOTICE 'ℹ️ employee_number column already exists in attendance_records';
    END IF;
END $$;

-- STEP 2: Add leave_request_id column if missing
-- ============================================

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'leave_request_id'
    ) THEN
        ALTER TABLE attendance_records 
        ADD COLUMN leave_request_id UUID;
        
        RAISE NOTICE '✅ Added leave_request_id column to attendance_records';
    ELSE
        RAISE NOTICE 'ℹ️ leave_request_id column already exists';
    END IF;
END $$;

-- STEP 3: Add is_paid_leave column if missing
-- ============================================

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'is_paid_leave'
    ) THEN
        ALTER TABLE attendance_records 
        ADD COLUMN is_paid_leave BOOLEAN DEFAULT false;
        
        RAISE NOTICE '✅ Added is_paid_leave column to attendance_records';
    ELSE
        RAISE NOTICE 'ℹ️ is_paid_leave column already exists';
    END IF;
END $$;

-- STEP 4: Ensure attendance_date column exists
-- ============================================

DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'attendance_date'
    ) THEN
        -- Try to add from existing date column or timestamp
        IF EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'attendance_records' 
            AND column_name = 'date'
        ) THEN
            -- Rename date to attendance_date
            ALTER TABLE attendance_records 
            RENAME COLUMN date TO attendance_date;
            
            RAISE NOTICE '✅ Renamed date column to attendance_date';
        ELSIF EXISTS (
            SELECT 1 
            FROM information_schema.columns 
            WHERE table_name = 'attendance_records' 
            AND column_name = 'timestamp'
        ) THEN
            -- Add attendance_date and populate from timestamp
            ALTER TABLE attendance_records 
            ADD COLUMN attendance_date DATE;
            
            UPDATE attendance_records
            SET attendance_date = timestamp::date;
            
            ALTER TABLE attendance_records 
            ALTER COLUMN attendance_date SET NOT NULL;
            
            RAISE NOTICE '✅ Added attendance_date column from timestamp';
        ELSE
            -- Add attendance_date with default
            ALTER TABLE attendance_records 
            ADD COLUMN attendance_date DATE DEFAULT CURRENT_DATE;
            
            RAISE NOTICE '✅ Added attendance_date column with default';
        END IF;
    ELSE
        RAISE NOTICE 'ℹ️ attendance_date column already exists';
    END IF;
END $$;

-- STEP 5: Add unique constraint for employee_number + attendance_date
-- ============================================

DO $$
BEGIN
    -- Drop existing constraint if it exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'unique_employee_date'
    ) THEN
        ALTER TABLE attendance_records
        DROP CONSTRAINT unique_employee_date;
        
        RAISE NOTICE '🔄 Dropped existing unique_employee_date constraint';
    END IF;
    
    -- Add unique constraint
    ALTER TABLE attendance_records
    ADD CONSTRAINT unique_employee_date
    UNIQUE (employee_number, attendance_date);
    
    RAISE NOTICE '✅ Added unique constraint for employee_number + attendance_date';
EXCEPTION
    WHEN unique_violation THEN
        RAISE NOTICE '⚠️ Duplicate records exist. Please clean duplicates first.';
    WHEN others THEN
        RAISE NOTICE '⚠️ Could not add unique constraint: %', SQLERRM;
END $$;

-- STEP 6: Create/recreate foreign key relationship with leave_requests
-- ============================================

DO $$
BEGIN
    -- Drop existing constraint if exists
    IF EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'fk_attendance_leave_request'
    ) THEN
        ALTER TABLE attendance_records
        DROP CONSTRAINT fk_attendance_leave_request;
        
        RAISE NOTICE '🔄 Dropped existing fk_attendance_leave_request constraint';
    END IF;
    
    -- Add foreign key constraint
    ALTER TABLE attendance_records
    ADD CONSTRAINT fk_attendance_leave_request
    FOREIGN KEY (leave_request_id)
    REFERENCES leave_requests(id)
    ON DELETE SET NULL;
    
    RAISE NOTICE '✅ Added foreign key constraint to leave_requests';
EXCEPTION
    WHEN foreign_key_violation THEN
        RAISE NOTICE '⚠️ Some leave_request_id values do not exist in leave_requests table';
    WHEN others THEN
        RAISE NOTICE '⚠️ Could not add foreign key: %', SQLERRM;
END $$;

-- STEP 7: Add indexes for better query performance
-- ============================================

CREATE INDEX IF NOT EXISTS idx_attendance_employee_number 
ON attendance_records(employee_number);

CREATE INDEX IF NOT EXISTS idx_attendance_date 
ON attendance_records(attendance_date);

CREATE INDEX IF NOT EXISTS idx_attendance_leave_request 
ON attendance_records(leave_request_id) 
WHERE leave_request_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_attendance_status 
ON attendance_records(attendance_status);

-- STEP 8: Verify the schema
-- ============================================

SELECT 
    '✅ SCHEMA VERIFICATION' as status,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = 'attendance_records' AND column_name = 'employee_number') as has_employee_number,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = 'attendance_records' AND column_name = 'attendance_date') as has_attendance_date,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = 'attendance_records' AND column_name = 'leave_request_id') as has_leave_request_id,
    (SELECT COUNT(*) FROM information_schema.columns 
     WHERE table_name = 'attendance_records' AND column_name = 'is_paid_leave') as has_is_paid_leave,
    (SELECT COUNT(*) FROM pg_constraint 
     WHERE conname = 'fk_attendance_leave_request') as has_leave_fk,
    (SELECT COUNT(*) FROM pg_constraint 
     WHERE conname = 'unique_employee_date') as has_unique_constraint;

-- Show final table structure
SELECT 
    column_name,
    data_type,
    is_nullable,
    column_default
FROM information_schema.columns
WHERE table_name = 'attendance_records'
ORDER BY ordinal_position;

-- Show foreign key relationships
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
    AND tc.table_name = 'attendance_records';

SELECT '✅ ATTENDANCE RECORDS SCHEMA FIX COMPLETE!' as status;
