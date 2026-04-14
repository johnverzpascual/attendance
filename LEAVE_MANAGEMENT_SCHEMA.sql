-- ============================================
-- MNEMOSYNE LEAVE MANAGEMENT SYSTEM
-- Complete Database Schema for Paid/Unpaid Leave Workflow
-- ============================================

-- ============================================
-- STEP 1: Ensure employees table has leave_balance column
-- ============================================
DO $$ 
BEGIN
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'employees' 
        AND column_name = 'leave_balance'
    ) THEN
        ALTER TABLE employees 
        ADD COLUMN leave_balance INTEGER DEFAULT 12;
        
        RAISE NOTICE '✅ Added leave_balance column to employees table';
    ELSE
        RAISE NOTICE 'ℹ️ leave_balance column already exists';
    END IF;
END $$;

-- ============================================
-- STEP 2: Initialize leave balance for existing employees
-- ============================================
UPDATE employees
SET leave_balance = 12
WHERE leave_balance IS NULL OR leave_balance = 0;

-- ============================================
-- STEP 3: Create or update leave_requests table
-- ============================================
CREATE TABLE IF NOT EXISTS leave_requests (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_number VARCHAR(50) NOT NULL,
    leave_type VARCHAR(50) NOT NULL,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    total_days INTEGER NOT NULL,
    reason TEXT,
    status VARCHAR(20) DEFAULT 'pending',
    is_paid BOOLEAN DEFAULT true,
    approved_by VARCHAR(100),
    approved_at TIMESTAMP WITH TIME ZONE,
    rejection_reason TEXT,
    attachment_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    -- Constraints
    CONSTRAINT fk_employee FOREIGN KEY (employee_number) 
        REFERENCES employees(employee_number) ON DELETE CASCADE,
    CONSTRAINT valid_status CHECK (status IN ('pending', 'approved', 'rejected')),
    CONSTRAINT valid_dates CHECK (end_date >= start_date),
    CONSTRAINT positive_days CHECK (total_days > 0)
);

-- Add indexes for performance
CREATE INDEX IF NOT EXISTS idx_leave_requests_employee ON leave_requests(employee_number);
CREATE INDEX IF NOT EXISTS idx_leave_requests_status ON leave_requests(status);
CREATE INDEX IF NOT EXISTS idx_leave_requests_dates ON leave_requests(start_date, end_date);

-- ============================================
-- STEP 4: Create leave_balance_history table for tracking
-- ============================================
CREATE TABLE IF NOT EXISTS leave_balance_history (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    employee_number VARCHAR(50) NOT NULL,
    leave_request_id UUID,
    change_amount INTEGER NOT NULL,
    balance_before INTEGER NOT NULL,
    balance_after INTEGER NOT NULL,
    change_type VARCHAR(50) NOT NULL,
    notes TEXT,
    created_by VARCHAR(100),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    
    CONSTRAINT fk_employee_history FOREIGN KEY (employee_number) 
        REFERENCES employees(employee_number) ON DELETE CASCADE,
    CONSTRAINT fk_leave_request FOREIGN KEY (leave_request_id) 
        REFERENCES leave_requests(id) ON DELETE SET NULL,
    CONSTRAINT valid_change_type CHECK (change_type IN (
        'annual_allocation', 
        'paid_leave_approved', 
        'unpaid_leave_approved',
        'leave_rejected',
        'manual_adjustment'
    ))
);

CREATE INDEX IF NOT EXISTS idx_balance_history_employee ON leave_balance_history(employee_number);
CREATE INDEX IF NOT EXISTS idx_balance_history_request ON leave_balance_history(leave_request_id);

-- ============================================
-- STEP 5: Ensure attendance_records has proper columns
-- ============================================
DO $$ 
BEGIN
    -- Add leave_request_id if missing
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'leave_request_id'
    ) THEN
        ALTER TABLE attendance_records 
        ADD COLUMN leave_request_id UUID;
        
        RAISE NOTICE '✅ Added leave_request_id column to attendance_records';
    END IF;
    
    -- Add is_paid_leave if missing
    IF NOT EXISTS (
        SELECT 1 
        FROM information_schema.columns 
        WHERE table_name = 'attendance_records' 
        AND column_name = 'is_paid_leave'
    ) THEN
        ALTER TABLE attendance_records 
        ADD COLUMN is_paid_leave BOOLEAN DEFAULT false;
        
        RAISE NOTICE '✅ Added is_paid_leave column to attendance_records';
    END IF;
END $$;

-- Add foreign key for attendance_records -> leave_requests
DO $$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint 
        WHERE conname = 'fk_attendance_leave_request'
    ) THEN
        ALTER TABLE attendance_records
        ADD CONSTRAINT fk_attendance_leave_request
        FOREIGN KEY (leave_request_id)
        REFERENCES leave_requests(id)
        ON DELETE SET NULL;
        
        RAISE NOTICE '✅ Added foreign key constraint for attendance_records';
    END IF;
END $$;

-- Create index for performance
CREATE INDEX IF NOT EXISTS idx_attendance_leave_request 
ON attendance_records(leave_request_id) 
WHERE leave_request_id IS NOT NULL;

