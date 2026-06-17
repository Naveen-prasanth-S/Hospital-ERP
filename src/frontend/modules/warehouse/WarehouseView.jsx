import React from 'react';
import { Database, Package, ArrowLeftRight, Settings } from 'lucide-react';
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
    sourceWarehouse,
    setSourceWarehouse,
    targetOutlet,
    setTargetOutlet,
    selectedOutlet,
    erpTopology,
    setErpTopology,
    warehouses,
    handleWarehouseTransfer
  } = useWarehouseController(role);

  // Filter stock lists based on active topology configuration
  const displayedStock = erpTopology === 'MultiplePharmacies_MultipleWarehouses'
    ? warehouseStock
    : warehouseStock.filter(w => w.warehouseName === 'Central Warehouse A');

  return (
    <div className="space-y-6">
      
      {/* Top Banner and Header */}
      <div className="text-left flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Warehouse Stock Transfer Desk
            <button 
              onClick={() => setSchemaModalTable('warehouse_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">
            {erpTopology === 'MultiplePharmacies_MultipleWarehouses'
              ? 'Multi-Warehouse Mode Active: Route bulk shipments between multiple warehouse zones and pharmacy outlets.'
              : 'Single Central Warehouse Mode Active: Replenish individual pharmacy branches from the Central Warehouse.'
            }
          </p>
        </div>

        {/* Interactive topology switcher dropdown */}
        <div className="flex items-center gap-2.5 bg-white border border-slate-200 rounded-2xl px-3.5 py-1.5 self-start md:self-auto shadow-sm">
          <Settings size={14} className="text-blue-600 animate-spin-slow" />
          <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-widest">Active Topology:</span>
          <select
            value={erpTopology}
            onChange={(e) => {
              setErpTopology(e.target.value);
              alert(`Switched ERP Stock Topology to: ${e.target.value === 'MultiplePharmacies_OneWarehouse' ? '1 Warehouse, Multi Outlets (Scenario B)' : 'Multi Warehouses, Multi Outlets (Scenario A)'}`);
            }}
            className="bg-transparent text-[11px] font-black text-blue-700 focus:outline-none cursor-pointer hover:text-blue-800"
          >
            <option value="MultiplePharmacies_OneWarehouse">1 Warehouse, Multi Pharmacy (Scenario B)</option>
            <option value="MultiplePharmacies_MultipleWarehouses">Multi Warehouse, Multi Pharmacy (Scenario A)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* ========================================================= */}
        {/* WAREHOUSE STOCK LIST PANEL */}
        {/* ========================================================= */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Package size={15} className="text-blue-600" />
            Stock Boxes Stored in Warehouse
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  {erpTopology === 'MultiplePharmacies_MultipleWarehouses' && (
                    <th className="py-2.5">Warehouse Room</th>
                  )}
                  <th className="py-2.5">Medicine Name</th>
                  <th className="py-2.5 text-center">Bin Location</th>
                  <th className="py-2.5 text-center">Boxes Count</th>
                  <th className="py-2.5 text-center">Shelf Rack Location ({selectedOutlet})</th>
                </tr>
              </thead>
              <tbody>
                {displayedStock.map((w, idx) => {
                  const associatedMed = medicines.find(m => m.id === w.medicineId);
                  return (
                    <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                      {erpTopology === 'MultiplePharmacies_MultipleWarehouses' && (
                        <td className="py-3 font-mono font-bold text-blue-700">{w.warehouseName}</td>
                      )}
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
                {displayedStock.length === 0 && (
                  <tr>
                    <td colSpan={erpTopology === 'MultiplePharmacies_MultipleWarehouses' ? 5 : 4} className="py-6 text-center text-slate-400 font-semibold font-sans">
                      Warehouse is empty. No stock boxes logged.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* ========================================================= */}
        {/* STOCK TRANSFER CONTROL FORM */}
        {/* ========================================================= */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ArrowLeftRight size={15} className="text-blue-600" />
            Dispatch / Move Stock
          </h4>
          <form onSubmit={handleWarehouseTransfer} className="space-y-4">
            
            {/* Medicine Choice */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine to Move</label>
              <select
                value={transferMedId}
                onChange={(e) => setTransferMedId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
              >
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name} (Active Shelf Stock: {m.stock} pcs)</option>
                ))}
              </select>
            </div>

            {/* Warehouse Selector (Visible only in Scenario A) */}
            {erpTopology === 'MultiplePharmacies_MultipleWarehouses' ? (
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Select Warehouse Room</label>
                <select
                  value={sourceWarehouse}
                  onChange={(e) => setSourceWarehouse(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                >
                  {warehouses.map(w => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              </div>
            ) : (
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Source Warehouse</label>
                <input
                  type="text"
                  value="Central Warehouse A"
                  disabled
                  className="w-full p-2.5 bg-slate-100 border border-slate-200 rounded-xl text-xs font-bold text-slate-500 focus:outline-none"
                />
              </div>
            )}

            {/* Target Pharmacy Branch Selection */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">
                {transferDirection === 'RackToWH' ? 'Source Pharmacy Shelf (From)' : 'Target Pharmacy Shelf (To)'}
              </label>
              <select
                value={targetOutlet}
                onChange={(e) => setTargetOutlet(e.target.value)}
                disabled={transferDirection === 'RackToWH'}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer disabled:bg-slate-100 disabled:text-slate-500 disabled:font-bold disabled:cursor-not-allowed"
              >
                <option value="Main Pharmacy Branch">Main Pharmacy Branch</option>
                <option value="Emergency Care Pharmacy">Emergency Care Pharmacy</option>
                <option value="Annex Ward Pharmacy">Annex Ward Pharmacy</option>
              </select>
              {transferDirection === 'RackToWH' && (
                <span className="text-[9px] text-slate-400 block mt-1 font-semibold">
                  * Pulls stock from the currently active session: <strong className="text-slate-600">{selectedOutlet}</strong>
                </span>
              )}
            </div>

            {/* Transfer Direction Toggle */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Movement Direction</label>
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

            {/* Box Count */}
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Number of Boxes to Transfer</label>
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
              Submit Stock Transfer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
