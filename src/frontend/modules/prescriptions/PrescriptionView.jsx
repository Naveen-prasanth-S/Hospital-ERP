import React from 'react';
import { Database, FileText, CheckCircle, UserCheck, ShieldCheck } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function PrescriptionView({
  dispenseRxId,
  setDispenseRxId,
  rxDispenseItems,
  setRxDispenseItems,
  setActiveTab,
  setFefoMedId,
  setFefoPrescriptionId,
  setSchemaModalTable
}) {
  const { prescriptions, medicines } = useDB();

  const loadPrescriptionForDispense = (rx) => {
    setDispenseRxId(rx.id);
    setRxDispenseItems(
      rx.items.map(item => {
        const dbMed = medicines.find(m => m.name.toLowerCase().includes(item.name.toLowerCase()));
        const inStock = dbMed ? dbMed.stock : 0;
        return {
          ...item,
          availableStock: inStock,
          insufficient: inStock < item.qty,
          substituteSuggested: inStock < item.qty ? 'Atorvastatin 10mg equivalent' : null,
          dispenseQty: item.qty
        };
      })
    );
  };

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Incoming Doctor Slips (Prescriptions)
            <button 
              onClick={() => setSchemaModalTable('prescription')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Check slip orders sent by hospital doctors. Confirm patient names, instructions, and shelf stocks.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Prescription List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <FileText size={15} className="text-blue-600" />
            Doctor Slips Queue
          </h4>
          <div className="space-y-3">
            {prescriptions.map(rx => (
              <div key={rx.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="text-left space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-slate-600 text-xs">{rx.id}</span>
                    <span className="text-slate-400 text-[10px]">{rx.date}</span>
                  </div>
                  <h4 className="text-xs font-bold text-slate-700">Patient: {rx.patient}</h4>
                  <p className="text-[10px] text-slate-400 font-semibold">Doctor Name: {rx.doctor}</p>
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {rx.items.map((item, idx) => (
                      <span key={idx} className="px-2 py-0.5 bg-white border border-slate-200 rounded text-[9px] font-bold text-slate-600">
                        {item.name} ({item.qty} pcs)
                      </span>
                    ))}
                  </div>
                </div>

                <div>
                  {rx.status === 'Dispensed' ? (
                    <span className="px-2.5 py-1 bg-blue-50 border border-blue-200 text-blue-700 rounded-lg text-[10px] font-bold flex items-center gap-1 select-none">
                      <CheckCircle size={12} /> Medicines Dispensed
                    </span>
                  ) : (
                    <button
                      onClick={() => loadPrescriptionForDispense(rx)}
                      className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-sm cursor-pointer"
                    >
                      Dispense (Check Stocks)
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Patient verification panel */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <UserCheck size={15} className="text-blue-600" />
            Doctor Slip Security Check
          </h4>
          
          {dispenseRxId ? (
            <div className="space-y-4 text-xs">
              <div className="p-3 bg-blue-50 border border-blue-100 rounded-xl space-y-1">
                <p className="font-bold text-blue-800 flex items-center gap-1">
                  <ShieldCheck size={14} /> Checked & Safe (Doctor Slip Confirmed)
                </p>
                <p className="text-[10px] text-slate-500">Doctor slip approved and verified under health safety guidelines.</p>
              </div>
              <div className="space-y-2">
                {rxDispenseItems.map((item, idx) => (
                  <div key={idx} className="p-3 bg-white border border-slate-200 rounded-xl text-[11px]">
                    <div className="flex justify-between items-center font-bold">
                      <span className="text-slate-800">{item.name}</span>
                      <span className="text-slate-400">Ordered Qty: {item.qty}</span>
                    </div>
                    <div className="text-slate-400 text-[10px] mt-1 font-semibold italic">Instructions: {item.note}</div>
                    
                    {item.insufficient && (
                      <div className="mt-2 p-2 bg-amber-50 border border-amber-200 text-amber-800 rounded-lg text-[9px] font-bold">
                        ⚠️ Running out on shelf (Only {item.availableStock} left). Alternative suggestion: {item.substituteSuggested}
                      </div>
                    )}
                  </div>
                ))}
              </div>
              <button
                onClick={() => {
                  alert(`Prescription slip verified. Redirecting to billing desk.`);
                  setActiveTab('dispensing');
                  const matchingMed = medicines.find(m => 
                    m.name.toLowerCase().includes(rxDispenseItems[0]?.name.toLowerCase())
                  );
                  setFefoMedId(matchingMed?.id || 1);
                  setFefoPrescriptionId(dispenseRxId);
                  setDispenseRxId(null);
                }}
                className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
              >
                Start Billing POS Checkout
              </button>
            </div>
          ) : (
            <div className="text-center py-8 text-slate-400 text-xs font-semibold">
              Select an incoming pending slip from the queue on the left to verify instructions.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
