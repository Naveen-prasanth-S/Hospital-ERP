import React, { useState } from 'react';
import { Database, Search, Plus, Pencil, Trash2, Tag, Building2, X, Info, ShieldAlert, ShieldCheck } from 'lucide-react';
import { useMedicineController } from './useMedicineController';
import { useMedicineCategoryController } from './useMedicineCategoryController';
import { useManufacturerController } from './useManufacturerController';
import { MedicineModel } from './MedicineModel';
import { useDB } from '../../db/DBContext';

export default function MedicineView({ role, setSchemaModalTable }) {
  const {
    searchQuery, setSearchQuery, categoryFilter, setCategoryFilter,
    newMedicine, setNewMedicine, formMode, editingMedicine,
    handleAddMedicine, handleEditMedicine, handleUpdateMedicine,
    handleCancelEdit, handleDeleteMedicine,
    filteredMedicines
  } = useMedicineController(role);

  const { batches } = useDB();
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [selectedDetailMed, setSelectedDetailMed] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    const validation = MedicineModel.validate(newMedicine);
    if (!validation.isValid) {
      alert(validation.errors.join('\n'));
      return;
    }
    if (formMode === 'edit') {
      await handleUpdateMedicine(e);
    } else {
      await handleAddMedicine(e);
    }
    setIsFormOpen(false);
  };

  const handleCloseForm = () => {
    handleCancelEdit();
    setIsFormOpen(false);
  };
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-4">
        <div className="text-left">
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Medicine Master
            <button onClick={() => setSchemaModalTable && setSchemaModalTable('medicine_master')} className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer" title="View Table Schema">
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Manage medicine catalog and description details</p>
        </div>
        <button
          onClick={() => {
            handleCancelEdit();
            setIsFormOpen(true);
          }}
          className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow shadow-blue-500/20 hover:shadow-lg hover:-translate-y-0.5 transform cursor-pointer ml-auto md:ml-0"
        >
          <Plus size={14} />
          Register New Medicine
        </button>
      </div>

      <div>
        {/* Search row */}
        <div className="flex items-center gap-2 mb-4">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input type="text" placeholder="Search by name, generic, SKU..." value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-60 text-slate-700 shadow-sm" />
          </div>
        </div>

        {/* Medicine List */}
        <div className="unique-card p-6 text-left space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Name / Generic</th>
                  <th className="py-2.5 text-center">Type</th>
                  <th className="py-2.5 text-center">GST</th>
                  <th className="py-2.5 text-right font-black">Price</th>
                  <th className="py-2.5 text-center">Stock</th>
                  <th className="py-2.5 text-center">Rack</th>
                  <th className="py-2.5 text-center">Rx Necessity</th>
                  <th className="py-2.5 text-center">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map(med => (
                  <tr key={med.id} className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 text-left cursor-pointer group" onClick={() => setSelectedDetailMed(med)}>
                      <span className="font-extrabold text-slate-800 block text-xs group-hover:text-blue-650 transition-colors">{med.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold italic">{med.generic}</span>
                    </td>
                    <td className="py-3 text-center text-slate-500 font-semibold cursor-pointer" onClick={() => setSelectedDetailMed(med)}>{med.medicineType || 'Tablet'}</td>
                    <td className="py-3 text-center text-slate-500 font-bold cursor-pointer" onClick={() => setSelectedDetailMed(med)}>{med.gstRate}%</td>
                    <td className="py-3 text-right font-black text-blue-600 cursor-pointer" onClick={() => setSelectedDetailMed(med)}>₹{med.price.toFixed(2)}</td>
                    <td className="py-3 text-center cursor-pointer" onClick={() => setSelectedDetailMed(med)}>
                      <span className={`font-black text-xs ${med.stock === 0 ? 'text-red-600' : med.stock <= med.minStock ? 'text-amber-600' : 'text-slate-800'}`}>{med.stock}</span>
                    </td>
                    <td className="py-3 text-center cursor-pointer" onClick={() => setSelectedDetailMed(med)}>
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-bold text-[10px]">{med.rack}</span>
                    </td>
                    <td className="py-3 text-center cursor-pointer" onClick={() => setSelectedDetailMed(med)}>
                      {med.rxRequired ? (
                        <span className="px-2.5 py-1 rounded-full text-[9px] font-bold text-red-750 bg-red-50 border border-red-200/50" title="Requires Doctor Prescription (Rx Only)">
                          Prescription Needed (Rx)
                        </span>
                      ) : (
                        <span className="px-2.5 py-1 rounded-full text-[9px] font-bold text-slate-500 bg-slate-50 border border-slate-200/50" title="Over The Counter (OTC)">
                          Over-The-Counter (OTC)
                        </span>
                      )}
                    </td>
                    <td className="py-3 text-center">
                      <div className="flex items-center justify-center gap-1.5">
                        <button onClick={() => { handleEditMedicine(med); setIsFormOpen(true); }}
                          className="p-1.5 bg-blue-50 text-blue-600 hover:bg-blue-100 rounded-lg transition cursor-pointer" title="Edit">
                          <Pencil size={12} />
                        </button>
                        {role === 'Admin' || role === 'Pharmacy Manager' ? (
                          <button onClick={() => handleDeleteMedicine(med.id)}
                            className="p-1.5 bg-red-50 text-red-650 hover:bg-red-100 rounded-lg transition cursor-pointer" title="Delete Medicine">
                            <Trash2 size={12} />
                          </button>
                        ) : (
                          <button disabled
                            className="p-1.5 bg-slate-50 text-slate-300 rounded-lg cursor-not-allowed opacity-50" title="Delete Locked (Admin/Manager Only) 🔒">
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filteredMedicines.length === 0 && (
                  <tr><td colSpan="8" className="py-6 text-center text-slate-400 font-semibold">No medicines matched the search terms.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Add / Edit Form Modal */}
      {isFormOpen && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 w-full max-w-lg text-left relative overflow-hidden transition-all transform duration-300 animate-in fade-in zoom-in-95">
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="flex items-center gap-2">
                {formMode === 'edit' ? <Pencil size={15} className="text-amber-600" /> : <Plus size={15} className="text-blue-600" />}
                {formMode === 'edit' ? 'Edit Medicine Details' : 'Register New Medicine Formulation'}
              </span>
              <button 
                onClick={handleCloseForm} 
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer" 
                title="Cancel Edit"
              >
                <X size={14} />
              </button>
            </h4>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Medicine Name *</label>
                <input type="text" placeholder="e.g. Calpol 650mg" value={newMedicine.name}
                  onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" required />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Generic Name</label>
                  <input type="text" placeholder="e.g. Paracetamol" value={newMedicine.generic}
                    onChange={(e) => setNewMedicine({ ...newMedicine, generic: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand Label</label>
                  <input type="text" placeholder="e.g. GSK" value={newMedicine.brand}
                    onChange={(e) => setNewMedicine({ ...newMedicine, brand: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Medicine Type / Package *</label>
                  <select value={newMedicine.medicineType}
                    onChange={(e) => setNewMedicine({ ...newMedicine, medicineType: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer">
                    <option value="Tablet">Tablet</option>
                    <option value="Tonic">Tonic</option>
                    <option value="Syrup">Syrup</option>
                    <option value="Capsule">Capsule</option>
                    <option value="Injection">Injection</option>
                    <option value="Vial">Vial</option>
                    <option value="Strip">Strip</option>
                    <option value="Box">Box</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">SKU / Barcode *</label>
                  <input type="text" placeholder="e.g. SKU-CAL-001" value={newMedicine.sku}
                    onChange={(e) => setNewMedicine({ ...newMedicine, sku: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price (₹) *</label>
                  <input type="number" step="0.01" placeholder="0.00" value={newMedicine.price}
                    onChange={(e) => setNewMedicine({ ...newMedicine, price: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" required />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Stock Qty *</label>
                  <input type="number" placeholder="0" value={newMedicine.stock}
                    onChange={(e) => setNewMedicine({ ...newMedicine, stock: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" required />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Min Stock (Alert)</label>
                  <input type="number" placeholder="10" value={newMedicine.minStock}
                    onChange={(e) => setNewMedicine({ ...newMedicine, minStock: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" />
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Rack Location</label>
                  <input type="text" placeholder="e.g. A1" value={newMedicine.rack}
                    onChange={(e) => setNewMedicine({ ...newMedicine, rack: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Storage Temp</label>
                  <select value={newMedicine.tempRequirement}
                    onChange={(e) => setNewMedicine({ ...newMedicine, tempRequirement: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer">
                    <option value="Normal">Normal (Room Temp)</option>
                    <option value="Cold">Cold (2–8°C Fridge)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">GST Rate</label>
                  <select value={newMedicine.gstRate}
                    onChange={(e) => setNewMedicine({ ...newMedicine, gstRate: e.target.value })}
                    className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer">
                    <option value="5">5% GST</option>
                    <option value="12">12% GST</option>
                    <option value="18">18% GST</option>
                  </select>
                </div>
              </div>
              
              {/* Descriptive Rx (Prescription) Explanation Field */}
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-2xl space-y-1.5 text-xs text-slate-500 leading-normal text-left">
                <label className="flex items-center gap-2 font-bold text-slate-700 cursor-pointer select-none">
                  <input type="checkbox" checked={newMedicine.rxRequired}
                    onChange={(e) => setNewMedicine({ ...newMedicine, rxRequired: e.target.checked })}
                    className="rounded accent-blue-600 h-4 w-4 cursor-pointer" />
                  Prescription Required (Rx Only)
                </label>
                <p className="text-[10px] text-slate-400 pl-6">
                  <strong>Note:</strong> If checked (Rx Only), this drug is classified as a prescription-only drug (e.g. Schedule H/Narcotic). It requires a verified doctor slip to be billed or dispensed.
                </p>
              </div>

              <button type="submit"
                className={`w-full py-3 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center ${formMode === 'edit' ? 'bg-amber-600 hover:bg-amber-700' : 'bg-blue-600 hover:bg-blue-700'}`}>
                {formMode === 'edit' ? '💾 Save Changes' : '+ Save Medicine to Catalog'}
              </button>
            </form>
          </div>
        </div>
      )}
      {/* Medicine Details View Modal */}
      {selectedDetailMed && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-3xl border border-slate-100 shadow-2xl p-6 w-full max-w-2xl text-left relative overflow-hidden transition-all transform duration-300 animate-in fade-in zoom-in-95 max-h-[90vh] overflow-y-auto">
            
            <h4 className="text-sm font-black text-slate-800 uppercase tracking-wider flex items-center justify-between gap-2 border-b border-slate-100 pb-3 mb-4">
              <span className="flex items-center gap-2 text-blue-700">
                <Info size={16} />
                Medicine Master Details Record
              </span>
              <button 
                onClick={() => setSelectedDetailMed(null)} 
                className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-500 transition cursor-pointer" 
                title="Close Panel"
              >
                <X size={14} />
              </button>
            </h4>

            {/* Content layout */}
            <div className="space-y-6">
              
              {/* Header Title Information */}
              <div className="bg-blue-50/20 border border-blue-100 p-5 rounded-2xl">
                <div className="flex justify-between items-start gap-4">
                  <div>
                    <h3 className="text-base font-black text-slate-800 leading-snug">{selectedDetailMed.name}</h3>
                    <p className="text-xs text-slate-400 font-bold uppercase tracking-wider mt-0.5">Generic formulation: {selectedDetailMed.generic}</p>
                  </div>
                  <span className="px-3 py-1 bg-blue-600 text-white rounded text-[10px] font-black uppercase tracking-wider shrink-0">
                    {selectedDetailMed.medicineType || 'Tablet'}
                  </span>
                </div>
                <p className="text-xs text-slate-550 mt-3 leading-relaxed border-t border-blue-100/50 pt-3">
                  <strong>Description:</strong> {selectedDetailMed.description || 'Used for general healthcare and clinical management.'}
                </p>
              </div>

              {/* Master details grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 text-xs">
                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">SKU Barcode</span>
                  <span className="font-mono font-black text-slate-800 block mt-1">{selectedDetailMed.sku}</span>
                </div>
                
                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Manufacturer</span>
                  <span className="font-extrabold text-slate-700 block mt-1">{selectedDetailMed.manufacturer || 'GlaxoSmithKline'}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Category</span>
                  <span className="font-extrabold text-slate-750 block mt-1">{selectedDetailMed.category || 'Analgesic'}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Unit Price (₹)</span>
                  <span className="font-black text-blue-600 text-sm block mt-0.5">₹{selectedDetailMed.price.toFixed(2)}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Shelf Stock Qty</span>
                  <span className={`font-black text-xs sm:text-sm block mt-0.5 ${
                    selectedDetailMed.stock === 0 ? 'text-red-650' :
                    selectedDetailMed.stock <= selectedDetailMed.minStock ? 'text-amber-600' : 'text-slate-800'
                  }`}>
                    {selectedDetailMed.stock} Units
                  </span>
                  <span className="text-[9px] text-slate-400 font-bold block">(Min Alert: {selectedDetailMed.minStock || 10})</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Rack shelf Location</span>
                  <span className="font-extrabold text-slate-750 block mt-1 bg-slate-200/55 px-1.5 py-0.5 rounded w-max">{selectedDetailMed.rack || 'A1'}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Storage temperature</span>
                  <span className="font-extrabold text-slate-700 block mt-1">{selectedDetailMed.tempRequirement || 'Normal'}</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">GST Tax Rate</span>
                  <span className="font-extrabold text-slate-700 block mt-1">{selectedDetailMed.gstRate || 12}%</span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Rx Necessity</span>
                  <span className={`font-black uppercase text-[9px] block mt-1 ${selectedDetailMed.rxRequired ? 'text-red-650' : 'text-emerald-750'}`}>
                    {selectedDetailMed.rxRequired ? 'Prescription Needed (Rx)' : 'Over The Counter (OTC)'}
                  </span>
                </div>

                <div className="bg-slate-50 border border-slate-200/60 p-3.5 rounded-xl text-left col-span-2 sm:col-span-3">
                  <span className="block text-slate-400 text-[8px] font-bold uppercase tracking-wider">Operator Registry (Who Entered It)</span>
                  <span className="font-bold text-slate-650 block mt-1 flex items-center gap-1.5">
                    <span className="h-2 w-2 rounded-full bg-blue-500" />
                    {selectedDetailMed.createdBy || 'Admin Operator'}
                  </span>
                </div>
              </div>

              {/* Batches and Expiry Info section */}
              <div className="space-y-2 text-left">
                <span className="block text-[9px] font-black text-slate-450 uppercase tracking-widest border-b border-slate-100 pb-1">
                  Active Inventory Batches & Expiry Dates
                </span>
                
                {(() => {
                  const medBatches = batches.filter(b => String(b.medicineId) === String(selectedDetailMed.id));
                  if (medBatches.length === 0) {
                    return (
                      <p className="text-xs text-slate-400 italic py-2">
                        No batch inventory records found for this medicine.
                      </p>
                    );
                  }
                  return (
                    <div className="overflow-x-auto border border-slate-100 rounded-xl">
                      <table className="w-full text-xs text-left border-collapse">
                        <thead>
                          <tr className="bg-slate-50 text-slate-450 font-black uppercase text-[9px] border-b border-slate-100">
                            <th className="py-2 px-3">Batch Number</th>
                            <th className="py-2 px-3">Expiry Date</th>
                            <th className="py-2 px-3 text-center">Current Stock</th>
                            <th className="py-2 px-3 text-center">Status</th>
                          </tr>
                        </thead>
                        <tbody>
                          {medBatches.map(batch => (
                            <tr key={batch.id} className="border-b border-slate-50 hover:bg-slate-50/50">
                              <td className="py-2 px-3 font-mono font-bold text-slate-700">{batch.batchNumber}</td>
                              <td className="py-2 px-3 font-mono text-slate-550">{batch.expiryDate}</td>
                              <td className="py-2 px-3 text-center font-bold text-slate-750">{batch.stock} units</td>
                              <td className="py-2 px-3 text-center">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase tracking-wider ${
                                  batch.status === 'Active' ? 'bg-emerald-50 text-emerald-700' :
                                  batch.status === 'Blocked' ? 'bg-amber-50 text-amber-700' :
                                  'bg-rose-50 text-rose-700'
                                }`}>
                                  {batch.status}
                                </span>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  );
                })()}
              </div>

            </div>

            {/* Footer close button */}
            <div className="flex justify-end pt-4 border-t border-slate-100 mt-5">
              <button
                type="button"
                onClick={() => setSelectedDetailMed(null)}
                className="px-5 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-650 rounded-xl text-xs font-black uppercase transition cursor-pointer"
              >
                Close Record View
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
