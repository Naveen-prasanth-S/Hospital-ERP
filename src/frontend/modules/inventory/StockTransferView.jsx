import React, { useState } from 'react';
import { Database, ArrowLeftRight, Package } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function StockTransferView({ setSchemaModalTable }) {
  const {
    medicines,
    setMedicines,
    warehouseStock,
    setWarehouseStock,
    inventoryLogs,
    setInventoryLogs,
    auditLogs,
    setAuditLogs
  } = useDB();

  const [transferMedId, setTransferMedId] = useState(medicines[0]?.id || '');
  const [transferQty, setTransferQty] = useState('');
  const [transferDirection, setTransferDirection] = useState('RackToWH');

  const handleWarehouseTransfer = (e) => {
    e.preventDefault();
    const qtyVal = parseInt(transferQty);
    const medIdVal = parseInt(transferMedId);

    if (!qtyVal || isNaN(qtyVal) || qtyVal <= 0) {
      alert('Provide a valid box count.');
      return;
    }

    const med = medicines.find((m) => m.id === medIdVal);
    if (!med) return;

    if (transferDirection === 'RackToWH') {
      // Check if shelf has enough stock to transfer to WH
      if (med.stock < qtyVal) {
        alert(
          `Cannot move ${qtyVal} boxes. Shelf only has ${med.stock} boxes of ${med.name} on display.`
        );
        return;
      }

      // Deduct shelf stock
      setMedicines(
        medicines.map((m) => (m.id === medIdVal ? { ...m, stock: m.stock - qtyVal } : m))
      );

      // Add to warehouse stock
      setWarehouseStock(
        warehouseStock.map((w) =>
          w.medicineId === medIdVal ? { ...w, qty: w.qty + qtyVal } : w
        )
      );

      // Log movement transaction
      const logObj = {
        id: `TRX-${Date.now().toString().slice(-3)}`,
        date: new Date().toLocaleString(),
        medicineName: med.name,
        type: 'Stock Out',
        qty: qtyVal,
        user: 'Inventory Staff',
        remarks: `Moved ${qtyVal} boxes from display shelf to Warehouse Bin`
      };
      setInventoryLogs([logObj, ...inventoryLogs]);
    } else {
      // WHToRack
      const whItem = warehouseStock.find((w) => w.medicineId === medIdVal);
      if (!whItem || whItem.qty < qtyVal) {
        alert(
          `Cannot move ${qtyVal} boxes. Warehouse storage only has ${
            whItem ? whItem.qty : 0
          } boxes of ${med.name} remaining.`
        );
        return;
      }

      // Deduct WH stock
      setWarehouseStock(
        warehouseStock.map((w) =>
          w.medicineId === medIdVal ? { ...w, qty: w.qty - qtyVal } : w
        )
      );

      // Add to shelf stock
      setMedicines(
        medicines.map((m) => (m.id === medIdVal ? { ...m, stock: m.stock + qtyVal } : m))
      );

      // Log movement transaction
      const logObj = {
        id: `TRX-${Date.now().toString().slice(-3)}`,
        date: new Date().toLocaleString(),
        medicineName: med.name,
        type: 'Stock In',
        qty: qtyVal,
        user: 'Inventory Staff',
        remarks: `Moved ${qtyVal} boxes from Warehouse to Front Shelf display`
      };
      setInventoryLogs([logObj, ...inventoryLogs]);
    }

    // Log to Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Inventory Staff',
      action: 'Stock Transfer',
      details: `Moved ${qtyVal} boxes of ${med.name} (${
        transferDirection === 'RackToWH' ? 'Shelf to WH' : 'WH to Shelf'
      })`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setTransferQty('');
    alert('Stock boxes successfully transferred.');
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Stock Transfer Desk
            <button
              onClick={() => setSchemaModalTable('warehouse_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Transfer medicine stock packages between the warehouse bulk room and display shelves.</p>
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
                  <th className="py-2.5 text-center">Warehouse Location Bin</th>
                  <th className="py-2.5 text-center">Boxes in Warehouse</th>
                  <th className="py-2.5 text-center">Shelf Stock</th>
                </tr>
              </thead>
              <tbody>
                {warehouseStock.map((w, idx) => {
                  const associatedMed = medicines.find((m) => m.id === w.medicineId);
                  return (
                    <tr key={idx} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3 font-bold text-slate-700">{w.name}</td>
                      <td className="py-3 text-center text-slate-500 font-mono">{w.location}</td>
                      <td className="py-3 text-center font-black text-blue-600">{w.qty} bulk boxes</td>
                      <td className="py-3 text-center font-bold text-slate-800">
                        {associatedMed ? associatedMed.stock : 0} pcs
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Transfer Control Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ArrowLeftRight size={15} className="text-blue-600" />
            Transfer Stock Boxes
          </h4>
          <form onSubmit={handleWarehouseTransfer} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine *</label>
              <select
                value={transferMedId}
                onChange={(e) => setTransferMedId(e.target.value)}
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
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Transfer Direction *</label>
              <div className="grid grid-cols-1 gap-2">
                <button
                  type="button"
                  onClick={() => setTransferDirection('RackToWH')}
                  className={`w-full py-2 rounded-xl text-[10px] font-bold border transition cursor-pointer text-center ${
                    transferDirection === 'RackToWH'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-black'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  Move from Shop Shelf → to Warehouse
                </button>
                <button
                  type="button"
                  onClick={() => setTransferDirection('WHToRack')}
                  className={`w-full py-2 rounded-xl text-[10px] font-bold border transition cursor-pointer text-center ${
                    transferDirection === 'WHToRack'
                      ? 'border-blue-600 bg-blue-50 text-blue-700 font-black'
                      : 'border-slate-200 bg-white hover:bg-slate-50 text-slate-500'
                  }`}
                >
                  Move from Warehouse → to Shop Shelf
                </button>
              </div>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Number of Boxes to Move *</label>
              <input
                type="number"
                placeholder="e.g. 10"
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
              Submit Transfer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
