import React from 'react';
import { Database, Layers, AlertTriangle } from 'lucide-react';
import { useDB } from '../../db/DBContext';

export default function RackView({ setSchemaModalTable }) {
  const { racks } = useDB();

  return (
    <div className="space-y-6">
      <div className="text-left flex items-center justify-between">
        <div>
          <h3 className="text-base font-extrabold text-slate-800 uppercase flex items-center gap-2">
            Shelves and Box Storage Space
            <button 
              onClick={() => setSchemaModalTable('rack_master')}
              className="p-1 hover:bg-slate-100 rounded text-slate-400 hover:text-slate-600 transition cursor-pointer"
              title="View Table Columns Schema"
            >
              <Database size={14} />
            </button>
          </h3>
          <p className="text-xs text-slate-400">Check the storage space left on shelves. Full shelves will automatically redirect new boxes to other empty spots.</p>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6">
        {/* Rack List */}
        <div className="unique-card p-6 text-left space-y-4">
          <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-2">
            <Layers size={15} className="text-blue-600" />
            Shelf Storage Inventory
          </h4>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {racks.map(rack => {
              const percentUsed = Math.min(100, Math.round((rack.currentUsage / rack.capacity) * 100));
              const isFull = rack.status === 'Full' || percentUsed >= 100;
              return (
                <div key={rack.id} className="p-4 bg-slate-50 border border-slate-200/80 rounded-2xl text-left space-y-3 shadow-inner">
                  <div className="flex justify-between items-center">
                    <span className="text-xs font-black px-2 py-0.5 bg-blue-600 text-white rounded border border-blue-500/20">{rack.id}</span>
                    {isFull ? (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-red-700 bg-red-50 border border-red-200/50 flex items-center gap-0.5 select-none">
                        <AlertTriangle size={10} className="animate-pulse" /> Full - Moving New Stocks!
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold text-blue-700 bg-blue-50 border border-blue-200/50">Has Space (Good to Use)</span>
                    )}
                  </div>
                  <div>
                    <h5 className="text-xs font-bold text-slate-700 leading-tight">{rack.category} Group</h5>
                    <span className="text-[10px] text-slate-400 font-semibold">Total capacity: {rack.capacity} boxes</span>
                  </div>
                  <div className="space-y-1">
                    <div className="flex justify-between text-[9px] font-bold text-slate-500">
                      <span>Storage Space Filled</span>
                      <span>{rack.currentUsage} / {rack.capacity} ({percentUsed}%)</span>
                    </div>
                    <div className="w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                      <div 
                        className={`h-full rounded-full transition-all duration-300 ${
                          isFull ? 'bg-red-500' : percentUsed > 80 ? 'bg-amber-500' : 'bg-blue-500'
                        }`}
                        style={{ width: `${percentUsed}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
