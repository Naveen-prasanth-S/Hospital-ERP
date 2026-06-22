import React, { useState } from 'react';
import { Database, Truck, Plus, FileText, CreditCard, ClipboardList, Search, X } from 'lucide-react';
import { useSupplierController } from './useSupplierController';
import { SupplierModel } from './SupplierModel';

export default function SupplierView({ role, setSchemaModalTable }) {
  const isFinancier = role === 'Admin' || role === 'Pharmacy Manager';
  const {
    suppliers,
    newSupplier,
    setNewSupplier,
    handleAddSupplier,

    // Invoices
    supplierInvoices,
    invoiceSupplierId,
    setInvoiceSupplierId,
    invoiceNumber,
    setInvoiceNumber,
    invoiceAmount,
    setInvoiceAmount,
    invoiceVehicleNumber,
    setInvoiceVehicleNumber,
    invoiceDeliveredBy,
    setInvoiceDeliveredBy,
    invoiceReceivedBy,
    setInvoiceReceivedBy,
    invoiceContactNumber,
    setInvoiceContactNumber,
    invoiceRemarks,
    setInvoiceRemarks,
    handleAddInvoice,

    // Payments
    supplierPayments,
    paymentSupplierId,
    setPaymentSupplierId,
    paymentRefNumber,
    setPaymentRefNumber,
    paymentAmount,
    setPaymentAmount,
    paymentMethod,
    setPaymentMethod,
    paymentRemarks,
    setPaymentRemarks,
    handleRecordPayment,

    // Ledger
    supplierLedger
  } = useSupplierController();

  const [activeTab, setActiveTab] = useState('master');
  const [ledgerFilterSupplierId, setLedgerFilterSupplierId] = useState('');

  const [isSupplierFormOpen, setIsSupplierFormOpen] = useState(false);
  const [isInvoiceFormOpen, setIsInvoiceFormOpen] = useState(false);
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false);

  const handleSubmitSupplier = async (e) => {
    e.preventDefault();
    const validation = SupplierModel.validate(newSupplier);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }
    await handleAddSupplier(e);
    setIsSupplierFormOpen(false);
  };

  const handleSubmitInvoice = (e) => {
    e.preventDefault();
    const amt = parseFloat(invoiceAmount);
    if (!invoiceSupplierId) {
      alert('Please select a supplier.');
      return;
    }
    if (!invoiceNumber.trim()) {
      alert('Please enter an invoice number.');
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid amount.');
      return;
    }
    handleAddInvoice(e);
    setIsInvoiceFormOpen(false);
  };

  const handleSubmitPayment = (e) => {
    e.preventDefault();
    const amt = parseFloat(paymentAmount);
    if (!paymentSupplierId) {
      alert('Please select a supplier.');
      return;
    }
    if (!paymentRefNumber.trim()) {
      alert('Please enter a payment reference number.');
      return;
    }
    if (isNaN(amt) || amt <= 0) {
      alert('Please enter a valid payment amount.');
      return;
    }
    handleRecordPayment(e);
    setIsPaymentFormOpen(false);
  };

  // Helper to get supplier name by ID
  const getSupplierName = (id) => {
    return suppliers.find(s => s.id === id)?.name || 'Unknown Supplier';
  };

  // Filtered ledger based on supplier selection
  const filteredLedger = ledgerFilterSupplierId
    ? supplierLedger.filter(entry => entry.supplierId === ledgerFilterSupplierId)
    : supplierLedger;

  return (
    <div className="space-y-6">
      <div className="text-left flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Supplier & Procurement Management
            <button 
              onClick={() => setSchemaModalTable('supplier_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400 font-medium">Manage medicine suppliers, register supplier invoices, record payments, and view transaction ledgers.</p>
        </div>

        {/* Action Button based on Active Tab */}
        {activeTab === 'master' && (
          <button
            onClick={() => setIsSupplierFormOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow shadow-blue-500/20 hover:shadow-lg hover:-translate-y-0.5 transform cursor-pointer ml-auto md:ml-0"
          >
            <Plus size={14} />
            Add Supplier Profile
          </button>
        )}
        {activeTab === 'invoices' && (
          <button
            onClick={() => setIsInvoiceFormOpen(true)}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow shadow-blue-500/20 hover:shadow-lg hover:-translate-y-0.5 transform cursor-pointer ml-auto md:ml-0"
          >
            <Plus size={14} />
            Log Supplier Invoice
          </button>
        )}
        {activeTab === 'payments' && (
          <button
            onClick={() => setIsPaymentFormOpen(true)}
            disabled={!isFinancier}
            className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 text-white rounded-xl text-xs font-bold transition shadow shadow-blue-500/20 hover:shadow-lg hover:-translate-y-0.5 transform cursor-pointer disabled:cursor-not-allowed disabled:transform-none ml-auto md:ml-0"
          >
            <Plus size={14} />
            Record Supplier Payment
          </button>
        )}
      </div>

      {/* Tabs list */}
      <div className="flex flex-wrap gap-2 border-b border-slate-200 pb-1.5 text-left">
        <button
          onClick={() => setActiveTab('master')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'master'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <Truck size={14} /> Distributors Master
        </button>
        <button
          onClick={() => setActiveTab('invoices')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'invoices'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <FileText size={14} /> Log Supplier Invoices
        </button>
        <button
          onClick={() => setActiveTab('payments')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'payments'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <CreditCard size={14} /> Supplier Payments History
        </button>
        <button
          onClick={() => setActiveTab('ledger')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
            activeTab === 'ledger'
              ? 'bg-blue-600 text-white shadow-sm'
              : 'bg-slate-50 text-slate-500 hover:bg-slate-100'
          }`}
        >
          <ClipboardList size={14} /> Supplier Ledger Statement
        </button>
      </div>

      {/* 1. DISTRIBUTORS MASTER VIEW */}
      {activeTab === 'master' && (
        <div className="animate-fade-in-up">
          {/* Supplier List */}
          <div className="unique-card p-6 text-left space-y-4">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <Truck size={15} className="text-blue-600" />
              Our Suppliers & Money Ledger
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                    <th className="py-2.5">Supplier Company Name</th>
                    <th className="py-2.5">Contact Person Name</th>
                    <th className="py-2.5">Money We Owe Them</th>
                    <th className="py-2.5 text-center">Bills Status</th>
                    <th className="py-2.5 text-center">Returned Boxes</th>
                  </tr>
                </thead>
                <tbody>
                  {suppliers.map(s => (
                    <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 font-bold text-slate-700">
                        <div>{s.name}</div>
                        <div className="text-[10px] text-slate-400 font-mono">{s.email}</div>
                      </td>
                      <td className="py-3 text-slate-500 font-semibold">{s.contact}</td>
                      <td className="py-3 font-black text-slate-700">₹ {s.balanceDue.toFixed(2)}</td>
                      <td className="py-3 text-center">
                        {s.paymentStatus === 'Paid' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200/50">Paid (Settled)</span>
                        ) : s.paymentStatus === 'Credit' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200/50 animate-pulse">Owe Money (Credit)</span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-red-700 bg-red-50 border border-red-200/50">Pending Pay</span>
                        )}
                      </td>
                      <td className="py-3 text-center font-bold text-slate-700">{s.returnsCount} returned boxes</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 2. LOG SUPPLIER INVOICES VIEW */}
      {activeTab === 'invoices' && (
        <div className="animate-fade-in-up">
          {/* Supplier Invoices List */}
          <div className="unique-card p-6 text-left space-y-4">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <FileText size={15} className="text-blue-600" />
              Supplier Invoices Ledger (`supplier_invoice`)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                    <th className="py-2.5">Date & Time</th>
                    <th className="py-2.5">Supplier Company</th>
                    <th className="py-2.5">Invoice Number</th>
                    <th className="py-2.5">Vehicle &amp; Contact</th>
                    <th className="py-2.5">Delivered By</th>
                    <th className="py-2.5">Received By</th>
                    <th className="py-2.5">Remarks / details</th>
                    <th className="py-2.5 text-right font-black">Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierInvoices.map(inv => (
                    <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 text-slate-400 font-mono text-[10px]">{inv.date}</td>
                      <td className="py-3 font-bold text-slate-700">{getSupplierName(inv.supplierId)}</td>
                      <td className="py-3 font-bold text-slate-600 font-mono">{inv.invoiceNumber}</td>
                      <td className="py-3 text-slate-600">
                        <div className="font-bold font-mono">{inv.vehicleNumber || '—'}</div>
                        <div className="text-[10px] text-slate-400">{inv.contactNumber || '—'}</div>
                      </td>
                      <td className="py-3 text-slate-500 font-semibold">{inv.deliveredBy || '—'}</td>
                      <td className="py-3 text-slate-500 font-semibold">{inv.receivedBy || '—'}</td>
                      <td className="py-3 text-slate-500 font-semibold">{inv.remarks}</td>
                      <td className="py-3 text-right font-black text-slate-800 font-sans">₹ {inv.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                  {supplierInvoices.length === 0 && (
                    <tr>
                      <td colSpan="8" className="py-8 text-center text-slate-400 italic">No supplier invoices logged yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 3. SUPPLIER PAYMENTS HISTORY VIEW */}
      {activeTab === 'payments' && (
        <div className="animate-fade-in-up">
          {/* Supplier Payments List */}
          <div className="unique-card p-6 text-left space-y-4">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <CreditCard size={15} className="text-blue-600" />
              Supplier Payments History (`supplier_payment`)
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                    <th className="py-2.5">Date & Time</th>
                    <th className="py-2.5">Supplier Company</th>
                    <th className="py-2.5">Reference Number</th>
                    <th className="py-2.5">Payment Method</th>
                    <th className="py-2.5">Notes</th>
                    <th className="py-2.5 text-right font-black">Paid Amount</th>
                  </tr>
                </thead>
                <tbody>
                  {supplierPayments.map(pay => (
                    <tr key={pay.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 text-slate-400 font-mono text-[10px]">{pay.date}</td>
                      <td className="py-3 font-bold text-slate-700">{getSupplierName(pay.supplierId)}</td>
                      <td className="py-3 font-bold text-slate-600 font-mono">{pay.referenceNumber}</td>
                      <td className="py-3 text-center text-slate-500 font-bold">
                        <span className="px-2 py-0.5 rounded bg-slate-100 text-[9px] border border-slate-200 text-slate-600">{pay.method}</span>
                      </td>
                      <td className="py-3 text-slate-500 font-semibold">{pay.remarks}</td>
                      <td className="py-3 text-right font-black text-green-600">₹ {pay.amount.toFixed(2)}</td>
                    </tr>
                  ))}
                  {supplierPayments.length === 0 && (
                    <tr>
                      <td colSpan="6" className="py-8 text-center text-slate-400 italic">No supplier payments transacted yet.</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* 4. SUPPLIER LEDGER STATEMENT VIEW */}
      {activeTab === 'ledger' && (
        <div className="unique-card p-6 text-left space-y-4 animate-fade-in-up">
          <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
            <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
              <ClipboardList size={15} className="text-blue-600" />
              Distributor Transaction Ledger (`supplier_ledger`)
            </h4>
            
            {/* Filter Ledger by Supplier */}
            <div className="flex items-center gap-2">
              <span className="text-[10px] font-bold text-slate-400 uppercase">Filter Supplier:</span>
              <select
                value={ledgerFilterSupplierId}
                onChange={(e) => setLedgerFilterSupplierId(e.target.value)}
                className="p-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none cursor-pointer w-48 font-bold text-slate-700"
              >
                <option value="">-- All Distributors --</option>
                {suppliers.map(s => (
                  <option key={s.id} value={s.id}>{s.name}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 text-slate-400 uppercase font-bold text-[9px] border-b border-slate-200/50">
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Supplier Name</th>
                  <th className="py-2.5 px-3 text-center">Type</th>
                  <th className="py-2.5 px-3">Transaction details</th>
                  <th className="py-2.5 px-3 text-right">Debit (Owed)</th>
                  <th className="py-2.5 px-3 text-right">Credit (Paid)</th>
                </tr>
              </thead>
              <tbody>
                {filteredLedger.map((entry) => (
                  <tr key={entry.id} className="border-b border-slate-100 hover:bg-slate-50/50 font-mono text-[10.5px]">
                    <td className="py-2.5 px-3 text-slate-400 font-semibold">{entry.date}</td>
                    <td className="py-2.5 px-3 font-bold text-slate-700 font-sans">{getSupplierName(entry.supplierId)}</td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase border ${
                        entry.type === 'Invoice'
                          ? 'bg-amber-50 text-amber-700 border-amber-200/50'
                          : 'bg-blue-50 text-blue-700 border-blue-200/50'
                      }`}>
                        {entry.type}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-slate-500 font-sans font-semibold">{entry.remarks}</td>
                    <td className="py-2.5 px-3 text-right font-black text-red-500">
                      {entry.type === 'Invoice' ? `₹ ${entry.amount.toFixed(2)}` : '-'}
                    </td>
                    <td className="py-2.5 px-3 text-right font-black text-green-600">
                      {entry.type === 'Payment' ? `₹ ${entry.amount.toFixed(2)}` : '-'}
                    </td>
                  </tr>
                ))}
                {filteredLedger.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400 italic">No ledger transactions found.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* --- Modals --- */}

      {/* 1. Add Supplier Form Modal */}
      {isSupplierFormOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 w-full max-w-md text-left relative overflow-hidden transition-all transform duration-300 animate-in fade-in zoom-in-95">
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="flex items-center gap-2">
                <Plus size={15} className="text-blue-600" />
                Add New Supplier Profile
              </span>
              <button 
                onClick={() => setIsSupplierFormOpen(false)} 
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer" 
                title="Close"
              >
                <X size={14} />
              </button>
            </h4>
            <form onSubmit={handleSubmitSupplier} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Supplier Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. Novartis Distribution"
                  value={newSupplier.name}
                  onChange={(e) => setNewSupplier({ ...newSupplier, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Contact Person Name</label>
                <input
                  type="text"
                  placeholder="e.g. Alice Cooper"
                  value={newSupplier.contact}
                  onChange={(e) => setNewSupplier({ ...newSupplier, contact: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+91..."
                    value={newSupplier.phone}
                    onChange={(e) => setNewSupplier({ ...newSupplier, phone: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
                  <input
                    type="email"
                    placeholder="billing@company.com"
                    value={newSupplier.email}
                    onChange={(e) => setNewSupplier({ ...newSupplier, email: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>
              <button
                type="submit"
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
              >
                Save Supplier Profile to Catalog
              </button>
            </form>
          </div>
        </div>
      )}

      {/* 2. Log Invoice Form Modal */}
      {isInvoiceFormOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 w-full max-w-lg text-left relative overflow-hidden transition-all transform duration-300 animate-in fade-in zoom-in-95">
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="flex items-center gap-2">
                <Plus size={15} className="text-blue-600" />
                Register Supplier Invoice
              </span>
              <button 
                onClick={() => setIsInvoiceFormOpen(false)} 
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer" 
                title="Close"
              >
                <X size={14} />
              </button>
            </h4>
            <form onSubmit={handleSubmitInvoice} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Supplier Company</label>
                <select
                  value={invoiceSupplierId}
                  onChange={(e) => setInvoiceSupplierId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                  required
                >
                  <option value="">-- Choose Supplier --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name} (Balance: ₹ {s.balanceDue})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Supplier Invoice Number</label>
                <input
                  type="text"
                  placeholder="e.g. BILL-9922"
                  value={invoiceNumber}
                  onChange={(e) => setInvoiceNumber(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Total Bill Amount (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 5000"
                  value={invoiceAmount}
                  onChange={(e) => setInvoiceAmount(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  required
                />
              </div>

              {/* Delivery Logistics details */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Vehicle No.</label>
                  <input
                    type="text"
                    placeholder="e.g. MH-12-PQ-9988"
                    value={invoiceVehicleNumber}
                    onChange={(e) => setInvoiceVehicleNumber(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivery Contact No.</label>
                  <input
                    type="text"
                    placeholder="e.g. +91 998877..."
                    value={invoiceContactNumber}
                    onChange={(e) => setInvoiceContactNumber(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Delivered By (Given By)</label>
                  <input
                    type="text"
                    placeholder="e.g. Ramesh Kumar"
                    value={invoiceDeliveredBy}
                    onChange={(e) => setInvoiceDeliveredBy(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Received By (Taken By)</label>
                  <input
                    type="text"
                    placeholder="e.g. Karan Singh"
                    value={invoiceReceivedBy}
                    onChange={(e) => setInvoiceReceivedBy(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  />
                </div>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Invoice Details / Remarks</label>
                <textarea
                  placeholder="Items or terms list..."
                  value={invoiceRemarks}
                  onChange={(e) => setInvoiceRemarks(e.target.value)}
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
      )}

      {/* 3. Record Payment Form Modal */}
      {isPaymentFormOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 w-full max-w-md text-left relative overflow-hidden transition-all transform duration-300 animate-in fade-in zoom-in-95">
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="flex items-center gap-2">
                <Plus size={15} className="text-blue-600" />
                Record Supplier Payment
              </span>
              <button 
                onClick={() => setIsPaymentFormOpen(false)} 
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer" 
                title="Close"
              >
                <X size={14} />
              </button>
            </h4>
            <form onSubmit={handleSubmitPayment} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Supplier Company {!isFinancier && '🔒'}</label>
                <select
                  value={paymentSupplierId}
                  onChange={(e) => setPaymentSupplierId(e.target.value)}
                  disabled={!isFinancier}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                  required
                >
                  <option value="">-- Choose Supplier --</option>
                  {suppliers.map(s => (
                    <option key={s.id} value={s.id}>{s.name} (Due: ₹ {s.balanceDue})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Transaction Ref. Number {!isFinancier && '🔒'}</label>
                <input
                  type="text"
                  placeholder="e.g. TXN-829420"
                  value={paymentRefNumber}
                  onChange={(e) => setPaymentRefNumber(e.target.value)}
                  disabled={!isFinancier}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                  required
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Payment Method {!isFinancier && '🔒'}</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                    disabled={!isFinancier}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none cursor-pointer disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                  >
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Cash">Cash</option>
                    <option value="Cheque">Cheque</option>
                    <option value="UPI / QR">UPI / QR</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Paid Amount (₹) {!isFinancier && '🔒'}</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 2500"
                    value={paymentAmount}
                    onChange={(e) => setPaymentAmount(e.target.value)}
                    disabled={!isFinancier}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                    required
                  />
                </div>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Internal Remarks {!isFinancier && '🔒'}</label>
                <textarea
                  placeholder="Bank details or description..."
                  value={paymentRemarks}
                  onChange={(e) => setPaymentRemarks(e.target.value)}
                  disabled={!isFinancier}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none h-16 resize-none disabled:bg-slate-100 disabled:text-slate-400 disabled:cursor-not-allowed"
                />
              </div>
              <button
                type="submit"
                disabled={!isFinancier}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-slate-300 disabled:text-slate-500 disabled:cursor-not-allowed text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
              >
                {isFinancier ? 'Record Payment & Deduct Balance' : 'Record Payment Locked (Admin/Manager Only) 🔒'}
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
