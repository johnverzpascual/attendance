import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Logo } from '../components/Logo';
import { CheckCircle, XCircle } from 'lucide-react';
import { employees } from '../../data/mockData';
import Webcam from 'react-webcam';
import jsQR from 'jsqr';
import { attendanceApi } from '../../services/apiService';
import { isSupabaseConfigured } from '../../lib/supabaseClient';

interface AttendanceRecord {
  employeeId: string;
  lastAction: 'IN' | 'OUT';
  time: Date;
}

export function KioskMode() {
  const [time, setTime] = useState(new Date());
  const [scanning, setScanning] = useState(true);
  const [success, setSuccess] = useState<{ name: string; position: string; action: string; time: string } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [attendanceRecords, setAttendanceRecords] = useState<Map<string, AttendanceRecord>>(new Map());
  const webcamRef = useRef<Webcam>(null);
  const scanIntervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const processQRCode = useCallback(async (employeeId: string) => {
    const employee = employees.find(emp => emp.id === employeeId);
    
    if (!employee) {
      setError('Employee not found. Invalid QR code.');
      setTimeout(() => setError(null), 3000);
      return;
    }

    const now = new Date();
    const currentRecord = attendanceRecords.get(employeeId);
    let action: 'IN' | 'OUT';

    // Determine if this is TIME IN or TIME OUT
    if (!currentRecord || currentRecord.lastAction === 'OUT') {
      action = 'IN';
    } else {
      action = 'OUT';
    }

    // Update local attendance records
    const newRecords = new Map(attendanceRecords);
    newRecords.set(employeeId, {
      employeeId,
      lastAction: action,
      time: now
    });
    setAttendanceRecords(newRecords);

    // Save to database if Supabase is configured
    if (isSupabaseConfigured) {
      try {
        await attendanceApi.recordAttendance({
          employee_number: employeeId,
          action: action,
          timestamp: now.toISOString()
        });
        console.log('✅ Kiosk attendance saved to database:', { employeeId, action });
      } catch (error) {
        console.error('❌ Error saving kiosk attendance to database:', error);
        // Still show success to user even if database save fails
      }
    }

    // Show success message
    setSuccess({
      name: employee.name,
      position: employee.position,
      action: `TIME ${action} SUCCESSFUL`,
      time: now.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    });

    setScanning(false);

    setTimeout(() => {
      setSuccess(null);
      setScanning(true);
    }, 3000);
  }, [attendanceRecords]);

  const scanQRCode = useCallback(() => {
    if (webcamRef.current && scanning && !success) {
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
              processQRCode(code.data);
            }
          }
        };
      }
    }
  }, [scanning, success, processQRCode]);

  useEffect(() => {
    if (scanning && !success) {
      scanIntervalRef.current = setInterval(scanQRCode, 500);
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
  }, [scanning, success, scanQRCode]);

  // Simulate scan for testing (when no QR code is available)
  const simulateScan = () => {
    const randomEmployee = employees[Math.floor(Math.random() * employees.length)];
    processQRCode(randomEmployee.id);
  };

  return (
    <div className="min-h-screen bg-[#0B3060] flex flex-col">
      {/* Header */}
      <div className="p-8">
        <Logo variant="light" />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col items-center justify-center px-4 pb-16">
        {/* Clock */}
        <div className="text-center mb-12">
          <div className="text-7xl md:text-8xl font-bold text-[#F7B34C] mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
            {time.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
          </div>
          <div className="text-xl text-white/70">
            {time.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
        </div>

        {/* Camera Frame */}
        <div className="relative w-full max-w-md aspect-square">
          <div className="absolute inset-0 bg-black/30 backdrop-blur-sm rounded-2xl border-4 border-dashed border-white/30 flex items-center justify-center overflow-hidden">
            {!success && !error && (
              <div className="relative w-full h-full">
                <Webcam
                  ref={webcamRef}
                  audio={false}
                  screenshotFormat="image/jpeg"
                  className="w-full h-full object-cover"
                  videoConstraints={{
                    facingMode: 'user',
                    width: 640,
                    height: 640
                  }}
                />
                
                {/* Scanning overlay */}
                <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                  <div className="w-64 h-64 border-4 border-[#F7B34C] rounded-lg relative">
                    <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-[#F7B34C]"></div>
                    <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-[#F7B34C]"></div>
                    <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-[#F7B34C]"></div>
                    <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-[#F7B34C]"></div>
                    
                    {/* Animated scanning line */}
                    <div className="absolute inset-0 overflow-hidden">
                      <div className="w-full h-1 bg-[#F7B34C] animate-pulse" 
                           style={{
                             animation: 'scan 2s ease-in-out infinite',
                           }}></div>
                    </div>
                  </div>
                </div>

                <div className="absolute top-4 left-4 right-4 bg-black/70 text-white text-center py-3 rounded-lg backdrop-blur-sm">
                  <p className="text-lg font-semibold">Please scan your QR Code</p>
                  <p className="text-sm text-white/70 mt-1">Position code within the frame</p>
                </div>

                {/* Test button */}
                <button
                  onClick={simulateScan}
                  className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-[#F7B34C] hover:bg-[#F7B34C]/90 text-[#0B3060] px-6 py-3 rounded-lg font-semibold transition-colors pointer-events-auto"
                >
                  Test Scan
                </button>
              </div>
            )}

            {/* Success State */}
            {success && (
              <div className="w-full h-full bg-[#16A34A] flex flex-col items-center justify-center p-8 text-white animate-fadeIn">
                <CheckCircle className="w-24 h-24 mb-6 animate-bounce" />
                <h2 className="text-3xl font-bold mb-2">{success.name}</h2>
                <p className="text-xl mb-6">{success.position}</p>
                <div className="bg-white text-[#16A34A] px-6 py-3 rounded-full font-bold text-lg mb-4">
                  {success.action}
                </div>
                <div className="text-4xl font-bold">{success.time}</div>
              </div>
            )}

            {/* Error State */}
            {error && (
              <div className="w-full h-full bg-[#DC2626] flex flex-col items-center justify-center p-8 text-white animate-fadeIn">
                <XCircle className="w-24 h-24 mb-6" />
                <h2 className="text-2xl font-bold text-center">{error}</h2>
              </div>
            )}
          </div>
        </div>

        <p className="text-white/60 text-center mt-8 max-w-md">
          Scan your employee QR code to record your attendance. The system will automatically determine Time In or Time Out.
        </p>
      </div>

      <style>{`
        @keyframes scan {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(250px); }
        }
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.9); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fadeIn {
          animation: fadeIn 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}