import React from 'react';
import { Database, CreditCard, RefreshCw } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function PaymentsView({ setSchemaModalTable }) {
  const { salesHistory } = useDB();

  // Re-calculate payment mode shares
  const cashPayments = salesHistory
    .filter((s) => s.paymentMethod.includes('Cash'))
    .reduce((sum, s) => sum + s.total, 0);

  const upiPayments = salesHistory
    .filter((s) => s.paymentMethod.includes('UPI'))
    .reduce((sum, s) => sum + s.total, 0);

  const cardPayments = salesHistory
    .filter((s) => s.paymentMethod.includes('Card'))
    .reduce((sum, s) => sum + s.total, 0);

  const totalPayments = salesHistory.reduce((sum, s) => sum + s.total, 0);

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Completed Payments Desk
            <button
              onClick={() => setSchemaModalTable('payment_transaction')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Reconcile transaction payment methods, drawer cash balances, and total sales checkout inbound details.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Completed Payments Table */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <CreditCard size={15} className="text-blue-600 animate-pulse" />
            Checkout Payments Ledger
          </h4>
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 uppercase font-bold text-[9px] border-b border-slate-200/50">
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Bill ID</th>
                  <th className="py-2.5 px-3">Patient Name</th>
                  <th className="py-2.5 px-3 text-center">Method</th>
                  <th className="py-2.5 px-3 text-right font-black">Settled Amount</th>
                </tr>
              </thead>
              <tbody>
                {salesHistory.map((s, idx) => (
                  <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">{s.date}</td>
                    <td className="py-3 px-3 font-bold text-slate-600 font-mono">{s.id}</td>
                    <td className="py-3 px-3 font-bold text-slate-800">{s.patient}</td>
                    <td className="py-3 px-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[9px] border border-slate-200 text-slate-600 font-semibold">
                        {s.paymentMethod}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-right font-black text-slate-800">₹ {s.total.toFixed(2)}</td>
                  </tr>
                ))}
                {salesHistory.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-6 text-center text-slate-400 font-semibold italic">
                      No payments transacted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Drawer Status & Reconciliation */}
        <div className="space-y-6">
          <div className="unique-form-panel p-6 text-left space-y-4">
            <span className="block text-[10px] font-extrabold text-slate-800 uppercase tracking-wider flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <Database size={14} className="text-blue-600" />
                Register Drawer Status
              </span>
              <span className="px-2 py-0.5 rounded bg-green-100 text-[8px] font-black text-green-700 select-none animate-pulse">
                OPEN
              </span>
            </span>

            <div className="space-y-2 text-xs font-semibold text-slate-500">
              <div className="flex justify-between items-center pb-1 border-b border-slate-200/50">
                <span>Cash in Drawer:</span>
                <span className="text-slate-800 font-bold">₹ {cashPayments.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pb-1 border-b border-slate-200/50">
                <span>UPI Transacted:</span>
                <span className="text-blue-600 font-bold">₹ {upiPayments.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pb-1 border-b border-slate-200/50">
                <span>Card Payments:</span>
                <span className="text-slate-800 font-bold">₹ {cardPayments.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center pt-1">
                <span>Total Turnover:</span>
                <span className="text-emerald-600 font-extrabold text-sm">₹ {totalPayments.toFixed(2)}</span>
              </div>
            </div>

            <button
              onClick={() => alert('Cash Drawer reconciled successfully! Count checks generated.')}
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer text-center"
            >
              Reconcile Drawer Cash
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
