import React, { useState } from 'react';
import { Database, DollarSign, UserCheck } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function CreditSalesView({ setSchemaModalTable }) {
  const { customers, setCustomers, auditLogs, setAuditLogs } = useDB();
  const [payAmount, setPayAmount] = useState('');
  const [selectedCustId, setSelectedCustId] = useState('');

  const creditPatients = customers.filter((c) => c.outstandingBalance > 0);

  const handlePayCredit = (e) => {
    e.preventDefault();
    const amtVal = parseFloat(payAmount);
    const custIdVal = parseInt(selectedCustId);

    if (!custIdVal || isNaN(amtVal) || amtVal <= 0) {
      alert('Select a patient and enter a valid payment amount.');
      return;
    }

    const patient = customers.find((c) => c.id === custIdVal);
    if (!patient) return;

    if (patient.outstandingBalance < amtVal) {
      alert(`Payment of ₹ ${amtVal} exceeds outstanding balance of ₹ ${patient.outstandingBalance}.`);
      return;
    }

    // Deduct credit balance
    setCustomers(
      customers.map((c) =>
        c.id === custIdVal ? { ...c, outstandingBalance: c.outstandingBalance - amtVal } : c
      )
    );

    // Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Billing Staff',
      action: 'Credit Cleared',
      details: `Recorded ₹ ${amtVal.toFixed(2)} payment against credit for patient ${patient.name}`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setPayAmount('');
    alert(`Successfully recorded payment of ₹ ${amtVal} for ${patient.name}.`);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Credit Sales & Outstanding Balances
            <button
              onClick={() => setSchemaModalTable('customer_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400 font-medium">Track credit lines extended to regular patients and settle outstanding balances.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Outstanding Credit List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <UserCheck size={15} className="text-amber-600 animate-pulse" />
            Active Credit Balances
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Patient Name</th>
                  <th className="py-2.5">Contact Phone</th>
                  <th className="py-2.5">Email Address</th>
                  <th className="py-2.5 text-right font-black">Outstanding Balance</th>
                </tr>
              </thead>
              <tbody>
                {creditPatients.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-bold text-slate-800">{c.name}</td>
                    <td className="py-3 text-slate-500 font-semibold">{c.phone}</td>
                    <td className="py-3 text-slate-400 font-mono">{c.email}</td>
                    <td className="py-3 text-right font-black text-red-500">₹ {c.outstandingBalance.toFixed(2)}</td>
                  </tr>
                ))}
                {creditPatients.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-8 text-center text-slate-400 font-semibold italic">
                      No outstanding credit balances.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Clear Credit Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <DollarSign size={15} className="text-blue-600" />
            Settle Credit Balance
          </h4>
          <form onSubmit={handlePayCredit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Patient *</label>
              <select
                value={selectedCustId}
                onChange={(e) => setSelectedCustId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                <option value="">-- Choose Patient --</option>
                {creditPatients.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Owes: ₹ {c.outstandingBalance})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Payment Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 500"
                value={payAmount}
                onChange={(e) => setPayAmount(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Record Credit Settlement
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
