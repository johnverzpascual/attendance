import React, { useState, useEffect } from 'react';
import { Card } from '../components/Card';
import { Calendar, Loader2, AlertCircle, Clock, RotateCw } from 'lucide-react';
import { useEmployeeSession } from '../hooks/useEmployeeSession';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-df988758`;

interface ScheduleData {
  employee_number: string;
  schedule_date: string;
  shift_start: string | null;
  shift_end: string | null;
  is_day_off: boolean;
  is_paid_leave: boolean;
  is_absent?: boolean; // Add support for absent days
  updated_at?: string;
}

// Helper function to format time
const formatTime = (time: string | null) => {
  if (!time) return '';
  
  // If time is already in HH:MM format
  if (/^\d{2}:\d{2}$/.test(time)) {
    const [hours, minutes] = time.split(':');
    const hour = parseInt(hours);
    const ampm = hour >= 12 ? 'PM' : 'AM';
    const displayHour = hour % 12 || 12;
    return `${displayHour.toString().padStart(2, '0')}:${minutes} ${ampm}`;
  }
  
  return time;
};

// Get day name from date
const getDayName = (dateStr: string) => {
  const date = new Date(dateStr + 'T00:00:00');
  return date.toLocaleDateString('en-US', { weekday: 'long' });
};

// Generate dates for the next 14 days
const generateDateRange = () => {
  const dates: string[] = [];
  const today = new Date();
  
  for (let i = 0; i < 14; i++) {
    const date = new Date(today);
    date.setDate(today.getDate() + i);
    const dateStr = date.toISOString().split('T')[0];
    dates.push(dateStr);
  }
  
  return dates;
};

export function EmployeeSchedule() {
  const { employee, isLoading: sessionLoading } = useEmployeeSession();
  const [schedules, setSchedules] = useState<ScheduleData[]>([]);
  const [attendanceRecords, setAttendanceRecords] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');
  const [autoUpdate, setAutoUpdate] = useState(false);

  useEffect(() => {
    if (employee) {
      fetchSchedule();
    }
  }, [employee]);

  // Auto-update interval
  useEffect(() => {
    if (autoUpdate && employee) {
      const interval = setInterval(() => {
        console.log('🔄 Auto-refreshing schedule...');
        fetchSchedule();
      }, 30000); // Refresh every 30 seconds

      return () => clearInterval(interval);
    }
  }, [autoUpdate, employee]);

  const fetchSchedule = async () => {
    if (!employee) return;

    setIsLoading(true);
    setError('');

    try {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('📅 FETCHING EMPLOYEE SCHEDULE & ATTENDANCE');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('Employee Number:', employee.employee_number);

      if (!isSupabaseConfigured) {
        console.log('⚠️  Using mock schedule (Supabase not configured)');
        
        // Generate mock schedule
        const mockSchedules = generateDateRange().map(date => ({
          employee_number: employee.employee_number,
          schedule_date: date,
          shift_start: getDayName(date) === 'Saturday' || getDayName(date) === 'Sunday' ? null : '08:00',
          shift_end: getDayName(date) === 'Saturday' || getDayName(date) === 'Sunday' ? null : '17:00',
          is_day_off: getDayName(date) === 'Saturday' || getDayName(date) === 'Sunday',
        }));
        
        setSchedules(mockSchedules);
        setAttendanceRecords([]);
        setIsLoading(false);
        return;
      }

      // Fetch from API
      const today = new Date();
      const endDate = new Date();
      endDate.setDate(today.getDate() + 14);
      
      const startDateStr = today.toISOString().split('T')[0];
      const endDateStr = endDate.toISOString().split('T')[0];

      // Fetch schedules
      const scheduleUrl = `${API_BASE_URL}/schedules?employee_number=${employee.employee_number}&start_date=${startDateStr}&end_date=${endDateStr}`;
      console.log('🌐 Fetching schedules from:', scheduleUrl);

      const scheduleResponse = await fetch(scheduleUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
      });

      // Fetch attendance records
      const attendanceUrl = `${API_BASE_URL}/attendance/records?employee_number=${employee.employee_number}&start_date=${startDateStr}&end_date=${endDateStr}`;
      console.log('🌐 Fetching attendance from:', attendanceUrl);

      const attendanceResponse = await fetch(attendanceUrl, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
      });

      console.log('📡 Schedule response status:', scheduleResponse.status);
      console.log('📡 Attendance response status:', attendanceResponse.status);

      const scheduleResult = await scheduleResponse.json();
      const attendanceResult = await attendanceResponse.json();

      if (!scheduleResponse.ok || !scheduleResult.success) {
        console.error('❌ Failed to fetch schedule:', scheduleResult.error);
        
        // If it's a 403 or auth error, show a specific message
        if (scheduleResponse.status === 403) {
          setError('Authentication failed. Please try logging out and logging back in.');
        } else {
          setError(scheduleResult.error || 'Failed to fetch schedule');
        }
        
        // Show empty schedule instead of error
        setSchedules([]);
        setAttendanceRecords([]);
        return;
      }

      console.log('✅ Schedule fetched:', scheduleResult.schedules.length, 'entries');
      
      if (attendanceResult.success) {
        console.log('✅ Attendance fetched:', attendanceResult.data.length, 'records');
        setAttendanceRecords(attendanceResult.data || []);
      } else {
        console.warn('⚠️  Failed to fetch attendance, continuing without it');
        setAttendanceRecords([]);
      }
      
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      // Only set schedules if admin has actually set them
      // Don't generate empty date ranges - only show what admin has configured
      if (scheduleResult.schedules.length === 0) {
        console.log('ℹ️  No schedules found - admin has not set schedule for this employee');
        setSchedules([]);
      } else {
        console.log('✅ Displaying', scheduleResult.schedules.length, 'schedule entries set by admin');
        setSchedules(scheduleResult.schedules);
      }

    } catch (error) {
      console.error('❌ Unexpected error fetching schedule:', error);
      
      // Check if it's a network error
      if (error instanceof TypeError && error.message.includes('fetch')) {
        setError('Network error: Unable to connect to the server. Please check your internet connection or try reconnecting to Supabase.');
      } else {
        setError('An unexpected error occurred while fetching schedule.');
      }
      
      // Show empty schedule when there's an error
      setSchedules([]);
      setAttendanceRecords([]);
    } finally {
      setIsLoading(false);
    }
  };

  if (sessionLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-8 h-8 text-[#0B3060] animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Calendar className="w-8 h-8 text-[#0B3060]" />
          <h1 className="text-3xl font-bold text-[#1F2937]">My Schedule</h1>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-red-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-sm text-red-800 font-semibold">Error Loading Schedule</p>
            <p className="text-xs text-red-700 mt-1">{error}</p>
            {error.includes('Network error') && (
              <button
                onClick={() => window.location.reload()}
                className="mt-3 px-3 py-1.5 bg-red-600 text-white text-xs font-medium rounded hover:bg-red-700 transition-colors"
              >
                Reload Page
              </button>
            )}
          </div>
        </div>
      )}

      {schedules.length === 0 && !isLoading && (
        <div className="bg-gradient-to-br from-blue-50 to-indigo-50 border-2 border-blue-200 rounded-xl p-8 flex flex-col items-center justify-center gap-4 text-center">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-md">
            <Calendar className="w-10 h-10 text-blue-500" />
          </div>
          <div>
            <p className="text-xl font-bold text-blue-900 mb-2">No Schedule Set Yet</p>
            <p className="text-sm text-blue-700 max-w-md">
              Your team leader hasn't created your work schedule yet. Please contact your admin or wait for them to set up your schedule.
            </p>
          </div>
          <div className="mt-4 px-6 py-3 bg-white border border-blue-300 rounded-lg shadow-sm">
            <p className="text-xs font-semibold text-blue-800 mb-1">💡 What does this mean?</p>
            <p className="text-xs text-blue-700">
              You won't have any attendance records until your admin sets your work schedule. Once set, you can start tracking your time in/out.
            </p>
          </div>
        </div>
      )}

      {schedules.length > 0 && (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left p-4 text-sm font-semibold text-[#1F2937]">Date</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1F2937]">Day</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1F2937]">Shift Schedule</th>
                  <th className="text-left p-4 text-sm font-semibold text-[#1F2937]">
                    <div className="flex items-center justify-between">
                      <span>Status</span>
                      {/* Sync Button */}
                      <button
                        onClick={fetchSchedule}
                        disabled={isLoading}
                        className="flex items-center gap-1.5 px-2 py-1 bg-transparent text-[#152a47] text-xs font-medium hover:bg-gray-50 rounded transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
                        title="Sync schedule data"
                      >
                        <RotateCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                        Sync
                      </button>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {schedules.map((schedule, index) => {
                  const dayName = getDayName(schedule.schedule_date);
                  const isToday = schedule.schedule_date === new Date().toISOString().split('T')[0];
                  const hasShift = schedule.shift_start && schedule.shift_end;
                  const isDayOff = schedule.is_day_off || !hasShift;
                  
                  // Check if this is a paid leave day (from schedule data directly)
                  const isPaidLeave = schedule.is_paid_leave === true;

                  // Also check if this date has a PAID_LEAVE attendance record (fallback)
                  const paidLeaveRecord = attendanceRecords.find((record: any) => {
                    const recordDate = record.timestamp?.split('T')[0];
                    return recordDate === schedule.schedule_date && 
                           (record.action === 'PAID_LEAVE' || record.type === 'PAID_LEAVE' || record.status === 'paid_leave');
                  });
                  
                  const showPaidLeave = isPaidLeave || paidLeaveRecord;

                  // Check if this is an absent day (from schedule data directly)
                  const isAbsent = schedule.is_absent === true;

                  // Also check if this date has an ABSENT attendance record (fallback)
                  const absentRecord = attendanceRecords.find((record: any) => {
                    const recordDate = record.timestamp?.split('T')[0];
                    return recordDate === schedule.schedule_date && 
                           (record.action === 'ABSENT' || record.type === 'ABSENT' || record.status === 'absent');
                  });
                  
                  const showAbsent = isAbsent || absentRecord;

                  return (
                    <tr 
                      key={index} 
                      className={`border-b border-gray-100 hover:bg-gray-50 ${isToday ? 'bg-blue-50' : ''}`}
                    >
                      <td className="p-4 text-sm text-[#1F2937]">
                        <div className="flex items-center gap-2">
                          {new Date(schedule.schedule_date + 'T00:00:00').toLocaleDateString('en-US', { 
                            month: 'short', 
                            day: 'numeric', 
                            year: 'numeric' 
                          })}
                          {isToday && (
                            <span className="px-2 py-0.5 bg-[#0B3060] text-white text-xs rounded-full font-medium">
                              Today
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-4 text-sm text-[#1F2937] font-medium">{dayName}</td>
                      <td className="p-4 text-sm text-[#1F2937]">
                        {showPaidLeave ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[#8B5CF6] font-medium">Paid Leave (8 hours)</span>
                          </div>
                        ) : showAbsent ? (
                          <div className="flex items-center gap-2">
                            <span className="text-[#DC2626] font-medium">Absent</span>
                          </div>
                        ) : isDayOff ? (
                          <span className="text-[#6B7280]">-</span>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Clock className="w-4 h-4 text-[#6B7280]" />
                            <span className="font-medium">
                              {formatTime(schedule.shift_start)} - {formatTime(schedule.shift_end)}
                            </span>
                          </div>
                        )}
                      </td>
                      <td className="p-4">
                        {showPaidLeave ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#F3E8FF] text-[#8B5CF6] border border-[#C4B5FD]">
                            🏖️ PAID LEAVE
                          </span>
                        ) : showAbsent ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#FEE2E2] text-[#DC2626]">
                            ABSENT
                          </span>
                        ) : isDayOff ? (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#FEE2E2] text-[#DC2626]">
                            {schedule.is_day_off ? 'DAY OFF' : 'NOT SCHEDULED'}
                          </span>
                        ) : (
                          <span className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-[#DCFCE7] text-[#16A34A]">
                            Work Day
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}