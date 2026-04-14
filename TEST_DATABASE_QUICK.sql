-- ============================================
-- QUICK DATABASE TEST - Run this to verify setup
-- ============================================

-- TEST 1: Check if attendance table exists
-- ============================================
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM information_schema.tables WHERE table_name = 'attendance') THEN
        RAISE NOTICE '✅ TEST 1 PASSED: Attendance table exists';
    ELSE
        RAISE NOTICE '❌ TEST 1 FAILED: Attendance table does not exist';
        RAISE NOTICE '   ACTION: Run /FIX_ATTENDANCE_ERROR_COMPLETE.sql';
    END IF;
END $$;

-- TEST 2: Check attendance table structure
-- ============================================
DO $$
DECLARE
    col_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO col_count
    FROM information_schema.columns
    WHERE table_name = 'attendance'
    AND column_name IN ('id', 'employee_number', 'attendance_date', 'check_in_time', 'check_out_time', 'attendance_status');
    
    IF col_count >= 6 THEN
        RAISE NOTICE '✅ TEST 2 PASSED: All required columns exist (% found)', col_count;
    ELSE
        RAISE NOTICE '❌ TEST 2 FAILED: Missing columns (only % found)', col_count;
        RAISE NOTICE '   ACTION: Run ALTER TABLE commands from SQL script';
    END IF;
END $$;

-- TEST 3: Check RLS status (should be disabled)
-- ============================================
DO $$
DECLARE
    rls_enabled BOOLEAN;
BEGIN
    SELECT rowsecurity INTO rls_enabled
    FROM pg_tables
    WHERE tablename = 'attendance';
    
    IF rls_enabled = FALSE THEN
        RAISE NOTICE '✅ TEST 3 PASSED: RLS is disabled';
    ELSE
        RAISE NOTICE '❌ TEST 3 FAILED: RLS is enabled (blocking queries)';
        RAISE NOTICE '   ACTION: Run ALTER TABLE attendance DISABLE ROW LEVEL SECURITY;';
    END IF;
END $$;

-- TEST 4: Check if we can query attendance table
-- ============================================
DO $$
DECLARE
    record_count INTEGER;
BEGIN
    BEGIN
        SELECT COUNT(*) INTO record_count FROM attendance;
        RAISE NOTICE '✅ TEST 4 PASSED: Can query attendance table (% records found)', record_count;
        
        IF record_count = 0 THEN
            RAISE NOTICE '   ℹ️ NOTE: No attendance records exist yet';
            RAISE NOTICE '   ACTION: Create records via Kiosk Mode or insert test data';
        END IF;
    EXCEPTION WHEN OTHERS THEN
        RAISE NOTICE '❌ TEST 4 FAILED: Cannot query attendance table';
        RAISE NOTICE '   ERROR: %', SQLERRM;
        RAISE NOTICE '   ACTION: Check permissions and RLS policies';
    END;
END $$;

-- TEST 5: Check if foreign key to leave_requests exists
-- ============================================
DO $$
DECLARE
    fk_exists BOOLEAN;
BEGIN
    SELECT EXISTS (
        SELECT 1 FROM information_schema.table_constraints
        WHERE constraint_type = 'FOREIGN KEY'
        AND table_name = 'attendance'
        AND constraint_name LIKE '%leave_request%'
    ) INTO fk_exists;
    
    IF fk_exists THEN
        RAISE NOTICE '✅ TEST 5 PASSED: Foreign key to leave_requests exists';
    ELSE
        RAISE NOTICE '⚠️ TEST 5 WARNING: No foreign key to leave_requests';
        RAISE NOTICE '   ℹ️ This is OK if leave_requests table doesn''t exist';
    END IF;
END $$;

