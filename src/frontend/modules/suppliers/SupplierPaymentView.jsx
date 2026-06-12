import React, { useState } from 'react';
import { Database, Plus, CreditCard } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function SupplierPaymentView({ setSchemaModalTable }) {
  const {
    suppliers,
    setSuppliers,
    supplierPayments,
    setSupplierPayments,
    supplierLedger,
    setSupplierLedger,
    auditLogs,
    setAuditLogs
  } = useDB();

  // Form states
  const [supplierId, setSupplierId] = useState('');
  const [paymentRef, setPaymentRef] = useState('');
  const [amount, setAmount] = useState('');
  const [method, setMethod] = useState('Bank Transfer');
  const [remarks, setRemarks] = useState('');

  const getSupplierName = (id) => {
    return suppliers.find((s) => s.id === parseInt(id))?.name || 'Unknown Supplier';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amtVal = parseFloat(amount);
    const supIdVal = parseInt(supplierId);

    if (!supIdVal || !paymentRef.trim() || isNaN(amtVal) || amtVal <= 0) {
      alert('Please fill out all required fields with valid values.');
      return;
    }

    const currentSupplier = suppliers.find((s) => s.id === supIdVal);
    if (!currentSupplier) return;

    const newPayment = {
      id: `PAY-SUP-${Date.now().toString().slice(-3)}`,
      supplierId: supIdVal,
      date: new Date().toLocaleString(),
      referenceNumber: paymentRef.trim(),
      amount: amtVal,
      remarks: remarks.trim() || 'N/A',
      method
    };

    // Update payments list
    setSupplierPayments([newPayment, ...supplierPayments]);

    // Deduct Supplier's outstanding balance
    setSuppliers(
      suppliers.map((s) => {
        if (s.id === supIdVal) {
          const newBal = Math.max(0, s.balanceDue - amtVal);
          return {
            ...s,
            balanceDue: newBal,
            paymentStatus: newBal === 0 ? 'Paid' : 'Credit'
          };
        }
        return s;
      })
    );

    // Create double-entry supplier ledger log
    const ledgerObj = {
      id: `LDG-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      supplierId: supIdVal,
      type: 'Payment',
      amount: amtVal,
      remarks: `Recorded payment ${newPayment.referenceNumber} via ${method}`
    };
    setSupplierLedger([ledgerObj, ...supplierLedger]);

    // Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Supplier Payment Recorded',
      details: `Paid ₹ ${amtVal.toFixed(2)} to ${getSupplierName(supIdVal)} (Ref: ${
        newPayment.referenceNumber
      })`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setPaymentRef('');
    setAmount('');
    setRemarks('');
    alert(`Payment recorded successfully and balance due updated.`);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Supplier Payments Ledger
            <button
              onClick={() => setSchemaModalTable('supplier_payment')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Record payments to medicine distributors and check transaction reference histories.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Payments List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <CreditCard size={15} className="text-blue-600 animate-pulse" />
            Supplier Payment History Records
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Date & Time</th>
                  <th className="py-2.5">Supplier Company</th>
                  <th className="py-2.5">Reference Number</th>
                  <th className="py-2.5 text-center">Payment Method</th>
                  <th className="py-2.5">Remarks / Details</th>
                  <th className="py-2.5 text-right font-black">Paid Amount</th>
                </tr>
              </thead>
              <tbody>
                {supplierPayments.map((pay) => (
                  <tr key={pay.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 text-slate-400 font-mono text-[10px]">{pay.date}</td>
                    <td className="py-3 font-bold text-slate-700">{getSupplierName(pay.supplierId)}</td>
                    <td className="py-3 font-bold text-slate-600 font-mono">{pay.referenceNumber}</td>
                    <td className="py-3 text-center">
                      <span className="px-2 py-0.5 rounded bg-slate-100 text-[9px] border border-slate-200 text-slate-600 font-semibold">
                        {pay.method}
                      </span>
                    </td>
                    <td className="py-3 text-slate-500 font-semibold">{pay.remarks}</td>
                    <td className="py-3 text-right font-black text-green-600">₹ {pay.amount.toFixed(2)}</td>
                  </tr>
                ))}
                {supplierPayments.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400 italic">
                      No supplier payments transacted yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Record Payment Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Record Supplier Payment
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Supplier Company *</label>
              <select
                value={supplierId}
                onChange={(e) => setSupplierId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                <option value="">-- Choose Supplier --</option>
                {suppliers.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} (Due: ₹ {s.balanceDue})
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Reference Number *</label>
              <input
                type="text"
                placeholder="e.g. TXN-829420"
                value={paymentRef}
                onChange={(e) => setPaymentRef(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Method</label>
                <select
                  value={method}
                  onChange={(e) => setMethod(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none cursor-pointer"
                >
                  <option value="Bank Transfer">Bank Transfer</option>
                  <option value="Cash">Cash</option>
                  <option value="Cheque">Cheque</option>
                  <option value="UPI / QR">UPI / QR</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Paid Amount (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 2500"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Remarks</label>
              <textarea
                placeholder="Bank receipt details..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none h-16 resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Deduct Balance & Record
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
