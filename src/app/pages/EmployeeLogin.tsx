import React, { useState } from 'react';
import { useNavigate } from 'react-router';
import { Users, Eye, EyeOff, UserCircle, Key, AlertCircle, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { AuthLayout } from '../components/AuthLayout';
import { FormInput } from '../components/FormInput';
import { Button } from '../components/ui/button';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-df988758`;

export function EmployeeLogin() {
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Validation
    if (!username.trim() || !password.trim()) {
      setError('Please enter both username and password');
      return;
    }

    setIsLoading(true);

    try {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔐 EMPLOYEE LOGIN ATTEMPT');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Username:', username);

      if (!isSupabaseConfigured) {
        // Mock login for development
        console.log('⚠️  Using mock login (Supabase not configured)');
        
        // Simulate API delay
        await new Promise(resolve => setTimeout(resolve, 1000));
        
        // For demo purposes, accept any username that looks like an employee ID
        if (username.toUpperCase().startsWith('EMP')) {
          console.log('✅ Mock login successful');
          
          // Store user session in localStorage
          const mockEmployee = {
            employee_number: username.toUpperCase(),
            full_name: 'Demo Employee',
            email: `${username.toLowerCase()}@mnemosyne.com`,
            position: 'Employee',
            team: 'General'
          };
          
          localStorage.setItem('employeeSession', JSON.stringify(mockEmployee));
          toast.success('Login successful!');
          navigate('/employee');
        } else {
          setError('Invalid username format. Username should be your Employee ID (e.g., EMP001)');
        }
        return;
      }

      // Real login with database
      const response = await fetch(`${API_BASE_URL}/employees/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${publicAnonKey}`,
        },
        body: JSON.stringify({
          username: username.trim(),
          password: password.trim(),
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        console.log('ℹ️  Login attempt failed:', result.error);
        setError(result.error || 'Invalid username or password');
        toast.error('Login failed');
        return;
      }

      console.log('✅ Login successful');
      console.log('Employee:', result.data.full_name);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // Clear ALL old profile data from previous users to prevent contamination
      console.log('🧹 Clearing old profile data...');
      localStorage.removeItem('mnemosyne_employee_profile');
      localStorage.removeItem('mnemosyne_admin_profile');
      localStorage.removeItem('mnemosyne_super_admin_profile');
      localStorage.removeItem('adminSession');
      localStorage.removeItem('superAdminSession');

      // Store user session
      localStorage.setItem('employeeSession', JSON.stringify(result.data));
      console.log('✅ Fresh employee session stored');
      
      toast.success(`Welcome back, ${result.data.full_name}!`);
      navigate('/employee');

    } catch (error) {
      console.error('❌ Unexpected error during login:', error);
      setError('An unexpected error occurred. Please try again.');
      toast.error('Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Employee Portal"
      subtitle="Sign in to access your dashboard"
      icon={Users}
    >
      {/* Error Alert */}
      {error && (
        <div className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Login Form */}
      <form onSubmit={handleLogin} className="space-y-5">
        <FormInput
          label="Username (Employee ID)"
          icon={UserCircle}
          type="text"
          value={username}
          onChange={(e) => setUsername(e.target.value)}
          placeholder="EMP001"
          disabled={isLoading}
          helperText="Enter your Employee ID (e.g., EMP001, EMP002)"
          autoComplete="username"
        />

        <FormInput
          label="Password"
          icon={Key}
          type={showPassword ? 'text' : 'password'}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="••••••••"
          disabled={isLoading}
          autoComplete="current-password"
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

        {/* Remember Me & Forgot Password */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-2 cursor-pointer">
            <input
              type="checkbox"
              className="w-4 h-4 rounded border-gray-300 text-primary focus:ring-primary"
            />
            <span className="text-sm text-muted-foreground">Remember me</span>
          </label>
          <button
            type="button"
            className="text-sm text-primary hover:underline font-medium"
            onClick={() => toast.info('Please contact your administrator for password reset')}
          >
            Forgot password?
          </button>
        </div>

        {/* Login Button */}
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
              <UserCircle className="w-5 h-5" />
              Sign In
            </>
          )}
        </Button>
      </form>

      {/* Additional Info */}
      <div className="mt-6 pt-6 border-t border-gray-200">
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-medium text-blue-900">
              First time logging in?
            </p>
            <p className="text-xs text-blue-800 mt-1">
              Your username is your Employee ID. Contact your team leader to get your login credentials.
            </p>
          </div>
        </div>
      </div>
    </AuthLayout>
  );
}