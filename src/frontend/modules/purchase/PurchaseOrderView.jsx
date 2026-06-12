import React from 'react';
import { Database, FileText } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function PurchaseOrderView({ setSchemaModalTable }) {
  const { purchaseOrders } = useDB();

  // Filter only approved or goods received POs (excluding Pending Approval)
  const approvedPOs = purchaseOrders.filter((po) => po.status !== 'Pending Approval');

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Purchase Orders Directory
            <button
              onClick={() => setSchemaModalTable('purchase_order')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">View validated purchase orders currently on-the-way or logged as completed.</p>
        </div>
      </div>

      <div className="unique-card p-6 text-left space-y-4">
        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <FileText size={15} className="text-blue-600" />
          Purchase Order History Book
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
              </tr>
            </thead>
            <tbody>
              {approvedPOs.map((po) => (
                <tr key={po.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                  <td className="py-3 text-slate-600 font-mono font-bold">{po.id}</td>
                  <td className="py-3 font-bold text-slate-800">{po.supplier}</td>
                  <td className="py-3 text-slate-500 font-semibold">{po.date}</td>
                  <td className="py-3 text-right font-black text-slate-800">₹ {po.total.toFixed(2)}</td>
                  <td className="py-3 text-center">
                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[9px] font-bold border ${
                        po.status === 'Goods Received'
                          ? 'text-blue-700 bg-blue-50 border-blue-200'
                          : 'text-green-700 bg-green-50 border-green-200'
                      }`}
                    >
                      {po.status}
                    </span>
                  </td>
                </tr>
              ))}
              {approvedPOs.length === 0 && (
                <tr>
                  <td colSpan="5" className="py-8 text-center text-slate-400 font-semibold italic">
                    No approved purchase orders found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
