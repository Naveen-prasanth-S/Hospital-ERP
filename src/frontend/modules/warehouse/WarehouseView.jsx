import React from 'react';
import { Database, Package, ArrowLeftRight } from 'lucide-react';
import { useWarehouseController } from './useWarehouseController';

export default function WarehouseView({ role, setSchemaModalTable }) {
  const {
    medicines,
    warehouseStock,
    transferMedId,
    setTransferMedId,
    transferQty,
    setTransferQty,
    transferDirection,
    setTransferDirection,
    handleWarehouseTransfer
  } = useWarehouseController(role);

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Move Stock to Warehouse
            <button 
              onClick={() => setSchemaModalTable('warehouse_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Move medicine boxes between main warehouse storage room and front shop display shelves easily.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Warehouse Stock Grid */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Package size={15} className="text-blue-600" />
            Stock Boxes Stored in Warehouse
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Medicine Name</th>
                  <th className="py-2.5 text-center">Warehouse Storage Area Location</th>
                  <th className="py-2.5 text-center">Boxes Count in Warehouse</th>
                  <th className="py-2.5 text-center">Assigned Shelf in Front Shop</th>
                </tr>
              </thead>
              <tbody>
                {warehouseStock.map((w, idx) => {
                  const associatedMed = medicines.find(m => m.id === w.medicineId);
                  return (
                    <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 font-bold text-slate-700">{w.name}</td>
                      <td className="py-3 text-center text-slate-500 font-mono">{w.location}</td>
                      <td className="py-3 text-center font-black text-blue-600">{w.qty} bulk boxes</td>
                      <td className="py-3 text-center">
                        <span className="px-2.5 py-0.5 bg-slate-100 rounded text-slate-600 font-bold border border-slate-200/50">
                          {associatedMed?.rack || 'Unallocated'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {warehouseStock.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-400 font-semibold font-sans">
                      Warehouse is empty. No stock boxes logged.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Transfer Control Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ArrowLeftRight size={15} className="text-blue-600" />
            Move Stock Boxes
          </h4>
          <form onSubmit={handleWarehouseTransfer} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine to Move</label>
              <select
                value={transferMedId}
                onChange={(e) => setTransferMedId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
              >
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} (Shelf Location Stock: {m.stock} pcs)</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Where to Move It?</label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setTransferDirection('RackToWH')}
                  className={`w-full py-2.5 rounded-xl text-[10px] font-bold border transition cursor-pointer text-center ${
                    transferDirection === 'RackToWH'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-black'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  Move from Shop Shelf → to Warehouse Storage
                </button>
                <button
                  type="button"
                  onClick={() => setTransferDirection('WHToRack')}
                  className={`w-full py-2.5 rounded-xl text-[10px] font-bold border transition cursor-pointer text-center ${
                    transferDirection === 'WHToRack'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-black'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  Move from Warehouse Storage → to Shop Shelf
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Number of Boxes to Move</label>
              <input
                type="number"
                placeholder="e.g. 50"
                value={transferQty}
                onChange={(e) => setTransferQty(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Submit Stock Move
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