-- ============================================
-- STEP 6: Create stored procedure for leave approval
-- ============================================
CREATE OR REPLACE FUNCTION approve_leave_request(
    p_leave_request_id UUID,
    p_approved_by VARCHAR(100)
)
RETURNS JSON
LANGUAGE plpgsql
AS $$
DECLARE
    v_employee_number VARCHAR(50);
    v_start_date DATE;
    v_end_date DATE;
    v_total_days INTEGER;
    v_current_balance INTEGER;
    v_is_paid BOOLEAN;
    v_leave_type VARCHAR(50);
    v_reason TEXT;
    v_current_date DATE;
    v_attendance_status VARCHAR(20);
    v_result JSON;
BEGIN
    -- Get leave request details
    SELECT 
        employee_number, 
        start_date, 
        end_date, 
        total_days, 
        leave_type,
        reason
    INTO 
        v_employee_number, 
        v_start_date, 
        v_end_date, 
        v_total_days,
        v_leave_type,
        v_reason
    FROM leave_requests
    WHERE id = p_leave_request_id AND status = 'pending';
    
    IF NOT FOUND THEN
        RETURN json_build_object(
            'success', false,
            'message', 'Leave request not found or already processed'
        );
    END IF;
    
    -- Get current leave balance
    SELECT leave_balance INTO v_current_balance
    FROM employees
    WHERE employee_number = v_employee_number;
    
    -- Determine if this is paid or unpaid leave
    IF v_current_balance >= v_total_days THEN
        v_is_paid := true;
        v_attendance_status := 'PAID_LEAVE';
    ELSE
        v_is_paid := false;
        v_attendance_status := 'ABSENT';
    END IF;
    
    -- Update leave request status
    UPDATE leave_requests
    SET 
        status = 'approved',
        is_paid = v_is_paid,
        approved_by = p_approved_by,
        approved_at = NOW(),
        updated_at = NOW()
    WHERE id = p_leave_request_id;
    
    -- Update employee balance (only if paid leave)
    IF v_is_paid THEN
        UPDATE employees
        SET 
            leave_balance = leave_balance - v_total_days,
            updated_at = NOW()
        WHERE employee_number = v_employee_number;
        
        -- Log balance change
        INSERT INTO leave_balance_history (
            employee_number,
            leave_request_id,
            change_amount,
            balance_before,
            balance_after,
            change_type,
            notes,
            created_by
        ) VALUES (
            v_employee_number,
            p_leave_request_id,
            -v_total_days,
            v_current_balance,
            v_current_balance - v_total_days,
            'paid_leave_approved',
            format('Approved %s days of %s', v_total_days, v_leave_type),
            p_approved_by
        );
    ELSE
        -- Log unpaid leave (no balance change)
        INSERT INTO leave_balance_history (
            employee_number,
            leave_request_id,
            change_amount,
            balance_before,
            balance_after,
            change_type,
            notes,
            created_by
        ) VALUES (
            v_employee_number,
            p_leave_request_id,
            0,
            v_current_balance,
            v_current_balance,
            'unpaid_leave_approved',
            format('Approved %s days as UNPAID (insufficient balance)', v_total_days),
            p_approved_by
        );
    END IF;
    
    -- Create attendance records for each day
    v_current_date := v_start_date;
    WHILE v_current_date <= v_end_date LOOP
        -- Skip weekends (optional - adjust based on your business rules)
        IF EXTRACT(DOW FROM v_current_date) NOT IN (0, 6) THEN
            INSERT INTO attendance_records (
                employee_number,
                attendance_date,
                check_in_time,
                check_out_time,
                attendance_status,
                hours_worked,
                notes,
                leave_request_id,
                is_paid_leave,
                created_at,
                updated_at
            ) VALUES (
                v_employee_number,
                v_current_date,
                NULL,
                NULL,
                v_attendance_status,
                CASE WHEN v_is_paid THEN 8 ELSE 0 END,
                format('%s - %s: %s', 
                    CASE WHEN v_is_paid THEN 'Paid Leave' ELSE 'Unpaid Leave (Absent)' END,
                    v_leave_type,
                    COALESCE(v_reason, 'No reason provided')
                ),
                p_leave_request_id,
                v_is_paid,
                NOW(),
                NOW()
            )
            -- Handle conflicts (if attendance already exists for this date)
            ON CONFLICT (employee_number, attendance_date) 
            DO UPDATE SET
                attendance_status = EXCLUDED.attendance_status,
                hours_worked = EXCLUDED.hours_worked,
                notes = EXCLUDED.notes,
                leave_request_id = EXCLUDED.leave_request_id,
                is_paid_leave = EXCLUDED.is_paid_leave,
                updated_at = NOW();
        END IF;
        
        v_current_date := v_current_date + INTERVAL '1 day';
    END LOOP;
    
    -- Return success result
    v_result := json_build_object(
        'success', true,
        'message', CASE 
            WHEN v_is_paid THEN format('Leave approved as PAID. %s days deducted from balance.', v_total_days)
            ELSE format('Leave approved as UNPAID (insufficient balance). Marked as ABSENT.')
        END,
        'is_paid', v_is_paid,
        'days_deducted', CASE WHEN v_is_paid THEN v_total_days ELSE 0 END,
        'new_balance', CASE WHEN v_is_paid THEN v_current_balance - v_total_days ELSE v_current_balance END,
        'attendance_status', v_attendance_status
    );
    
    RETURN v_result;
