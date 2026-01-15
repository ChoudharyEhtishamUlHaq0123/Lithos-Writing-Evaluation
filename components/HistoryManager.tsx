
import React, { useState } from 'react';
import { HistoryEntry } from '../types';
import ReportView from './ReportView';

interface HistoryManagerProps {
  history: HistoryEntry[];
  onDelete: (id: string) => void;
  onUpdateTitle: (id: string, newTitle: string) => void;
  expandedId: string | null;
  setExpandedId: (id: string | null) => void;
}

const HistoryManager: React.FC<HistoryManagerProps> = ({ history, onDelete, onUpdateTitle, expandedId, setExpandedId }) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  const handleEditStart = (e: React.MouseEvent, entry: HistoryEntry) => {
    e.stopPropagation();
    setEditingId(entry.id);
    setEditValue(entry.title);
  };

  const handleEditSave = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    onUpdateTitle(id, editValue);
    setEditingId(null);
  };

  const toggleExpand = (id: string) => {
    setExpandedId(expandedId === id ? null : id);
  };

  if (history.length === 0) return null;

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4 mb-2">
        <h2 className="text-[10px] font-bold text-slate-400 uppercase tracking-[0.4em]">Manuscript Evaluation Feed</h2>
        <div className="h-[1px] flex-1 bg-slate-200"></div>
        <span className="text-[10px] font-mono text-slate-400">{history.length} Entries</span>
      </div>

      <div className="flex flex-col gap-6">
        {history.map((entry) => (
          <div 
            key={entry.id} 
            className={`transition-all duration-300 ${expandedId === entry.id ? 'ring-1 ring-slate-900 shadow-xl' : 'hover:shadow-md'}`}
          >
            {/* Entry Card Header (The "Message" Summary) */}
            <div 
              onClick={() => toggleExpand(entry.id)}
              className={`bg-white border border-slate-200 rounded-lg overflow-hidden cursor-pointer group transition-colors ${expandedId === entry.id ? 'border-slate-900' : 'hover:border-slate-400'}`}
            >
              <div className="px-6 py-5">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1 flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest bg-slate-100 px-2 py-0.5 rounded">
                        {entry.request.category}
                      </span>
                      <span className="text-[10px] font-mono text-slate-400">
                        {entry.timestamp}
                      </span>
                    </div>
                    
                    {editingId === entry.id ? (
                      <div className="flex items-center gap-2" onClick={e => e.stopPropagation()}>
                        <input
                          type="text"
                          className="bg-white border border-slate-300 rounded px-2 py-1 text-sm font-bold focus:outline-none focus:ring-1 focus:ring-slate-900 flex-1"
                          value={editValue}
                          onChange={(e) => setEditValue(e.target.value)}
                          autoFocus
                        />
                        <button onClick={(e) => handleEditSave(e, entry.id)} className="text-emerald-600 hover:text-emerald-700 p-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                        </button>
                        <button onClick={(e) => { e.stopPropagation(); setEditingId(null); }} className="text-rose-600 hover:text-rose-700 p-1">
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
                        </button>
                      </div>
                    ) : (
                      <div className="flex items-center gap-3">
                        <h3 className="text-base font-bold text-slate-900 tracking-tight leading-tight">
                          {entry.title}
                        </h3>
                        <button 
                          onClick={(e) => handleEditStart(e, entry)}
                          className="opacity-0 group-hover:opacity-100 text-slate-300 hover:text-slate-600 transition-opacity p-1"
                          title="Edit Title"
                        >
                          <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" /></svg>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-6 shrink-0">
                    <div className="text-right">
                      <div className="text-2xl font-light text-slate-900">{entry.report.executiveSummary.overallScore}<span className="text-xs text-slate-400">/100</span></div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Score</div>
                    </div>
                    <div className="text-right border-l border-slate-100 pl-6">
                      <div className="text-sm font-bold text-slate-700">{entry.report.readabilityAnalysis.readingAge}</div>
                      <div className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Reading Age</div>
                    </div>
                    <div className="flex flex-col gap-2 ml-4">
                      <button 
                        onClick={(e) => { e.stopPropagation(); onDelete(entry.id); }}
                        className="opacity-0 group-hover:opacity-100 p-1 text-rose-300 hover:text-rose-600 transition-opacity"
                        title="Delete Permanently"
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                      </button>
                      <div className={`transform transition-transform ${expandedId === entry.id ? 'rotate-180' : ''}`}>
                        <svg className="w-5 h-5 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Collapsed Brief Summary */}
              {expandedId !== entry.id && (
                <div className="px-6 py-2 bg-slate-50 border-t border-slate-100 text-[11px] text-slate-500 italic truncate">
                  "{entry.report.executiveSummary.judgment}"
                </div>
              )}
            </div>

            {/* Expanded Detailed Report */}
            {expandedId === entry.id && (
              <div className="mt-4 animate-in slide-in-from-top-4 duration-500">
                <ReportView report={entry.report} />
                <div className="mt-4 flex justify-end">
                   <button 
                    onClick={() => toggleExpand(entry.id)}
                    className="text-[10px] font-bold text-slate-400 uppercase tracking-widest hover:text-slate-900 transition-colors"
                   >
                     Collapse Detailed Report
                   </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default HistoryManager;
