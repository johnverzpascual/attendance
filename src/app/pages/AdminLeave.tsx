import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Calendar, AlertCircle, FileText, Clock, RefreshCw, Eye, X, Upload, Paperclip, Download, Trash2, ArrowRight, Info, Send, Database } from 'lucide-react';
import { toast } from 'sonner';
import { isSupabaseConfigured, supabase } from '../../lib/supabaseClient';
import { StatusBadge } from '../components/StatusBadge';
import { projectId, publicAnonKey } from '../../../utils/supabase/info';
import { leaveRequestApi } from '../../services/apiService';
import { AdminLeaveDbSetupAlert } from '../components/AdminLeaveDbSetupAlert';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-df988758`;

interface LeaveRequest {
  id: string;
  employeeId?: string;
  adminId?: string;
  employeeName: string;
  leaveType: string;
  startDate: string;
  endDate: string;
  reason: string;
  attachmentUrl?: string;
  attachmentFilename?: string;
  status: 'pending' | 'approved' | 'rejected';
  submittedDate: string;
  createdAt: string;
  reviewedAt?: string;
  reviewedBy?: string;
}

export function AdminLeave() {
  const [leaveBalance, setLeaveBalance] = useState<number>(12);
  const [previousBalance, setPreviousBalance] = useState<number>(12);
  const [balanceJustUpdated, setBalanceJustUpdated] = useState(false);
  const [formData, setFormData] = useState({
    leaveType: 'sick',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploadingFile, setIsUploadingFile] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [leaveRequests, setLeaveRequests] = useState<LeaveRequest[]>([]);
  const [isLoadingRequests, setIsLoadingRequests] = useState(false);
  const [isRefreshingBalance, setIsRefreshingBalance] = useState(false);
  const [selectedRequest, setSelectedRequest] = useState<LeaveRequest | null>(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [isCancelling, setIsCancelling] = useState(false);
  const [showDatabaseSetupAlert, setShowDatabaseSetupAlert] = useState(false);
  const [isDatabaseConfigured, setIsDatabaseConfigured] = useState<boolean | null>(null);
  const [isCheckingDatabase, setIsCheckingDatabase] = useState(true);

  // Get admin data from localStorage
  const getAdminData = () => {
    try {
      const profileData = localStorage.getItem('mnemosyne_admin_profile');
      const sessionData = localStorage.getItem('adminSession');
      
      if (profileData) {
        return JSON.parse(profileData);
      } else if (sessionData) {
        return JSON.parse(sessionData);
      }
      return null;
    } catch (error) {
      console.error('Error loading admin data:', error);
      return null;
    }
  };

  const adminData = getAdminData();
  const adminNumber = adminData?.admin_number || adminData?.adminNumber;
  const adminName = adminData?.full_name || adminData?.username || 'Admin';
  const department = adminData?.department || 'Department';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Validate file size (max 10MB)
      if (file.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setSelectedFile(file);
      toast.success(`File selected: ${file.name}`);
    }
  };

  const uploadFile = async (): Promise<string | null> => {
    if (!selectedFile || !adminNumber) return null;

    setIsUploadingFile(true);
    try {
      // Upload directly to Supabase Storage
      const fileExt = selectedFile.name.split('.').pop();
      const fileName = `${adminNumber}_${Date.now()}.${fileExt}`;
      const filePath = `leave-attachments/${fileName}`;

      const { data, error } = await supabase.storage
        .from('attachments')
        .upload(filePath, selectedFile, {
          cacheControl: '3600',
          upsert: false
        });

      if (error) {
        console.error('❌ File upload failed:', error);
        toast.error(`File upload failed: ${error.message}`);
        return null;
      }

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('attachments')
        .getPublicUrl(filePath);

      console.log('✅ File uploaded:', publicUrl);
      return publicUrl;
    } catch (error) {
      console.error('❌ Error uploading file:', error);
      toast.error('Failed to upload file');
      return null;
    } finally {
      setIsUploadingFile(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!adminNumber || !adminName) {
      toast.error('Please log in to submit leave requests');
      return;
    }

    // CRITICAL: Check if database is configured before allowing submission
    if (isDatabaseConfigured === false) {
      toast.error('Database setup required! Please run the SQL migration first.', {
        duration: 8000,
        action: {
          label: 'View Setup Guide',
          onClick: () => setShowDatabaseSetupAlert(true)
        }
      });
      setShowDatabaseSetupAlert(true);
      return;
    }

    // Calculate requested days
    const startDate = new Date(formData.startDate);
    const endDate = new Date(formData.endDate);
    const requestedDays = calculateDuration(formData.startDate, formData.endDate);

    // Validate dates
    if (endDate < startDate) {
      toast.error('End date must be after start date');
      return;
    }

    // Check if requested days exceed available balance
    const paidDays = Math.min(requestedDays, leaveBalance);
    const unpaidDays = Math.max(0, requestedDays - leaveBalance);

    // Warn about unpaid leave days
    if (unpaidDays > 0) {
      const confirmed = window.confirm(
        `⚠️ UNPAID LEAVE WARNING\n\n` +
        `You have ${leaveBalance} paid leave day(s) remaining.\n` +
        `You are requesting ${requestedDays} day(s) total.\n\n` +
        `Breakdown:\n` +
        `✅ Paid Leave: ${paidDays} day(s)\n` +
        `❌ Unpaid Leave (Absent): ${unpaidDays} day(s)\n\n` +
        `The ${unpaidDays} unpaid day(s) will be marked as ABSENT and will not be compensated.\n\n` +
        `Do you want to continue?`
      );
      if (!confirmed) return;
    }

    // Warn if using all remaining paid balance
    if (paidDays === leaveBalance && leaveBalance > 0) {
      const confirmed = window.confirm(
        `You are using all ${paidDays} day(s) of your remaining paid leave balance. ` +
        `After approval, you will have 0 paid days remaining. Continue?`
      );
      if (!confirmed) return;
    }
    
    setIsSubmitting(true);

    // Prepare payload (defined here so it's accessible in catch block)
    let payload: any = null;

    if (isSupabaseConfigured) {
      try {
        // Upload file first if there is one
        let attachmentUrl = null;
        if (selectedFile) {
          toast.info('Uploading attachment...');
          attachmentUrl = await uploadFile();
          if (attachmentUrl) {
            toast.success('Attachment uploaded successfully');
          }
        }

        payload = {
          admin_number: adminNumber,
          full_name: adminName,
          leave_type: formData.leaveType,
          start_date: formData.startDate,
          end_date: formData.endDate,
          reason: formData.reason,
          attachment_url: attachmentUrl,
          attachment_filename: selectedFile?.name || null
        };

        // Validate payload before sending
        if (!payload.admin_number || !payload.leave_type || !payload.start_date || !payload.end_date || !payload.reason) {
          console.error('❌ Invalid payload - missing required fields:', payload);
          toast.error('Form data is incomplete. Please fill all required fields.');
          setIsSubmitting(false);
          return;
        }

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📤 SUBMITTING ADMIN LEAVE REQUEST');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Admin:', { admin_number: adminNumber, name: adminName, department });
        console.log('Leave Request Payload:', payload);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        const response = await fetch(`${API_BASE_URL}/leave-requests/create`, {
          method: 'POST',
          headers: {
            'Authorization': `Bearer ${publicAnonKey}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(payload),
        });

        const result = await response.json();

        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('📥 LEAVE REQUEST RESPONSE');
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.log('Response Status:', response.status, response.statusText);
        console.log('Full Result Object:', result);
        console.log('Result Type:', typeof result);
        console.log('Success:', result?.success);
        console.log('Data:', result?.data);
        console.log('Error:', result?.error);
        console.log('Details:', result?.details);
        console.log('Hint:', result?.hint);
        console.log('Code:', result?.code);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        if (result.success) {
          toast.success('Leave request submitted successfully! Super Admin will review it.');
          console.log('✅ Leave request saved with ID:', result.data?.id);
          
          // Reset form
          setFormData({
            leaveType: 'sick',
            startDate: '',
            endDate: '',
            reason: '',
          });
          setSelectedFile(null);
          
          // Reload leave requests and balance
          await loadLeaveRequests();
          await loadLeaveBalance();
        } else {
          const errorMsg = result.error || 'Failed to create leave request';
          console.error('❌ Leave request failed:', errorMsg);
          
          // Check for specific error types
          if (errorMsg.includes('employee_number') && errorMsg.includes('not-null')) {
            console.error('🔴 DATABASE SETUP REQUIRED: employee_number column must allow NULL values for admin leave requests');
            toast.error('Database setup required! Click to view instructions.', {
              duration: 10000,
              action: {
                label: 'Setup Guide',
                onClick: () => setShowDatabaseSetupAlert(true)
              }
            });
            setShowDatabaseSetupAlert(true);
          } else if (errorMsg.includes('attachment_url') || errorMsg.includes('column')) {
            toast.error('Database missing attachment_url column! Please run the migration (Database Setup - Step 5).');
          } else if (errorMsg.includes('admin_number') && !errorMsg.includes('not-null')) {
            toast.error('Database missing admin_number column! Please run the migration (Database Setup - Step 5).');
          } else {
            toast.error(`Failed to submit: ${errorMsg}`);
          }
          
          throw new Error(errorMsg);
        }
      } catch (error: any) {
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.error('❌ ERROR SUBMITTING ADMIN LEAVE REQUEST');
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        console.error('Error Type:', typeof error);
        console.error('Error Object:', error);
        console.error('Error Message:', error?.message);
        console.error('Error Name:', error?.name);
        console.error('Error Stack:', error?.stack);
        console.error('Admin attempting to submit:', adminNumber);
        console.error('Payload sent:', payload);
        console.error('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

        // Show detailed error message to user
        const errorMessage = error?.message || 'Unknown error occurred';
        toast.error(`Failed to submit leave request: ${errorMessage}`);
      }
    } else {
      // Mock mode
      console.log('📝 Mock mode: Leave request not saved to database');
      toast.success('Leave request submitted successfully! (mock mode)');
      setFormData({
        leaveType: 'sick',
        startDate: '',
        endDate: '',
        reason: '',
      });
      setSelectedFile(null);
    }

    setIsSubmitting(false);
  };

  // Load leave requests on mount
  useEffect(() => {
    if (adminNumber) {
      loadLeaveRequests();
      loadLeaveBalance();
      checkDatabaseConfiguration();
      
      // Auto-refresh balance every 30 seconds
      const balanceRefreshInterval = setInterval(() => {
        loadLeaveBalance();
      }, 30000);
      
      return () => clearInterval(balanceRefreshInterval);
    }
  }, [adminNumber]);

  // Check if database is properly configured for admin leave requests
  const checkDatabaseConfiguration = async () => {
    if (!isSupabaseConfigured || !adminNumber) return;

    try {
      console.log('🔍 Checking database configuration for admin leave requests...');
      
      // Simply set as true - we'll detect issues when submitting
      setIsDatabaseConfigured(true);
      console.log('✅ Database configuration check skipped - will validate on submission');
    } catch (error) {
      console.log('ℹ️ Database configuration check skipped:', error);
      setIsDatabaseConfigured(true);
    } finally {
      setIsCheckingDatabase(false);
    }
  };

  // Load admin's leave balance
  const fetchLeaveBalance = async (adminNumber: string) => {
    if (!adminNumber) {
      console.error('❌ Cannot fetch leave balance: No admin number provided');
      setLeaveBalance(12); // Default
      return;
    }
    
    setIsRefreshingBalance(true);
    
    try {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('💰 FETCHING ADMIN LEAVE BALANCE');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Admin Number:', adminNumber);
      console.log('API URL:', `${API_BASE_URL}/leave-balance?admin_number=${adminNumber}`);
      
      const response = await fetch(`${API_BASE_URL}/leave-balance?admin_number=${adminNumber}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('Response status:', response.status);
      console.log('Response ok:', response.ok);

      if (!response.ok) {
        const errorText = await response.text();
        console.error('❌ Response not OK:', errorText);
        throw new Error(`Failed to fetch leave balance: ${response.status} ${errorText}`);
      }

      const result = await response.json();
      console.log('📦 Response data:', result);
      
      if (result.success) {
        const currentBalance = result.data || 12;
        
        console.log('📊 Balance Details:');
        console.log('   - Current Balance:', currentBalance);
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
        
        // Check if balance changed
        if (currentBalance !== leaveBalance) {
          console.log('🔄 Balance changed from', leaveBalance, 'to', currentBalance);
          setPreviousBalance(leaveBalance);
          setBalanceJustUpdated(true);
          
          setTimeout(() => {
            setBalanceJustUpdated(false);
          }, 3000);
        }
        
        setLeaveBalance(currentBalance);
      } else {
        console.warn('⚠️ Success=false, using default balance:', result.error || result.message);
        // Use default balance
        setLeaveBalance(12);
      }
    } catch (error: any) {
      console.error('❌ Error fetching leave balance:', error);
      console.error('Error details:', error.message, error.stack);
      // Use default balance on error
      setLeaveBalance(12);
      
      // Show a toast notification for debugging
      toast.error(`Failed to fetch leave balance: ${error.message}`, {
        duration: 5000
      });
    } finally {
      setIsRefreshingBalance(false);
    }
  };

  const loadLeaveBalance = async () => {
    if (!adminNumber || !isSupabaseConfigured) return;
    await fetchLeaveBalance(adminNumber);
  };

  // Load admin's leave requests
  const loadLeaveRequests = async () => {
    if (!adminNumber || !isSupabaseConfigured) return;
    
    setIsLoadingRequests(true);
    
    try {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📋 FETCHING ADMIN LEAVE REQUESTS');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Admin Number:', adminNumber);
      
      const response = await fetch(`${API_BASE_URL}/leave-requests?admin_number=${adminNumber}`, {
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
        },
      });

      if (!response.ok) {
        throw new Error('Failed to fetch leave requests');
      }

      const result = await response.json();
      
      console.log('📥 Response:', result);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      
      if (result.success) {
        // Map the data to match our interface
        const mappedRequests = (result.data || []).map((lr: any) => ({
          id: lr.id,
          adminId: lr.admin_number,
          employeeName: lr.full_name || lr.employee_name || adminName,
          leaveType: lr.leave_type,
          startDate: lr.start_date,
          endDate: lr.end_date,
          reason: lr.reason,
          attachmentUrl: lr.attachment_url,
          attachmentFilename: lr.attachment_filename,
          status: lr.status,
          submittedDate: lr.created_at,
          createdAt: lr.created_at,
          reviewedAt: lr.reviewed_at,
          reviewedBy: lr.reviewed_by,
        }));
        
        setLeaveRequests(mappedRequests);
        console.log('✅ Loaded', mappedRequests.length, 'leave request(s)');
      } else {
        setLeaveRequests([]);
      }
    } catch (error) {
      console.error('❌ Error loading leave requests:', error);
      setLeaveRequests([]);
    } finally {
      setIsLoadingRequests(false);
    }
  };

  const handleCancelRequest = async (requestId: string) => {
    if (!confirm('Are you sure you want to cancel this leave request?')) {
      return;
    }

    setIsCancelling(true);
    
    try {
      const { error } = await supabase
        .from('leave_requests')
        .delete()
        .eq('id', requestId);

      if (error) {
        throw error;
      }

      toast.success('Leave request cancelled successfully');
      await loadLeaveRequests();
      
      if (showDetailsModal && selectedRequest?.id === requestId) {
        setShowDetailsModal(false);
        setSelectedRequest(null);
      }
    } catch (error) {
      console.error('❌ Error cancelling leave request:', error);
      toast.error('Failed to cancel leave request');
    } finally {
      setIsCancelling(false);
    }
  };

  // Calculate leave duration in days
  const calculateDuration = (startDate: string, endDate: string) => {
    const start = new Date(startDate);
    const end = new Date(endDate);
    const diffTime = Math.abs(end.getTime() - start.getTime());
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)) + 1;
    return diffDays;
  };

  return (
    <div className="space-y-6">
      {/* CRITICAL: Database Setup Alert Banner */}
      {isDatabaseConfigured === false && (
        <div className="bg-gradient-to-r from-red-600 to-red-700 text-white p-6 rounded-2xl shadow-2xl border-4 border-red-800 animate-pulse">
          <div className="flex items-start gap-4">
            <div className="bg-white/20 rounded-full p-3 flex-shrink-0">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
            <div className="flex-1">
              <h3 className="text-2xl font-bold mb-2">⚠️ Database Setup Required!</h3>
              <p className="text-white/90 mb-4 leading-relaxed">
                The database is not configured to allow Team Leader Admins to submit leave requests. 
                You need to run a simple SQL migration to enable this feature.
              </p>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setShowDatabaseSetupAlert(true)}
                  className="flex items-center gap-2 px-6 py-3 bg-white hover:bg-gray-100 text-red-700 rounded-xl font-bold transition-all shadow-lg hover:shadow-xl"
                >
                  <Database className="w-5 h-5" />
                  View Setup Instructions
                </button>
                <button
                  onClick={() => {
                    setIsDatabaseConfigured(null);
                    toast.info('Banner hidden temporarily. It will reappear after page refresh if the issue persists.');
                  }}
                  className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-xl font-semibold transition-all border-2 border-white/30"
                >
                  Hide for Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Header with Balance Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Page Title */}
        <div className="lg:col-span-2">
          <h1 className="text-4xl font-bold text-[#1F2937] mb-2">My Leave Requests</h1>
          <p className="text-[#6B7280]">Submit and track your leave requests to Super Admin</p>
          <div className="mt-4 flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg inline-flex">
            <Info className="w-4 h-4 text-blue-600" />
            <p className="text-sm text-blue-900">
              <strong>{adminName}</strong> ({adminNumber}) • Team Leader of <strong>{department}</strong>
            </p>
          </div>
        </div>

        {/* Leave Balance Card */}
        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200">
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-blue-700 rounded-xl flex items-center justify-center">
                  <Calendar className="w-6 h-6 text-white" />
                </div>
                <div>
                  <p className="text-sm text-blue-900 font-semibold">Leave Balance</p>
                  <p className="text-xs text-blue-700">Annual paid days</p>
                </div>
              </div>
              <button
                onClick={loadLeaveBalance}
                disabled={isRefreshingBalance}
                className="p-2 bg-white hover:bg-blue-100 rounded-lg transition-colors disabled:opacity-50"
                title="Refresh balance"
              >
                <RefreshCw className={`w-4 h-4 text-blue-600 ${isRefreshingBalance ? 'animate-spin' : ''}`} />
              </button>
            </div>
            
            <div className="relative">
              <div className={`transition-all duration-500 ${balanceJustUpdated ? 'scale-110' : 'scale-100'}`}>
                <p className="text-5xl font-bold text-blue-900">
                  {leaveBalance}
                  <span className="text-2xl text-blue-700 font-normal ml-2">/ 12</span>
                </p>
                <p className="text-sm text-blue-700 mt-1">days remaining</p>
              </div>
              
              {balanceJustUpdated && (
                <div className="absolute -top-2 -right-2 bg-green-500 text-white text-xs font-bold px-2 py-1 rounded-full animate-bounce">
                  Updated!
                </div>
              )}
            </div>

            {/* Balance bar */}
            <div className="mt-4 bg-blue-200 rounded-full h-3 overflow-hidden">
              <div
                className="bg-gradient-to-r from-blue-600 to-blue-500 h-full rounded-full transition-all duration-700"
                style={{ width: `${(leaveBalance / 12) * 100}%` }}
              />
            </div>
          </div>
        </Card>
      </div>

      {/* Submit Leave Request Form */}
      <Card>
        <div className="p-6">
          <div className="flex items-center gap-3 mb-6">
            <div className="w-10 h-10 bg-gradient-to-br from-[#0B3060] to-[#1a4a8a] rounded-xl flex items-center justify-center">
              <Send className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-2xl font-bold text-[#1F2937]">Submit New Leave Request</h2>
              <p className="text-sm text-[#6B7280]">Fill out the form below to request time off</p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Leave Type */}
              <div>
                <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                  Leave Type <span className="text-red-500">*</span>
                </label>
                <select
                  value={formData.leaveType}
                  onChange={(e) => setFormData({ ...formData, leaveType: e.target.value })}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#0B3060] focus:outline-none transition-colors bg-white"
                  required
                >
                  <option value="sick">Sick Leave</option>
                  <option value="vacation">Vacation Leave</option>
                  <option value="emergency">Emergency Leave</option>
                  <option value="personal">Personal Leave</option>
                  <option value="maternity">Maternity Leave</option>
                  <option value="paternity">Paternity Leave</option>
                  <option value="other">Other</option>
                </select>
              </div>

              {/* Duration Display */}
              <div>
                <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                  Duration
                </label>
                <div className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl bg-gray-50 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-[#6B7280]" />
                  <span className="text-[#1F2937] font-medium">
                    {formData.startDate && formData.endDate
                      ? `${calculateDuration(formData.startDate, formData.endDate)} day${calculateDuration(formData.startDate, formData.endDate) > 1 ? 's' : ''}`
                      : 'Select dates'}
                  </span>
                </div>
              </div>

              {/* Start Date */}
              <div>
                <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                  Start Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  min={new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#0B3060] focus:outline-none transition-colors"
                  required
                />
              </div>

              {/* End Date */}
              <div>
                <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                  End Date <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  value={formData.endDate}
                  onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                  min={formData.startDate || new Date().toISOString().split('T')[0]}
                  className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#0B3060] focus:outline-none transition-colors"
                  required
                />
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                Reason for Leave <span className="text-red-500">*</span>
              </label>
              <textarea
                value={formData.reason}
                onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
                rows={4}
                placeholder="Please provide a detailed reason for your leave request..."
                className="w-full px-4 py-3 border-2 border-gray-200 rounded-xl focus:border-[#0B3060] focus:outline-none transition-colors resize-none"
                required
              />
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-sm font-semibold text-[#1F2937] mb-2">
                Supporting Document (Optional)
              </label>
              <div className="space-y-3">
                {!selectedFile ? (
                  <label className="flex flex-col items-center justify-center gap-2 px-4 py-8 border-2 border-dashed border-gray-300 rounded-xl hover:border-[#0B3060] hover:bg-blue-50 cursor-pointer transition-all">
                    <Upload className="w-8 h-8 text-[#6B7280]" />
                    <div className="text-center">
                      <p className="text-sm font-medium text-[#1F2937]">Click to upload a file</p>
                      <p className="text-xs text-[#6B7280] mt-1">PDF, DOC, DOCX, JPG, PNG (Max 10MB)</p>
                    </div>
                    <input
                      type="file"
                      onChange={handleFileChange}
                      accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                      className="hidden"
                    />
                  </label>
                ) : (
                  <div className="flex items-center justify-between p-4 bg-blue-50 border-2 border-blue-200 rounded-xl">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center">
                        <Paperclip className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1F2937]">{selectedFile.name}</p>
                        <p className="text-xs text-[#6B7280]">
                          {(selectedFile.size / 1024 / 1024).toFixed(2)} MB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedFile(null)}
                      className="p-2 bg-red-100 hover:bg-red-200 text-red-600 rounded-lg transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="flex justify-end gap-3 pt-4 border-t">
              <button
                type="button"
                onClick={() => {
                  setFormData({
                    leaveType: 'sick',
                    startDate: '',
                    endDate: '',
                    reason: '',
                  });
                  setSelectedFile(null);
                }}
                className="px-6 py-3 border-2 border-gray-300 text-[#6B7280] rounded-xl hover:bg-gray-50 transition-all font-semibold"
              >
                Clear Form
              </button>
              <button
                type="submit"
                disabled={isSubmitting || isUploadingFile}
                className="flex items-center gap-2 px-8 py-3 bg-gradient-to-r from-[#0B3060] to-[#1a4a8a] hover:from-[#1a4a8a] hover:to-[#0B3060] text-white rounded-xl transition-all shadow-lg hover:shadow-xl disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
              >
                {isSubmitting ? (
                  <>
                    <RefreshCw className="w-5 h-5 animate-spin" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Send className="w-5 h-5" />
                    Submit Request
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      </Card>

      {/* Leave Request History */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-[#1F2937] mb-1">Leave Request History</h2>
            <p className="text-sm text-[#6B7280]">View and track all your submitted leave requests</p>
          </div>
          <button
            onClick={loadLeaveRequests}
            disabled={isLoadingRequests}
            className="flex items-center gap-2 px-4 py-2 bg-white border-2 border-[#0B3060] text-[#0B3060] font-semibold rounded-lg hover:bg-[#0B3060] hover:text-white transition-all disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoadingRequests ? 'animate-spin' : ''}`} />
            Refresh
          </button>
        </div>

        <Card>
          {isLoadingRequests ? (
            <div className="flex flex-col items-center justify-center py-20">
              <div className="w-16 h-16 border-4 border-[#0B3060] border-t-transparent rounded-full animate-spin mb-4"></div>
              <p className="text-[#6B7280] font-medium">Loading leave requests...</p>
            </div>
          ) : leaveRequests.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 px-4">
              <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mb-6">
                <FileText className="w-12 h-12 text-gray-400" />
              </div>
              <h3 className="text-2xl font-bold text-[#1F2937] mb-3">No Leave Requests Yet</h3>
              <p className="text-gray-500 text-center max-w-md mb-6">
                You haven't submitted any leave requests. Use the form above to submit your first request.
              </p>
              <div className="flex items-center gap-2 px-4 py-2 bg-blue-50 border border-blue-200 rounded-lg">
                <Info className="w-4 h-4 text-blue-600" />
                <p className="text-sm text-blue-900">All your requests will appear here once submitted</p>
              </div>
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {leaveRequests.map((request) => (
                <div
                  key={request.id}
                  className="p-6 hover:bg-gray-50 transition-colors cursor-pointer"
                  onClick={() => {
                    setSelectedRequest(request);
                    setShowDetailsModal(true);
                  }}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-3 mb-3">
                        <div className="w-12 h-12 bg-gradient-to-br from-[#0B3060] to-[#1a4a8a] rounded-xl flex items-center justify-center">
                          <FileText className="w-6 h-6 text-white" />
                        </div>
                        <div>
                          <h3 className="text-lg font-bold text-[#1F2937]">{request.leaveType}</h3>
                          <p className="text-sm text-[#6B7280]">
                            Submitted on {new Date(request.submittedDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                              year: 'numeric'
                            })}
                          </p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                        <div>
                          <p className="text-xs text-[#6B7280] font-medium mb-1">Start Date</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {new Date(request.startDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#6B7280] font-medium mb-1">End Date</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {new Date(request.endDate).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric'
                            })}
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#6B7280] font-medium mb-1">Duration</p>
                          <p className="text-sm font-semibold text-[#1F2937]">
                            {calculateDuration(request.startDate, request.endDate)} day(s)
                          </p>
                        </div>
                        <div>
                          <p className="text-xs text-[#6B7280] font-medium mb-1">Status</p>
                          <StatusBadge status={request.status} size="sm" />
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedRequest(request);
                        setShowDetailsModal(true);
                      }}
                      className="p-2 bg-blue-50 hover:bg-blue-100 text-[#0B3060] rounded-lg transition-colors"
                    >
                      <Eye className="w-5 h-5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedRequest && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4" onClick={() => setShowDetailsModal(false)}>
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl max-h-[90vh] overflow-y-auto" onClick={(e) => e.stopPropagation()}>
            {/* Header */}
            <div className="bg-gradient-to-r from-[#0B3060] to-[#1a4a8a] px-6 py-5 flex items-center justify-between rounded-t-2xl">
              <div className="flex items-center gap-3">
                <FileText className="w-6 h-6 text-[#F7B34C]" />
                <h2 className="text-xl font-bold text-white">Leave Request Details</h2>
              </div>
              <button
                onClick={() => setShowDetailsModal(false)}
                className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6">
              {/* Status Banner */}
              <div className={`p-4 rounded-xl border-2 ${
                selectedRequest.status === 'approved' ? 'bg-green-50 border-green-200' :
                selectedRequest.status === 'rejected' ? 'bg-red-50 border-red-200' :
                'bg-yellow-50 border-yellow-200'
              }`}>
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-semibold text-gray-700 mb-1">Request Status</p>
                    <StatusBadge status={selectedRequest.status} size="lg" />
                  </div>
                  {selectedRequest.reviewedBy && (
                    <div className="text-right">
                      <p className="text-xs text-gray-600">Reviewed by</p>
                      <p className="text-sm font-semibold text-gray-900">{selectedRequest.reviewedBy}</p>
                      {selectedRequest.reviewedAt && (
                        <p className="text-xs text-gray-500">
                          {new Date(selectedRequest.reviewedAt).toLocaleDateString()}
                        </p>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* Leave Details */}
              <div>
                <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-3">Leave Details</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="bg-blue-50 border border-blue-100 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <FileText className="w-4 h-4 text-blue-600" />
                      <p className="text-xs font-medium text-blue-900 uppercase">Leave Type</p>
                    </div>
                    <p className="text-sm font-semibold text-blue-900">{selectedRequest.leaveType}</p>
                  </div>

                  <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Clock className="w-4 h-4 text-green-600" />
                      <p className="text-xs font-medium text-green-900 uppercase">Duration</p>
                    </div>
                    <p className="text-sm font-semibold text-green-900">
                      {calculateDuration(selectedRequest.startDate, selectedRequest.endDate)} day(s)
                    </p>
                  </div>

                  <div className="bg-purple-50 border border-purple-100 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-purple-600" />
                      <p className="text-xs font-medium text-purple-900 uppercase">Start Date</p>
                    </div>
                    <p className="text-sm font-semibold text-purple-900">
                      {new Date(selectedRequest.startDate).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>

                  <div className="bg-orange-50 border border-orange-100 rounded-lg p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Calendar className="w-4 h-4 text-orange-600" />
                      <p className="text-xs font-medium text-orange-900 uppercase">End Date</p>
                    </div>
                    <p className="text-sm font-semibold text-orange-900">
                      {new Date(selectedRequest.endDate).toLocaleDateString('en-US', {
                        weekday: 'short',
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                      })}
                    </p>
                  </div>
                </div>
              </div>

              {/* Reason */}
              <div>
                <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-3">Reason for Leave</h3>
                <div className="bg-gray-50 border border-gray-200 rounded-lg p-4">
                  <p className="text-sm text-[#1F2937] leading-relaxed">{selectedRequest.reason}</p>
                </div>
              </div>

              {/* Attachment */}
              {selectedRequest.attachmentUrl && (
                <div>
                  <h3 className="text-sm font-semibold text-[#6B7280] uppercase tracking-wider mb-3">Supporting Document</h3>
                  <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="bg-blue-600 rounded-lg p-3">
                          <Paperclip className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <p className="text-sm font-semibold text-blue-900">
                            {selectedRequest.attachmentFilename || 'Document.pdf'}
                          </p>
                          <p className="text-xs text-blue-700">Attachment provided</p>
                        </div>
                      </div>
                      <a
                        href={selectedRequest.attachmentUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium transition-colors"
                      >
                        <Download className="w-4 h-4" />
                        View
                      </a>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Actions Footer */}
            <div className="bg-gray-50 px-6 py-4 flex items-center justify-between gap-3 rounded-b-2xl border-t">
              <button
                onClick={() => setShowDetailsModal(false)}
                className="px-4 py-2 bg-white border border-gray-300 text-gray-700 rounded-lg text-sm font-medium hover:bg-gray-50 transition-colors"
              >
                Close
              </button>
              {selectedRequest.status === 'pending' && (
                <button
                  onClick={() => handleCancelRequest(selectedRequest.id)}
                  disabled={isCancelling}
                  className="flex items-center gap-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm font-medium transition-colors disabled:opacity-50"
                >
                  {isCancelling ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      Cancelling...
                    </>
                  ) : (
                    <>
                      <Trash2 className="w-4 h-4" />
                      Cancel Request
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Database Setup Alert */}
      {showDatabaseSetupAlert && (
        <AdminLeaveDbSetupAlert
          onClose={() => setShowDatabaseSetupAlert(false)}
        />
      )}
    </div>
  );
}