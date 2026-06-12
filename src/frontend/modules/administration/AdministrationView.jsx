import React, { useState } from 'react';
import { Database, Clock, Search } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function AdministrationView({ role, setSchemaModalTable }) {
  const { auditLogs } = useDB();
  const [searchQuery, setSearchQuery] = useState('');

  const filteredLogs = auditLogs.filter(log =>
    log.user.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.action.toLowerCase().includes(searchQuery.toLowerCase()) ||
    log.details.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6 animate-fade-in-up">
      <div className="text-left flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            System Administration & Governance
            <button
              onClick={() => setSchemaModalTable('system_audit_log')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400 font-medium">Compliance tracker logging user login sessions, stock additions, billing entries, and database status.</p>
        </div>

        {/* Filter Input */}
        <div className="relative flex items-center w-full sm:w-72">
          <Search size={14} className="absolute left-3.5 text-slate-400 pointer-events-none" />
          <input
            type="text"
            placeholder="Search audit trail logs..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="unique-card p-6 text-left space-y-4">
        <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
          <Clock size={15} className="text-blue-600 animate-pulse" />
          System Activity Log Trail
        </h4>
        <div className="overflow-x-auto border border-slate-100 rounded-2xl">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200/60 font-bold text-[9.5px] text-slate-400 uppercase">
                <th className="py-3 px-4">Log Timestamp</th>
                <th className="py-3 px-4 text-center">User/Operator</th>
                <th className="py-3 px-4">Security Action</th>
                <th className="py-3 px-4">Details Summary</th>
              </tr>
            </thead>
            <tbody>
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan="4" className="py-8 text-center text-slate-400 font-semibold italic">No security audit logs match the query.</td>
                </tr>
              ) : (
                filteredLogs.map((log) => (
                  <tr key={log.id} className="border-b border-slate-100 hover:bg-slate-50/50 font-mono text-[11px]">
                    <td className="py-3 px-4 text-slate-400 font-semibold">{log.timestamp}</td>
                    <td className="py-3 px-4 text-center font-bold text-slate-700">
                      <span className="px-2 py-0.5 rounded bg-slate-100 border border-slate-200 text-slate-600 text-[9px] font-black">{log.user}</span>
                    </td>
                    <td className="py-3 px-4 font-extrabold text-blue-700">{log.action}</td>
                    <td className="py-3 px-4 text-slate-500 font-sans font-medium">{log.details}</td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
