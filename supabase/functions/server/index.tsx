import { Hono } from "npm:hono";
import { cors } from "npm:hono/cors";
import { logger } from "npm:hono/logger";
import * as kv from "./kv_store.tsx";
import { createClient } from 'npm:@supabase/supabase-js@2';

const app = new Hono();

// Initialize Supabase client
const supabaseUrl = Deno.env.get('SUPABASE_URL')!;
const supabaseServiceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const supabase = createClient(supabaseUrl, supabaseServiceKey);

// Enable logger
app.use('*', logger(console.log));

// Enable CORS for all routes and methods
app.use(
  "/*",
  cors({
    origin: "*",
    allowHeaders: ["Content-Type", "Authorization"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    exposeHeaders: ["Content-Length"],
    maxAge: 600,
  }),
);

// Health check endpoint
app.get("/make-server-df988758/health", (c) => {
  return c.json({ status: "ok" });
});

// NEW: Table structure diagnostic endpoint
app.get("/make-server-df988758/debug/table-structure", async (c) => {
  try {
    console.log('🔍 CHECKING DATABASE TABLE STRUCTURES...');
    
    const results: any = {
      timestamp: new Date().toISOString(),
      tables: {}
    };

    // Check each authentication table
    const tables = ['employees', 'admins', 'super_admin'];
    
    for (const tableName of tables) {
      console.log(`\n📊 Checking ${tableName} table...`);
      
      try {
        const { data, error, count } = await supabase
          .from(tableName)
          .select('*', { count: 'exact' })
          .limit(1);

        if (error) {
          console.log(`   ❌ Error: ${error.message}`);
          results.tables[tableName] = {
            status: 'error',
            error: error.message,
            code: error.code
          };
        } else {
          const columns = data && data.length > 0 ? Object.keys(data[0]) : [];
          console.log(`   ✅ Success! Found ${count || 0} records`);
          console.log(`   📋 Columns:`, columns.join(', '));
          
          results.tables[tableName] = {
            status: 'success',
            recordCount: count || 0,
            columns: columns,
            sampleData: data && data.length > 0 ? {
              ...data[0],
              password: data[0].password ? '***HIDDEN***' : undefined,
              password_hash: data[0].password_hash ? '***HIDDEN***' : undefined
            } : null
          };
        }
      } catch (err: any) {
        console.log(`   ❌ Exception: ${err.message}`);
        results.tables[tableName] = {
          status: 'exception',
          error: err.message
        };
      }
    }

    console.log('\n✅ Table structure check complete');
    return c.json(results);
  } catch (error: any) {
    console.error('❌ Fatal error in table structure check:', error);
    return c.json({ error: error.message }, 500);
  }
});

/**
 * DEBUG ENDPOINT - Shows all accounts in database (FOR DEBUGGING ONLY)
 */
app.get("/make-server-df988758/debug/accounts", async (c) => {
  try {
    console.log('🔍 DEBUG: Fetching all accounts from database...');
    console.log('Using SERVICE_ROLE_KEY for admin access (bypassing RLS)');

    // Create admin client with SERVICE_ROLE_KEY to bypass RLS
    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    console.log('Supabase URL:', Deno.env.get('SUPABASE_URL'));
    console.log('SERVICE_ROLE_KEY exists:', !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'));

    // Fetch all employees with all columns
    console.log('Querying employees table...');
    const { data: employees, error: empError } = await adminSupabase
      .from('employees')
      .select('*');
    
    console.log('Employees query result:', { 
      count: employees?.length, 
      error: empError?.message,
      hint: empError?.hint,
      details: empError?.details,
      code: empError?.code
    });
    if (employees && employees.length > 0) {
      console.log('Employee sample (first record):', employees[0]);
      console.log('All employee username fields:', employees.map((e: any) => ({
        employee_number: e.employee_number,
        employee_id: e.employee_id,
        id: e.id,
        username: e.username,
        full_name: e.full_name
      })));
    }

    // Fetch all admins with all columns
    console.log('Querying admins table...');
    const { data: admins, error: adminError } = await adminSupabase
      .from('admins')
      .select('*');
    
    console.log('Admins query result:', { 
      count: admins?.length, 
      error: adminError?.message,
      hint: adminError?.hint,
      details: adminError?.details,
      code: adminError?.code
    });
    if (admins && admins.length > 0) {
      console.log('Admin sample (first record):', admins[0]);
      console.log('All admin username fields:', admins.map((a: any) => ({
        admin_id: a.admin_id,
        admin_number: a.admin_number,
        id: a.id,
        username: a.username,
        full_name: a.full_name
      })));
    }

    // Fetch all super admins with all columns
    console.log('Querying super_admin table...');
    const { data: superAdmins, error: superError } = await adminSupabase
      .from('super_admin')
      .select('*');
    
    console.log('Super Admins query result:', { 
      count: superAdmins?.length, 
      error: superError?.message,
      hint: superError?.hint,
      details: superError?.details,
      code: superError?.code
    });
    if (superAdmins && superAdmins.length > 0) {
      console.log('Super Admin sample (first record):', superAdmins[0]);
      console.log('All super admin username fields:', superAdmins.map((s: any) => ({
        id: s.id,
        username: s.username,
        full_name: s.full_name
      })));
    }

    const totalAccounts = (employees?.length || 0) + (admins?.length || 0) + (superAdmins?.length || 0);
    console.log(`Total accounts found: ${totalAccounts}`);

    return c.json({
      success: true,
      data: {
        employees: employees || [],
        admins: admins || [],
        superAdmins: superAdmins || [],
        totalAccounts: totalAccounts
      },
      errors: {
        employees: empError ? {
          message: empError.message,
          hint: empError.hint,
          details: empError.details,
          code: empError.code
        } : null,
        admins: adminError ? {
          message: adminError.message,
          hint: adminError.hint,
          details: adminError.details,
          code: adminError.code
        } : null,
        superAdmins: superError ? {
          message: superError.message,
          hint: superError.hint,
          details: superError.details,
          code: superError.code
        } : null
      },
      debug: {
        supabaseUrl: Deno.env.get('SUPABASE_URL'),
        hasServiceRoleKey: !!Deno.env.get('SUPABASE_SERVICE_ROLE_KEY'),
        timestamp: new Date().toISOString()
      }
    });
  } catch (error: any) {
    console.error('❌ Error in debug accounts:', error);
    return c.json({ 
      success: false, 
      error: error.message,
      stack: error.stack,
      name: error.name
    }, 500);
  }
});

/**
 * DEBUG ENDPOINT - Create sample data for testing (FOR DEBUGGING ONLY)
 */
app.post("/make-server-df988758/debug/create-sample-data", async (c) => {
  try {
    console.log('🏗️ Creating sample data...');

    // Create admin client with SERVICE_ROLE_KEY to bypass RLS
    const adminSupabase = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const results = {
      employees: { success: false, error: null, count: 0 },
      admins: { success: false, error: null, count: 0 },
      superAdmins: { success: false, error: null, count: 0 }
    };

    // Create sample employees
    console.log('Creating sample employees...');
    const sampleEmployees = [
      {
        employee_number: 'EMP001',
        full_name: 'John Doe',
        password: 'password123',
        email: 'john.doe@mnemosyne.com',
        position: 'Software Engineer',
        team: 'Engineering',
        phone_number: '555-0101',
        paid_leave_balance: 12,
        created_at: new Date().toISOString()
      },
      {
        employee_number: 'EMP002',
        full_name: 'Jane Smith',
        password: 'password123',
        email: 'jane.smith@mnemosyne.com',
        position: 'Product Manager',
        team: 'Product',
        phone_number: '555-0102',
        paid_leave_balance: 12,
        created_at: new Date().toISOString()
      }
    ];

    const { data: empData, error: empError } = await adminSupabase
      .from('employees')
      .upsert(sampleEmployees, { onConflict: 'employee_number' })
      .select();
    
    results.employees = {
      success: !empError,
      error: empError?.message || null,
      count: empData?.length || 0
    };
    console.log('Employees created:', results.employees);

    // Create sample admin
    console.log('Creating sample admin...');
    const sampleAdmins = [
      {
        admin_id: 'ADM001',
        full_name: 'Admin User',
        password: 'admin123',
        email: 'admin@mnemosyne.com',
        team: 'Engineering',
        role: 'admin',
        created_at: new Date().toISOString()
      }
    ];

    const { data: adminData, error: adminError } = await adminSupabase
      .from('admins')
      .upsert(sampleAdmins, { onConflict: 'admin_id' })
      .select();
    
    results.admins = {
      success: !adminError,
      error: adminError?.message || null,
      count: adminData?.length || 0
    };
    console.log('Admins created:', results.admins);

    // Create sample super admin
    console.log('Creating sample super admin...');
    const sampleSuperAdmins = [
      {
        username: 'superadmin',
        full_name: 'Super Administrator',
        password: 'super123',
        email: 'superadmin@mnemosyne.com',
        created_at: new Date().toISOString()
      }
    ];

    const { data: superData, error: superError } = await adminSupabase
      .from('super_admin')
      .upsert(sampleSuperAdmins, { onConflict: 'username' })
      .select();
    
    results.superAdmins = {
      success: !superError,
      error: superError?.message || null,
      count: superData?.length || 0
    };
    console.log('Super admins created:', results.superAdmins);

    const allSuccess = results.employees.success && results.admins.success && results.superAdmins.success;
    const totalCreated = results.employees.count + results.admins.count + results.superAdmins.count;

    if (allSuccess) {
      console.log(`✅ Sample data created successfully! Total: ${totalCreated}`);
      return c.json({
        success: true,
        message: `Created ${totalCreated} sample accounts`,
        results
      });
    } else {
      console.log('⚠️ Some sample data creation failed');
      return c.json({
        success: false,
        error: 'Some data creation failed',
        results
      }, 500);
    }

  } catch (error: any) {
    console.error('❌ Error creating sample data:', error);
    return c.json({ 
      success: false, 
      error: error.message,
      stack: error.stack
    }, 500);
  }
});

// ============================================
// AUTHENTICATION ENDPOINTS
// ============================================

/**
 * Employee Login
 */
app.post("/make-server-df988758/employees/login", async (c) => {
  try {
    const { username, password } = await c.req.json();

    console.log('🔐 Employee login attempt:', username);

    // Query employee by employee_number
    const { data: employee, error } = await supabase
      .from('employees')
      .select('*')
      .eq('employee_number', username)
      .single();

    if (error || !employee) {
      console.log('❌ Employee not found:', username);
      return c.json({ success: false, error: 'Invalid username or password' }, 401);
    }

    // Check password (in production, use proper password hashing)
    if (employee.password !== password) {
      console.log('❌ Invalid password for:', username);
      return c.json({ success: false, error: 'Invalid username or password' }, 401);
    }

    console.log('✅ Employee login successful:', employee.full_name);

    return c.json({
      success: true,
      data: {
        employee_number: employee.employee_number,
        full_name: employee.full_name,
        email: employee.email,
        position: employee.position,
        team: employee.team,
        phone_number: employee.phone_number,
        paid_leave_balance: employee.paid_leave_balance
      }
    });
  } catch (error: any) {
    console.error('❌ Error in employee login:', error);
    return c.json({ success: false, error: 'Login failed' }, 500);
  }
});

/**
 * Admin Login
 */
app.post("/make-server-df988758/admins/login", async (c) => {
  try {
    const { username, password } = await c.req.json();

    console.log('🔐 Admin login attempt:', username);

    // Query admin by admin_id
    const { data: admin, error } = await supabase
      .from('admins')
      .select('*')
      .eq('admin_id', username)
      .single();

    if (error || !admin) {
      console.log('❌ Admin not found:', username);
      return c.json({ success: false, error: 'Invalid username or password' }, 401);
    }

    // Check password
    if (admin.password !== password) {
      console.log('❌ Invalid password for admin:', username);
      return c.json({ success: false, error: 'Invalid username or password' }, 401);
    }

    console.log('✅ Admin login successful:', admin.full_name);

    return c.json({
      success: true,
      data: {
        admin_id: admin.admin_id,
        full_name: admin.full_name,
        email: admin.email,
        department: admin.department,
        role: admin.role
      }
    });
  } catch (error: any) {
    console.error('❌ Error in admin login:', error);
    return c.json({ success: false, error: 'Login failed' }, 500);
  }
});

/**
 * Super Admin Login
 */
app.post("/make-server-df988758/super-admins/login", async (c) => {
  try {
    const { username, password } = await c.req.json();

    console.log('🔐 Super Admin login attempt:', username);

    // Query super admin by username
    const { data: superAdmin, error } = await supabase
      .from('super_admin')
      .select('*')
      .eq('username', username)
      .single();

    if (error || !superAdmin) {
      console.log('❌ Super Admin not found:', username);
      return c.json({ success: false, error: 'Invalid username or password' }, 401);
    }

    // Check password
    if (superAdmin.password !== password) {
      console.log('❌ Invalid password for super admin:', username);
      return c.json({ success: false, error: 'Invalid username or password' }, 401);
    }

    console.log('✅ Super Admin login successful:', superAdmin.username);

    return c.json({
      success: true,
      data: {
        id: superAdmin.id,
        username: superAdmin.username,
        email: superAdmin.email,
        full_name: superAdmin.full_name,
        role: 'super_admin'
      }
    });
  } catch (error: any) {
    console.error('❌ Error in super admin login:', error);
    return c.json({ success: false, error: 'Login failed' }, 500);
  }
});

/**
 * List all Super Admin accounts (for debugging/account management)
 */
app.get("/make-server-df988758/super-admin/list", async (c) => {
  try {
    console.log('📋 Fetching super admin accounts...');

    const { data, error } = await supabase
      .from('super_admin')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Error fetching super admins:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    console.log(`✅ Found ${data?.length || 0} super admin account(s)`);

    return c.json({
      success: true,
      data: data || []
    });
  } catch (error: any) {
    console.error('❌ Error in list super admins:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Update Super Admin Password
 */
app.post("/make-server-df988758/super-admin/update-password", async (c) => {
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔧 SUPER ADMIN PASSWORD UPDATE REQUEST');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    const body = await c.req.json();
    const { id, password } = body;

    console.log('Account ID:', id);
    console.log('New Password:', password);

    if (!id || !password) {
      console.log('❌ Missing id or password');
      return c.json({ success: false, error: 'ID and password are required' }, 400);
    }

    if (password.length < 4) {
      console.log('❌ Password too short');
      return c.json({ success: false, error: 'Password must be at least 4 characters' }, 400);
    }

    // Update the password_hash field
    console.log('Updating password_hash field in super_admin table...');
    const { data, error } = await supabase
      .from('super_admin')
      .update({ password_hash: password })
      .eq('id', id)
      .select();

    if (error) {
      console.error('❌ Error updating password:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    if (!data || data.length === 0) {
      console.log('❌ No account found with ID:', id);
      return c.json({ success: false, error: 'Account not found' }, 404);
    }

    console.log('✅ Password updated successfully!');
    console.log('Updated account:', data[0]);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return c.json({
      success: true,
      message: 'Password updated successfully',
      data: data[0]
    });
  } catch (error: any) {
    console.error('❌ Error in update password:', error);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * List all Admin accounts
 */
app.get("/make-server-df988758/admins/list", async (c) => {
  try {
    console.log('📋 Fetching admin accounts...');

    const { data, error } = await supabase
      .from('admins')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Error fetching admins:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    console.log(`✅ Found ${data?.length || 0} admin account(s)`);

    return c.json({
      success: true,
      data: data || []
    });
  } catch (error: any) {
    console.error('❌ Error in list admins:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * List all Employee accounts
 */
app.get("/make-server-df988758/employees/list", async (c) => {
  try {
    console.log('📋 Fetching employee accounts...');

    const { data, error } = await supabase
      .from('employees')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Error fetching employees:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    console.log(`✅ Found ${data?.length || 0} employee account(s)`);

    return c.json({
      success: true,
      data: data || []
    });
  } catch (error: any) {
    console.error('❌ Error in list employees:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Get all employees with team information (for Admin Dashboard)
 */
app.get("/make-server-df988758/employees", async (c) => {
  try {
    console.log('📋 Fetching all employees with team info...');

    // First, try to get employees without the join to see if that works
    const { data: employeesData, error: employeesError } = await supabase
      .from('employees')
      .select('*')
      .order('full_name');

    if (employeesError) {
      console.error('❌ Error fetching employees:', employeesError);
      return c.json({ success: false, error: employeesError.message }, 500);
    }

    console.log(`✅ Found ${employeesData?.length || 0} employee(s)`);

    // Try to get teams data separately
    let teamsData: any[] = [];
    const { data: fetchedTeams, error: teamsError } = await supabase
      .from('teams')
      .select('*');

    if (teamsError) {
      console.log('⚠️ Teams table not found or error:', teamsError.message);
      // Continue without teams data
    } else {
      teamsData = fetchedTeams || [];
      console.log(`✅ Found ${teamsData.length} team(s)`);
    }

    // Create a map of teams by ID
    const teamsMap = new Map(teamsData.map(team => [team.id, team]));

    // Transform the data to include team information
    const transformedData = employeesData?.map(emp => {
      const team = emp.team_id ? teamsMap.get(emp.team_id) : null;
      
      return {
        ...emp,
        teams: team || null,
        department: team?.name || emp.department || emp.team || null,
        team: team?.name || emp.department || emp.team || null
      };
    }) || [];

    console.log('✅ Successfully transformed employee data with team info');

    return c.json({
      success: true,
      data: transformedData
    });
  } catch (error: any) {
    console.error('❌ Error in get employees:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Unified login endpoint
 */
app.post('/make-server-df988758/auth/login', async (c) => {
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('🔐 UNIFIED LOGIN REQUEST RECEIVED');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('Timestamp:', new Date().toISOString());
  console.log('Method:', c.req.method);
  console.log('URL:', c.req.url);

  try {
    // Parse request body with multiple methods
    let bodyData: any = null;
    let username: string | undefined;
    let password: string | undefined;

    // Method 1: Try c.req.json()
    try {
      console.log('\n📥 Parsing body (Method 1: c.req.json())...');
      bodyData = await c.req.json();
      username = bodyData?.username;
      password = bodyData?.password;
      console.log('✅ Method 1 successful');
      console.log('   Body keys:', bodyData ? Object.keys(bodyData) : []);
    } catch (e: any) {
      console.log('❌ Method 1 failed:', e.message);
    }

    // Method 2: Try getting raw text and parse
    if (!username || !password) {
      try {
        console.log('\n📥 Parsing body (Method 2: raw text)...');
        const rawBody = await c.req.text();
        console.log('   Raw body length:', rawBody?.length);
        console.log('   Raw body (first 200 chars):', rawBody?.substring(0, 200));
        bodyData = JSON.parse(rawBody);
        username = bodyData?.username;
        password = bodyData?.password;
        console.log('✅ Method 2 successful');
      } catch (e: any) {
        console.log('❌ Method 2 failed:', e.message);
      }
    }

    // Method 3: Try form data
    if (!username || !password) {
      try {
        console.log('\n📥 Parsing body (Method 3: form data)...');
        const formData = await c.req.formData();
        username = formData.get('username')?.toString();
        password = formData.get('password')?.toString();
        console.log('✅ Method 3 successful');
      } catch (e: any) {
        console.log('❌ Method 3 failed:', e.message);
      }
    }

    console.log('\n📋 Extracted credentials:');
    console.log('   Username:', username || 'NOT RECEIVED');
    console.log('   Username type:', typeof username);
    console.log('   Username exists:', !!username);
    console.log('   Password:', password ? '****' : 'NOT RECEIVED');
    console.log('   Password type:', typeof password);
    console.log('   Password exists:', !!password);

    // Validate inputs
    if (!username || !password) {
      console.log('❌ Validation failed: Missing username or password');
      console.log('   Username value:', username);
      console.log('   Password value:', password ? '****' : 'undefined');
      console.log('   bodyData:', JSON.stringify(bodyData));
      return c.json({ 
        success: false, 
        error: 'Username and password are required',
        debug: {
          receivedUsername: !!username,
          receivedPassword: !!password,
          bodyKeys: bodyData ? Object.keys(bodyData) : []
        }
      }, 400);
    }

    // Normalize credentials
    const normalizedUsername = username?.trim();
    const normalizedPassword = password?.trim();

    if (!normalizedUsername || !normalizedPassword) {
      console.log('❌ Username or password is empty after trimming');
      return c.json({ success: false, error: 'Username and password cannot be empty' }, 400);
    }

    console.log('\n🔍 Starting authentication check...');
    console.log('   Looking for username:', normalizedUsername);

    // Helper function to find user in any table with flexible column matching
    const findUserInTable = async (tableName: string, usernameFields: string[], passwordField: string = 'password') => {
      try {
        console.log(`\n🔍 Checking ${tableName.toUpperCase()} table...`);
        
        const { data: records, error } = await supabase
          .from(tableName)
          .select('*');

        if (error) {
          console.log(`   ❌ Error querying ${tableName}:`, error.message);
          console.log(`   Error details:`, JSON.stringify(error, null, 2));
          return null;
        }

        console.log(`   Total records in ${tableName}:`, records?.length || 0);

        if (!records || records.length === 0) {
          console.log(`   ℹ️  No records found in ${tableName}`);
          return null;
        }

        // Log first record structure
        console.log(`   Available columns in ${tableName}:`, Object.keys(records[0]).join(', '));

        // Log ALL records for debugging
        console.log(`\n   📋 ALL RECORDS IN ${tableName}:`);
        records.forEach((record, index) => {
          console.log(`   Record ${index + 1}:`, {
            id: record.id,
            ...usernameFields.reduce((acc, field) => {
              if (record[field]) acc[field] = record[field];
              return acc;
            }, {} as any),
            password_length: record[passwordField]?.length || 0,
            password_preview: record[passwordField] ? `${record[passwordField].substring(0, 3)}***` : 'NO PASSWORD'
          });
        });

        // Try to match with any of the username fields
        const normalizedInput = normalizedUsername.replace(/[-_\s]/g, '').toUpperCase();
        
        console.log(`\n   🔎 SEARCHING FOR USERNAME: "${normalizedUsername}"`);
        console.log(`   Normalized input: "${normalizedInput}"`);
        
        for (const record of records) {
          // Try each possible username field
          for (const field of usernameFields) {
            const fieldValue = record[field];
            
            if (!fieldValue) continue;
            
            // Flexible matching
            const normalizedField = String(fieldValue).replace(/[-_\s]/g, '').toUpperCase();
            const exactMatch = String(fieldValue) === normalizedUsername;
            const flexibleMatch = normalizedField === normalizedInput;
            
            console.log(`\n   🔍 Comparing field "${field}":`, {
              database_value: fieldValue,
              submitted_value: normalizedUsername,
              exact_match: exactMatch,
              flexible_match: flexibleMatch,
              normalized_db: normalizedField,
              normalized_input: normalizedInput
            });
            
            if (exactMatch || flexibleMatch) {
              console.log(`   ✅ USERNAME MATCH FOUND using field: ${field}`);
              console.log(`      Database value: "${fieldValue}"`);
              console.log(`      Submitted value: "${normalizedUsername}"`);
              
              // Check password
              const storedPassword = record[passwordField];
              
              if (!storedPassword) {
                console.log(`   ⚠️  NO PASSWORD FIELD! Available fields:`, Object.keys(record).join(', '));
                continue;
              }
              
              console.log(`\n   🔑 PASSWORD CHECK:`);
              console.log(`      Stored password: "${storedPassword}"`);
              console.log(`      Stored password length: ${storedPassword?.length || 0}`);
              console.log(`      Submitted password: "${normalizedPassword}"`);
              console.log(`      Submitted password length: ${normalizedPassword?.length || 0}`);
              console.log(`      Exact match: ${String(storedPassword) === normalizedPassword}`);
              console.log(`      Type comparison: stored=${typeof storedPassword}, submitted=${typeof normalizedPassword}`);
              
              // Show character-by-character comparison if they don't match
              if (String(storedPassword) !== normalizedPassword) {
                console.log(`\n   🔬 CHARACTER-BY-CHARACTER COMPARISON:`);
                const maxLen = Math.max(storedPassword.length, normalizedPassword.length);
                for (let i = 0; i < maxLen; i++) {
                  const storedChar = storedPassword[i] || '∅';
                  const submittedChar = normalizedPassword[i] || '∅';
                  const match = storedChar === submittedChar ? '✓' : '✗';
                  console.log(`      [${i}] stored="${storedChar}" (code:${storedPassword.charCodeAt(i) || 'N/A'}) vs submitted="${submittedChar}" (code:${normalizedPassword.charCodeAt(i) || 'N/A'}) ${match}`);
                }
              }
              
              if (String(storedPassword) === normalizedPassword) {
                console.log(`   ✅✅✅ PASSWORD MATCH! LOGIN SUCCESSFUL ✅✅✅`);
                return { record, tableName, matchedField: field };
              } else {
                console.log(`   ❌ PASSWORD MISMATCH`);
              }
            }
          }
        }

        console.log(`   ℹ️  No matching user found in ${tableName}`);
        return null;
      } catch (err: any) {
        console.log(`   ❌ Exception in ${tableName}:`, err.message);
        console.log(`   Exception stack:`, err.stack);
        return null;
      }
    };

    // Try employees (check multiple possible column names)
    let result = await findUserInTable('employees', ['employee_number', 'employee_id', 'id', 'username']);
    
    if (result) {
      const { record } = result;
      console.log('✅ Employee login successful');
      return c.json({
        success: true,
        userType: 'employee',
        data: {
          employee_number: record.employee_number || record.employee_id || record.id,
          full_name: record.full_name || record.name || 'Unknown',
          email: record.email || '',
          position: record.position || '',
          team: record.team || record.department || '',
          phone_number: record.phone_number || record.phone || '',
          paid_leave_balance: record.paid_leave_balance || 12
        }
      });
    }

    // Try admins
    result = await findUserInTable('admins', ['admin_id', 'admin_number', 'id', 'username']);
    
    if (result) {
      const { record } = result;
      console.log('✅ Admin login successful');
      return c.json({
        success: true,
        userType: 'admin',
        data: {
          admin_id: record.admin_id || record.admin_number || record.id,
          full_name: record.full_name || record.name || 'Unknown',
          email: record.email || '',
          team: record.team || record.department || '',
          role: record.role || 'admin'
        }
      });
    }

    // Try super_admin (uses 'password_hash' field instead of 'password')
    result = await findUserInTable('super_admin', ['username', 'id', 'super_admin_id'], 'password_hash');
    
    if (result) {
      const { record } = result;
      console.log('✅ Super Admin login successful');
      return c.json({
        success: true,
        userType: 'super_admin',
        data: {
          id: record.id,
          username: record.username || 'superadmin',
          full_name: record.full_name || record.name || 'Super Admin',
          email: record.email || ''
        }
      });
    }

    // No match found in any table
    console.log('\n❌ Login failed: Invalid credentials');
    console.log('   No matching user found in any table');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    
    return c.json({ 
      success: false, 
      error: 'Invalid username or password'
    }, 401);

  } catch (error: any) {
    console.error('❌ Error in unified login:', error);
    console.error('   Stack:', error.stack);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n');
    return c.json({ 
      success: false, 
      error: 'Internal server error during login',
      details: error.message
    }, 500);
  }
});

// ============================================
// LEAVE REQUEST ENDPOINTS
// ============================================

/**
 * Update leave request status (approve/reject)
 * When approving, automatically creates attendance records
 */
app.put("/make-server-df988758/leave-requests/:id/status", async (c) => {
  try {
    const id = c.req.param('id');
    const { status, reviewed_by } = await c.req.json();

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📨 LEAVE STATUS UPDATE REQUEST');
    console.log('   ID:', id);
    console.log('   New Status:', status);
    console.log('   Reviewed By:', reviewed_by);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    // Step 1: Get the leave request
    const { data: leaveRequest, error: fetchError } = await supabase
      .from('leave_requests')
      .select('*')
      .eq('id', id)
      .single();

    if (fetchError || !leaveRequest) {
      console.error('❌ Leave request not found:', fetchError);
      return c.json({ success: false, error: 'Leave request not found' }, 404);
    }

    // Determine if this is an employee or admin leave request
    const isAdminLeave = !!leaveRequest.admin_number;
    const userNumber = leaveRequest.employee_number || leaveRequest.admin_number;
    const userType = isAdminLeave ? 'admin' : 'employee';

    console.log('✅ Found leave request for', userType, ':', userNumber);

    // Step 2: Update the leave request status
    const { error: updateError } = await supabase
      .from('leave_requests')
      .update({
        status,
        reviewed_by,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', id);

    if (updateError) {
      console.error('❌ Failed to update leave request:', updateError);
      return c.json({ success: false, error: updateError.message }, 500);
    }

    console.log('✅ Leave request status updated to:', status);

    // If approved, create attendance records
    if (status === 'approved') {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📅 CREATING ATTENDANCE RECORDS');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // Get user data (employee or admin)
      let userData: any = null;
      let currentBalance = 0;

      if (isAdminLeave) {
        // Fetch admin data
        console.log('🔍 Fetching admin data...');
        const { data: adminData, error: adminError } = await supabase
          .from('admins')
          .select('admin_number, paid_leave_balance')
          .eq('admin_number', userNumber)
          .single();

        if (adminError || !adminData) {
          console.error('❌ Admin not found:', adminError);
          return c.json({ success: false, error: 'Admin not found' }, 404);
        }

        userData = { 
          id: adminData.admin_number, 
          paid_leave_balance: adminData.paid_leave_balance ?? 12 
        };
        currentBalance = userData.paid_leave_balance;
      } else {
        // Fetch employee data
        console.log('🔍 Fetching employee data...');
        const { data: employeeData, error: empError } = await supabase
          .from('employees')
          .select('id, paid_leave_balance')
          .eq('employee_number', userNumber)
          .single();

        if (empError || !employeeData) {
          console.error('❌ Employee not found:', empError);
          return c.json({ success: false, error: 'Employee not found' }, 404);
        }

        userData = employeeData;
        currentBalance = employeeData.paid_leave_balance || 0;
      }

      console.log('💰 Current leave balance:', currentBalance, 'days');

      // Calculate date range
      const startDate = new Date(leaveRequest.start_date);
      const endDate = new Date(leaveRequest.end_date);
      const totalDays = Math.ceil((endDate.getTime() - startDate.getTime()) / (1000 * 60 * 60 * 24)) + 1;
      const paidDays = Math.min(totalDays, currentBalance);
      const unpaidDays = Math.max(0, totalDays - currentBalance);

      console.log('📊 Leave breakdown:');
      console.log('   - Total days:', totalDays);
      console.log('   - Paid days:', paidDays);
      console.log('   - Unpaid days:', unpaidDays);

      // Generate attendance records for each day
      const attendanceRecords = [];
      const currentDate = new Date(startDate);
      let paidRecordsCreated = 0;
      let unpaidRecordsCreated = 0;

      // Note: Only create attendance records for employees, not for admins
      // The attendance_records table uses employee_id which doesn't exist for admins
      if (!isAdminLeave) {
        while (currentDate <= endDate) {
          const dateStr = currentDate.toISOString().split('T')[0];
          const isPaidDay = (paidRecordsCreated + unpaidRecordsCreated) < paidDays;

          // Create attendance record for employee
          const attendanceData: any = {
            date: dateStr,
            status: isPaidDay ? 'PAID_LEAVE' : 'ABSENT',
            time_in: null,
            time_out: null,
            notes: `Leave approved by ${reviewed_by} - ${leaveRequest.leave_type} (Request #${id})`,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
            employee_id: userData.id
          };

          attendanceRecords.push(attendanceData);

          if (isPaidDay) {
            console.log(`   ✅ ${dateStr}: PAID_LEAVE`);
            paidRecordsCreated++;
          } else {
            console.log(`   ⚠️ ${dateStr}: ABSENT (unpaid)`);
            unpaidRecordsCreated++;
          }

          currentDate.setDate(currentDate.getDate() + 1);
        }
      } else {
        // For admin leave requests, just count the days without creating attendance records
        console.log('ℹ️  Admin leave request - skipping attendance record creation');
        console.log('   (Attendance records are only for employees)');
        
        while (currentDate <= endDate) {
          const dateStr = currentDate.toISOString().split('T')[0];
          const isPaidDay = (paidRecordsCreated + unpaidRecordsCreated) < paidDays;

          if (isPaidDay) {
            console.log(`   ✅ ${dateStr}: PAID_LEAVE (no attendance record created)`);
            paidRecordsCreated++;
          } else {
            console.log(`   ⚠️ ${dateStr}: ABSENT (no attendance record created)`);
            unpaidRecordsCreated++;
          }

          currentDate.setDate(currentDate.getDate() + 1);
        }
      }

      // Insert attendance records (only if there are any - i.e., for employees only)
      if (attendanceRecords.length > 0) {
        // First, delete any existing attendance records for this employee in the date range
        // This prevents duplicate key violations and ensures leave approval overwrites manual check-ins
        console.log('🗑️  Deleting existing attendance records for date range...');
        console.log('   Employee ID:', userData.id);
        console.log('   Date range:', startDate.toISOString().split('T')[0], 'to', endDate.toISOString().split('T')[0]);
        
        const { error: deleteError } = await supabase
          .from('attendance_records')
          .delete()
          .eq('employee_id', userData.id)
          .gte('date', startDate.toISOString().split('T')[0])
          .lte('date', endDate.toISOString().split('T')[0]);

        if (deleteError) {
          console.warn('⚠️  Warning: Could not delete existing attendance records:', deleteError.message);
          console.log('   Continuing with insert anyway...');
        } else {
          console.log('✅ Existing attendance records deleted (if any)');
        }

        // Now insert the new attendance records
        console.log('💾 Inserting', attendanceRecords.length, 'attendance records...');
        const { error: insertError } = await supabase
          .from('attendance_records')
          .insert(attendanceRecords);

        if (insertError) {
          console.error('❌ Failed to create attendance records:', insertError);
          console.error('   Error code:', insertError.code);
          console.error('   Error message:', insertError.message);
          
          // Revert leave request status
          await supabase
            .from('leave_requests')
            .update({
              status: 'pending',
              reviewed_by: null,
              reviewed_at: null
            })
            .eq('id', id);

          return c.json({
            success: false,
            error: `Failed to create attendance records: ${insertError.message}`,
            error_code: insertError.code
          }, 500);
        }
      } else {
        console.log('ℹ️  No attendance records to insert (admin leave request)');
      }

      console.log('✅ Attendance records created successfully');

      // Update user's leave balance
      const newBalance = Math.max(0, currentBalance - paidDays);
      console.log('💰 Updating balance:', currentBalance, '→', newBalance);

      if (isAdminLeave) {
        // Update admin balance
        const { error: balanceError } = await supabase
          .from('admins')
          .update({ paid_leave_balance: newBalance })
          .eq('admin_number', userNumber);

        if (balanceError) {
          console.error('⚠️ Warning: Failed to update admin balance:', balanceError);
          // If column doesn't exist, log a helpful message
          if (balanceError.message?.includes('paid_leave_balance')) {
            console.error('💡 The paid_leave_balance column may not exist in the admins table.');
            console.error('   Please run the migration to add this column.');
          }
        } else {
          console.log('✅ Admin balance updated successfully');
        }
      } else {
        // Update employee balance
        const { error: balanceError } = await supabase
          .from('employees')
          .update({ paid_leave_balance: newBalance })
          .eq('id', userData.id);

        if (balanceError) {
          console.error('⚠️ Warning: Failed to update employee balance:', balanceError);
        } else {
          console.log('✅ Employee balance updated successfully');
        }
      }

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('✅ LEAVE APPROVAL COMPLETE');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // Send notification to employee/admin
      try {
        const notificationPayload = {
          user_number: userNumber,
          user_type: userType,
          type: 'leave_approved',
          title: 'Leave Request Approved ✅',
          message: `Your leave request from ${leaveRequest.start_date} to ${leaveRequest.end_date} has been approved. ${paidRecordsCreated} paid day(s), ${unpaidRecordsCreated} unpaid day(s). Remaining balance: ${newBalance} days.`,
          is_read: false,
          related_id: id,
          created_at: new Date().toISOString()
        };

        const { error: notifError } = await supabase
          .from('notifications')
          .insert(notificationPayload);

        if (notifError) {
          console.log('⚠️ Failed to create notification:', notifError.message);
        } else {
          console.log('✅ Approval notification sent to:', userNumber);
        }
      } catch (notifError) {
        console.log('⚠️ Error creating notification:', notifError);
      }

      return c.json({
        success: true,
        paid_records_created: paidRecordsCreated,
        unpaid_records_created: unpaidRecordsCreated,
        new_balance: newBalance,
        user_type: userType
      });
    }

    // For rejection, send rejection notification
    try {
      const notificationPayload = {
        user_number: userNumber,
        user_type: userType,
        type: 'leave_rejected',
        title: 'Leave Request Rejected ❌',
        message: `Your leave request from ${leaveRequest.start_date} to ${leaveRequest.end_date} has been rejected by ${reviewed_by}.`,
        is_read: false,
        related_id: id,
        created_at: new Date().toISOString()
      };

      const { error: notifError } = await supabase
        .from('notifications')
        .insert(notificationPayload);

      if (notifError) {
        console.log('⚠️ Failed to create rejection notification:', notifError.message);
      } else {
        console.log('✅ Rejection notification sent to:', userNumber);
      }
    } catch (notifError) {
      console.log('⚠️ Error creating rejection notification:', notifError);
    }

    return c.json({ success: true });

  } catch (error: any) {
    console.error('❌ Error in leave status update:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Get all leave requests with employee and team information
 */
app.get("/make-server-df988758/leave-requests", async (c) => {
  try {
    const employee_number = c.req.query('employee_number');
    const admin_number = c.req.query('admin_number');
    const status = c.req.query('status');
    const department = c.req.query('department');

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📥 GET LEAVE REQUESTS');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Filters:', { employee_number, admin_number, status, department });

    // Select leave requests with employee and team data joined
    let query = supabase
      .from('leave_requests')
      .select(`
        *,
        employees:employee_number (
          employee_number,
          full_name,
          email,
          phone_number,
          position,
          team_id,
          paid_leave_balance,
          teams:team_id (
            id,
            name
          )
        )
      `);

    if (employee_number) {
      query = query.eq('employee_number', employee_number);
    }
    if (admin_number) {
      query = query.eq('admin_number', admin_number);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data, error } = await query.order('created_at', { ascending: false });

    if (error) {
      console.error('❌ Error fetching leave requests:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    // Enrich leave requests with admin data where applicable
    if (data && data.length > 0) {
      console.log(`🔍 Enriching ${data.length} leave request(s) with admin data...`);
      
      for (const leaveRequest of data) {
        // Infer user_type from employee_number and admin_number
        // Note: user_type is NOT stored in database, it's inferred for API responses
        const inferredUserType = leaveRequest.admin_number && !leaveRequest.employee_number 
          ? 'admin' 
          : 'employee';
        
        console.log(`📋 Checking leave request ${leaveRequest.id}:`, {
          employee_number: leaveRequest.employee_number,
          admin_number: leaveRequest.admin_number,
          inferred_user_type: inferredUserType,
          has_employee_data: !!leaveRequest.employees
        });
        
        // Add inferred user_type to the response object
        leaveRequest.user_type = inferredUserType;
        
        // If this leave request has admin_number, try to fetch admin data
        if (leaveRequest.admin_number && !leaveRequest.employees) {
          console.log(`🔍 Fetching admin data for: ${leaveRequest.admin_number}`);
          
          const { data: adminData, error: adminError } = await supabase
            .from('admins')
            .select('admin_number, full_name, email, phone_number, role, department')
            .eq('admin_number', leaveRequest.admin_number)
            .single();

          if (!adminError && adminData) {
            // Add admin data to the leave request in a similar structure as employees
            leaveRequest.admin_info = {
              admin_number: adminData.admin_number,
              full_name: adminData.full_name,
              email: adminData.email,
              phone_number: adminData.phone_number,
              role: adminData.role,
              department: adminData.department
            };
            console.log(`✅ Admin data enriched: ${adminData.full_name} (${adminData.department})`);
          } else {
            console.warn(`⚠️ Could not fetch admin data for ${leaveRequest.admin_number}:`, adminError?.message);
            console.warn(`   Leave request ID: ${leaveRequest.id}`);
            console.warn(`   This admin may not exist in the admins table`);
          }
        }
        
        // Log if neither employee nor admin data is available
        if (!leaveRequest.employees && !leaveRequest.admin_info && !leaveRequest.employee_number && !leaveRequest.admin_number) {
          console.error(`❌ Leave request ${leaveRequest.id} has no employee_number or admin_number!`);
        }
      }
    }

    console.log(`✅ Found ${data?.length || 0} leave request(s)`);
    if (data && data.length > 0) {
      console.log('Sample request:', JSON.stringify(data[0], null, 2));
    }
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return c.json({ success: true, data });
  } catch (error: any) {
    console.error('❌ Error in get leave requests:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Create a new leave request (for employees or admins)
 */
app.post("/make-server-df988758/leave-requests/create", async (c) => {
  try {
    const { 
      employee_number, 
      admin_number,
      employee_name, 
      leave_type, 
      start_date, 
      end_date, 
      reason,
      attachment_url 
    } = await c.req.json();

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━���━━━━━━━━━━━━━━');
    console.log('📤 CREATE LEAVE REQUEST');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Employee Number:', employee_number);
    console.log('Admin Number:', admin_number);
    console.log('Employee Name:', employee_name);
    console.log('Leave Type:', leave_type);
    console.log('Date Range:', `${start_date} to ${end_date}`);
    console.log('Reason:', reason);
    console.log('Has Attachment:', !!attachment_url);

    // Validate required fields
    const userNumber = employee_number || admin_number;
    if (!userNumber) {
      console.error('❌ Missing employee_number or admin_number');
      return c.json({ 
        success: false, 
        error: 'Either employee_number or admin_number is required' 
      }, 400);
    }

    // Prepare insert data
    const insertData: any = {
      leave_type,
      start_date,
      end_date,
      reason,
      status: 'pending',
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Set either employee_number or admin_number, not both
    // Also set user_type appropriately
    if (employee_number) {
      insertData.employee_number = employee_number;
      insertData.user_type = 'employee';
    } else if (admin_number) {
      insertData.admin_number = admin_number;
      insertData.user_type = 'admin';
    }

    // Add attachment URL if provided (optional field)
    if (attachment_url) {
      insertData.attachment_url = attachment_url;
    }

    console.log('Insert Data:', JSON.stringify(insertData, null, 2));

    const { data, error } = await supabase
      .from('leave_requests')
      .insert(insertData)
      .select()
      .single();

    if (error) {
      console.error('❌ Error creating leave request:', error);
      console.error('Error details:', JSON.stringify(error, null, 2));
      return c.json({ 
        success: false, 
        error: error.message,
        details: error.details,
        hint: error.hint,
        code: error.code
      }, 500);
    }

    console.log('✅ Leave request created successfully!');
    console.log('Request ID:', data.id);
    console.log('Created at:', data.created_at);

    // Create notification for admin/team leader if this is from an employee
    if (employee_number) {
      try {
        // Get employee details to find their team admin
        const { data: employeeData, error: empError } = await supabase
          .from('employees')
          .select('full_name, team_id, teams:team_id(name)')
          .eq('employee_number', employee_number)
          .single();

        if (!empError && employeeData) {
          const employeeName = employeeData.full_name || employee_name || employee_number;
          const teamName = employeeData.teams?.name || 'Unknown Team';

          // Get admin for this team
          const { data: adminData, error: adminError } = await supabase
            .from('admins')
            .select('admin_number, full_name, department')
            .eq('department', teamName)
            .maybeSingle();

          if (!adminError && adminData) {
            // Create notification for the admin
            const notificationPayload = {
              user_number: adminData.admin_number,
              user_type: 'admin',
              type: 'leave_request',
              title: 'New Leave Request',
              message: `${employeeName} has submitted a leave request from ${start_date} to ${end_date}`,
              is_read: false,
              related_id: data.id,
              created_at: new Date().toISOString()
            };

            const { error: notifError } = await supabase
              .from('notifications')
              .insert(notificationPayload);

            if (notifError) {
              console.log('⚠️ Failed to create admin notification:', notifError.message);
            } else {
              console.log(`✅ Notification sent to admin: ${adminData.full_name}`);
            }
          } else {
            console.log('⚠️ No admin found for team:', teamName);
          }
        }
      } catch (notifError) {
        console.log('⚠️ Error creating notification:', notifError);
        // Don't fail the request if notification fails
      }
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return c.json({ success: true, data });
  } catch (error: any) {
    console.error('❌ Error in create leave request:', error);
    return c.json({ 
      success: false, 
      error: error.message || 'Internal server error' 
    }, 500);
  }
});

/**
 * Delete a leave request
 */
app.delete("/make-server-df988758/leave-requests/:id", async (c) => {
  try {
    const id = c.req.param('id');

    const { error } = await supabase
      .from('leave_requests')
      .delete()
      .eq('id', id);

    if (error) {
      console.error('❌ Error deleting leave request:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    return c.json({ success: true });
  } catch (error: any) {
    console.error('❌ Error in delete leave request:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Fix missing user_type in leave requests
 * NOTE: user_type is no longer stored in the database - it's inferred from employee_number/admin_number
 * This endpoint is kept for backwards compatibility but returns success without doing anything
 */
app.post("/make-server-df988758/leave-requests/fix-user-types", async (c) => {
  try {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('ℹ️  FIX USER TYPES REQUEST (NO-OP)');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Note: user_type is now inferred dynamically from employee_number/admin_number');
    console.log('No database updates needed - returning success');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return c.json({
      success: true,
      fixed: 0,
      failed: 0,
      message: 'user_type is now inferred dynamically - no database updates needed'
    });
  } catch (error: any) {
    console.error('❌ Error in fix user types:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Get leave balance for an employee
 */
app.get("/make-server-df988758/employees/:employee_number/leave-balance", async (c) => {
  try {
    const employee_number = c.req.param('employee_number');

    const { data, error } = await supabase
      .from('employees')
      .select('paid_leave_balance')
      .eq('employee_number', employee_number)
      .single();

    if (error) {
      console.error('❌ Error fetching leave balance:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    return c.json({
      success: true,
      balance: data?.paid_leave_balance || 0
    });
  } catch (error: any) {
    console.error('❌ Error in get leave balance:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Get leave balance for an admin
 */
app.get("/make-server-df988758/leave-balance", async (c) => {
  try {
    const admin_number = c.req.query('admin_number');

    if (!admin_number) {
      return c.json({ success: false, error: 'admin_number is required' }, 400);
    }

    console.log('💰 Fetching leave balance for admin:', admin_number);

    // Try to fetch from admins table
    const { data, error } = await supabase
      .from('admins')
      .select('paid_leave_balance')
      .eq('admin_number', admin_number)
      .single();

    if (error) {
      console.error('❌ Error fetching admin leave balance:', error);
      
      // Check if it's a column missing error (PostgreSQL error code 42703 or Supabase PGRST116)
      if (error.message?.includes('paid_leave_balance') || 
          error.message?.includes('does not exist') ||
          error.code === 'PGRST116' || 
          error.code === '42703') {
        console.log('⚠️ paid_leave_balance column not found in admins table, returning default');
        return c.json({
          success: true,
          data: 12, // Default to 12 days
          migrationRequired: true,
          message: 'Admin leave balance column not found. Using default value of 12 days. Please run Database Setup Step 6 to add the paid_leave_balance column.'
        });
      }
      
      return c.json({ success: false, error: error.message }, 500);
    }

    const balance = data?.paid_leave_balance ?? 12; // Default to 12 if null
    console.log('✅ Admin leave balance:', balance);

    return c.json({
      success: true,
      data: balance
    });
  } catch (error: any) {
    console.error('❌ Error in get admin leave balance:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// SCHEDULE ENDPOINTS
// ============================================

/**
 * Get schedules with optional filters
 */
app.get("/make-server-df988758/schedules", async (c) => {
  try {
    const employee_number = c.req.query('employee_number');
    const admin_number = c.req.query('admin_number');
    const start_date = c.req.query('start_date');
    const end_date = c.req.query('end_date');
    const user_type = c.req.query('user_type');

    console.log('📅 Fetching schedules with filters:', { 
      employee_number, 
      admin_number, 
      start_date, 
      end_date,
      user_type 
    });

    // Try to get from Supabase first
    try {
      let query = supabase.from('schedules').select('*');

      if (employee_number) {
        query = query.eq('employee_number', employee_number);
      }
      if (admin_number) {
        query = query.eq('admin_number', admin_number);
      }
      if (start_date) {
        query = query.gte('schedule_date', start_date);
      }
      if (end_date) {
        query = query.lte('schedule_date', end_date);
      }

      const { data: supabaseSchedules, error: supabaseError } = await query.order('schedule_date', { ascending: true });

      if (supabaseError) {
        console.log('⚠️ Supabase query failed:', supabaseError.message);
        throw supabaseError;
      }

      console.log(`✅ Found ${supabaseSchedules?.length || 0} schedule(s) from Supabase`);

      return c.json({
        success: true,
        schedules: supabaseSchedules || [],
        data: supabaseSchedules || [] // Keep both for compatibility
      });
    } catch (supabaseError) {
      console.log('⚠️ Falling back to KV store');
      
      // Fallback to KV store
      const allSchedules = await kv.getByPrefix('schedule:');
      console.log(`✅ Found ${allSchedules.length} total schedule(s) in KV store`);

      // Filter schedules based on query parameters
      let filteredSchedules = allSchedules;

      if (employee_number) {
        filteredSchedules = filteredSchedules.filter(s => s.employee_number === employee_number);
      }
      if (admin_number) {
        filteredSchedules = filteredSchedules.filter(s => s.admin_number === admin_number);
      }
      if (start_date) {
        filteredSchedules = filteredSchedules.filter(s => s.schedule_date >= start_date);
      }
      if (end_date) {
        filteredSchedules = filteredSchedules.filter(s => s.schedule_date <= end_date);
      }

      // Sort by date
      filteredSchedules.sort((a, b) => {
        const dateA = a.schedule_date || '';
        const dateB = b.schedule_date || '';
        return dateA.localeCompare(dateB);
      });

      console.log(`✅ Returning ${filteredSchedules.length} filtered schedule(s) from KV`);

      return c.json({
        success: true,
        schedules: filteredSchedules,
        data: filteredSchedules
      });
    }
  } catch (error: any) {
    console.error('❌ Error in get schedules:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Get employees scheduled for a specific date (excluding day-offs)
 */
app.get("/make-server-df988758/schedules/employees-scheduled", async (c) => {
  try {
    const date = c.req.query('date');
    const department = c.req.query('department');

    if (!date) {
      return c.json({ success: false, error: 'Date parameter is required' }, 400);
    }

    console.log('📅 Fetching scheduled employees for date:', date);
    if (department) {
      console.log('   Department filter:', department);
    }

    // Get all schedules from KV store
    const allSchedules = await kv.getByPrefix('schedule:');
    
    // Filter schedules for this date that are NOT "DAY_OFF"
    const schedulesForDate = allSchedules.filter(s => 
      s.date === date && s.shift_type !== 'DAY_OFF'
    );

    console.log(`✅ Found ${schedulesForDate.length} scheduled shifts (excluding day-offs)`);

    let employeeNumbers = schedulesForDate.map(s => s.employee_number);

    // If department filter is provided, filter employees by department
    if (department && employeeNumbers.length > 0) {
      const { data: employees, error: empError } = await supabase
        .from('employees')
        .select('employee_number, department, team, team_id')
        .in('employee_number', employeeNumbers);

      if (empError) {
        console.log('⚠️ Could not filter by department:', empError.message);
      } else {
        // Filter by department/team
        const filteredEmployees = employees?.filter(emp => {
          const empDept = emp.department || emp.team;
          return empDept === department;
        }) || [];
        
        employeeNumbers = filteredEmployees.map(e => e.employee_number);
        console.log(`✅ Filtered to ${employeeNumbers.length} employees in department: ${department}`);
      }
    }

    return c.json({
      success: true,
      data: {
        employeeNumbers,
        count: employeeNumbers.length
      }
    });
  } catch (error: any) {
    console.error('❌ Error in get scheduled employees:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Create a new schedule
 */
app.post("/make-server-df988758/schedules/create", async (c) => {
  try {
    const scheduleData = await c.req.json();

    console.log('📅 Creating new schedule:', scheduleData);

    // Generate unique ID
    const id = `${scheduleData.employee_number}_${scheduleData.date}_${Date.now()}`;
    
    const schedule = {
      id,
      ...scheduleData,
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    // Store in KV
    await kv.set(`schedule:${id}`, schedule);

    console.log('✅ Schedule created successfully in KV store');

    return c.json({ success: true, data: schedule });
  } catch (error: any) {
    console.error('❌ Error in create schedule:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Update a schedule
 */
app.put("/make-server-df988758/schedules/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const updateData = await c.req.json();

    console.log('📅 Updating schedule:', id);

    // Get existing schedule
    const existing = await kv.get(`schedule:${id}`);
    
    if (!existing) {
      return c.json({ success: false, error: 'Schedule not found' }, 404);
    }

    const updated = {
      ...existing,
      ...updateData,
      id, // Keep original ID
      updated_at: new Date().toISOString()
    };

    // Update in KV
    await kv.set(`schedule:${id}`, updated);

    console.log('✅ Schedule updated successfully');

    return c.json({ success: true, data: updated });
  } catch (error: any) {
    console.error('❌ Error in update schedule:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Delete a schedule
 */
app.delete("/make-server-df988758/schedules/:id", async (c) => {
  try {
    const id = c.req.param('id');

    console.log('📅 Deleting schedule:', id);

    await kv.del(`schedule:${id}`);

    console.log('✅ Schedule deleted successfully');

    return c.json({ success: true });
  } catch (error: any) {
    console.error('❌ Error in delete schedule:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Upsert schedule (create or update based on employee_number and schedule_date)
 * This is the primary endpoint used by ManageSchedule component
 */
app.post("/make-server-df988758/schedules/upsert", async (c) => {
  try {
    const scheduleData = await c.req.json();
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📅 UPSERT SCHEDULE REQUEST');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Data:', JSON.stringify(scheduleData, null, 2));

    // Determine user type and identifier
    const userNumber = scheduleData.employee_number || scheduleData.admin_number;
    const userType = scheduleData.user_type || (scheduleData.employee_number ? 'employee' : 'admin');
    
    if (!userNumber || !scheduleData.schedule_date) {
      console.error('❌ Missing required fields: user number or schedule_date');
      return c.json({ 
        success: false, 
        error: 'employee_number/admin_number and schedule_date are required' 
      }, 400);
    }

    console.log(`👤 User: ${userNumber} (${userType})`);
    console.log(`📆 Date: ${scheduleData.schedule_date}`);
    console.log(`🔄 Type: ${scheduleData.is_day_off ? 'DAY OFF' : 'WORKING SHIFT'}`);

    // First, try to insert into Supabase schedules table
    try {
      // Check if schedule already exists in Supabase
      const { data: existingSchedule, error: checkError } = await supabase
        .from('schedules')
        .select('id')
        .eq(userType === 'employee' ? 'employee_number' : 'admin_number', userNumber)
        .eq('schedule_date', scheduleData.schedule_date)
        .maybeSingle();

      if (checkError && checkError.code !== 'PGRST116') {
        console.log('⚠️ Error checking existing schedule in Supabase:', checkError.message);
      }

      let supabaseResult;
      
      if (existingSchedule) {
        // Update existing schedule
        console.log('🔄 Updating existing schedule in Supabase table, ID:', existingSchedule.id);
        
        const updatePayload: any = {
          shift_start: scheduleData.shift_start,
          shift_end: scheduleData.shift_end,
          is_day_off: scheduleData.is_day_off || false,
          is_paid_leave: scheduleData.is_paid_leave || false,
          grace_period: scheduleData.grace_period || 30,
          updated_at: new Date().toISOString(),
        };

        if (userType === 'employee') {
          updatePayload.employee_number = userNumber;
        } else {
          updatePayload.admin_number = userNumber;
        }

        const { data: updatedData, error: updateError } = await supabase
          .from('schedules')
          .update(updatePayload)
          .eq('id', existingSchedule.id)
          .select()
          .single();

        if (updateError) {
          console.log('⚠️ Supabase table update failed:', updateError.message);
          supabaseResult = null;
        } else {
          console.log('✅ Schedule updated in Supabase table');
          supabaseResult = updatedData;
        }
      } else {
        // Insert new schedule
        console.log('➕ Creating new schedule in Supabase table');
        
        const insertPayload: any = {
          schedule_date: scheduleData.schedule_date,
          shift_start: scheduleData.shift_start,
          shift_end: scheduleData.shift_end,
          is_day_off: scheduleData.is_day_off || false,
          is_paid_leave: scheduleData.is_paid_leave || false,
          grace_period: scheduleData.grace_period || 30,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        };

        if (userType === 'employee') {
          insertPayload.employee_number = userNumber;
        } else {
          insertPayload.admin_number = userNumber;
        }

        const { data: insertedData, error: insertError } = await supabase
          .from('schedules')
          .insert(insertPayload)
          .select()
          .single();

        if (insertError) {
          console.log('⚠️ Supabase table insert failed:', insertError.message);
          console.log('   Error details:', insertError);
          supabaseResult = null;
        } else {
          console.log('✅ Schedule created in Supabase table');
          supabaseResult = insertedData;
        }
      }

      // Always save to KV store as backup
      const kvKey = `schedule:${userNumber}:${scheduleData.schedule_date}`;
      const kvSchedule = {
        id: supabaseResult?.id || kvKey,
        employee_number: userType === 'employee' ? userNumber : undefined,
        admin_number: userType === 'admin' ? userNumber : undefined,
        user_type: userType,
        schedule_date: scheduleData.schedule_date,
        shift_start: scheduleData.shift_start,
        shift_end: scheduleData.shift_end,
        is_day_off: scheduleData.is_day_off || false,
        is_paid_leave: scheduleData.is_paid_leave || false,
        grace_period: scheduleData.grace_period || 30,
        created_at: supabaseResult?.created_at || new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await kv.set(kvKey, kvSchedule);
      console.log('✅ Schedule saved to KV store as backup');

      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('✅ SCHEDULE UPSERT COMPLETED');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      return c.json({ 
        success: true, 
        data: supabaseResult || kvSchedule,
        source: supabaseResult ? 'supabase' : 'kv'
      });

    } catch (error: any) {
      console.error('❌ Error in Supabase upsert:', error);
      
      const kvKey = `schedule:${userNumber}:${scheduleData.schedule_date}`;
      const kvSchedule = {
        id: kvKey,
        employee_number: userType === 'employee' ? userNumber : undefined,
        admin_number: userType === 'admin' ? userNumber : undefined,
        user_type: userType,
        schedule_date: scheduleData.schedule_date,
        shift_start: scheduleData.shift_start,
        shift_end: scheduleData.shift_end,
        is_day_off: scheduleData.is_day_off || false,
        is_paid_leave: scheduleData.is_paid_leave || false,
        grace_period: scheduleData.grace_period || 30,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
      };

      await kv.set(kvKey, kvSchedule);
      console.log('✅ Schedule saved to KV store');

      return c.json({ 
        success: true, 
        data: kvSchedule,
        source: 'kv'
      });
    }
  } catch (error: any) {
    console.error('❌ Error in schedule upsert:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// ATTENDANCE ENDPOINTS
// ============================================

/**
 * Get attendance records with optional filters
 */
app.get("/make-server-df988758/attendance/records", async (c) => {
  try {
    const employee_number = c.req.query('employee_number');
    const start_date = c.req.query('start_date');
    const end_date = c.req.query('end_date');

    console.log('📋 Fetching attendance records with filters:', { employee_number, start_date, end_date });

    // Try to get from Supabase table first
    let query = supabase.from('attendance_records').select('*');

    if (employee_number) {
      query = query.eq('employee_number', employee_number);
    }
    if (start_date) {
      query = query.gte('date', start_date.split('T')[0]); // Extract date part
    }
    if (end_date) {
      query = query.lte('date', end_date.split('T')[0]); // Extract date part
    }

    const { data: tableData, error } = await query.order('date', { ascending: false });

    if (error) {
      console.log('⚠️ Attendance table query failed:', error.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      const allRecords = await kv.getByPrefix('attendance:');
      let filteredRecords = allRecords;

      if (employee_number) {
        filteredRecords = filteredRecords.filter(r => r.employee_number === employee_number);
      }
      if (start_date) {
        const startDateOnly = start_date.split('T')[0];
        filteredRecords = filteredRecords.filter(r => r.date >= startDateOnly);
      }
      if (end_date) {
        const endDateOnly = end_date.split('T')[0];
        filteredRecords = filteredRecords.filter(r => r.date <= endDateOnly);
      }

      filteredRecords.sort((a, b) => {
        const dateA = a.date || '';
        const dateB = b.date || '';
        return dateB.localeCompare(dateA);
      });

      console.log(`✅ Found ${filteredRecords.length} attendance record(s) from KV store`);

      return c.json({
        success: true,
        data: filteredRecords
      });
    }

    console.log(`✅ Found ${tableData?.length || 0} attendance record(s) from table`);

    return c.json({
      success: true,
      data: tableData || []
    });
  } catch (error: any) {
    console.error('❌ Error in get attendance records:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Create attendance record (check-in/check-out)
 */
app.post("/make-server-df988758/attendance/record", async (c) => {
  try {
    const recordData = await c.req.json();

    console.log('📝 Creating attendance record:', recordData);

    // Try to insert into Supabase table first
    const { data: tableData, error: tableError } = await supabase
      .from('attendance_records')
      .insert({
        ...recordData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (tableError) {
      console.log('⚠️ Table insert failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      const id = `${recordData.employee_number}_${recordData.date}_${Date.now()}`;
      const kvRecord = {
        id,
        ...recordData,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      await kv.set(`attendance:${id}`, kvRecord);

      console.log('✅ Attendance record created in KV store');

      return c.json({ success: true, data: kvRecord });
    }

    console.log('✅ Attendance record created in table');

    return c.json({ success: true, data: tableData });
  } catch (error: any) {
    console.error('❌ Error in create attendance record:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Update attendance record
 */
app.put("/make-server-df988758/attendance/record/:id", async (c) => {
  try {
    const id = c.req.param('id');
    const updateData = await c.req.json();

    console.log('📝 Updating attendance record:', id);

    // Try table first
    const { data: tableData, error: tableError } = await supabase
      .from('attendance_records')
      .update({
        ...updateData,
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (tableError) {
      console.log('⚠️ Table update failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      const existing = await kv.get(`attendance:${id}`);
      
      if (!existing) {
        return c.json({ success: false, error: 'Attendance record not found' }, 404);
      }

      const updated = {
        ...existing,
        ...updateData,
        updated_at: new Date().toISOString()
      };

      await kv.set(`attendance:${id}`, updated);

      console.log('✅ Attendance record updated in KV store');

      return c.json({ success: true, data: updated });
    }

    console.log('✅ Attendance record updated in table');

    return c.json({ success: true, data: tableData });
  } catch (error: any) {
    console.error('❌ Error in update attendance record:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Delete attendance record
 */
app.delete("/make-server-df988758/attendance/record/:id", async (c) => {
  try {
    const id = c.req.param('id');

    console.log('📝 Deleting attendance record:', id);

    // Try table first
    const { error: tableError } = await supabase
      .from('attendance_records')
      .delete()
      .eq('id', id);

    if (tableError) {
      console.log('⚠️ Table delete failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      await kv.del(`attendance:${id}`);

      console.log('✅ Attendance record deleted from KV store');

      return c.json({ success: true });
    }

    console.log('✅ Attendance record deleted from table');

    return c.json({ success: true });
  } catch (error: any) {
    console.error('❌ Error in delete attendance record:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

// ============================================
// TIME CORRECTION REQUEST ENDPOINTS
// ============================================

/**
 * Get time correction requests for a specific admin's team
 */
app.get("/make-server-df988758/time-corrections/admin/:admin_number", async (c) => {
  try {
    const admin_number = c.req.param('admin_number');

    console.log('🔧 Fetching time correction requests for admin:', admin_number);

    // First, get the admin's department
    const { data: adminData, error: adminError } = await supabase
      .from('admins')
      .select('department')
      .eq('admin_number', admin_number)
      .single();

    if (adminError || !adminData) {
      console.log('⚠️ Admin not found, trying alternative column admin_id');
      
      // Try with admin_id instead
      const { data: adminData2, error: adminError2 } = await supabase
        .from('admins')
        .select('department')
        .eq('admin_id', admin_number)
        .single();

      if (adminError2 || !adminData2) {
        console.error('❌ Admin not found:', adminError2);
        
        // Fallback to KV store
        const allRequests = await kv.getByPrefix('time-correction:');
        console.log(`✅ Returning all ${allRequests.length} time correction request(s) from KV store`);
        
        return c.json({
          success: true,
          data: allRequests.sort((a, b) => {
            const dateA = a.created_at || '';
            const dateB = b.created_at || '';
            return dateB.localeCompare(dateA);
          })
        });
      }
    }

    const adminDepartment = adminData?.department || '';
    console.log('   Admin department:', adminDepartment);

    // Try to get from Supabase table
    const { data: tableData, error: tableError } = await supabase
      .from('time_correction_requests')
      .select('*')
      .eq('admin_team', adminDepartment)
      .order('created_at', { ascending: false });

    if (tableError) {
      console.log('⚠️ Table query failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      const allRequests = await kv.getByPrefix('time-correction:');
      
      // Filter by admin department if we have it
      const filteredRequests = adminDepartment 
        ? allRequests.filter(r => r.admin_team === adminDepartment)
        : allRequests;

      console.log(`✅ Found ${filteredRequests.length} time correction request(s) from KV store`);

      return c.json({
        success: true,
        data: filteredRequests.sort((a, b) => {
          const dateA = a.created_at || '';
          const dateB = b.created_at || '';
          return dateB.localeCompare(dateA);
        })
      });
    }

    console.log(`✅ Found ${tableData?.length || 0} time correction request(s) from table`);

    return c.json({
      success: true,
      data: tableData || []
    });
  } catch (error: any) {
    console.error('❌ Error in get time correction requests:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Get all time correction requests (for super admin)
 */
app.get("/make-server-df988758/time-corrections", async (c) => {
  try {
    const employee_number = c.req.query('employee_number');
    const status = c.req.query('status');

    console.log('🔧 Fetching time correction requests with filters:', { employee_number, status });

    // Try to get from Supabase table
    let query = supabase.from('time_correction_requests').select('*');

    if (employee_number) {
      query = query.eq('employee_number', employee_number);
    }
    if (status) {
      query = query.eq('status', status);
    }

    const { data: tableData, error: tableError } = await query.order('created_at', { ascending: false });

    if (tableError) {
      console.log('⚠️ Table query failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      let allRequests = await kv.getByPrefix('time-correction:');

      if (employee_number) {
        allRequests = allRequests.filter(r => r.employee_number === employee_number);
      }
      if (status) {
        allRequests = allRequests.filter(r => r.status === status);
      }

      allRequests.sort((a, b) => {
        const dateA = a.created_at || '';
        const dateB = b.created_at || '';
        return dateB.localeCompare(dateA);
      });

      console.log(`✅ Found ${allRequests.length} time correction request(s) from KV store`);

      return c.json({
        success: true,
        data: allRequests
      });
    }

    console.log(`✅ Found ${tableData?.length || 0} time correction request(s) from table`);

    return c.json({
      success: true,
      data: tableData || []
    });
  } catch (error: any) {
    console.error('❌ Error in get time correction requests:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Create a new time correction request
 */
app.post("/make-server-df988758/time-corrections/create", async (c) => {
  try {
    const requestData = await c.req.json();

    console.log('🔧 Creating time correction request:', requestData);

    // Try to insert into Supabase table first
    const { data: tableData, error: tableError } = await supabase
      .from('time_correction_requests')
      .insert({
        ...requestData,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .select()
      .single();

    if (tableError) {
      console.log('⚠️ Table insert failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      const id = `${requestData.employee_number}_${requestData.date}_${Date.now()}`;
      const kvRecord = {
        id,
        ...requestData,
        status: 'pending',
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      await kv.set(`time-correction:${id}`, kvRecord);

      console.log('✅ Time correction request created in KV store');

      return c.json({ success: true, data: kvRecord });
    }

    console.log('✅ Time correction request created in table');

    return c.json({ success: true, data: tableData });
  } catch (error: any) {
    console.error('❌ Error in create time correction request:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Update time correction request status
 */
app.put("/make-server-df988758/time-corrections/:id/status", async (c) => {
  try {
    const id = c.req.param('id');
    const { status, reviewed_by, corrected_time } = await c.req.json();

    console.log('🔧 Updating time correction request status:', id);
    console.log('   New status:', status);
    console.log('   Reviewed by:', reviewed_by);

    // Try table first
    const { data: tableData, error: tableError } = await supabase
      .from('time_correction_requests')
      .update({
        status,
        reviewed_by,
        corrected_time,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      })
      .eq('id', id)
      .select()
      .single();

    if (tableError) {
      console.log('⚠️ Table update failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      const existing = await kv.get(`time-correction:${id}`);
      
      if (!existing) {
        return c.json({ success: false, error: 'Time correction request not found' }, 404);
      }

      const updated = {
        ...existing,
        status,
        reviewed_by,
        corrected_time,
        reviewed_at: new Date().toISOString(),
        updated_at: new Date().toISOString()
      };

      await kv.set(`time-correction:${id}`, updated);

      console.log('✅ Time correction request updated in KV store');

      return c.json({ success: true, data: updated });
    }

    console.log('✅ Time correction request updated in table');

    return c.json({ success: true, data: tableData });
  } catch (error: any) {
    console.error('❌ Error in update time correction status:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Delete a time correction request
 */
app.delete("/make-server-df988758/time-corrections/:id", async (c) => {
  try {
    const id = c.req.param('id');

    console.log('🔧 Deleting time correction request:', id);

    // Try table first
    const { error: tableError } = await supabase
      .from('time_correction_requests')
      .delete()
      .eq('id', id);

    if (tableError) {
      console.log('⚠️ Table delete failed:', tableError.message);
      console.log('   Falling back to KV store...');
      
      // Fallback to KV store
      await kv.del(`time-correction:${id}`);

      console.log('✅ Time correction request deleted from KV store');

      return c.json({ success: true });
    }

    console.log('✅ Time correction request deleted from table');

    return c.json({ success: true });
  } catch (error: any) {
    console.error('❌ Error in delete time correction request:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 * GEOFENCE CONFIGURATION ENDPOINTS
 * ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
 */

/**
 * Get current geofence configuration
 */
app.get("/make-server-df988758/geofence", async (c) => {
  try {
    console.log('🗺️ Fetching geofence configuration...');

    const { data, error } = await supabase
      .from('geofence_config')
      .select('*')
      .single();

    if (error) {
      if (error.code === 'PGRST116') {
        // No data found
        console.log('ℹ️ No geofence configuration found');
        return c.json({ success: true, data: null });
      }
      
      console.error('❌ Error fetching geofence config:', error);
      return c.json({ success: false, error: error.message }, 500);
    }

    console.log('✅ Geofence configuration fetched successfully');
    console.log('   - Center:', data.center_latitude, data.center_longitude);
    console.log('   - Radius:', data.radius_meters, 'meters');
    console.log('   - Enabled:', data.enabled);

    return c.json({ success: true, data });
  } catch (error: any) {
    console.error('❌ Error in get geofence config:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Save/Update geofence configuration
 */
app.post("/make-server-df988758/geofence/config", async (c) => {
  try {
    const configData = await c.req.json();
    
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('💾 SAVING GEOFENCE CONFIGURATION');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('📊 Config Data:');
    console.log('   - Center Latitude:', configData.center_latitude);
    console.log('   - Center Longitude:', configData.center_longitude);
    console.log('   - Radius:', configData.radius_meters, 'meters');
    console.log('   - Enabled:', configData.enabled);
    console.log('   - Location Name:', configData.location_name);

    // Check if config already exists
    const { data: existing, error: fetchError } = await supabase
      .from('geofence_config')
      .select('id')
      .single();

    let result;
    
    if (existing) {
      // Update existing config
      console.log('🔄 Updating existing geofence config...');
      
      const { data, error } = await supabase
        .from('geofence_config')
        .update(configData)
        .eq('id', existing.id)
        .select()
        .single();

      if (error) {
        console.error('❌ Error updating geofence config:', error);
        
        // Check if it's a constraint violation error
        if (error.code === '23514' && error.message && error.message.includes('geofence_config_radius_meters_check')) {
          return c.json({ 
            success: false, 
            error: `Database constraint error: The geofence_config table has a check constraint that's preventing this radius value. Please run this SQL in Supabase to fix it:\n\nALTER TABLE geofence_config DROP CONSTRAINT IF EXISTS geofence_config_radius_meters_check;\nALTER TABLE geofence_config ADD CONSTRAINT geofence_config_radius_meters_check CHECK (radius_meters >= 1 AND radius_meters <= 10000);\n\nOriginal error: ${error.message}`,
            errorCode: error.code
          }, 500);
        }
        
        return c.json({ success: false, error: error.message }, 500);
      }

      result = data;
      console.log('✅ Geofence config updated successfully!');
    } else {
      // Insert new config
      console.log('➕ Creating new geofence config...');
      
      const { data, error } = await supabase
        .from('geofence_config')
        .insert([configData])
        .select()
        .single();

      if (error) {
        console.error('❌ Error creating geofence config:', error);
        
        // Check if it's a constraint violation error
        if (error.code === '23514' && error.message && error.message.includes('geofence_config_radius_meters_check')) {
          return c.json({ 
            success: false, 
            error: `Database constraint error: The geofence_config table has a check constraint that's preventing this radius value. Please run this SQL in Supabase to fix it:\n\nALTER TABLE geofence_config DROP CONSTRAINT IF EXISTS geofence_config_radius_meters_check;\nALTER TABLE geofence_config ADD CONSTRAINT geofence_config_radius_meters_check CHECK (radius_meters >= 1 AND radius_meters <= 10000);\n\nOriginal error: ${error.message}`,
            errorCode: error.code
          }, 500);
        }
        
        return c.json({ success: false, error: error.message }, 500);
      }

      result = data;
      console.log('✅ Geofence config created successfully!');
    }

    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('✅ SAVE COMPLETE!');
    console.log('   - Record ID:', result.id);
    console.log('   - Center:', result.center_latitude, result.center_longitude);
    console.log('   - Radius:', result.radius_meters, 'meters');
    console.log('   - Enabled:', result.enabled);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    return c.json({ success: true, data: result });
  } catch (error: any) {
    console.error('❌ Error in save geofence config:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Validate location against geofence
 */
app.post("/make-server-df988758/geofence/validate", async (c) => {
  try {
    const { latitude, longitude } = await c.req.json();
    
    console.log('🧭 Validating location against geofence...');
    console.log('   - User Location:', latitude, longitude);

    // Get current geofence config
    const { data: config, error } = await supabase
      .from('geofence_config')
      .select('*')
      .single();

    if (error || !config) {
      console.log('⚠️ No geofence configuration found - allowing access');
      return c.json({ 
        success: true, 
        allowed: true, 
        reason: 'No geofence configured',
        distance: null 
      });
    }

    if (!config.enabled) {
      console.log('ℹ️ Geofence disabled - allowing access');
      return c.json({ 
        success: true, 
        allowed: true, 
        reason: 'Geofence disabled',
        distance: null 
      });
    }

    // Calculate distance using Haversine formula
    const R = 6371000; // Earth's radius in meters
    const lat1 = config.center_latitude * Math.PI / 180;
    const lat2 = latitude * Math.PI / 180;
    const deltaLat = (latitude - config.center_latitude) * Math.PI / 180;
    const deltaLon = (longitude - config.center_longitude) * Math.PI / 180;

    const a = Math.sin(deltaLat/2) * Math.sin(deltaLat/2) +
              Math.cos(lat1) * Math.cos(lat2) *
              Math.sin(deltaLon/2) * Math.sin(deltaLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;

    const allowed = distance <= config.radius_meters;

    console.log('📍 Validation Result:');
    console.log('   - Distance from center:', Math.round(distance), 'meters');
    console.log('   - Allowed radius:', config.radius_meters, 'meters');
    console.log('   - Access:', allowed ? '✅ ALLOWED' : '❌ DENIED');

    return c.json({ 
      success: true, 
      allowed,
      distance: Math.round(distance),
      radius: config.radius_meters,
      reason: allowed ? 'Within allowed area' : 'Outside allowed area'
    });
  } catch (error: any) {
    console.error('❌ Error in validate geofence:', error);
    return c.json({ success: false, error: error.message }, 500);
  }
});

/**
 * Geocode search using Google Maps API
 */
app.post("/make-server-df988758/geofence/geocode", async (c) => {
  try {
    const { query } = await c.req.json();
    
    console.log('🔍 Geocoding search query:', query);

    const googleMapsApiKey = Deno.env.get('GOOGLE_MAPS_API_KEY');
    
    if (!googleMapsApiKey) {
      console.error('❌ Google Maps API key not configured');
      return c.json({ 
        success: false, 
        error: 'Google Maps API key not configured',
        data: [] 
      });
    }

    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(query)}&key=${googleMapsApiKey}`;
    
    const response = await fetch(url);
    const result = await response.json();

    if (result.status !== 'OK') {
      console.warn('⚠️ Geocoding API returned status:', result.status);
      return c.json({ 
        success: false, 
        error: result.status,
        data: [] 
      });
    }

    const locations = result.results.map((r: any) => ({
      lat: r.geometry.location.lat,
      lon: r.geometry.location.lng,
      display_name: r.formatted_address
    }));

    console.log('✅ Found', locations.length, 'location(s)');

    return c.json({ success: true, data: locations });
  } catch (error: any) {
    console.error('❌ Error in geocode search:', error);
    return c.json({ success: false, error: error.message, data: [] }, 500);
  }
});

Deno.serve(app.fetch);