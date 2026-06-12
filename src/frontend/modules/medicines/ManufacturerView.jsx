import React, { useState } from 'react';
import { Database, Plus, Check, Trash2 } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function ManufacturerView({ setSchemaModalTable }) {
  const { manufacturers, setManufacturers, auditLogs, setAuditLogs } = useDB();

  // Form states
  const [name, setName] = useState('');
  const [contact, setContact] = useState('');
  const [email, setEmail] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newMfr = {
      id: manufacturers.length + 1,
      name: name.trim(),
      contact: contact.trim() || 'N/A',
      email: email.trim() || 'N/A',
      status: 'Active'
    };

    setManufacturers([...manufacturers, newMfr]);

    // Audit Log
    const auditObj = {
      id: `LOG-${Date.now().toString().slice(-3)}`,
      timestamp: new Date().toLocaleString(),
      user: 'Admin',
      action: 'Manufacturer Registered',
      details: `Added new manufacturer: ${newMfr.name}`
    };
    setAuditLogs([auditObj, ...auditLogs]);

    setName('');
    setContact('');
    setEmail('');
    alert(`Manufacturer "${newMfr.name}" registered successfully.`);
  };

  const toggleStatus = (id) => {
    setManufacturers(
      manufacturers.map((m) =>
        m.id === id ? { ...m, status: m.status === 'Active' ? 'Inactive' : 'Active' } : m
      )
    );
  };

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Manufacturer Management
            <button
              onClick={() => setSchemaModalTable('manufacturer_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Manage medicine manufacturing companies and contact details.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Manufacturer List */}
        <div className="unique-card p-6 lg:col-span-2 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Database size={15} className="text-blue-600" />
            Registered Manufacturers
          </h4>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="border-b border-slate-100 text-slate-400 uppercase font-bold text-[10px]">
                  <th className="py-2.5">Company Name</th>
                  <th className="py-2.5">Liaison Contact</th>
                  <th className="py-2.5">Email Address</th>
                  <th className="py-2.5 text-center">Status</th>
                  <th className="py-2.5 text-center">Action</th>
                </tr>
              </thead>
              <tbody>
                {manufacturers.map((m) => (
                  <tr key={m.id} className="border-b border-slate-100 hover:bg-slate-50/50">
                    <td className="py-3 font-bold text-slate-800">{m.name}</td>
                    <td className="py-3 text-slate-500 font-semibold">{m.contact}</td>
                    <td className="py-3 text-slate-400 font-mono">{m.email}</td>
                    <td className="py-3 text-center">
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                          m.status === 'Active'
                            ? 'text-green-700 bg-green-50 border-green-200'
                            : 'text-slate-500 bg-slate-50 border-slate-200'
                        }`}
                      >
                        {m.status}
                      </span>
                    </td>
                    <td className="py-3 text-center">
                      <button
                        onClick={() => toggleStatus(m.id)}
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

        {/* Add Manufacturer Form */}
        <div className="unique-form-panel p-6 text-left space-y-4">
          <h4 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Plus size={15} className="text-blue-600" />
            Register Manufacturer
          </h4>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Company Name *</label>
              <input
                type="text"
                placeholder="e.g. GlaxoSmithKline"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
                required
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Liaison Contact</label>
              <input
                type="text"
                placeholder="e.g. GSK North Div Liaison"
                value={contact}
                onChange={(e) => setContact(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
              />
            </div>
            <div>
              <label className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider mb-1">Email Address</label>
              <input
                type="email"
                placeholder="e.g. info@gsk.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full p-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:bg-white"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold transition shadow-md cursor-pointer text-center"
            >
              Add Manufacturer
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
