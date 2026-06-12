import React from 'react';
import { Database, Search, Plus } from 'lucide-react';
import { useMedicineController } from './useMedicineController';

export default function MedicineView({ role, setSchemaModalTable }) {
  const {
    searchQuery,
    setSearchQuery,
    categoryFilter,
    setCategoryFilter,
    newMedicine,
    setNewMedicine,
    handleAddMedicine,
    filteredMedicines,
    uniqueCategories
  } = useMedicineController(role);

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="text-left">
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Active Medicines Shelf Catalog
            <button 
              onClick={() => setSchemaModalTable('medicine_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Total {filteredMedicines.length} medicines logged on store display catalog</p>
        </div>
        
        {/* Search & Category Filter */}
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="Search by name, generic, SKU..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 w-48"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="bg-white border border-slate-200 rounded-xl text-xs p-2 focus:outline-none cursor-pointer"
          >
            <option value="All">All Groups (Categories)</option>
            {uniqueCategories.map(cat => (
              <option key={cat} value={cat}>{cat}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Medicine List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse font-sans">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Name / Generic Formula</th>
                  <th className="py-2.5">Group</th>
                  <th className="py-2.5">Company (Manufacturer)</th>
                  <th className="py-2.5 text-center">Government Tax</th>
                  <th className="py-2.5 text-right">Price Per Piece</th>
                  <th className="py-2.5 text-center">Shelf Location</th>
                  <th className="py-2.5 text-center">Need Doctor Slip?</th>
                </tr>
              </thead>
              <tbody>
                {filteredMedicines.map(med => (
                  <tr key={med.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 text-left">
                      <span className="font-extrabold text-slate-800 block">{med.name}</span>
                      <span className="text-[10px] text-slate-400 font-semibold italic">{med.generic}</span>
                    </td>
                    <td className="py-3 text-slate-500 font-semibold">{med.category}</td>
                    <td className="py-3 text-slate-400">{med.manufacturer}</td>
                    <td className="py-3 text-center text-slate-500 font-bold">{med.gstRate}% Tax</td>
                    <td className="py-3 text-right font-bold text-blue-600">₹ {med.price.toFixed(2)}</td>
                    <td className="py-3 text-center">
                      <span className="px-2 py-0.5 bg-slate-100 rounded text-slate-600 font-bold">{med.rack}</span>
                    </td>
                    <td className="py-3 text-center">
                      {med.rxRequired ? (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-red-700 bg-red-50 border border-red-200/50">Yes (Needs Slip)</span>
                      ) : (
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-slate-500 bg-slate-50 border border-slate-200/50">No (General Sale)</span>
                      )}
                    </td>
                  </tr>
                ))}
                {filteredMedicines.length === 0 && (
                  <tr>
                    <td colSpan="7" className="py-6 text-center text-slate-400 font-semibold">
                      No medicines matched the search terms.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Formulation Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Register New Medicine
          </h4>
          <form onSubmit={handleAddMedicine} className="space-y-3">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Medicine Name *</label>
              <input
                type="text"
                placeholder="e.g. Calpol 650mg"
                value={newMedicine.name}
                onChange={(e) => setNewMedicine({ ...newMedicine, name: e.target.value })}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Generic Name</label>
                <input
                  type="text"
                  placeholder="e.g. Paracetamol"
                  value={newMedicine.generic}
                  onChange={(e) => setNewMedicine({ ...newMedicine, generic: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Brand Label</label>
                <input
                  type="text"
                  placeholder="e.g. GSK"
                  value={newMedicine.brand}
                  onChange={(e) => setNewMedicine({ ...newMedicine, brand: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">SKU Barcode Code *</label>
                <input
                  type="text"
                  placeholder="e.g. SKU-CAL-001"
                  value={newMedicine.sku}
                  onChange={(e) => setNewMedicine({ ...newMedicine, sku: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Medicine Group</label>
                <select
                  value={newMedicine.category}
                  onChange={(e) => setNewMedicine({ ...newMedicine, category: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                >
                  <option value="Analgesic">Analgesic (Painkillers)</option>
                  <option value="Anti-diabetic">Anti-diabetic (Diabetes)</option>
                  <option value="Antibiotic">Antibiotic (Infections)</option>
                  <option value="Cardiovascular">Cardiovascular (Heart)</option>
                  <option value="Vaccine">Vaccine</option>
                  <option value="Antacid">Antacid (Stomach / Acidity)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company Name</label>
                <input
                  type="text"
                  placeholder="e.g. Pfizer"
                  value={newMedicine.manufacturer}
                  onChange={(e) => setNewMedicine({ ...newMedicine, manufacturer: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price Per Piece (₹) *</label>
                <input
                  type="number"
                  step="0.01"
                  placeholder="0.00"
                  value={newMedicine.price}
                  onChange={(e) => setNewMedicine({ ...newMedicine, price: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Pcs to Add to Shelf *</label>
                <input
                  type="number"
                  placeholder="0"
                  value={newMedicine.stock}
                  onChange={(e) => setNewMedicine({ ...newMedicine, stock: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                  required
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Alert Me When Under</label>
                <input
                  type="number"
                  placeholder="10"
                  value={newMedicine.minStock}
                  onChange={(e) => setNewMedicine({ ...newMedicine, minStock: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                />
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Shelf Location Box</label>
                <input
                  type="text"
                  placeholder="e.g. A1"
                  value={newMedicine.rack}
                  onChange={(e) => setNewMedicine({ ...newMedicine, rack: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                />
              </div>
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Fridge Storage Needed?</label>
                <select
                  value={newMedicine.tempRequirement}
                  onChange={(e) => setNewMedicine({ ...newMedicine, tempRequirement: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                >
                  <option value="Normal">No (Room Storage)</option>
                  <option value="Cold">Yes (Fridge Needed 2-8°C)</option>
                </select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Government Tax Rate</label>
                <select
                  value={newMedicine.gstRate}
                  onChange={(e) => setNewMedicine({ ...newMedicine, gstRate: e.target.value })}
                  className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white cursor-pointer"
                >
                  <option value="5">5% Government Tax</option>
                  <option value="12">12% Government Tax</option>
                  <option value="18">18% Government Tax</option>
                </select>
              </div>
              <div className="flex items-center pt-4">
                <label className="flex items-center gap-1.5 text-xs font-bold text-slate-500 cursor-pointer select-none">
                  <input
                    type="checkbox"
                    checked={newMedicine.rxRequired}
                    onChange={(e) => setNewMedicine({ ...newMedicine, rxRequired: e.target.checked })}
                    className="rounded text-blue-600 accent-blue-600 h-4 w-4 cursor-pointer"
                  />
                  Needs Doctor Slip
                </label>
              </div>
            </div>
            <button
              type="submit"
              className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Save Medicine to Shelves
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
