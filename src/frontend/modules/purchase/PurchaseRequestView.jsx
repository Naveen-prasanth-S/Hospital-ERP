import React, { useState } from 'react';
import { Database, Plus, FileText, Check } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function PurchaseRequestView({ setSchemaModalTable }) {
  const {
    purchaseOrders,
    setPurchaseOrders,
    suppliers,
    medicines,
    notifications,
    setNotifications
  } = useDB();

  const [supplier, setSupplier] = useState(suppliers[0]?.name || '');
  const [medId, setMedId] = useState(medicines[0]?.id || '');
  const [qty, setQty] = useState('');
  const [price, setPrice] = useState('');

  const pendingRequests = purchaseOrders.filter((po) => po.status === 'Pending Approval');

  const handleSubmit = (e) => {
    e.preventDefault();
    const qtyVal = parseInt(qty);
    const priceVal = parseFloat(price);
    if (!qtyVal || qtyVal <= 0 || !priceVal || priceVal <= 0) {
      alert('Provide valid quantity and price estimates.');
      return;
    }

    const newPO = {
      id: `PO-2026-0${purchaseOrders.length + 1}`,
      supplier: supplier || suppliers[0]?.name,
      date: new Date().toISOString().split('T')[0],
      total: qtyVal * priceVal,
      status: 'Pending Approval'
    };

    setPurchaseOrders([...purchaseOrders, newPO]);

    setNotifications([
      {
        id: Date.now(),
        type: 'info',
        message: `Approval required for Purchase Request ${newPO.id} (${newPO.supplier})`,
        time: 'Just now',
        resolved: false
      },
      ...notifications
    ]);

    setQty('');
    setPrice('');
    alert(`Purchase request ${newPO.id} logged as Pending Approval.`);
  };

  const approvePO = (id) => {
    setPurchaseOrders(
      purchaseOrders.map((po) => (po.id === id ? { ...po, status: 'Approved' } : po))
    );
    alert(`Purchase Request ${id} approved and converted to Purchase Order.`);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left">
        <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
          Purchase Request Desk
          <button
            onClick={() => setSchemaModalTable('purchase_request')}
            className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
            title="View Schema"
          >
            <Database size={14} />
          </button>
        </h3>
        <p className="text-xs text-slate-400">Log new stock requests from suppliers and submit them for validation.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Pending Requests List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText size={15} className="text-blue-600 animate-pulse" />
            Requests Awaiting Validation
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Request ID</th>
                  <th className="py-2.5">Supplier Company</th>
                  <th className="py-2.5">Requested Date</th>
                  <th className="py-2.5 text-right">Estimated Total</th>
                  <th className="py-2.5 text-center">Status</th>
                  <th className="py-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map((po) => (
                  <tr key={po.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-mono font-bold text-slate-600">{po.id}</td>
                    <td className="py-3 font-bold text-slate-800">{po.supplier}</td>
                    <td className="py-3 text-slate-500 font-semibold">{po.date}</td>
                    <td className="py-3 text-right font-black text-slate-800">₹ {po.total.toFixed(2)}</td>
                    <td className="py-3 text-center">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200">
                        {po.status}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => approvePO(po.id)}
                        className="px-2.5 py-1 bg-green-600 hover:bg-green-700 text-white rounded-lg text-[10px] font-bold transition shadow-sm cursor-pointer"
                      >
                        Approve
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingRequests.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-8 text-center text-slate-400 font-semibold italic">
                      No purchase requests pending approval.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Request Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            New Purchase Request
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Supplier *</label>
              <select
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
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
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Medicine *</label>
              <select
                value={medId}
                onChange={(e) => setMedId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                {medicines.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Est. Quantity *</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={qty}
                  onChange={(e) => setQty(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price per Box *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="e.g. 120"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Submit Request
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
