/**
 * Utility functions for exporting attendance data
 */

/**
 * Convert array of objects to CSV string
 */
export function convertToCSV(data: any[], headers: string[]): string {
  if (!data || data.length === 0) {
    return '';
  }

  // Create header row
  const headerRow = headers.join(',');
  
  // Create data rows
  const dataRows = data.map(row => {
    return headers.map(header => {
      const value = row[header];
      // Escape values that contain commas, quotes, or newlines
      if (value === null || value === undefined) {
        return '';
      }
      const stringValue = String(value);
      if (stringValue.includes(',') || stringValue.includes('"') || stringValue.includes('\n')) {
        return `"${stringValue.replace(/"/g, '""')}"`;
      }
      return stringValue;
    }).join(',');
  }).join('\n');

  return `${headerRow}\n${dataRows}`;
}

/**
 * Download CSV file
 */
export function downloadCSV(csvContent: string, filename: string): void {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  URL.revokeObjectURL(url);
}

/**
 * Format date for filename
 */
export function formatDateForFilename(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

/**
 * Export employee attendance records to CSV
 */
export function exportEmployeeAttendanceToCSV(
  records: any[],
  employeeName: string,
  dateRange?: { startDate: Date; endDate: Date }
): void {
  if (!records || records.length === 0) {
    throw new Error('No records to export');
  }

  // Define headers
  const headers = ['Date', 'Day', 'Check In', 'Check Out', 'Status'];

  // Map records to CSV format
  const csvData = records.map(record => ({
    'Date': new Date(record.date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    }),
    'Day': new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' }),
    'Check In': record.checkIn || record.timeIn || '-',
    'Check Out': record.checkOut || record.timeOut || '-',
    'Status': formatStatusForExport(record.status)
  }));

  // Convert to CSV
  const csvContent = convertToCSV(csvData, headers);

  // Generate filename
  const today = formatDateForFilename(new Date());
  let filename = `Attendance_${employeeName.replace(/\s+/g, '_')}`;
  
  if (dateRange) {
    const startStr = formatDateForFilename(dateRange.startDate);
    const endStr = formatDateForFilename(dateRange.endDate);
    filename += `_${startStr}_to_${endStr}`;
  } else {
    filename += `_${today}`;
  }
  
  filename += '.csv';

  // Download
  downloadCSV(csvContent, filename);
}

/**
 * Export admin/team leader attendance records to CSV
 */
export function exportAdminAttendanceToCSV(
  records: any[],
  teamName: string,
  dateRange?: { startDate: Date; endDate: Date }
): void {
  if (!records || records.length === 0) {
    throw new Error('No records to export');
  }

  // Define headers
  const headers = ['Employee Number', 'Employee Name', 'Date', 'Day', 'Check In', 'Check Out', 'Status', 'Notes'];

  // Map records to CSV format
  const csvData = records.map(record => ({
    'Employee Number': record.employeeId || record.employee_number || '-',
    'Employee Name': record.employeeName || record.employee_name || '-',
    'Date': new Date(record.date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    }),
    'Day': new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' }),
    'Check In': record.checkIn || record.timeIn || '-',
    'Check Out': record.checkOut || record.timeOut || '-',
    'Status': formatStatusForExport(record.status),
    'Notes': getRecordNotes(record)
  }));

  // Convert to CSV
  const csvContent = convertToCSV(csvData, headers);

  // Generate filename
  const today = formatDateForFilename(new Date());
  let filename = `Attendance_${teamName.replace(/\s+/g, '_')}_Team`;
  
  if (dateRange) {
    const startStr = formatDateForFilename(dateRange.startDate);
    const endStr = formatDateForFilename(dateRange.endDate);
    filename += `_${startStr}_to_${endStr}`;
  } else {
    filename += `_${today}`;
  }
  
  filename += '.csv';

  // Download
  downloadCSV(csvContent, filename);
}

/**
 * Export super admin attendance records to CSV
 */
