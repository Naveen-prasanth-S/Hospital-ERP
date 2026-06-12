import React from 'react';
import { Database, ClipboardCheck } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function GoodsReceiptView({ setSchemaModalTable }) {
  const {
    purchaseOrders,
    setPurchaseOrders,
    medicines,
    setMedicines,
    batches,
    setBatches,
    inventoryLogs,
    setInventoryLogs,
    auditLogs,
    setAuditLogs
  } = useDB();

  // Find POs that are 'Approved' (on the way, ready to be received)
  const incomingPOs = purchaseOrders.filter((po) => po.status === 'Approved');
  const receivedPOs = purchaseOrders.filter((po) => po.status === 'Goods Received');

  const receivePO = (poId) => {
    // 1. Mark PO as Goods Received
    setPurchaseOrders(
      purchaseOrders.map((po) => (po.id === poId ? { ...po, status: 'Goods Received' } : po))
    );

    // Find the PO details
    const po = purchaseOrders.find((p) => p.id === poId);
    if (!po) return;

    // Simulate adding stock to the first medicine (or generic calculation)
    const mockAddedQty = 100;
    const medToUpdate = medicines[0]; // Calpol or first medicine

    if (medToUpdate) {
      setMedicines(
        medicines.map((m) =>
          m.id === medToUpdate.id ? { ...m, stock: m.stock + mockAddedQty } : m
        )
      );

      // Create a new active batch for it
      const newBatchId = batches.length + 1;
      const newBatch = {
        id: newBatchId,
        medicineId: medToUpdate.id,
        batchNumber: `B-GRN-${Date.now().toString().slice(-4)}`,
        expiryDate: new Date(Date.now() + 365 * 24 * 60 * 60 * 1000).toISOString().split('T')[0], // 1 year from now
        stock: mockAddedQty,
        status: 'Active'
      };
      setBatches([...batches, newBatch]);

      // Log Stock transaction
      const logObj = {
        id: `TRX-${Date.now().toString().slice(-3)}`,
        date: new Date().toLocaleString(),
        medicineName: medToUpdate.name,
        type: 'Stock In',
        qty: mockAddedQty,
        user: 'Inventory Staff',
        remarks: `Received from GRN against Order ${poId}`
      };
      setInventoryLogs([logObj, ...inventoryLogs]);
    }

    // Log to Audit logs
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Inventory Staff',
      action: 'Goods Received (GRN)',
      details: `Received delivery for Purchase Order ${poId}. Batches and stocks updated.`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    alert(`GRN generated. Delivery logged successfully for Order ${poId}. Shelf stock and batch lot registered.`);
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Goods Receipt Desk (GRN)
            <button
              onClick={() => setSchemaModalTable('goods_receipt')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Receive incoming vendor boxes, perform shelf inventory checkins, and assign batch codes.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending Delivery Checkins */}
        <div className="unique-card p-6 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ClipboardCheck size={15} className="text-blue-600 animate-pulse" />
            Expected Deliveries (Approved Orders)
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Supplier</th>
                  <th className="py-2.5">Date Ordered</th>
                  <th className="py-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {incomingPOs.map((po) => (
                  <tr key={po.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-mono font-bold text-slate-600">{po.id}</td>
                    <td className="py-3 font-bold text-slate-800">{po.supplier}</td>
                    <td className="py-3 text-slate-500 font-semibold">{po.date}</td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => receivePO(po.id)}
                        className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-[10px] font-bold transition shadow-sm cursor-pointer"
                      >
                        Log Received Stock
                      </button>
                    </td>
                  </tr>
                ))}
                {incomingPOs.length === 0 && (
                  <tr>
                    <td colSpan="4" className="py-6 text-center text-slate-400 font-semibold italic">
                      No expected deliveries. All orders are received or pending approval.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recently Checked-In GRN list */}
        <div className="unique-card p-6 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <ClipboardCheck size={15} className="text-green-600" />
            Recently Completed Check-ins
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Order ID</th>
                  <th className="py-2.5">Supplier</th>
                  <th className="py-2.5">Date Logged</th>
                  <th className="py-2.5 text-center">Status</th>
                </tr>
              </thead>
              <tbody>
                {receivedPOs.map((po) => (
                  <tr key={po.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-mono font-bold text-slate-600">{po.id}</td>
                    <td className="py-3 font-bold text-slate-800">{po.supplier}</td>
                    <td className="py-3 text-slate-500 font-semibold">{po.date}</td>
                    <td className="py-3 text-center">
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200">
                        Received
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
