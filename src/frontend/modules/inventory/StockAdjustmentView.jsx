import React, { useState } from 'react';
import { Database, Edit3 } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function StockAdjustmentView({ setSchemaModalTable }) {
  const {
    medicines,
    setMedicines,
    inventoryLogs,
    setInventoryLogs,
    auditLogs,
    setAuditLogs
  } = useDB();

  // Form states
  const [adjMedId, setAdjMedId] = useState(medicines[0]?.id || '');
  const [adjQty, setAdjQty] = useState('');
  const [adjType, setAdjType] = useState('In');
  const [adjRemarks, setAdjRemarks] = useState('');

  const handleStockAdjustment = (e) => {
    e.preventDefault();
    const qtyVal = parseInt(adjQty);
    const medIdVal = parseInt(adjMedId);

    if (!qtyVal || isNaN(qtyVal) || qtyVal <= 0) {
      alert('Provide a valid box quantity.');
      return;
    }

    const med = medicines.find((m) => m.id === medIdVal);
    if (!med) return;

    const netQty = adjType === 'In' ? qtyVal : -qtyVal;

    // Check if adjustment would drop stock below zero
    if (med.stock + netQty < 0) {
      alert(`Invalid adjustment. Shelf stock cannot go below 0 (Currently has ${med.stock} pcs).`);
      return;
    }

    // Update medicines stock
    setMedicines(
      medicines.map((m) =>
        m.id === medIdVal ? { ...m, stock: m.stock + netQty } : m
      )
    );

    // Log Stock transaction
    const logObj = {
      id: `TRX-${Date.now().toString().slice(-3)}`,
      date: new Date().toLocaleString(),
      medicineName: med.name,
      type: adjType === 'In' ? 'Stock In' : 'Stock Out',
      qty: netQty,
      user: 'Pharmacist',
      remarks: adjRemarks.trim() || 'Manual adjustment'
    };
    setInventoryLogs([logObj, ...inventoryLogs]);

    // Log to Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Pharmacist',
      action: 'Stock Adjustment',
      details: `Adjusted ${med.name} stock by ${netQty > 0 ? '+' : ''}${netQty} pcs. Reason: ${
        adjRemarks || 'None'
      }`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setAdjQty('');
    setAdjRemarks('');
    alert('Stock adjustment submitted successfully.');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Stock Adjustment Desk
            <button
              onClick={() => setSchemaModalTable('inventory_stock')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Correct physical stock levels for damages, shrinkage, or counting errors.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Stock Log History */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Database size={15} className="text-blue-600" />
            Stock In / Out Movement History Ledger
          </h4>
          <div className="overflow-x-auto border border-slate-100 rounded-xl">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5 px-3">Trx ID</th>
                  <th className="py-2.5 px-3">Date & Time</th>
                  <th className="py-2.5 px-3">Medicine Name</th>
                  <th className="py-2.5 px-3 text-center">Movement Type</th>
                  <th className="py-2.5 px-3 text-center">Quantity</th>
                  <th className="py-2.5 px-3">User</th>
                  <th className="py-2.5 px-3">Remarks / Reason</th>
                </tr>
              </thead>
              <tbody>
                {inventoryLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-mono font-bold text-slate-600">{log.id}</td>
                    <td className="py-3 px-3 text-slate-400 font-mono text-[10px]">{log.date}</td>
                    <td className="py-3 px-3 font-bold text-slate-700">{log.medicineName}</td>
                    <td className="py-3 px-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          log.type === 'Stock In' ? 'text-blue-700 bg-blue-50' : 'text-red-700 bg-red-50'
                        }`}
                      >
                        {log.type}
                      </span>
                    </td>
                    <td className="py-3 px-3 text-center font-bold text-slate-800">
                      {Math.abs(log.qty)} pcs
                    </td>
                    <td className="py-3 px-3 text-slate-500 font-semibold">{log.user}</td>
                    <td className="py-3 px-3 text-slate-500 font-medium">{log.remarks}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Stock Correction adjustments Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Edit3 size={15} className="text-blue-600" />
            Log Stock Correction
          </h4>
          <form onSubmit={handleStockAdjustment} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine *</label>
              <select
                value={adjMedId}
                onChange={(e) => setAdjMedId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Shelf: {m.stock} pcs)
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Adjustment Type *</label>
                <select
                  value={adjType}
                  onChange={(e) => setAdjType(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none cursor-pointer"
                >
                  <option value="In">Add Stock (+)</option>
                  <option value="Out">Remove Stock (-)</option>
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Quantity *</label>
                <input
                  type="number"
                  placeholder="e.g. 10"
                  value={adjQty}
                  onChange={(e) => setAdjQty(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Explain Reason *</label>
              <textarea
                rows="3"
                placeholder="e.g. Water damage, count errors..."
                value={adjRemarks}
                onChange={(e) => setAdjRemarks(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none h-20 resize-none"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Apply Adjustment
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
