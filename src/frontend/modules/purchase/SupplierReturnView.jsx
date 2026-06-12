import React, { useState } from 'react';
import { Database, Plus, RefreshCw } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function SupplierReturnView({ setSchemaModalTable }) {
  const {
    suppliers,
    setSuppliers,
    medicines,
    setMedicines,
    inventoryLogs,
    setInventoryLogs,
    auditLogs,
    setAuditLogs
  } = useDB();

  // Form states
  const [returnSupplier, setReturnSupplier] = useState(suppliers[0]?.name || '');
  const [returnMedId, setReturnMedId] = useState(medicines[0]?.id || '');
  const [returnQty, setReturnQty] = useState('');
  const [returnReason, setReturnReason] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    const qtyVal = parseInt(returnQty);
    const mIdVal = parseInt(returnMedId);

    if (!qtyVal || isNaN(qtyVal) || qtyVal <= 0) {
      alert('Provide a valid return quantity.');
      return;
    }

    const med = medicines.find((m) => m.id === mIdVal);
    if (!med) return;

    if (med.stock < qtyVal) {
      alert(`Cannot return ${qtyVal} pcs. We only have ${med.stock} pcs of ${med.name} on shelves.`);
      return;
    }

    // Deduct stock
    setMedicines(
      medicines.map((m) => (m.id === mIdVal ? { ...m, stock: Math.max(0, m.stock - qtyVal) } : m))
    );

    // Increment supplier return count
    setSuppliers(
      suppliers.map((s) =>
        s.name === returnSupplier ? { ...s, returnsCount: s.returnsCount + qtyVal } : s
      )
    );

    // Log Stock transaction
    const logObj = {
      id: `TRX-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      medicineName: med.name,
      type: 'Stock Out',
      qty: qtyVal,
      user: 'Admin',
      remarks: `Returned to ${returnSupplier}: ${returnReason || 'Defective'}`
    };
    setInventoryLogs([logObj, ...inventoryLogs]);

    // Log to Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Supplier Return logged',
      details: `Returned ${qtyVal} pcs of ${med.name} to ${returnSupplier}`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setReturnQty('');
    setReturnReason('');
    alert(`Successfully returned ${qtyVal} pcs of ${med.name} to ${returnSupplier}.`);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Supplier Returns Desk
            <button
              onClick={() => setSchemaModalTable('supplier_return')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400 font-medium">Log medicine stocks sent back to suppliers due to defects or expirations.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Suppliers List with returned count */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <RefreshCw size={15} className="text-blue-600" />
            Distributor Returns Ledger
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Distributor Name</th>
                  <th className="py-2.5">Primary Liaison</th>
                  <th className="py-2.5 text-center">Returned Count</th>
                  <th className="py-2.5 text-center">Balance Due</th>
                </tr>
              </thead>
              <tbody>
                {suppliers.map((s) => (
                  <tr key={s.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-bold text-slate-800">{s.name}</td>
                    <td className="py-3 text-slate-500 font-semibold">{s.contact}</td>
                    <td className="py-3 text-center font-bold text-amber-600">{s.returnsCount} boxes</td>
                    <td className="py-3 text-center font-bold text-slate-700">₹ {s.balanceDue.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Return to Supplier Form */}
        <div className="unique-form-panel p-6 text-left space-y-4 border-l-amber-500">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-amber-600" />
            Return Stock to Supplier
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Supplier *</label>
              <select
                value={returnSupplier}
                onChange={(e) => setReturnSupplier(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                {suppliers.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine *</label>
              <select
                value={returnMedId}
                onChange={(e) => setReturnMedId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Stock: {m.stock} pcs)
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pieces to Return *</label>
                <input
                  type="number"
                  placeholder="e.g. 10"
                  value={returnQty}
                  onChange={(e) => setReturnQty(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Explain Reason *</label>
                <input
                  type="text"
                  placeholder="e.g. Broken packaging"
                  value={returnReason}
                  onChange={(e) => setReturnReason(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Confirm Return
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
