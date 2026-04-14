import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Shield, Eye, EyeOff, Loader2, UserCircle, Key } from 'lucide-react';
import { toast } from 'sonner';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { AuthLayout } from '../components/AuthLayout';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/ui/button';

export function AdminLogin() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.username.trim() || !formData.password.trim()) {
      toast.error('Please enter both username and password');
      return;
    }

    setIsLoading(true);

    try {
      // Trim whitespace
      const username = formData.username.trim();
      const password = formData.password.trim();

      console.log('🔐 Login Attempt:', { username, passwordLength: password.length });

      if (!isSupabaseConfigured || !supabase) {
        toast.error('Database is not configured');
        setIsLoading(false);
        return;
      }

      // First, let's see ALL admins to debug
      const { data: allAdmins, error: allError } = await supabase
        .from('admins')
        .select('*');
      
      console.log('📊 All Admins in Database:', allAdmins);
      if (allAdmins) {
        console.log('Total admins found:', allAdmins.length);
        allAdmins.forEach(admin => {
          console.log(`- ${admin.username} | password: ${admin.password_hash} | status: ${admin.status}`);
        });
      }

      // Query database for admin by username
      console.log('🔍 Step 1: Searching by username field...');
      let admin = null;
      let fetchError = null;

      const { data: adminData, error: dbError } = await supabase
        .from('admins')
        .select('*')
        .eq('username', username)
        .maybeSingle();

      if (adminData) {
        console.log('✅ Found admin by username:', adminData.username);
        admin = adminData;
      } else {
        // Try searching by admin_number
        console.log('🔍 Step 2: Not found by username, trying admin_number...');
        const { data: adminByNumber, error: numberError } = await supabase
          .from('admins')
          .select('*')
          .eq('admin_number', username)
          .maybeSingle();

        if (adminByNumber) {
          console.log('✅ Found admin by admin_number:', adminByNumber.admin_number);
          admin = adminByNumber;
        } else {
          fetchError = numberError || dbError;
        }
      }

      if (dbError && !admin) {
        console.error('❌ Database error:', fetchError);
        toast.error('An error occurred. Please try again.');
        setIsLoading(false);
        return;
      }

      if (!admin) {
        console.log('ℹ️  Admin login attempt failed - no match found for:', username);
        toast.error('Invalid username or password');
        setIsLoading(false);
        return;
      }

      console.log('✅ Admin found:', admin.full_name);
      console.log('📋 Department:', admin.department);

      console.log('🔑 Password comparison:');
      console.log('  - Entered:', password);
      console.log('  - Stored:', admin.password_hash);
      console.log('  - Match:', admin.password_hash === password);

      // Verify password
      if (admin.password_hash !== password) {
        console.log('ℹ️  Admin login attempt failed - invalid password');
        toast.error('Invalid username or password');
        setIsLoading(false);
        return;
      }

      // Check if account is active
      if (admin.status !== 'active') {
        console.log('ℹ️  Admin login attempt failed - account inactive:', admin.status);
        toast.error('Your account is inactive. Please contact Super Admin.');
        setIsLoading(false);
        return;
      }

      // Success - store session and navigate
      console.log('✅ Login successful!');
      console.log('📦 Storing session data:', admin);
      
      // Clear ALL old profile data from previous users to prevent contamination
      console.log('🧹 Clearing old profile data...');
      localStorage.removeItem('mnemosyne_employee_profile');
      localStorage.removeItem('mnemosyne_admin_profile');
      localStorage.removeItem('mnemosyne_super_admin_profile');
      localStorage.removeItem('employeeSession');
      localStorage.removeItem('superAdminSession');
      
      // Store fresh session data for this admin
      localStorage.setItem('adminSession', JSON.stringify(admin));
      console.log('✅ Fresh admin session stored');
      
      toast.success(`Welcome back, ${admin.full_name}!`);
      
      // Navigate to admin dashboard
      setTimeout(() => {
        navigate('/admin');
      }, 100);

    } catch (error) {
      console.error('💥 Login error:', error);
      toast.error('An error occurred during login. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Admin Portal"
      subtitle="Sign in to manage your team"
      icon={Shield}
    >
      {/* Form */}
      <form onSubmit={handleSubmit} className="space-y-5">
        <FormInput
          label="Username"
          icon={UserCircle}
          type="text"
          value={formData.username}
          onChange={(e) => setFormData({ ...formData, username: e.target.value })}
          placeholder="Enter your username or admin ID"
          disabled={isLoading}
          helperText="Example: john.adm001 or ADM001"
          required
        />

        <FormInput
          label="Password"
          icon={Key}
          type={showPassword ? 'text' : 'password'}
          value={formData.password}
          onChange={(e) => setFormData({ ...formData, password: e.target.value })}
          placeholder="Enter your password"
          disabled={isLoading}
          required
          rightElement={
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
              disabled={isLoading}
            >
              {showPassword ? (
                <EyeOff className="w-5 h-5 text-muted-foreground" />
              ) : (
                <Eye className="w-5 h-5 text-muted-foreground" />
              )}
            </button>
          }
        />

        {/* Submit Button */}
        <Button
          type="submit"
          disabled={isLoading}
          className="w-full h-11"
          size="lg"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-5 h-5 animate-spin" />
              Signing in...
            </>
          ) : (
            <>
              <Shield className="w-5 h-5" />
              Sign In
            </>
          )}
        </Button>
      </form>

      {/* Footer Info */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <p className="text-xs text-center text-muted-foreground">
          Secure admin access to Mnemosyne Attendance System
        </p>
        <p className="text-xs text-center text-muted-foreground mt-1">
          Contact Super Admin if you forgot your credentials
        </p>
        
        {/* Debug Helper Links */}
        {isSupabaseConfigured && (
          <div className="mt-4 space-y-2">
            <Button
              onClick={() => navigate('/admin-credentials')}
              variant="secondary"
              className="w-full"
            >
              <Eye className="w-4 h-4" />
              View All Admin Credentials
            </Button>
            <Button
              onClick={() => navigate('/admin-initializer')}
              variant="outline"
              className="w-full"
            >
              🚀 Create New Admin Account
            </Button>
          </div>
        )}
      </div>
    </AuthLayout>
  );
}