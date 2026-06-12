import React from 'react';
import { Database, RefreshCw, BadgePercent } from 'lucide-react';
import { useReturnsController } from './useReturnsController';

export default function ReturnsView({ role, setSchemaModalTable }) {
  const {
    medicines,
    returnBillId,
    setReturnBillId,
    returnMedId,
    setReturnMedId,
    returnQty,
    setReturnQty,
    refundAmount,
    handleProcessReturn
  } = useReturnsController(role);

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Customer Returns & Money Back
            <button 
              onClick={() => setSchemaModalTable('medicine_return')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Database Table Info"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Record items returned by patients or return bad stock to suppliers.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Returns log */}
        <div className="unique-card lg:col-span-2 p-6 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <RefreshCw size={15} className="text-blue-600" />
            Return Records List
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2">Bill / Order Number</th>
                  <th className="py-2 text-center">Returned By</th>
                  <th className="py-2">Medicine Name</th>
                  <th className="py-2 text-center">Returned Pieces</th>
                  <th className="py-2 text-right">Money Returned</th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-slate-100">
                  <td className="py-3.5 font-bold text-slate-600 font-mono">BILL-10022</td>
                  <td className="py-3.5 text-center text-slate-500 font-semibold">Patient Return</td>
                  <td className="py-3.5 font-bold text-slate-700">Metformin 500mg</td>
                  <td className="py-3.5 text-center font-bold text-slate-700">10 pcs</td>
                  <td className="py-3.5 text-right font-black text-red-500">₹ 153.00</td>
                </tr>
                <tr className="border-b border-slate-100">
                  <td className="py-3.5 font-bold text-slate-600 font-mono">PO-2026-002</td>
                  <td className="py-3.5 text-center text-slate-500 font-semibold">Supplier Return</td>
                  <td className="py-3.5 font-bold text-slate-700">Amoxicillin 500mg</td>
                  <td className="py-3.5 text-center font-bold text-slate-700">20 pcs</td>
                  <td className="py-3.5 text-right font-black text-slate-700">₹ 1,700.00</td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        {/* Return Refund Calculator */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <BadgePercent size={15} className="text-blue-600" />
            Process Return and Refund
          </h4>
          <form onSubmit={handleProcessReturn} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Original Bill Number *</label>
              <input
                type="text"
                placeholder="e.g. BILL-10029"
                value={returnBillId}
                onChange={(e) => setReturnBillId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Returned Medicine</label>
                <select
                  value={returnMedId}
                  onChange={(e) => setReturnMedId(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                >
                  {medicines.map(m => (
                    <option key={m.id} value={m.id}>{m.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pieces Returned *</label>
                <input
                  type="number"
                  placeholder="e.g. 5"
                  value={returnQty}
                  onChange={(e) => setReturnQty(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
            </div>

            <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-500 font-semibold space-y-1.5">
              <div className="flex justify-between">
                <span>Total Medicine Price:</span>
                <span className="text-slate-800">
                  ₹ {((medicines.find(m => m.id === parseInt(returnMedId))?.price || 0) * parseInt(returnQty || 0)).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-[10px] text-red-500">
                <span>Return Penalty Fee (12%):</span>
                <span>
                  - ₹ {(((medicines.find(m => m.id === parseInt(returnMedId))?.price || 0) * parseInt(returnQty || 0)) * 0.12).toFixed(2)}
                </span>
              </div>
              <div className="flex justify-between text-sm font-black text-slate-800 pt-1 border-t border-slate-200/50">
                <span>Refund Money to Give Back:</span>
                <span className="text-blue-600 font-bold">₹ {refundAmount.toFixed(2)}</span>
              </div>
            </div>

            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Save Return and Give Refund
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
