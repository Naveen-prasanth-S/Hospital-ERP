import React, { useState } from 'react';
import { Database, Search, User } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function PatientHistoryView({ setSchemaModalTable }) {
  const { prescriptions, salesHistory } = useDB();
  const [searchQuery, setSearchQuery] = useState('');

  // Find all distinct patient names
  const distinctPatients = Array.from(
    new Set([
      ...prescriptions.map((p) => p.patient),
      ...salesHistory.map((s) => s.patient)
    ])
  );

  const filteredPatients = distinctPatients.filter((name) =>
    name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Patient Medicine History
            <button
              onClick={() => setSchemaModalTable('customer_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400 font-medium">Verify patient profiles, past doctor slips, and medicine dispense transactions.</p>
        </div>

        {/* Filter Input */}
        <div className="relative flex items-center w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search patient name..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredPatients.map((patientName, idx) => {
          const patientRx = prescriptions.filter((p) => p.patient === patientName);
          const patientSales = salesHistory.filter((s) => s.patient === patientName);

          return (
            <div key={idx} className="unique-card p-5 text-left space-y-4 shadow-sm border border-slate-200/80 bg-white">
              <div className="flex items-center gap-3 border-b border-slate-100 pb-3">
                <div className="h-10 w-10 rounded-full bg-blue-50 border border-blue-200 flex items-center justify-center text-blue-600 font-bold shrink-0">
                  <User size={18} />
                </div>
                <div>
                  <h4 className="text-xs font-black text-slate-800 uppercase leading-tight">{patientName}</h4>
                  <span className="text-[10px] text-slate-400 font-bold tracking-tight">
                    Total {patientRx.length} Prescriptions | {patientSales.length} Invoices
                  </span>
                </div>
              </div>

              {/* Rx History */}
              <div className="space-y-2">
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Doctor Rx Slips</span>
                {patientRx.length === 0 ? (
                  <span className="text-[10px] text-slate-400 font-medium italic block pl-1">No doctor Rx slips loaded.</span>
                ) : (
                  patientRx.map((rx) => (
                    <div key={rx.id} className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10.5px] space-y-1">
                      <div className="flex justify-between font-bold text-slate-700">
                        <span className="font-mono text-blue-600">{rx.id}</span>
                        <span>{rx.date}</span>
                      </div>
                      <div className="text-slate-500 text-[10px] font-semibold italic">{rx.doctor}</div>
                      <div className="text-[10px] text-slate-600 font-medium">
                        Items: {rx.items.map((i) => `${i.name} (${i.qty} pcs)`).join(', ')}
                      </div>
                    </div>
                  ))
                )}
              </div>

              {/* Purchase History */}
              <div className="space-y-2 pt-1">
                <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-widest">Dispense Transactions</span>
                {patientSales.length === 0 ? (
                  <span className="text-[10px] text-slate-400 font-medium italic block pl-1">No dispense billing completed.</span>
                ) : (
                  patientSales.map((sale) => (
                    <div key={sale.id} className="p-2 bg-slate-50 border border-slate-200 rounded-xl text-[10.5px] space-y-1">
                      <div className="flex justify-between font-bold text-slate-700">
                        <span className="font-mono">{sale.id}</span>
                        <span className="text-green-600 font-extrabold">₹ {sale.total.toFixed(2)}</span>
                      </div>
                      <div className="text-[9.5px] text-slate-400 font-semibold">{sale.date}</div>
                      <div className="text-[10px] text-slate-500 font-medium font-sans">
                        Settlement: {sale.paymentMethod}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          );
        })}
        {filteredPatients.length === 0 && (
          <div className="col-span-full py-8 text-center text-slate-400 italic">
            No patient records matched the query.
          </div>
        )}
      </div>
    </div>
  );
}