export function exportSuperAdminAttendanceToCSV(
  records: any[],
  teamFilter: string = 'All',
  dateRange?: { startDate: Date; endDate: Date }
): void {
  if (!records || records.length === 0) {
    throw new Error('No records to export');
  }

  // Define headers
  const headers = ['Employee Number', 'Employee Name', 'Team', 'Date', 'Day', 'Check In', 'Check Out', 'Status', 'Notes'];

  // Map records to CSV format
  const csvData = records.map(record => ({
    'Employee Number': record.employeeId || record.employee_number || '-',
    'Employee Name': record.employeeName || record.employee_name || '-',
    'Team': record.teamName || record.team_name || '-',
    'Date': new Date(record.date).toLocaleDateString('en-US', { 
      month: 'short', 
      day: 'numeric', 
      year: 'numeric' 
    }),
    'Day': new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' }),
    'Check In': record.checkIn || record.timeIn || '-',
    'Check Out': record.checkOut || record.timeOut || '-',
    'Status': formatStatusForExport(record.status),
    'Notes': getRecordNotes(record)
  }));

  // Convert to CSV
  const csvContent = convertToCSV(csvData, headers);

  // Generate filename
  const today = formatDateForFilename(new Date());
  let filename = `Attendance_${teamFilter.replace(/\s+/g, '_')}`;
  
  if (dateRange) {
    const startStr = formatDateForFilename(dateRange.startDate);
    const endStr = formatDateForFilename(dateRange.endDate);
    filename += `_${startStr}_to_${endStr}`;
  } else {
    filename += `_${today}`;
  }
  
  filename += '.csv';

  // Download
  downloadCSV(csvContent, filename);
}

/**
 * Format status for export
 */
function formatStatusForExport(status: string | null): string {
  if (!status) return 'No Status';
  
  const statusMap: { [key: string]: string } = {
    'present': 'Present',
    'on-time': 'On Time',
    'late': 'Late',
    'absent': 'Absent',
    'early-out': 'Early Out',
    'overtime': 'Overtime',
    'paid_leave': 'Paid Leave',
    'day off': 'Day Off'
  };
  
  return statusMap[status.toLowerCase()] || status;
}

/**
 * Get record notes for export
 */
function getRecordNotes(record: any): string {
  const notes: string[] = [];

  if (record.isCorrected) {
    notes.push('Time Corrected');
  }

  if (record.isPaidLeave) {
    notes.push('Paid Leave');
  }

  if (record.leaveInfo) {
    if (record.leaveInfo.leaveType) {
      notes.push(`Leave Type: ${record.leaveInfo.leaveType}`);
    }
    if (record.leaveInfo.reason) {
      notes.push(`Reason: ${record.leaveInfo.reason}`);
    }
  }

  return notes.join('; ');
}

/**
 * Export employee attendance with hours rendered to CSV
 */
export function exportEmployeeAttendanceWithHoursToCSV(
  records: any[],
  employeeName: string,
  employeeId: string,
  dateRange?: { startDate: Date; endDate: Date }
): void {
  if (!records || records.length === 0) {
    throw new Error('No records to export');
  }

  // Define headers
  const headers = ['Date', 'Day', 'Time In', 'Time Out', 'Hours Rendered', 'Status', 'Leave Details'];

  // Map records to CSV format
  const csvData = records.map(record => ({
    'Date': new Date(record.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    }),
    'Day': new Date(record.date).toLocaleDateString('en-US', { weekday: 'short' }),
    'Time In': record.timeIn || '-',
    'Time Out': record.timeOut || '-',
    'Hours Rendered': record.hoursWorked > 0 ? record.hoursWorked.toFixed(2) : '-',
    'Status': formatStatusForExport(record.status),
    'Leave Details': record.leaveInfo ?
      `${record.leaveInfo.leaveType || ''} ${record.leaveInfo.reason ? '- ' + record.leaveInfo.reason : ''}`.trim()
      : '-'
  }));

  // Calculate total hours
  const totalHours = records.reduce((sum, record) => sum + (record.hoursWorked || 0), 0);

  // Add total row
  csvData.push({
    'Date': '',
    'Day': '',
    'Time In': '',
    'Time Out': 'TOTAL HOURS:',
    'Hours Rendered': totalHours.toFixed(2),
    'Status': '',
    'Leave Details': ''
  });

  // Convert to CSV
  const csvContent = convertToCSV(csvData, headers);

  // Generate filename
  const today = formatDateForFilename(new Date());
  let filename = `Attendance_${employeeName.replace(/\s+/g, '_')}_${employeeId}`;

  if (dateRange) {
    const startStr = formatDateForFilename(dateRange.startDate);
    const endStr = formatDateForFilename(dateRange.endDate);
    filename += `_${startStr}_to_${endStr}`;
  } else {
    filename += `_${today}`;
  }

  filename += '.csv';

  // Download
  downloadCSV(csvContent, filename);
}