-- TEST 6: Check indexes
-- ============================================
DO $$
DECLARE
    index_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO index_count
    FROM pg_indexes
    WHERE tablename = 'attendance';
    
    IF index_count >= 3 THEN
        RAISE NOTICE '✅ TEST 6 PASSED: Indexes exist (% found)', index_count;
    ELSE
        RAISE NOTICE '⚠️ TEST 6 WARNING: Few indexes (% found)', index_count;
        RAISE NOTICE '   ACTION: Run CREATE INDEX commands for better performance';
    END IF;
END $$;

-- TEST 7: Test sample query that the app uses
-- ============================================
DO $$
DECLARE
    sample_emp TEXT;
    test_count INTEGER;
BEGIN
    -- Get a sample employee number
    SELECT employee_number INTO sample_emp
    FROM employees
    LIMIT 1;
    
    IF sample_emp IS NOT NULL THEN
        -- Try the query the app uses
        SELECT COUNT(*) INTO test_count
        FROM attendance
        WHERE employee_number = sample_emp;
        
        RAISE NOTICE '✅ TEST 7 PASSED: Can query attendance for employee % (% records)', sample_emp, test_count;
    ELSE
        RAISE NOTICE '⚠️ TEST 7 SKIPPED: No employees in database';
    END IF;
EXCEPTION WHEN OTHERS THEN
    RAISE NOTICE '❌ TEST 7 FAILED: Error executing employee query';
    RAISE NOTICE '   ERROR: %', SQLERRM;
END $$;

-- TEST 8: Check other critical tables
-- ============================================
DO $$
DECLARE
    table_name TEXT;
    table_exists BOOLEAN;
BEGIN
    FOREACH table_name IN ARRAY ARRAY['employees', 'admins', 'super_admin', 'teams', 'schedules', 'leave_requests']
    LOOP
        SELECT EXISTS (
            SELECT 1 FROM information_schema.tables WHERE table_name = table_name
        ) INTO table_exists;
        
        IF table_exists THEN
            RAISE NOTICE '✅ Table "%" exists', table_name;
        ELSE
            RAISE NOTICE '❌ Table "%" does not exist', table_name;
        END IF;
    END LOOP;
END $$;

-- ============================================
-- SUMMARY
-- ============================================
DO $$
BEGIN
    RAISE NOTICE '========================================';
    RAISE NOTICE '📊 DATABASE TEST COMPLETED';
    RAISE NOTICE '========================================';
    RAISE NOTICE 'Review the test results above:';
    RAISE NOTICE '  ✅ = Test passed';
    RAISE NOTICE '  ❌ = Test failed (action required)';
    RAISE NOTICE '  ⚠️ = Warning (may need attention)';
    RAISE NOTICE '  ℹ️ = Info (not critical)';
    RAISE NOTICE '';
    RAISE NOTICE 'If any tests failed:';
    RAISE NOTICE '1. Run /FIX_ATTENDANCE_ERROR_COMPLETE.sql';
    RAISE NOTICE '2. Re-run this test script';
    RAISE NOTICE '3. All tests should pass';
    RAISE NOTICE '========================================';
END $$;

-- ============================================
-- OPTIONAL: Display current attendance data
-- ============================================
SELECT 
    '📊 SAMPLE ATTENDANCE DATA' as info,
    employee_number,
    attendance_date,
    check_in_time,
    check_out_time,
    attendance_status
FROM attendance
ORDER BY attendance_date DESC, created_at DESC
LIMIT 5;

-- If no data, show message
DO $$
DECLARE
    rec_count INTEGER;
BEGIN
    SELECT COUNT(*) INTO rec_count FROM attendance;
    IF rec_count = 0 THEN
        RAISE NOTICE '';
        RAISE NOTICE '📝 NO ATTENDANCE RECORDS FOUND';
        RAISE NOTICE 'This is normal for a new system.';
        RAISE NOTICE 'Create records by:';
        RAISE NOTICE '  1. Using Kiosk Mode to check in/out';
        RAISE NOTICE '  2. Approving leave requests (creates PAID_LEAVE records)';
        RAISE NOTICE '  3. Inserting test data (see SQL script)';
    END IF;
END $$;