END;
$$;

-- ============================================
-- STEP 7: Create stored procedure for leave rejection
-- ============================================
CREATE OR REPLACE FUNCTION reject_leave_request(
    p_leave_request_id UUID,
    p_rejected_by VARCHAR(100),
    p_rejection_reason TEXT
)
RETURNS JSON
LANGUAGE plpgsql
AS $$
BEGIN
    -- Update leave request status
    UPDATE leave_requests
    SET 
        status = 'rejected',
        approved_by = p_rejected_by,
        approved_at = NOW(),
        rejection_reason = p_rejection_reason,
        updated_at = NOW()
    WHERE id = p_leave_request_id AND status = 'pending';
    
    IF NOT FOUND THEN
        RETURN json_build_object(
            'success', false,
            'message', 'Leave request not found or already processed'
        );
    END IF;
    
    RETURN json_build_object(
        'success', true,
        'message', 'Leave request rejected successfully'
    );
END;
$$;

-- ============================================
-- STEP 8: Create function to reset annual leave balances
-- ============================================
CREATE OR REPLACE FUNCTION reset_annual_leave_balances()
RETURNS JSON
LANGUAGE plpgsql
AS $$
DECLARE
    v_updated_count INTEGER;
BEGIN
    -- Reset all employees to 12 days
    WITH updated AS (
        UPDATE employees
        SET 
            leave_balance = 12,
            updated_at = NOW()
        RETURNING employee_number, leave_balance
    )
    SELECT COUNT(*) INTO v_updated_count FROM updated;
    
    -- Log the reset for all employees
    INSERT INTO leave_balance_history (
        employee_number,
        change_amount,
        balance_before,
        balance_after,
        change_type,
        notes,
        created_by
    )
    SELECT 
        employee_number,
        12 - COALESCE(leave_balance, 0),
        COALESCE(leave_balance, 0),
        12,
        'annual_allocation',
        'Annual leave balance reset',
        'SYSTEM'
    FROM employees;
    
    RETURN json_build_object(
        'success', true,
        'message', format('Reset leave balance for %s employees', v_updated_count),
        'employees_updated', v_updated_count
    );
END;
$$;

-- ============================================
-- STEP 9: Create view for leave balance summary
-- ============================================
CREATE OR REPLACE VIEW employee_leave_summary AS
SELECT 
    e.employee_number,
    e.full_name,
    e.leave_balance,
    COUNT(DISTINCT CASE WHEN lr.status = 'pending' THEN lr.id END) as pending_requests,
    COUNT(DISTINCT CASE WHEN lr.status = 'approved' AND lr.is_paid = true THEN lr.id END) as approved_paid,
    COUNT(DISTINCT CASE WHEN lr.status = 'approved' AND lr.is_paid = false THEN lr.id END) as approved_unpaid,
    COALESCE(SUM(CASE WHEN lr.status = 'approved' AND lr.is_paid = true THEN lr.total_days END), 0) as total_paid_days_taken,
    COALESCE(SUM(CASE WHEN lr.status = 'approved' AND lr.is_paid = false THEN lr.total_days END), 0) as total_unpaid_days_taken
FROM employees e
LEFT JOIN leave_requests lr ON e.employee_number = lr.employee_number
GROUP BY e.employee_number, e.full_name, e.leave_balance;

-- ============================================
-- STEP 10: Grant permissions (adjust as needed)
-- ============================================
-- For RLS (Row Level Security), you'll need to set up policies
-- This is a basic example - adjust based on your security requirements

ALTER TABLE leave_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE leave_balance_history ENABLE ROW LEVEL SECURITY;

-- Policy: Employees can view their own leave requests
CREATE POLICY employee_view_own_requests ON leave_requests
    FOR SELECT
    USING (employee_number = current_setting('app.current_employee_number', true));

-- Policy: Admins can view all leave requests (you'll need to set the role)
CREATE POLICY admin_view_all_requests ON leave_requests
    FOR ALL
    USING (current_setting('app.user_role', true) IN ('admin', 'super_admin'));

-- ============================================
-- VERIFICATION QUERIES
-- ============================================

-- Check employees table structure
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'employees' AND column_name = 'leave_balance';

-- Check leave_requests table structure
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'leave_requests'
ORDER BY ordinal_position;

-- Check foreign key relationships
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
    AND tc.table_name IN ('leave_requests', 'attendance_records', 'leave_balance_history');

-- ============================================
-- SUCCESS MESSAGE
-- ============================================
SELECT '✅ Leave Management System Database Schema Created Successfully!' AS status,
       '📊 Tables: employees (updated), leave_requests, leave_balance_history, attendance_records (updated)' AS tables,
       '🔧 Functions: approve_leave_request(), reject_leave_request(), reset_annual_leave_balances()' AS functions,
       '👁️ Views: employee_leave_summary' AS views;
