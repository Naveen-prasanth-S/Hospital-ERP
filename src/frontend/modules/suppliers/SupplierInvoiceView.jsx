import React, { useState } from 'react';
import { Database, Plus, FileText } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function SupplierInvoiceView({ setSchemaModalTable }) {
  const {
    suppliers,
    setSuppliers,
    supplierInvoices,
    setSupplierInvoices,
    supplierLedger,
    setSupplierLedger,
    auditLogs,
    setAuditLogs
  } = useDB();

  // Form states
  const [supplierId, setSupplierId] = useState('');
  const [invoiceNo, setInvoiceNo] = useState('');
  const [amount, setAmount] = useState('');
  const [remarks, setRemarks] = useState('');

  const getSupplierName = (id) => {
    return suppliers.find((s) => s.id === parseInt(id))?.name || 'Unknown Supplier';
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    const amtVal = parseFloat(amount);
    const supIdVal = parseInt(supplierId);

    if (!supIdVal || !invoiceNo.trim() || isNaN(amtVal) || amtVal <= 0) {
      alert('Please fill out all required fields with valid values.');
      return;
    }

    const newInvoice = {
      id: `INV-SUP-${Date.now().toString().slice(-3)}`,
      supplierId: supIdVal,
      date: new Date().toLocaleString(),
      invoiceNumber: invoiceNo.trim(),
      amount: amtVal,
      remarks: remarks.trim() || 'N/A',
      status: 'Unpaid'
    };

    // Update invoices list
    setSupplierInvoices([newInvoice, ...supplierInvoices]);

    // Add to Supplier's outstanding balance
    setSuppliers(
      suppliers.map((s) =>
        s.id === supIdVal
          ? { ...s, balanceDue: s.balanceDue + amtVal, paymentStatus: 'Credit' }
          : s
      )
    );

    // Create double-entry supplier ledger log
    const ledgerObj = {
      id: `LDG-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      supplierId: supIdVal,
      type: 'Invoice',
      amount: amtVal,
      remarks: `Invoice ${newInvoice.invoiceNumber} recorded: ${newInvoice.remarks}`
    };
    setSupplierLedger([ledgerObj, ...supplierLedger]);

    // Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Supplier Invoice Logged',
      details: `Logged invoice ${newInvoice.invoiceNumber} (₹ ${amtVal}) for ${getSupplierName(
        supIdVal
      )}`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setInvoiceNo('');
    setAmount('');
    setRemarks('');
    alert(`Invoice ${newInvoice.invoiceNumber} registered and balance due updated.`);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Supplier Invoices Ledger
            <button
              onClick={() => setSchemaModalTable('supplier_invoice')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Track and log accounts payable billing statements from pharmaceutical vendors.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Invoices List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText size={15} className="text-blue-600 animate-pulse" />
            Supplier Invoice Ledger Records
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Date & Time</th>
                  <th className="py-2.5">Supplier Company</th>
                  <th className="py-2.5">Invoice Number</th>
                  <th className="py-2.5">Remarks / Details</th>
                  <th className="py-2.5 text-right font-black">Amount</th>
                </tr>
              </thead>
              <tbody>
                {supplierInvoices.map((inv) => (
                  <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 text-slate-400 font-mono text-[10px]">{inv.date}</td>
                    <td className="py-3 font-bold text-slate-700">{getSupplierName(inv.supplierId)}</td>
                    <td className="py-3 font-bold text-slate-600 font-mono">{inv.invoiceNumber}</td>
                    <td className="py-3 text-slate-500 font-semibold">{inv.remarks}</td>
                    <td className="py-3 text-right font-black text-slate-800">₹ {inv.amount.toFixed(2)}</td>
                  </tr>
                ))}
                {supplierInvoices.length === 0 && (
                  <tr>
                    <td colSpan="5" className="py-8 text-center text-slate-400 italic">
                      No supplier invoices logged yet.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Log Invoice Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Register Supplier Invoice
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
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Supplier Invoice Number *</label>
              <input
                type="text"
                placeholder="e.g. BILL-9922"
                value={invoiceNo}
                onChange={(e) => setInvoiceNo(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Bill Amount (₹) *</label>
              <input
                type="number"
                step="0.01"
                placeholder="e.g. 5000"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Invoice Details / Remarks</label>
              <textarea
                placeholder="Items or terms list..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none h-16 resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Log Invoice & Add to Balance
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
