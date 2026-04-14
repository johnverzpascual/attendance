-- =====================================================
-- CHECK AND FIX EMPLOYEE NUMBER UNIQUE CONSTRAINT
-- =====================================================
-- Run this to ensure employee_number is truly unique
-- =====================================================

-- Step 1: Check if there are any duplicate employee numbers
SELECT 
    employee_number, 
    COUNT(*) as count 
FROM employees 
GROUP BY employee_number 
HAVING COUNT(*) > 1;

-- If you see results above, you have duplicates! Continue below:

-- Step 2: See all employees with their IDs (to identify duplicates)
SELECT 
    id,
    employee_number, 
    full_name, 
    created_at
FROM employees 
ORDER BY employee_number, created_at;

-- Step 3: Delete duplicate employees (keeping only the first one created)
-- CAUTION: This will delete data! Only run if you have duplicates
/*
DELETE FROM employees
WHERE id IN (
    SELECT id FROM (
        SELECT 
            id,
            ROW_NUMBER() OVER (PARTITION BY employee_number ORDER BY created_at ASC) as rn
        FROM employees
    ) t
    WHERE rn > 1
);
*/

-- Step 4: Add unique constraint if it doesn't exist
-- This ensures employee_number is always unique
ALTER TABLE employees 
DROP CONSTRAINT IF EXISTS employees_employee_number_key;

ALTER TABLE employees 
ADD CONSTRAINT employees_employee_number_key UNIQUE (employee_number);

-- Step 5: Verify the constraint exists
SELECT 
    conname as constraint_name,
    contype as constraint_type
FROM pg_constraint 
WHERE conrelid = 'employees'::regclass 
AND conname LIKE '%employee_number%';

-- =====================================================
-- COMPLETION
-- =====================================================

SELECT 'Employee number unique constraint verified!' AS status;
