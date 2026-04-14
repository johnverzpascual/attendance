import React, { useState } from 'react';
import { Card } from '../components/Card';
import { RefreshCw, AlertCircle, CheckCircle, Loader2 } from 'lucide-react';
import { projectId, publicAnonKey } from '/utils/supabase/info';
import { toast } from 'sonner';

const API_BASE_URL = `https://${projectId}.supabase.co/functions/v1/make-server-df988758`;

export function ResetLeaveBalances() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [specificEmployee, setSpecificEmployee] = useState('');
  const [customBalance, setCustomBalance] = useState('12');

  const resetAllBalances = async () => {
    if (!confirm('Are you sure you want to reset leave balance for all employees with 0 or NULL balance to 12 days?')) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log('🔄 RESETTING ALL LEAVE BALANCES');
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const response = await fetch(`${API_BASE_URL}/leave-balance/reset`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          balance: parseInt(customBalance) || 12
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to reset leave balances');
      }

      console.log('✅ Reset successful:', data);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      setResult(data);
      toast.success(data.message);

    } catch (error: any) {
      console.error('❌ Error resetting leave balances:', error);
      toast.error(error.message || 'Failed to reset leave balances');
    } finally {
      setIsLoading(false);
    }
  };

  const resetSpecificEmployee = async () => {
    if (!specificEmployee.trim()) {
      toast.error('Please enter an employee number');
      return;
    }

    if (!confirm(`Are you sure you want to reset leave balance for ${specificEmployee} to ${customBalance} days?`)) {
      return;
    }

    setIsLoading(true);
    setResult(null);

    try {
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
      console.log(`🔄 RESETTING LEAVE BALANCE FOR ${specificEmployee}`);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      const response = await fetch(`${API_BASE_URL}/leave-balance/reset`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${publicAnonKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          employee_number: specificEmployee.trim(),
          balance: parseInt(customBalance) || 12
        }),
      });

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(data.error || 'Failed to reset leave balance');
      }

      console.log('✅ Reset successful:', data);
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');

      setResult(data);
      toast.success(data.message);
      setSpecificEmployee(''); // Clear input after success

    } catch (error: any) {
      console.error('❌ Error resetting leave balance:', error);
      toast.error(error.message || 'Failed to reset leave balance');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-center gap-3">
        <RefreshCw className="w-8 h-8 text-[#0B3060]" />
        <h1 className="text-3xl font-bold text-[#1F2937]">Reset Leave Balances</h1>
      </div>

      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
        <div className="flex items-start gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-sm font-semibold text-blue-900">About Leave Balance Reset</p>
            <p className="text-xs text-blue-700 mt-1">
              Use this tool to reset leave balances for employees who have 0 or NULL balance. 
              This is useful for new employees or at the start of a new year.
            </p>
          </div>
        </div>
      </div>

      {/* Reset All Employees */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-[#1F2937] mb-4">Reset All Employees</h2>
          <p className="text-sm text-[#6B7280] mb-4">
            This will reset leave balance for all employees who currently have 0 or NULL balance.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1F2937] mb-2">
                Default Leave Balance (days per year)
              </label>
              <input
                type="number"
                value={customBalance}
                onChange={(e) => setCustomBalance(e.target.value)}
                min="0"
                max="365"
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B3060] focus:border-transparent"
                placeholder="12"
              />
            </div>

            <button
              onClick={resetAllBalances}
              disabled={isLoading}
              className="w-full px-6 py-3 bg-[#0B3060] text-white rounded-lg font-semibold hover:bg-[#152a47] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5" />
                  Reset All Employees
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      {/* Reset Specific Employee */}
      <Card>
        <div className="p-6">
          <h2 className="text-xl font-bold text-[#1F2937] mb-4">Reset Specific Employee</h2>
          <p className="text-sm text-[#6B7280] mb-4">
            Reset leave balance for a specific employee by their employee number.
          </p>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-[#1F2937] mb-2">
                Employee Number
              </label>
              <input
                type="text"
                value={specificEmployee}
                onChange={(e) => setSpecificEmployee(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-[#0B3060] focus:border-transparent"
                placeholder="EMP-1054"
              />
            </div>

            <button
              onClick={resetSpecificEmployee}
              disabled={isLoading || !specificEmployee.trim()}
              className="w-full px-6 py-3 bg-[#F7B34C] text-[#1F2937] rounded-lg font-semibold hover:bg-[#f5a732] transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  Resetting...
                </>
              ) : (
                <>
                  <RefreshCw className="w-5 h-5" />
                  Reset This Employee
                </>
              )}
            </button>
          </div>
        </div>
      </Card>

      {/* Result Display */}
      {result && (
        <Card>
          <div className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <h2 className="text-xl font-bold text-[#1F2937]">Reset Complete</h2>
            </div>

            <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-4">
              <p className="text-sm font-semibold text-green-900">{result.message}</p>
              {result.updated_count !== undefined && (
                <p className="text-xs text-green-700 mt-1">
                  Updated {result.updated_count} employee(s)
                  {result.total_found && ` out of ${result.total_found} found`}
                </p>
              )}
            </div>

            {result.updates && result.updates.length > 0 && (
              <div className="space-y-2">
                <h3 className="text-sm font-semibold text-[#1F2937]">Updated Employees:</h3>
                <div className="max-h-64 overflow-y-auto border border-gray-200 rounded-lg">
                  <table className="w-full text-sm">
                    <thead className="bg-gray-50 sticky top-0">
                      <tr>
                        <th className="text-left p-3 font-semibold text-[#1F2937]">Employee</th>
                        <th className="text-left p-3 font-semibold text-[#1F2937]">Name</th>
                        <th className="text-left p-3 font-semibold text-[#1F2937]">Old Balance</th>
                        <th className="text-left p-3 font-semibold text-[#1F2937]">New Balance</th>
                      </tr>
                    </thead>
                    <tbody>
                      {result.updates.map((update: any, index: number) => (
                        <tr key={index} className="border-t border-gray-100">
                          <td className="p-3 text-[#1F2937] font-medium">{update.employee_number}</td>
                          <td className="p-3 text-[#1F2937]">{update.name}</td>
                          <td className="p-3 text-red-600">{update.old_balance ?? 0} days</td>
                          <td className="p-3 text-green-600 font-semibold">{update.new_balance} days</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        </Card>
      )}
    </div>
  );
}
