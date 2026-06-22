import React, { useState } from 'react';
import { Database, Layers, Plus, X, Info, ShieldAlert, ShieldCheck, Thermometer } from 'lucide-react';
import { useBatchController } from './useBatchController';
import { useDB } from '../../db/DBContext';

export default function BatchView({ setSchemaModalTable }) {
  const {
    batches,
    medicines,
    batchMedicineId,
    setBatchMedicineId,
    batchNumber,
    setBatchNumber,
    expiryDate,
    setExpiryDate,
    batchStock,
    setBatchStock,
    handleAddBatch,
    recallBatch
  } = useBatchController();

  const { racks } = useDB();

  // State to hold the medicine item selected for details lookup modal
  const [selectedMed, setSelectedMed] = useState(null);

  // Helper to open modal with full medicine detail
  const handleMedicineClick = (med) => {
    if (!med) return;
    setSelectedMed(med);
  };

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Batch Numbers & Expiry Dates
            <button 
              onClick={() => setSchemaModalTable('medicine_batch')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Check box batch numbers, manufacture lots, and expiration dates to make sure medicines are safe.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Batch list */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers size={15} className="text-blue-600" />
            Medicine Batch Table
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Medicine Name</th>
                  <th className="py-2.5">Box Batch Number</th>
                  <th className="py-2.5 text-center">Expiration Date</th>
                  <th className="py-2.5 text-center">Pcs Available in Box</th>
                  <th className="py-2.5 text-center">Box Status</th>
                  <th className="py-2.5 text-center">Recall Action</th>
                </tr>
              </thead>
              <tbody>
                 {batches.map(b => {
                  const initialNames = {
                    1: 'Calpol 650mg',
                    2: 'Insulin Glargine 100 IU/ml',
                    3: 'Amoxicillin 500mg',
                    4: 'Lipitor 10mg',
                    5: 'Covishield Vaccine',
                    6: 'Metformin 500mg',
                    7: 'Pantocid 40mg'
                  };
                  const med = medicines.find(m => 
                    String(m.id) === String(b.medicineId) ||
                    (initialNames[b.medicineId] && m.name.toLowerCase().trim() === initialNames[b.medicineId].toLowerCase().trim())
                  );
                  return (
                    <tr key={b.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                      <td className="py-3">
                        <button
                          type="button"
                          onClick={() => handleMedicineClick(med)}
                          className="font-bold text-emerald-600 hover:text-emerald-700 hover:underline transition cursor-pointer text-left focus:outline-none"
                          title="Click to view detailed clinical and storage info"
                        >
                          {med?.name || 'Unknown'}
                        </button>
                      </td>
                      <td className="py-3 font-mono font-bold text-slate-600">{b.batchNumber}</td>
                      <td className="py-3 text-center text-slate-500 font-semibold">{b.expiryDate}</td>
                      <td className="py-3 text-center font-bold text-slate-700">{b.stock} pcs</td>
                      <td className="py-3 text-center">
                        {b.status === 'Expired' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-red-700 bg-red-50 border border-red-200/50">Expired (Discard)</span>
                        ) : b.status === 'Blocked' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-amber-700 bg-amber-50 border border-amber-200/50">Stopped (Do Not Sell)</span>
                        ) : b.status === 'Recalled' ? (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-red-700 bg-red-100 border border-red-200/50 animate-pulse">RECALLED</span>
                        ) : (
                          <span className="px-2.5 py-0.5 rounded-full text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200/50">Good to Use</span>
                        )}
                      </td>
                      <td className="py-3 text-center">
                        {b.status === 'Active' ? (
                          <button
                            onClick={() => recallBatch(b.id)}
                            className="px-2 py-0.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded text-[10px] font-bold transition cursor-pointer"
                          >
                            Recall Lot
                          </button>
                        ) : (
                          <span className="text-[10px] text-slate-400 font-semibold italic">No action</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* Create Batch Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Register New Box Batch
          </h4>
          <form onSubmit={handleAddBatch} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Choose Medicine</label>
              <select
                value={batchMedicineId}
                onChange={(e) => setBatchMedicineId(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                required
              >
                <option value="">-- Choose Medicine --</option>
                {medicines.map(m => (
                  <option key={m.id} value={m.id}>{m.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Box Batch Number</label>
              <input
                type="text"
                placeholder="e.g. B-LIP-22"
                value={batchNumber}
                onChange={(e) => setFormBatchNumber ? setFormBatchNumber(e.target.value) : setBatchNumber(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Expiration Date</label>
                <input
                  type="date"
                  value={expiryDate}
                  onChange={(e) => setExpiryDate(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Box Quantity (Pcs)</label>
                <input
                  type="number"
                  placeholder="e.g. 50"
                  value={batchStock}
                  onChange={(e) => setBatchStock(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none"
                  required
                />
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Save Box Batch
            </button>
          </form>
        </div>
      </div>

      {/* ========================================================= */}
      {/* MEDICINE DETAIL MODAL POPUP */}
      {/* ========================================================= */}
      {selectedMed && (() => {
        const associatedBatches = batches.filter(b => {
          if (String(b.medicineId) === String(selectedMed.id)) return true;
          const initialNames = {
            1: 'Calpol 650mg',
            2: 'Insulin Glargine 100 IU/ml',
            3: 'Amoxicillin 500mg',
            4: 'Lipitor 10mg',
            5: 'Covishield Vaccine',
            6: 'Metformin 500mg',
            7: 'Pantocid 40mg'
          };
          const mappedName = initialNames[b.medicineId];
          return mappedName && mappedName.toLowerCase().trim() === selectedMed.name.toLowerCase().trim();
        });
        const rackInfo = racks.find(r => r.id === selectedMed.rack);
        
        return (
          <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
            <div className="bg-white rounded-[32px] border border-slate-200 shadow-2xl p-6 sm:p-8 w-full max-w-lg text-left space-y-5 animate-fade-in-up">
              
              <div className="flex justify-between items-start">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-emerald-50 text-emerald-800 rounded">
                      {selectedMed.brand} Brand
                    </span>
                    {selectedMed.rxRequired ? (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-red-50 text-red-800 rounded border border-red-200/50 flex items-center gap-0.5">
                        <ShieldAlert size={11} className="text-red-600" /> Rx Required
                      </span>
                    ) : (
                      <span className="text-[10px] font-black uppercase tracking-wider px-2 py-0.5 bg-slate-100 text-slate-700 rounded flex items-center gap-0.5">
                        <ShieldCheck size={11} className="text-slate-600" /> OTC
                      </span>
                    )}
                  </div>
                  <h3 className="text-lg font-black text-slate-800 mt-1.5 leading-tight">{selectedMed.name}</h3>
                  <p className="text-xs text-slate-400 font-bold uppercase tracking-tight mt-0.5">Generic: {selectedMed.generic}</p>
                </div>
                <button
                  onClick={() => setSelectedMed(null)}
                  className="p-1.5 hover:bg-slate-100 rounded-lg text-slate-400 hover:text-slate-600 transition cursor-pointer"
                >
                  <X size={18} />
                </button>
              </div>

              {/* Medicine Therapeutic Description */}
              <div className="p-4 bg-emerald-50/50 border border-emerald-100 rounded-2xl text-xs space-y-2.5 text-slate-700">
                <h5 className="font-extrabold uppercase text-emerald-800 tracking-wider flex items-center gap-1.5 text-[10px]">
                  <Info size={13} /> Therapeutic Indication & Purpose
                </h5>
                <p className="leading-relaxed font-semibold">
                  {selectedMed.description || 'No therapeutic description provided for this medicine catalog entry.'}
                </p>
              </div>

              {/* Grid with stock, location and pricing details */}
              <div className="grid grid-cols-2 gap-4 text-xs font-bold text-slate-500">
                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400">Shelf Storage Location</span>
                  <p className="text-slate-800 text-sm font-black flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 bg-emerald-600 text-white rounded text-[10px]">{selectedMed.rack || 'N/A'}</span>
                    {rackInfo ? rackInfo.targetSymptom : 'General Slot'}
                  </p>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5">
                    Category: {rackInfo ? rackInfo.category : 'Unclassified'}
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400">Inventory Status</span>
                  <p className="text-slate-800 text-sm font-black">
                    {selectedMed.stock} pcs <span className="text-xs font-semibold text-slate-400">on shelf</span>
                  </p>
                  <span className={`text-[9px] font-semibold block mt-0.5 ${selectedMed.stock <= selectedMed.minStock ? 'text-red-500' : 'text-slate-400'}`}>
                    Min Stock Threshold: {selectedMed.minStock} pcs
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400">Retail Unit Pricing</span>
                  <p className="text-emerald-700 text-sm font-black">
                    ₹ {selectedMed.price?.toFixed(2)}
                  </p>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5">
                    GST Rate applied: {selectedMed.gstRate || 12}%
                  </span>
                </div>

                <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 space-y-1">
                  <span className="text-[9px] uppercase tracking-wider text-slate-400">Cold Chain Requirement</span>
                  <p className="text-slate-800 text-sm font-black flex items-center gap-1">
                    <Thermometer size={14} className={selectedMed.tempRequirement === 'Cold' ? 'text-blue-500' : 'text-amber-500'} />
                    {selectedMed.tempRequirement === 'Cold' ? 'Cold Storage (2-8°C)' : 'Room Temp (Normal)'}
                  </p>
                  <span className="text-[9px] font-semibold text-slate-400 block mt-0.5">
                    SKU: {selectedMed.sku}
                  </span>
                </div>
              </div>

              {/* Batches Sub-table list */}
              <div className="space-y-2.5">
                <h5 className="text-[10px] font-extrabold uppercase text-slate-400 tracking-wider">Registered Batch Lots ({associatedBatches.length})</h5>
                <div className="max-h-36 overflow-y-auto border border-slate-100 rounded-2xl">
                  <table className="w-full text-left text-[11px] border-collapse">
                    <thead>
                      <tr className="bg-slate-50 border-b border-slate-100 text-slate-400 font-extrabold uppercase text-[9px]">
                        <th className="p-2.5 pl-4">Batch Lot No.</th>
                        <th className="p-2.5 text-center">Expiry</th>
                        <th className="p-2.5 text-center">Qty</th>
                        <th className="p-2.5 text-center pr-4">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {associatedBatches.map(b => (
                        <tr key={b.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                          <td className="p-2.5 pl-4 font-mono font-extrabold text-slate-700">{b.batchNumber}</td>
                          <td className="p-2.5 text-center text-slate-500 font-semibold">{b.expiryDate}</td>
                          <td className="p-2.5 text-center font-bold text-slate-700">{b.stock} pcs</td>
                          <td className="p-2.5 text-center pr-4">
                            {b.status === 'Active' ? (
                              <span className="text-[9px] font-bold text-blue-600">Active</span>
                            ) : (
                              <span className="text-[9px] font-bold text-red-500">{b.status}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                      {associatedBatches.length === 0 && (
                        <tr>
                          <td colSpan="4" className="p-4 text-center text-slate-400 italic">No batch lots registered for this medicine.</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          </div>
        );
      })()}
    </div>
  );
}
