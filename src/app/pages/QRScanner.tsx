import React, { useState, useRef, useCallback, useEffect } from 'react';
import { ScanLine, User, CheckCircle, AlertCircle, RotateCw, Clock, Calendar } from 'lucide-react';
import Webcam from 'react-webcam';
import jsQR from 'jsqr';
import { employees } from '../../data/mockData';
import { attendanceApi } from '../../services/apiService';
import { supabase, isSupabaseConfigured } from '../../lib/supabaseClient';
import { toast } from 'sonner';

interface AttendanceRecord {
  employeeId: string;
  lastAction: 'IN' | 'OUT';
  time: Date;
}

interface QRCodeData {
  type: 'employee' | 'admin' | 'superadmin';
  id: string;
  name: string;
  department: string;
  timestamp: string;
}

export function QRScanner() {
  const [manualId, setManualId] = useState('');
  const [scanning, setScanning] = useState(true);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('environment');
  const [attendanceRecords, setAttendanceRecords] = useState<Map<string, AttendanceRecord>>(new Map());
  const [selectedAction, setSelectedAction] = useState<'IN' | 'OUT'>('IN');
  const [scanResult, setScanResult] = useState<{
    success: boolean;
    employeeName: string;
    employeeId: string;
    action: string;
    time: string;
    role?: string;
    department?: string;
  } | null>(null);
  const webcamRef = useRef<Webcam>(null);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);
  const [adminInfo, setAdminInfo] = useState<any>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Load admin/super admin info on mount
  useEffect(() => {
    const profileData = localStorage.getItem('mnemosyne_admin_profile');
    const superAdminSession = localStorage.getItem('superAdminSession');
    
    if (profileData) {
      const profile = JSON.parse(profileData);
      setAdminInfo({
        name: profile.full_name || profile.username,
        role: 'Team Leader',
        department: profile.department
      });
    } else if (superAdminSession) {
      const session = JSON.parse(superAdminSession);
      setAdminInfo({
        name: session.full_name || session.username,
        role: 'Super Admin',
        department: 'All Departments'
      });
    }
  }, []);

  const processAttendance = useCallback(async (scannedData: string) => {
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('🔍 QR CODE SCANNED');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('Raw data:', scannedData);
    console.log('Selected action:', selectedAction);

    let qrData: QRCodeData | null = null;
    let userId: string;
    let userName: string;
    let userDepartment: string;
    let userRole: string;

    try {
      qrData = JSON.parse(scannedData);
      console.log('✅ Parsed QR code data:', qrData);
      
      userId = qrData.id;
      userName = qrData.name;
      userDepartment = qrData.department;
      userRole = qrData.type === 'employee' ? 'Employee' : qrData.type === 'admin' ? 'Team Leader' : 'Super Admin';
    } catch (e) {
      console.log('⚠️ Legacy QR code format detected, using ID:', scannedData);
      userId = scannedData;
      userName = 'Unknown';
      userDepartment = 'Unknown';
      userRole = 'Employee';
    }

    if (isSupabaseConfigured && supabase) {
      try {
        console.log('🔍 Verifying user in database...');
        console.log('   User ID:', userId);
        
        if (userId.startsWith('EMP-')) {
          const { data: employeeData, error: employeeError } = await supabase
            .from('employees')
            .select('full_name, teams(name), employee_number')
            .eq('employee_number', userId)
            .maybeSingle(); // Changed from .single() to .maybeSingle() to handle 0 rows gracefully

          if (employeeError || !employeeData) {
            console.error('❌ Employee not found in database:', employeeError);
            setScanResult({
              success: false,
              employeeName: userName || 'Unknown',
              employeeId: userId,
              action: 'ERROR',
              time: 'Employee not found in database',
              role: userRole,
              department: userDepartment
            });
            toast.error(`Employee ${userId} not found. Please ensure they are registered.`);
            setTimeout(() => setScanResult(null), 4000);
            return;
          }

          userName = employeeData.full_name;
          userDepartment = employeeData.teams?.name || userDepartment;
          userRole = 'Employee';
          console.log('✅ Employee verified:', userName, userDepartment);
          
        } else if (userId.startsWith('ADM-')) {
          const { data: adminData, error: adminError } = await supabase
            .from('admins')
            .select('full_name, teams(name), admin_number')
            .eq('admin_number', userId)
            .maybeSingle(); // Changed from .single() to .maybeSingle() to handle 0 rows gracefully

          if (adminError || !adminData) {
            console.error('❌ Admin not found in database:', adminError);
            setScanResult({
              success: false,
              employeeName: userName || 'Unknown',
              employeeId: userId,
              action: 'ERROR',
              time: 'Admin not found in database',
              role: userRole,
              department: userDepartment
            });
            toast.error(`Admin ${userId} not found. Please ensure they are registered.`);
            setTimeout(() => setScanResult(null), 4000);
            return;
          }

          userName = adminData.full_name;
          userDepartment = adminData.teams?.name || userDepartment;
          userRole = 'Team Leader';
          console.log('✅ Admin verified:', userName, userDepartment);
        } else {
          console.error('❌ Unknown ID format:', userId);
          setScanResult({
            success: false,
            employeeName: 'Unknown',
            employeeId: userId,
            action: 'ERROR',
            time: 'Invalid ID format. Expected EMP-XXX or ADM-XXX',
            role: 'Unknown',
            department: 'Unknown'
          });
          toast.error('Invalid ID format. Please contact support.');
          setTimeout(() => setScanResult(null), 4000);
          return;
        }
      } catch (error) {
        console.error('❌ Database verification error:', error);
        toast.error('Database connection error. Please try again.');
        setTimeout(() => setScanResult(null), 4000);
        return;
      }
    } else {
      if (!qrData) {
        const employee = employees.find(emp => emp.id === userId);
        if (employee) {
          userName = employee.name;
          userDepartment = employee.team;
          userRole = 'Employee';
        } else {
          setScanResult({
            success: false,
            employeeName: 'Unknown',
            employeeId: userId,
            action: 'ERROR',
            time: 'Database not configured and employee not found',
            role: 'Unknown',
            department: 'Unknown'
          });
          toast.error('Please configure database connection.');
          setTimeout(() => setScanResult(null), 4000);
          return;
        }
      }
    }

    const now = new Date();

    if (isSupabaseConfigured && userId.startsWith('EMP-')) {
      try {
        console.log('💾 Saving attendance to database...');
        console.log('   Using selected action:', selectedAction);
        const response = await attendanceApi.recordAttendance({
          employee_number: userId,
          action: selectedAction,
          timestamp: now.toISOString()
        });
        
        if (!response.success) {
          console.error('❌ Server rejected attendance:', response.error, response.message);
          
          let errorMessage = response.message || 'Failed to record attendance';
          
          setScanResult({
            success: false,
            employeeName: userName,
            employeeId: userId,
            action: 'ERROR',
            time: errorMessage,
            role: userRole,
            department: userDepartment
          });
          
          if (response.error === 'DUPLICATE_TIME_IN') {
            toast.error('Already timed in today! You can only TIME IN once per day.');
          } else if (response.error === 'DUPLICATE_TIME_OUT') {
            toast.error('Already timed out today! You can only TIME OUT once per day.');
          } else if (response.error === 'NO_TIME_IN') {
            toast.error('Must TIME IN first before TIME OUT!');
          } else if (response.error === 'NO_SCHEDULE') {
            toast.error('No schedule set for today. Contact your team leader.');
          } else if (response.error === 'DAY_OFF') {
            toast.info('This is a scheduled day off.');
          } else {
            toast.error(errorMessage);
          }
          
          setTimeout(() => setScanResult(null), 5000);
          return;
        }
        
        const action = response.data?.action || response.data?.type || selectedAction;
        console.log('✅ Attendance saved to database:', { userId, action });
        toast.success(`${action === 'IN' ? 'Time In' : 'Time Out'} recorded successfully!`);
        
        const newRecords = new Map(attendanceRecords);
        newRecords.set(userId, {
          employeeId: userId,
          lastAction: action as 'IN' | 'OUT',
          time: now
        });
        setAttendanceRecords(newRecords);
        
        setScanResult({
          success: true,
          employeeName: userName,
          employeeId: userId,
          action: `TIME ${action}`,
          time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' }),
          role: userRole,
          department: userDepartment
        });
        
        window.dispatchEvent(new CustomEvent('attendanceUpdated', { 
          detail: { userId, action, timestamp: now.toISOString() } 
        }));
        console.log('📢 Dispatched attendanceUpdated event');
      } catch (error) {
        console.error('❌ Error saving attendance to database:', error);
        setScanResult({
          success: false,
          employeeName: userName,
          employeeId: userId,
          action: 'ERROR',
          time: 'Failed to save to database. Please try again.',
          role: userRole,
          department: userDepartment
        });
        toast.error('Failed to record attendance. Please try again.');
        setTimeout(() => setScanResult(null), 4000);
        return;
      }
    } else if (userId.startsWith('ADM-')) {
      toast.info(`Admin attendance not supported via QR scanner`);
      console.log('ℹ️ Admin attendance not supported');
      setScanResult({
        success: false,
        employeeName: userName,
        employeeId: userId,
        action: 'ERROR',
        time: 'Admin attendance must be recorded through the Admin portal',
        role: userRole,
        department: userDepartment
      });
      setTimeout(() => setScanResult(null), 4000);
      return;
    }

    console.log('✅ Attendance processed successfully');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

    setTimeout(() => {
      setScanResult(null);
    }, 4000);
  }, [attendanceRecords, selectedAction]);

  const scanQRCode = useCallback(() => {
    if (webcamRef.current && scanning && !scanResult) {
      const imageSrc = webcamRef.current.getScreenshot();
      if (imageSrc) {
        const image = new Image();
        image.src = imageSrc;
        image.onload = () => {
          const canvas = document.createElement('canvas');
          canvas.width = image.width;
          canvas.height = image.height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(image, 0, 0);
            const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const code = jsQR(imageData.data, imageData.width, imageData.height);
            
            if (code) {
              setScanning(false);
              processAttendance(code.data);
              setTimeout(() => setScanning(true), 3500);
            }
          }
        };
      }
    }
  }, [scanning, scanResult, processAttendance]);

  useEffect(() => {
    if (scanning && !scanResult) {
      scanIntervalRef.current = setInterval(scanQRCode, 150);
    } else {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    }

    return () => {
      if (scanIntervalRef.current) {
        clearInterval(scanIntervalRef.current);
      }
    };
  }, [scanning, scanResult, scanQRCode]);

  const handleManualEntry = (e: React.FormEvent) => {
    e.preventDefault();
    processAttendance(manualId);
    setManualId('');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0B3060] via-[#1a4a8a] to-[#0B3060] -m-6 p-6">
      {/* Header with Operator Info */}
      <div className="max-w-7xl mx-auto mb-8">
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
            {/* Left: Title & Operator */}
            <div className="flex items-center gap-5">
              <div className="p-4 bg-[#F7B34C] rounded-2xl shadow-lg">
                <ScanLine className="w-10 h-10 text-[#0B3060]" />
              </div>
              <div>
                <h1 className="text-3xl font-bold text-white mb-1">QR Attendance Scanner</h1>
                {adminInfo && (
                  <div className="flex items-center gap-3 text-white/90">
                    <User className="w-4 h-4" />
                    <span className="font-semibold">{adminInfo.name}</span>
                    <span className="text-white/50">•</span>
                    <span className="text-sm">{adminInfo.role} • {adminInfo.department}</span>
                  </div>
                )}
              </div>
            </div>
            
            {/* Right: Date & Time */}
            <div className="flex items-center gap-4 bg-white/10 backdrop-blur-md rounded-xl px-6 py-3 border border-white/20">
              <div className="flex items-center gap-2">
                <Calendar className="w-5 h-5 text-[#F7B34C]" />
                <span className="text-sm font-semibold text-white">
                  {currentTime.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                </span>
              </div>
              <div className="h-6 w-px bg-white/30"></div>
              <div className="flex items-center gap-2">
                <Clock className="w-5 h-5 text-[#F7B34C]" />
                <span className="text-2xl font-bold text-[#F7B34C]" style={{ fontFamily: 'Inter, sans-serif' }}>
                  {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          {/* Left Column: Action Selection */}
          <div className="space-y-6">
            {/* Action Selection Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <div className="mb-5">
                <h2 className="text-xl font-bold text-white mb-1">Select Attendance Type</h2>
                <p className="text-sm text-white/70">Choose action before scanning</p>
              </div>
              
              <div className="space-y-4">
                {/* Time In Button */}
                <button
                  onClick={() => setSelectedAction('IN')}
                  className={`group relative overflow-hidden rounded-2xl border-2 p-5 transition-all duration-300 w-full ${
                    selectedAction === 'IN'
                      ? 'border-[#16A34A] bg-[#16A34A] shadow-2xl shadow-green-500/50 scale-105'
                      : 'border-white/30 bg-white/10 hover:border-[#16A34A] hover:bg-[#16A34A]/20 hover:scale-102'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`rounded-xl p-3 transition-all duration-300 ${
                      selectedAction === 'IN' 
                        ? 'bg-white/20' 
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <CheckCircle className={`w-8 h-8 transition-colors ${
                        selectedAction === 'IN' ? 'text-white' : 'text-white/70 group-hover:text-white'
                      }`} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className={`text-xl font-bold transition-colors ${
                        selectedAction === 'IN' ? 'text-white' : 'text-white/90 group-hover:text-white'
                      }`}>
                        Time In
                      </p>
                      <p className={`text-sm ${
                        selectedAction === 'IN' ? 'text-white/80' : 'text-white/60 group-hover:text-white/70'
                      }`}>
                        Morning Check-in
                      </p>
                    </div>
                    {selectedAction === 'IN' && (
                      <div className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                        ACTIVE
                      </div>
                    )}
                  </div>
                </button>

                {/* Time Out Button */}
                <button
                  onClick={() => setSelectedAction('OUT')}
                  className={`group relative overflow-hidden rounded-2xl border-2 p-5 transition-all duration-300 w-full ${
                    selectedAction === 'OUT'
                      ? 'border-[#2563EB] bg-[#2563EB] shadow-2xl shadow-blue-500/50 scale-105'
                      : 'border-white/30 bg-white/10 hover:border-[#2563EB] hover:bg-[#2563EB]/20 hover:scale-102'
                  }`}
                >
                  <div className="flex items-center gap-4">
                    <div className={`rounded-xl p-3 transition-all duration-300 ${
                      selectedAction === 'OUT' 
                        ? 'bg-white/20' 
                        : 'bg-white/10 group-hover:bg-white/20'
                    }`}>
                      <AlertCircle className={`w-8 h-8 transition-colors ${
                        selectedAction === 'OUT' ? 'text-white' : 'text-white/70 group-hover:text-white'
                      }`} />
                    </div>
                    <div className="flex-1 text-left">
                      <p className={`text-xl font-bold transition-colors ${
                        selectedAction === 'OUT' ? 'text-white' : 'text-white/90 group-hover:text-white'
                      }`}>
                        Time Out
                      </p>
                      <p className={`text-sm ${
                        selectedAction === 'OUT' ? 'text-white/80' : 'text-white/60 group-hover:text-white/70'
                      }`}>
                        End of Shift
                      </p>
                    </div>
                    {selectedAction === 'OUT' && (
                      <div className="bg-white/20 text-white text-xs font-bold px-3 py-1 rounded-full">
                        ACTIVE
                      </div>
                    )}
                  </div>
                </button>
              </div>

              {/* Status Indicator */}
              <div className={`mt-5 p-4 rounded-xl text-center font-bold border-2 ${
                selectedAction === 'IN' 
                  ? 'bg-[#16A34A]/20 border-[#16A34A] text-white' 
                  : 'bg-[#2563EB]/20 border-[#2563EB] text-white'
              }`}>
                <div className="flex items-center justify-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full animate-pulse ${
                    selectedAction === 'IN' ? 'bg-[#16A34A]' : 'bg-[#2563EB]'
                  }`}></div>
                  {selectedAction === 'IN' ? 'TIME IN MODE ACTIVE' : 'TIME OUT MODE ACTIVE'}
                </div>
              </div>
            </div>

            {/* Manual Entry Card */}
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6">
              <div className="mb-4">
                <h2 className="text-lg font-bold text-white mb-1">Manual Entry</h2>
                <p className="text-sm text-white/70">Enter employee ID if camera unavailable</p>
              </div>

              <form onSubmit={handleManualEntry} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-white mb-2">
                    Employee ID Number
                  </label>
                  <input
                    type="text"
                    value={manualId}
                    onChange={(e) => setManualId(e.target.value)}
                    placeholder="EMP-001"
                    className="w-full px-4 py-3 text-base bg-white/10 border-2 border-white/30 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#F7B34C] focus:border-[#F7B34C] transition-all placeholder:text-white/40 text-white"
                    required
                  />
                  <p className="text-xs text-white/60 mt-2">Format: EMP-XXX</p>
                </div>

                <button
                  type="submit"
                  className="w-full px-4 py-3 bg-[#F7B34C] text-[#0B3060] rounded-xl hover:bg-[#F7B34C]/90 transition-all font-bold shadow-lg hover:shadow-xl"
                >
                  Record Attendance
                </button>
              </form>

              {/* Quick Tip */}
              <div className="mt-4 p-3 bg-white/10 rounded-xl border border-white/20">
                <div className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#F7B34C] flex-shrink-0 mt-0.5" />
                  <p className="text-xs text-white/80">
                    Always verify employee identity before recording attendance
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Camera Scanner (2 columns) */}
          <div className="xl:col-span-2">
            <div className="bg-white/10 backdrop-blur-lg rounded-2xl border border-white/20 p-6 h-full">
              {/* Scanner Header */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-white mb-1">Camera Scanner</h2>
                  <p className="text-sm text-white/70">Position QR code within the scanning frame</p>
                </div>
                <button
                  onClick={() => setFacingMode(facingMode === 'user' ? 'environment' : 'user')}
                  className="flex items-center gap-2 px-5 py-3 bg-[#F7B34C] text-[#0B3060] rounded-xl hover:bg-[#F7B34C]/90 transition-all font-bold shadow-lg"
                >
                  <RotateCw className="w-5 h-5" />
                  <span className="hidden sm:inline">Switch Camera</span>
                </button>
              </div>
              
              {/* Camera Display */}
              <div className="relative w-full aspect-video bg-black rounded-2xl overflow-hidden shadow-2xl border-4 border-white/10">
                {!scanResult ? (
                  <>
                    <Webcam
                      key={facingMode}
                      ref={webcamRef}
                      audio={false}
                      screenshotFormat="image/jpeg"
                      className="w-full h-full object-cover"
                      videoConstraints={{
                        facingMode: facingMode,
                        width: 1280,
                        height: 720
                      }}
                    />
                    
                    {/* Scanning Overlay */}
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <div className="relative">
                        {/* Scanning Frame */}
                        <div className="w-80 h-80 relative">
                          {/* Animated Corner Brackets */}
                          <div className="absolute top-0 left-0 w-16 h-16 border-t-[6px] border-l-[6px] border-[#F7B34C] rounded-tl-2xl animate-pulse"></div>
                          <div className="absolute top-0 right-0 w-16 h-16 border-t-[6px] border-r-[6px] border-[#F7B34C] rounded-tr-2xl animate-pulse"></div>
                          <div className="absolute bottom-0 left-0 w-16 h-16 border-b-[6px] border-l-[6px] border-[#F7B34C] rounded-bl-2xl animate-pulse"></div>
                          <div className="absolute bottom-0 right-0 w-16 h-16 border-b-[6px] border-r-[6px] border-[#F7B34C] rounded-br-2xl animate-pulse"></div>
                          
                          {/* Center Scan Icon */}
                          <div className="absolute inset-0 flex items-center justify-center">
                            <ScanLine className="w-20 h-20 text-[#F7B34C] animate-pulse" />
                          </div>

                          {/* Animated Scanning Line */}
                          <div className="absolute inset-0 overflow-hidden rounded-lg">
                            <div 
                              className="w-full h-1 bg-gradient-to-r from-transparent via-[#F7B34C] to-transparent shadow-lg shadow-[#F7B34C]/50" 
                              style={{
                                animation: 'scan 2s ease-in-out infinite',
                              }}
                            ></div>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Status Banner */}
                    <div className="absolute top-6 left-1/2 transform -translate-x-1/2 bg-black/80 backdrop-blur-md text-white px-8 py-4 rounded-2xl border-2 border-[#F7B34C]/50 shadow-xl">
                      <div className="flex items-center gap-3">
                        <div className={`w-3 h-3 rounded-full animate-pulse ${
                          scanning ? 'bg-[#16A34A]' : 'bg-[#F7B34C]'
                        }`}></div>
                        <span className="text-base font-bold">
                          {scanning ? 'Ready to Scan' : 'Processing...'}
                        </span>
                      </div>
                      <p className="text-xs text-white/60 text-center mt-1">
                        Position QR code within the frame
                      </p>
                    </div>
                  </>
                ) : (
                  /* Scan Result Display */
                  <div className={`w-full h-full flex flex-col items-center justify-center p-8 text-white animate-fadeIn ${
                    scanResult.success 
                      ? 'bg-gradient-to-br from-[#16A34A] to-[#15803d]' 
                      : 'bg-gradient-to-br from-[#DC2626] to-[#991b1b]'
                  }`}>
                    {scanResult.success ? (
                      <CheckCircle className="w-28 h-28 mb-6 animate-bounce" />
                    ) : (
                      <AlertCircle className="w-28 h-28 mb-6" />
                    )}
                    <h2 className="text-4xl font-bold mb-2">{scanResult.employeeName}</h2>
                    <p className="text-xl mb-2 text-white/90">{scanResult.role}</p>
                    <p className="text-lg mb-6 text-white/80">{scanResult.department}</p>
                    <div className="bg-white/20 backdrop-blur-sm px-8 py-4 rounded-2xl font-bold text-2xl mb-4 border-2 border-white/30">
                      {scanResult.action}
                    </div>
                    <div className="text-5xl font-bold" style={{ fontFamily: 'Inter, sans-serif' }}>
                      {scanResult.time}
                    </div>
                  </div>
                )}
              </div>

              {/* Instructions */}
              <div className="mt-6 p-4 bg-white/10 rounded-xl border border-white/20">
                <p className="text-white/80 text-center text-sm">
                  <span className="font-bold text-[#F7B34C]">Tip:</span> Ensure good lighting and hold the QR code steady for best results
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan {
          0%, 100% { transform: translateY(0); opacity: 0; }
          10% { opacity: 1; }
          90% { opacity: 1; }
          50% { transform: translateY(320px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.95); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.4s ease-out;
        }
        .hover\\:scale-102:hover {
          transform: scale(1.02);
        }
      `}</style>
    </div>
  );
}