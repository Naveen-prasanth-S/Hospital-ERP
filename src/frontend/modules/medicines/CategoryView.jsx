import React, { useState } from 'react';
import { Database, Plus } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function CategoryView({ setSchemaModalTable }) {
  const { medicineCategories, setMedicineCategories, auditLogs, setAuditLogs } = useDB();

  // Form states
  const [name, setName] = useState('');
  const [desc, setDesc] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newCat = {
      id: medicineCategories.length + 1,
      name: name.trim(),
      desc: desc.trim() || 'N/A',
      status: 'Active'
    };

    setMedicineCategories([...medicineCategories, newCat]);

    // Audit Log
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Category Added',
      details: `Created new category: ${newCat.name}`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setName('');
    setDesc('');
    alert(`Category "${newCat.name}" registered successfully.`);
  };

  const toggleStatus = (id) => {
    setMedicineCategories(
      medicineCategories.map((c) =>
        c.id === id ? { ...c, status: c.status === 'Active' ? 'Inactive' : 'Active' } : c
      )
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Category Management
            <button
              onClick={() => setSchemaModalTable('medicine_category')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Manage formulation categories for sorting medicine shelf stocks.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Category List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Database size={15} className="text-blue-600" />
            Active Categories
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Category Name</th>
                  <th className="py-2.5">Description</th>
                  <th className="py-2.5 text-center">Status</th>
                  <th className="py-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {medicineCategories.map((c) => (
                  <tr key={c.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-bold text-slate-800">{c.name}</td>
                    <td className="py-3 text-slate-500 font-semibold">{c.desc}</td>
                    <td className="py-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          c.status === 'Active'
                            ? 'text-green-700 bg-green-50 border-green-200'
                            : 'text-slate-500 bg-slate-50 border-slate-200'
                        }`}
                      >
                        {c.status}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => toggleStatus(c.id)}
                        className="text-[10px] text-blue-600 hover:underline font-bold cursor-pointer"
                      >
                        Toggle Status
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Add Category Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Register Category
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category Name *</label>
              <input
                type="text"
                placeholder="e.g. Antibiotic"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description</label>
              <textarea
                placeholder="e.g. Fights bacterial infections..."
                value={desc}
                onChange={(e) => setDesc(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white h-20 resize-none"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Add Category
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
