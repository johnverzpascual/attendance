import React from 'react';
import { Card } from '../components/Card';
import { StatusBadge } from '../components/StatusBadge';
import { attendanceRecords, currentEmployee } from '../../data/mockData';
import { Calendar, RefreshCw, AlertCircle, ChevronDown, X, Download } from 'lucide-react';
import { useState, useEffect, useCallback, useMemo } from 'react';
import { attendanceApi, scheduleApi } from '../../services/apiService';
import { isSupabaseConfigured } from '../../lib/supabaseClient';
import { useEmployeeSession } from '../hooks/useEmployeeSession';
import { toast } from 'sonner';
import { exportEmployeeAttendanceToCSV } from '../utils/exportUtils';

// Date range filter presets
type DateRangePreset = 'today' | 'yesterday' | 'this_week' | 'last_week' | 'this_month' | 'last_month' | 'last_30_days' | 'last_90_days' | 'custom';

export function EmployeeAttendance() {
  const { employee, isLoading: isLoadingSession } = useEmployeeSession();
  const [attendanceData, setAttendanceData] = useState<any[]>([]);
  const [scheduleData, setScheduleData] = useState<Map<string, any>>(new Map());
  const [isLoading, setIsLoading] = useState(false);
  
  // Date range filter states
  const [dateRangePreset, setDateRangePreset] = useState<DateRangePreset>('last_30_days');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showDateFilter, setShowDateFilter] = useState(false);

  // Load attendance records and schedules from database
  const loadAttendance = async () => {
    if (!employee || !isSupabaseConfigured) {
      console.log('⚠️ Skipping attendance load: employee or Supabase not configured');
      return;
    }

    setIsLoading(true);
    try {
      console.log('📥 Loading attendance for employee:', employee.employee_number);
      
      // Initialize scheduleMap outside the if block so it's accessible throughout
      const scheduleMap = new Map();
      
      // Load schedules for this employee
      const scheduleResult = await scheduleApi.getAll({
        employee_number: employee.employee_number
      });
      
      if (scheduleResult.success && scheduleResult.data) {
        scheduleResult.data.forEach((schedule: any) => {
          scheduleMap.set(schedule.schedule_date, schedule);
        });
        setScheduleData(scheduleMap);
        console.log(`✅ Loaded ${scheduleResult.data.length} schedule(s)`);
      }
      
      // Load attendance records
      const result = await attendanceApi.getRecords({
        employee_number: employee.employee_number
      });

      console.log('📊 Attendance API response:', result);

      if (result.success && result.data) {
        console.log('📊 Raw attendance data:', result.data);
        
        // Group attendance by date
        const attendanceByDate = new Map();
        
        result.data.forEach((record: any) => {
          const date = record.date || new Date(record.timestamp || record.created_at).toISOString().split('T')[0];
          
          if (!attendanceByDate.has(date)) {
            attendanceByDate.set(date, {
              id: record.id,
              date: date,
              checkIn: null,
              checkOut: null,
              checkInTime: null, // Store raw time for calculation
              checkOutTime: null, // Store raw time for calculation
              status: record.status || 'present',
            });
          }
          
          const entry = attendanceByDate.get(date);
          const recordType = record.type || record.action;
          
          if (recordType === 'IN' || record.time_in) {
            const timeIn = record.time_in || new Date(record.timestamp || record.created_at).toTimeString().split(' ')[0];
            entry.checkInTime = timeIn; // Store raw time
            entry.checkIn = record.time_in 
              ? new Date(`2000-01-01T${record.time_in}`).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })
              : new Date(record.timestamp || record.created_at).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                });
          }
          
          if (recordType === 'OUT' || record.time_out) {
            const timeOut = record.time_out || new Date(record.timestamp || record.created_at).toTimeString().split(' ')[0];
            entry.checkOutTime = timeOut; // Store raw time
            entry.checkOut = record.time_out
              ? new Date(`2000-01-01T${record.time_out}`).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                })
              : new Date(record.timestamp || record.created_at).toLocaleTimeString('en-US', {
                  hour: 'numeric',
                  minute: '2-digit',
                  hour12: true
                });
          }
          
          if (recordType === 'PAID_LEAVE') {
            // Handle PAID_LEAVE records - show as full day with 8 hours
            entry.checkIn = '08:00 AM';
            entry.checkOut = '05:00 PM';
            entry.checkInTime = '08:00:00';
            entry.checkOutTime = '17:00:00';
            entry.status = 'paid_leave';
            entry.isPaidLeave = true;
            
            console.log('💼 [EmployeeAttendance] Processing PAID_LEAVE record:', {
              date: date,
              leave_request_id: record.leave_request_id
            });
          }
          
          if (recordType === 'ABSENT') {
            // Handle ABSENT records (unpaid leave) - show as absent with 0 hours
            entry.checkIn = '--';
            entry.checkOut = '--';
            entry.checkInTime = null;
            entry.checkOutTime = null;
            entry.status = 'absent';
            entry.isAbsent = true;
            
            console.log('❌ [EmployeeAttendance] Processing ABSENT record:', {
              date: date,
              leave_request_id: record.leave_request_id
            });
          }
          
          // Update status if provided
          if (record.status) {
            entry.status = record.status;
          }
        });

        // Calculate status based on hours worked
        const calculateStatus = (checkInTime: string | null, checkOutTime: string | null): string => {
          if (!checkInTime || !checkOutTime) {
            return 'present'; // Default if missing times
          }

          try {
            // Parse times (format: HH:MM:SS or HH:MM)
            const [inHours, inMinutes] = checkInTime.split(':').map(Number);
            const [outHours, outMinutes] = checkOutTime.split(':').map(Number);

            // Calculate total minutes worked
            const checkInMinutes = inHours * 60 + inMinutes;
            const checkOutMinutes = outHours * 60 + outMinutes;
            
            let totalMinutes = checkOutMinutes - checkInMinutes;
            
            // Handle overnight shifts
            if (totalMinutes < 0) {
              totalMinutes += 24 * 60;
            }

            // Convert to hours
            const hoursWorked = totalMinutes / 60;

            // Determine status based on hours worked
            if (hoursWorked < 8) {
              return 'early-out';
            } else if (hoursWorked >= 8 && hoursWorked <= 8.25) { // Allow 15 min grace period for "on time"
              return 'on-time';
            } else {
              return 'overtime';
            }
          } catch (error) {
            console.error('Error calculating hours worked:', error);
            return 'present';
          }
        };

        // Convert to array and filter out records without work schedules
        const myRecords = Array.from(attendanceByDate.values())
          .map((record: any) => {
            // Don't recalculate status if it's already paid_leave or absent
            if (record.status === 'paid_leave' || record.status === 'absent') {
              return record;
            }
            
            // Calculate status based on time worked
            if (record.checkInTime && record.checkOutTime) {
              record.status = calculateStatus(record.checkInTime, record.checkOutTime);
            }
            return record;
          })
          .filter((record: any) => {
            const schedule = scheduleMap.get(record.date);
            // Show paid leave and absent records regardless of schedule
            if (record.status === 'paid_leave' || record.status === 'absent') {
              return true;
            }
            // Only show records with actual work schedules (exclude no schedule and day off)
            if (!schedule) {
              return record.checkIn !== null; // Show if there's actual attendance
            }
            return !schedule.is_day_off; // Exclude day off records
          })
          .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());

        setAttendanceData(myRecords);
        console.log(`✅ Loaded ${myRecords.length} attendance record(s) (filtered)`);
      } else {
        console.warn('⚠️ Attendance API returned no data or was unsuccessful:', result);
        setAttendanceData([]);
      }
    } catch (error: any) {
      console.error('❌ Error loading attendance:', error);
      const errorMessage = error?.message || 'Failed to load attendance records';
      toast.error(errorMessage, {
        description: 'Check console for details'
      });
      setAttendanceData([]);
    } finally {
      setIsLoading(false);
    }
  };

  // Load on mount
  useEffect(() => {
    loadAttendance();
  }, [employee]);

  // Get date range based on preset
  const getDateRange = useCallback((): { startDate: Date; endDate: Date } => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const endDate = new Date(today);
    let startDate = new Date(today);

    switch (dateRangePreset) {
      case 'today':
        break;
      
      case 'yesterday':
        startDate.setDate(today.getDate() - 1);
        endDate.setDate(today.getDate() - 1);
        break;
      
      case 'this_week':
        const dayOfWeek = today.getDay();
        startDate.setDate(today.getDate() - dayOfWeek);
        break;
      
      case 'last_week':
        const lastWeekStart = new Date(today);
        lastWeekStart.setDate(today.getDate() - today.getDay() - 7);
        const lastWeekEnd = new Date(lastWeekStart);
        lastWeekEnd.setDate(lastWeekStart.getDate() + 6);
        startDate = lastWeekStart;
        endDate.setTime(lastWeekEnd.getTime());
        break;
      
      case 'this_month':
        startDate = new Date(today.getFullYear(), today.getMonth(), 1);
        break;
      
      case 'last_month':
        const lastMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
        const lastMonthEnd = new Date(today.getFullYear(), today.getMonth(), 0);
        startDate = lastMonthStart;
        endDate.setTime(lastMonthEnd.getTime());
        break;
      
      case 'last_30_days':
        startDate.setDate(today.getDate() - 30);
        break;
      
      case 'last_90_days':
        startDate.setDate(today.getDate() - 90);
        break;
      
      case 'custom':
        if (customStartDate && customEndDate) {
          startDate = new Date(customStartDate);
          endDate.setTime(new Date(customEndDate).getTime());
        } else {
          startDate.setDate(today.getDate() - 30);
        }
        break;
      
      default:
        startDate.setDate(today.getDate() - 30);
    }

    return { startDate, endDate };
  }, [dateRangePreset, customStartDate, customEndDate]);

  // Get label for current date range
  const getDateRangeLabel = useCallback((): string => {
    const { startDate, endDate } = getDateRange();
    
    if (dateRangePreset === 'today') return 'Today';
    if (dateRangePreset === 'yesterday') return 'Yesterday';
    if (dateRangePreset === 'this_week') return 'This Week';
    if (dateRangePreset === 'last_week') return 'Last Week';
    if (dateRangePreset === 'this_month') return 'This Month';
    if (dateRangePreset === 'last_month') return 'Last Month';
    if (dateRangePreset === 'last_30_days') return 'Last 30 Days';
    if (dateRangePreset === 'last_90_days') return 'Last 90 Days';
    
    if (dateRangePreset === 'custom') {
      return `${startDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })} - ${endDate.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}`;
    }
    
    return 'Select Range';
  }, [dateRangePreset, getDateRange]);

  // Apply date filter
  const handleApplyDateFilter = () => {
    if (dateRangePreset === 'custom' && (!customStartDate || !customEndDate)) {
      toast.error('Please select both start and end dates');
      return;
    }
    setShowDateFilter(false);
    toast.success(`Filtered to: ${getDateRangeLabel()}`);
  };

  // Clear date filter
  const handleClearDateFilter = () => {
    setDateRangePreset('last_30_days');
    setCustomStartDate('');
    setCustomEndDate('');
    setShowDateFilter(false);
    toast.info('Date filter cleared');
  };

  // Export attendance records
  const handleExportAll = () => {
    try {
      exportEmployeeAttendanceToCSV(
        attendanceData,
        employee?.full_name || 'Employee'
      );
      toast.success('Attendance records exported successfully');
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error(error.message || 'Failed to export records');
    }
  };

  const handleExportFiltered = () => {
    try {
      const { startDate, endDate } = getDateRange();
      exportEmployeeAttendanceToCSV(
        filteredAttendanceData,
        employee?.full_name || 'Employee',
        { startDate, endDate }
      );
      toast.success(`Exported ${filteredAttendanceData.length} records`);
    } catch (error: any) {
      console.error('Export error:', error);
      toast.error(error.message || 'Failed to export records');
    }
  };

  // Filter attendance data based on date range
  const filteredAttendanceData = useMemo(() => {
    const { startDate, endDate } = getDateRange();
    console.log('🔍 [EmployeeAttendance] Filtering with date range:', {
      preset: dateRangePreset,
      startDate: startDate.toLocaleDateString(),
      endDate: endDate.toLocaleDateString(),
      totalRecords: attendanceData.length
    });
    
    const filtered = attendanceData.filter((record) => {
      const recordDate = new Date(record.date);
      recordDate.setHours(0, 0, 0, 0);
      return recordDate >= startDate && recordDate <= endDate;
    });
    
    console.log(`✅ [EmployeeAttendance] Filtered to ${filtered.length} records`);
    return filtered;
  }, [attendanceData, dateRangePreset, customStartDate, customEndDate, getDateRange]);

  if (isLoadingSession || !employee) {
    return (
      <div className="flex items-center justify-center h-64">
        <p className="text-[#6B7280]">Loading...</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold text-[#1F2937]">My Attendance History</h1>
      </div>

      {!isSupabaseConfigured && (
        <div className="mb-6 bg-yellow-50 border border-yellow-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 flex-shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-medium text-yellow-900">Demo Mode</p>
            <p className="text-xs text-yellow-700 mt-1">
              Connect to Supabase to view your real attendance records
            </p>
          </div>
        </div>
      )}

      {/* Date Range Filter */}
      <div className="mb-6 relative">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setShowDateFilter(!showDateFilter)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
          >
            <Calendar className="w-4 h-4 text-[#0B3060]" />
            <span className="text-sm font-medium text-[#1F2937]">{getDateRangeLabel()}</span>
            <ChevronDown className={`w-4 h-4 text-[#6B7280] transition-transform ${showDateFilter ? 'rotate-180' : ''}`} />
          </button>
          
          {dateRangePreset !== 'last_30_days' && (
            <button
              onClick={handleClearDateFilter}
              className="flex items-center gap-1.5 px-3 py-2 text-sm text-[#6B7280] hover:text-[#1F2937] hover:bg-gray-50 rounded-lg transition-colors"
            >
              <X className="w-4 h-4" />
              Clear Filter
            </button>
          )}
          
          <div className="ml-auto text-sm text-[#6B7280]">
            Showing <span className="font-semibold text-[#0B3060]">{filteredAttendanceData.length}</span> records
          </div>
        </div>

        {/* Date Filter Dropdown */}
        {showDateFilter && (
          <div className="absolute top-full left-0 mt-2 w-96 bg-white rounded-lg shadow-lg border border-gray-200 z-50">
            <div className="p-4 space-y-4">
              <div>
                <p className="text-sm font-semibold text-[#1F2937] mb-3">Quick Select</p>
                <div className="grid grid-cols-2 gap-2">
                  {[
                    { value: 'today', label: 'Today' },
                    { value: 'yesterday', label: 'Yesterday' },
                    { value: 'this_week', label: 'This Week' },
                    { value: 'last_week', label: 'Last Week' },
                    { value: 'this_month', label: 'This Month' },
                    { value: 'last_month', label: 'Last Month' },
                    { value: 'last_30_days', label: 'Last 30 Days' },
                    { value: 'last_90_days', label: 'Last 90 Days' },
                  ].map((preset) => (
                    <button
                      key={preset.value}
                      onClick={() => setDateRangePreset(preset.value as DateRangePreset)}
                      className={`px-3 py-2 text-sm rounded-lg transition-colors ${
                        dateRangePreset === preset.value
                          ? 'bg-[#0B3060] text-white'
                          : 'bg-gray-100 text-[#1F2937] hover:bg-gray-200'
                      }`}
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="border-t border-gray-200 pt-4">
                <p className="text-sm font-semibold text-[#1F2937] mb-3">Custom Range</p>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs text-[#6B7280] mb-1">Start Date</label>
                    <input
                      type="date"
                      value={customStartDate}
                      onChange={(e) => {
                        setCustomStartDate(e.target.value);
                        setDateRangePreset('custom');
                      }}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0B3060] focus:border-transparent"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#6B7280] mb-1">End Date</label>
                    <input
                      type="date"
                      value={customEndDate}
                      onChange={(e) => {
                        setCustomEndDate(e.target.value);
                        setDateRangePreset('custom');
                      }}
                      min={customStartDate}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-[#0B3060] focus:border-transparent"
                    />
                  </div>
                </div>
              </div>

              <div className="flex gap-2 pt-4 border-t border-gray-200">
                <button
                  onClick={() => setShowDateFilter(false)}
                  className="flex-1 px-4 py-2 text-sm font-medium text-[#6B7280] bg-gray-100 rounded-lg hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleApplyDateFilter}
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-[#0B3060] rounded-lg hover:bg-[#1a4a8a] transition-colors"
                >
                  Apply Filter
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      <Card>
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <p className="text-[#6B7280]">Loading attendance records...</p>
          </div>
        ) : attendanceData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Check Out
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      {/* Sync Button */}
                      {isSupabaseConfigured && (
                        <button
                          onClick={loadAttendance}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-2 py-1 bg-transparent text-[#152a47] text-xs font-medium hover:bg-gray-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Sync attendance data"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                          Sync
                        </button>
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredAttendanceData.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#6B7280]" />
                        <span className="text-sm font-medium text-[#1F2937]">
                          {new Date(record.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#1F2937]">
                      {(record.status === 'PAID_LEAVE' || record.status === 'ABSENT') ? '-' : record.checkIn}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#1F2937]">
                      {(record.status === 'PAID_LEAVE' || record.status === 'ABSENT') ? '-' : (record.checkOut || '-')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={record.status} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center justify-center h-48">
            <p className="text-[#6B7280]">No attendance records found</p>
          </div>
        )}
      </Card>

      {/* Export Buttons */}
      <div className="mb-4 flex justify-end gap-3">
        <button
          onClick={handleExportAll}
          disabled={attendanceData.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-white border border-[#0B3060] text-[#0B3060] rounded-lg hover:bg-[#0B3060] hover:text-white transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          Export All Records
        </button>
        <button
          onClick={handleExportFiltered}
          disabled={filteredAttendanceData.length === 0}
          className="flex items-center gap-2 px-4 py-2 bg-[#0B3060] text-white rounded-lg hover:bg-[#1a4a8a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <Download className="w-4 h-4" />
          Export Filtered ({filteredAttendanceData.length})
        </button>
      </div>

      <Card>
        {isLoading ? (
          <div className="flex items-center justify-center h-48">
            <p className="text-[#6B7280]">Loading attendance records...</p>
          </div>
        ) : attendanceData.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Check In
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    Check Out
                  </th>
                  <th className="px-6 py-4 text-left text-xs font-medium text-[#6B7280] uppercase tracking-wider">
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      {/* Sync Button */}
                      {isSupabaseConfigured && (
                        <button
                          onClick={loadAttendance}
                          disabled={isLoading}
                          className="flex items-center gap-1.5 px-2 py-1 bg-transparent text-[#152a47] text-xs font-medium hover:bg-gray-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                          title="Sync attendance data"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                          Sync
                        </button>
                      )}
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-100">
                {filteredAttendanceData.map((record) => (
                  <tr key={record.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        <Calendar className="w-4 h-4 text-[#6B7280]" />
                        <span className="text-sm font-medium text-[#1F2937]">
                          {new Date(record.date).toLocaleDateString('en-US', {
                            weekday: 'short',
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric',
                          })}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#1F2937]">
                      {(record.status === 'PAID_LEAVE' || record.status === 'ABSENT') ? '-' : record.checkIn}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-[#1F2937]">
                      {(record.status === 'PAID_LEAVE' || record.status === 'ABSENT') ? '-' : (record.checkOut || '-')}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <StatusBadge status={record.status} size="sm" />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          <div className="flex items-center justify-center h-48">
            <p className="text-[#6B7280]">No attendance records found</p>
          </div>
        )}
      </Card>
    </div>
  );
}