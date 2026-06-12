import React from 'react';
import { Database, ShieldAlert } from 'lucide-react';
import { useExpiryController } from './useExpiryController';

export default function ExpiryView({ setSchemaModalTable }) {
  const {
    batches,
    medicines,
    handleSupplierReturnExpired
  } = useExpiryController();

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Medicines Expiring Soon
            <button 
              onClick={() => setSchemaModalTable('medicine_expiry_alert')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Database Table Info"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Check when medicine boxes expire so you can remove them before they go bad.</p>
        </div>
      </div>

      <div className="unique-card p-6 text-left space-y-4">
        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <ShieldAlert size={15} className="text-blue-600" />
          Medicine Expiry Checklist
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                <th className="py-2.5">Medicine Name</th>
                <th className="py-2.5 text-center">Box ID (Batch)</th>
                <th className="py-2.5 text-center">Expiry Date</th>
                <th className="py-2.5 text-center">Stock Left</th>
                <th className="py-2.5 text-center">Expiry Status</th>
                <th className="py-2.5 text-center">What to Do</th>
              </tr>
            </thead>
            <tbody>
              {batches.map(b => {
                const med = medicines.find(m => m.id === b.medicineId);
                const expDate = new Date(b.expiryDate);
                const diffTime = expDate - new Date();
                const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
                
                let alertClass = 'bg-blue-50 text-blue-700';
                let alertText = 'Expiring in 90 Days';
                
                if (diffDays <= 0) {
                  alertClass = 'bg-red-50 text-red-700 border-red-200';
                  alertText = '⚠️ EXPIRED (Do Not Sell!)';
                } else if (diffDays <= 30) {
                  alertClass = 'bg-red-50 text-red-700';
                  alertText = 'Expiring in 30 Days';
                } else if (diffDays <= 60) {
                  alertClass = 'bg-amber-50 text-amber-700';
                  alertText = 'Expiring in 60 Days';
                }

                return (
                  <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3.5 font-bold text-slate-700">{med?.name || 'Unknown'}</td>
                    <td className="py-3.5 text-center font-mono font-bold text-slate-600">{b.batchNumber}</td>
                    <td className="py-3.5 text-center text-slate-500 font-semibold">{b.expiryDate}</td>
                    <td className="py-3.5 text-center font-bold text-slate-700">{b.stock} pcs</td>
                    <td className="py-3.5 text-center">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${alertClass}`}>
                        {alertText}
                      </span>
                    </td>
                    <td className="py-3.5 text-center">
                      {diffDays <= 0 ? (
                        <button
                          onClick={() => handleSupplierReturnExpired(b.id)}
                          className="px-2.5 py-1 bg-red-600 hover:bg-red-700 text-white rounded-lg text-[10px] font-bold transition shadow-sm cursor-pointer"
                        >
                          Send Back to Supplier
                        </button>
                      ) : (
                        <span className="text-[10px] text-slate-400 font-semibold">Safe to Sell</span>
                      )}
                    </td>
                  </tr>
                );
              })}
              {batches.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-6 text-center text-slate-400 font-semibold">
                    No medicine boxes registered.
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
