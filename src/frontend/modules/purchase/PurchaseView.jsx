import React from 'react';
import { Database, FileText, Plus } from 'lucide-react';
import { usePurchaseController } from './usePurchaseController';

export default function PurchaseView({ role, setSchemaModalTable }) {
  const {
    purchaseOrders,
    suppliers,
    medicines,
    poSupplier,
    setPoSupplier,
    poMedicine,
    setPoMedicine,
    poQty,
    setPoQty,
    poPrice,
    setPoPrice,
    handleCreatePO,
    approvePO,
    receivePO,
    returnSupplier,
    setReturnSupplier,
    returnMedId,
    setReturnMedId,
    returnQty,
    setReturnQty,
    returnReason,
    setReturnReason,
    handleSupplierReturn
  } = usePurchaseController(role);

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Buy New Stock (Orders List)
            <button 
              onClick={() => setSchemaModalTable('purchase_request')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Order new boxes from suppliers, approve order requests, and receive delivered boxes to update stock levels.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* PO List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText size={15} className="text-blue-600" />
            Order History Book
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Supplier Company</th>
                  <th className="py-2.5">Date Ordered</th>
                  <th className="py-2.5 text-right">Total Bill Amount</th>
                  <th className="py-2.5 text-center">Status</th>
                  <th className="py-2.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {purchaseOrders.map(po => (
                  <tr key={po.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 text-slate-600 font-mono font-bold">{po.id}</td>
                    <td className="py-3 font-bold text-slate-700">{po.supplier}</td>
                    <td className="py-3 text-slate-500 font-semibold">{po.date}</td>
                    <td className="py-3 text-right font-black text-slate-800">₹ {po.total.toFixed(2)}</td>
                    <td className="py-3 text-center">
                      {po.status === 'Goods Received' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200/50">Goods Received (Stock Added)</span>
                      ) : po.status === 'Approved' ? (
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200/50">Approved (On the Way)</span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200/50 animate-pulse">Waiting for Approval</span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      {po.status === 'Pending Approval' ? (
                        <button
                          onClick={() => approvePO(po.id)}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition shadow-sm cursor-pointer"
                        >
                          Approve Order
                        </button>
                      ) : po.status === 'Approved' ? (
                        <button
                          onClick={() => receivePO(po.id)}
                          className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition shadow-sm cursor-pointer"
                        >
                          Log Delivered Stock
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold">✓ Completed</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create PO Request Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Send New Stock Request
          </h4>
          <form onSubmit={handleCreatePO} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Supplier</label>
              <select
                value={poSupplier}
                onChange={(e) => setPoSupplier(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine</label>
              <select
                value={poMedicine}
                onChange={(e) => setPoMedicine(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
              >
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} (Shelf Location: {m.rack})</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Number of Boxes</label>
                <input
                  type="number"
                  placeholder="e.g. 100"
                  value={poQty}
                  onChange={(e) => setPoQty(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price Per Box (₹)</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={poPrice}
                  onChange={(e) => setPoPrice(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Send Stock Order Request
            </button>
          </form>
        </div>

        {/* Return to Supplier Form */}
        <div className="unique-form-panel p-6 text-left space-y-4 border-l-amber-500">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-amber-600" />
            Return Stock to Supplier
          </h4>
          <form onSubmit={handleSupplierReturn} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Supplier</label>
              <select
                value={returnSupplier}
                onChange={(e) => setReturnSupplier(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
              >
                {suppliers.map(s => (
                  <option key={s.id} value={s.name}>{s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine to Return</label>
              <select
                value={returnMedId}
                onChange={(e) => setReturnMedId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
              >
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} (Available: {m.stock} pcs)</option>
                ))}
              </select>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pieces to Return</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={returnQty}
                  onChange={(e) => setReturnQty(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Explain Reason</label>
                <input
                  type="text"
                  placeholder="e.g. Near expiry lot..."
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
              Confirm and Return Stock
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
