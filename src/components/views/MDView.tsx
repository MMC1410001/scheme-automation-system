import { useEffect, useState } from 'react';
import {
  ArrowRight, Calendar, CheckCircle, ChevronDown, Clock, FileText,
  MessageSquare, RotateCcw, User, XCircle, Zap,
} from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';
import { MonthScheme } from '../../types';

const STATUS_CONFIG: Record<string, { label: string; color: string; bg: string }> = {
  draft: { label: 'Draft', color: 'text-brand-gray-5', bg: 'bg-brand-gray' },
  pending_approval: { label: 'Pending Approval', color: 'text-brand-yellow', bg: 'bg-brand-yellow-light' },
  approved: { label: 'Approved', color: 'text-brand-green-dark', bg: 'bg-brand-green-light' },
  rejected: { label: 'Rejected', color: 'text-red-600', bg: 'bg-red-50' },
  pdf_generated: { label: 'Finalized', color: 'text-blue-600', bg: 'bg-blue-50' },
};

function RejectionModal({ onConfirm, onCancel }: { onConfirm: (comment: string) => void; onCancel: () => void }) {
  const [comment, setComment] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center gap-3">
          <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
            <XCircle size={14} className="text-red-500" />
          </div>
          <div>
            <h2 className="font-semibold text-brand-black text-sm">Reject Scheme</h2>
            <p className="text-[11px] text-brand-gray-4">Provide a reason for the maker team</p>
          </div>
        </div>
        <div className="px-6 py-5">
          <textarea
            autoFocus
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="e.g., Kerala luxury scheme CN% needs to be verified. Please recheck slab 2 (30-49 ltrs) value..."
            className="w-full text-sm text-brand-black bg-brand-gray rounded-xl p-3 border border-brand-gray-2 outline-none resize-none min-h-[120px] focus:border-brand-gray-3 transition-colors placeholder:text-brand-gray-4"
          />
          <p className="text-[11px] text-brand-gray-4 mt-1">{comment.length}/500</p>
        </div>
        <div className="px-6 pb-5 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 rounded-xl border border-brand-gray-2 text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={() => comment.trim() && onConfirm(comment.trim())}
            disabled={!comment.trim()}
            className="flex-1 px-4 py-2.5 rounded-xl bg-red-500 text-white text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Reject & Send Back
          </button>
        </div>
      </div>
    </div>
  );
}

function DeltaPanel({ scheme }: { scheme: MonthScheme }) {
  const deltaLog = scheme.deltaLog ?? [];

  if (deltaLog.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
        <div className="w-10 h-10 rounded-full bg-brand-gray flex items-center justify-center mb-3">
          <Zap size={18} className="text-brand-gray-4" />
        </div>
        <p className="text-xs font-medium text-brand-gray-5 mb-1">No changes recorded</p>
        <p className="text-[11px] text-brand-gray-4 leading-relaxed">
          All values match the previous month's scheme.
        </p>
      </div>
    );
  }

  const grouped = deltaLog.reduce<Record<string, typeof deltaLog>>((acc, d) => {
    if (!acc[d.regionName]) acc[d.regionName] = [];
    acc[d.regionName].push(d);
    return acc;
  }, {});

  const formatTime = (ts: string) => {
    try {
      return new Date(ts).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }) + ' · ' +
        new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch { return ''; }
  };

  return (
    <div className="p-4 space-y-4">
      {Object.entries(grouped).map(([regionName, regionDeltas]) => (
        <div key={regionName}>
          <p className="text-[10px] font-bold text-brand-orange uppercase tracking-widest mb-2">{regionName}</p>
          <div className="space-y-2">
            {regionDeltas.map(delta => (
              <div key={delta.id} className="bg-brand-orange-light border border-brand-orange/15 rounded-xl p-3">
                <div className="flex items-start justify-between gap-2 mb-1.5">
                  <div>
                    <span className="text-[11px] font-semibold text-brand-black">{delta.blockTitle}</span>
                    <span className="text-[11px] text-brand-gray-4"> · {delta.rowLabel}</span>
                  </div>
                  <span className="text-[10px] text-brand-gray-4 flex-shrink-0">{formatTime(delta.timestamp)}</span>
                </div>
                <p className="text-[10px] text-brand-gray-4 mb-2">{delta.fieldLabel}</p>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] bg-red-50 text-red-600 px-2 py-0.5 rounded line-through">{delta.oldValue}</span>
                  <ArrowRight size={9} className="text-brand-gray-4 flex-shrink-0" />
                  <span className="font-mono text-[11px] bg-brand-green-light text-brand-green-dark px-2 py-0.5 rounded font-semibold">{delta.newValue}</span>
                </div>
                <div className="flex items-center gap-1.5 mt-2">
                  <div className="w-4 h-4 rounded-full bg-brand-black flex items-center justify-center">
                    <span className="text-[8px] font-bold text-white">{delta.user.substring(0, 1)}</span>
                  </div>
                  <span className="text-[10px] text-brand-gray-4">Edited by <span className="font-semibold text-brand-black">{delta.user}</span></span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

function SchemeLetterView({ scheme }: { scheme: MonthScheme }) {
  const { blocks, regions } = useScheme();
  const deltaLog = scheme.deltaLog ?? [];

  const getDeltaValue = (blockTitle: string, rowLabel: string, fieldLabel: string, regionName: string) => {
    return deltaLog.find(d =>
      d.blockTitle === blockTitle && d.rowLabel === rowLabel &&
      d.fieldLabel === fieldLabel && d.regionName === regionName
    );
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <div className="flex items-center justify-between mb-8">
        <div>
          <p className="text-[11px] text-brand-gray-4 font-medium uppercase tracking-wider mb-1">Scheme Letter</p>
          <h2 className="text-xl font-bold text-brand-black">{scheme.label}</h2>
        </div>
        <div className="flex items-center gap-2">
          <img src="/logo.png" alt="Acme Paints" className="h-8 object-contain" />
        </div>
      </div>

      <div className="space-y-6">
        {blocks.map(block => {
          if (block.type === 'text') {
            return (
              <div key={block.id} className="bg-white rounded-2xl border border-brand-gray-2 p-6">
                <p className="text-sm text-brand-black leading-relaxed whitespace-pre-line">{block.content}</p>
              </div>
            );
          }

          if (block.type === 'note') {
            return (
              <div key={block.id} className="bg-brand-yellow-light border border-brand-yellow/20 rounded-2xl px-5 py-4">
                <p className="text-xs text-brand-black leading-relaxed whitespace-pre-line">{block.content}</p>
              </div>
            );
          }

          if (block.type === 'table' && block.columns && block.rows) {
            return (
              <div key={block.id} className="bg-white rounded-2xl border border-brand-gray-2 overflow-hidden">
                <div className="px-5 py-4 border-b border-brand-gray-2 bg-brand-gray">
                  <h3 className="text-sm font-semibold text-brand-black">{block.tableTitle}</h3>
                </div>
                <div className="overflow-x-auto">
                  <table className="w-full border-collapse">
                    <thead>
                      <tr className="bg-brand-black">
                        {block.columns.map(col => (
                          <th key={col.id} className="text-left text-[11px] font-semibold text-white/80 px-4 py-2.5 uppercase tracking-wider">
                            {col.label}
                          </th>
                        ))}
                        <th className="text-left text-[11px] font-semibold text-white/50 px-4 py-2.5 uppercase tracking-wider">Region</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(
                        regions.map(region => {
                          const regionRows = block.rows!.filter(row => {
                            if (row.applicableRegions.length > 0 && !row.applicableRegions.includes(region.id)) return false;
                            return true;
                          });

                          return regionRows.map((row, rowIdx) => {
                            const firstColId = block.columns![0].id;
                            const rowLabel = row.cells[firstColId] ?? '';
                            const lastColId = block.columns![block.columns!.length - 1].id;
                            const lastColLabel = block.columns![block.columns!.length - 1].label;
                            const regionOverride = row.regionalOverrides[region.id]?.[lastColId];
                            const delta = getDeltaValue(block.tableTitle ?? '', rowLabel, lastColLabel, region.name);
                            const hasDelta = !!delta;
                            const hasOverride = !!regionOverride;

                            return (
                              <tr key={`${region.id}-${row.id}`} className={`border-b border-brand-gray-2 last:border-0 ${rowIdx % 2 === 0 ? 'bg-white' : 'bg-brand-gray/40'}`}>
                                {block.columns!.map((col, colIdx) => {
                                  const value = row.cells[col.id] ?? '';
                                  const override = row.regionalOverrides[region.id]?.[col.id];
                                  const displayValue = override ?? value;
                                  const isDeltaCol = colIdx === block.columns!.length - 1 && hasDelta;

                                  return (
                                    <td key={col.id} className="px-4 py-2.5 text-xs text-brand-black">
                                      {isDeltaCol ? (
                                        <div className="flex items-center gap-1.5">
                                          <span className="line-through text-brand-gray-4">{delta.oldValue}</span>
                                          <ArrowRight size={9} className="text-brand-orange flex-shrink-0" />
                                          <span className="font-semibold text-brand-orange">{delta.newValue}</span>
                                        </div>
                                      ) : (
                                        <span className={hasOverride && colIdx === block.columns!.length - 1 ? 'font-semibold text-brand-orange' : ''}>
                                          {displayValue}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                                <td className="px-4 py-2.5 text-[11px] text-brand-gray-4">{region.name}</td>
                              </tr>
                            );
                          });
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            );
          }

          if (block.type === 'image') {
            const applicableRegions = block.applicableRegions.length === 0
              ? regions
              : regions.filter(r => block.applicableRegions.includes(r.id));

            return (
              <div key={block.id} className="bg-white rounded-2xl border border-brand-gray-2 overflow-hidden">
                {block.imageUrl && (
                  <img src={block.imageUrl} alt={block.imageCaption} className="w-full object-cover max-h-48" />
                )}
                <div className="px-5 py-3 flex items-center justify-between">
                  <p className="text-xs text-brand-gray-5">{block.imageCaption}</p>
                  {block.applicableRegions.length > 0 && (
                    <p className="text-[10px] text-brand-gray-4">
                      {applicableRegions.map(r => r.name).join(', ')}
                    </p>
                  )}
                </div>
              </div>
            );
          }

          return null;
        })}
      </div>
    </div>
  );
}

export default function MDView() {
  const { monthSchemes, approvalState, approveScheme, rejectScheme } = useScheme();
  const { currentUser } = useAuth();
  const [selectedSchemeId, setSelectedSchemeId] = useState<string>(() => {
    const pending = monthSchemes.find(s => s.status === 'pending_approval');
    const draft = monthSchemes.find(s => s.status === 'draft');
    return pending?.id ?? draft?.id ?? monthSchemes[monthSchemes.length - 1]?.id ?? '';
  });
  const [activeTab, setActiveTab] = useState<'letter' | 'delta' | 'history'>('letter');
  const [showRejectModal, setShowRejectModal] = useState(false);
  const [schemeSelectorOpen, setSchemeSelectorOpen] = useState(false);

  const pendingScheme = monthSchemes.find(s => s.status === 'pending_approval');

  useEffect(() => {
    if (pendingScheme) {
      setSelectedSchemeId(pendingScheme.id);
    }
  }, [pendingScheme?.id]);

  const selectedScheme = monthSchemes.find(s => s.id === selectedSchemeId);
  const deltaCount = selectedScheme?.deltaLog?.length ?? 0;

  const handleApprove = () => {
    approveScheme(currentUser?.name ?? 'MD');
  };

  const handleReject = (comment: string) => {
    rejectScheme(comment);
    setShowRejectModal(false);
  };

  if (!selectedScheme) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <p className="text-brand-gray-4 text-sm">No scheme available.</p>
      </div>
    );
  }

  const statusCfg = STATUS_CONFIG[selectedScheme.status] ?? STATUS_CONFIG.draft;
  const isPending = selectedScheme.status === 'pending_approval';
  const isCurrentMonth = selectedScheme.status === 'pending_approval' || selectedScheme.status === 'draft';

  return (
    <div className="flex-1 flex overflow-hidden bg-[#f8f8f6]">
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="bg-white border-b border-brand-gray-2 px-6 py-4 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-4">
            <div>
              <p className="text-[11px] text-brand-gray-4 font-medium uppercase tracking-wider">Reviewing</p>
              <div className="flex items-center gap-2 mt-0.5">
                <h1 className="text-lg font-bold text-brand-black">{selectedScheme.label}</h1>
                <span className={`text-[11px] font-semibold px-2 py-0.5 rounded-full ${statusCfg.bg} ${statusCfg.color}`}>
                  {statusCfg.label}
                </span>
              </div>
            </div>

            <div className="relative">
              <button
                onClick={() => setSchemeSelectorOpen(p => !p)}
                className="flex items-center gap-1.5 text-xs text-brand-gray-5 border border-brand-gray-2 rounded-lg px-3 py-1.5 hover:bg-brand-gray transition-colors"
              >
                <Calendar size={12} />
                <span>Switch Month</span>
                <ChevronDown size={11} />
              </button>
              {schemeSelectorOpen && (
                <div className="absolute left-0 top-full mt-1 w-52 bg-white border border-brand-gray-2 rounded-xl shadow-lg z-10 overflow-hidden animate-slide-up">
                  {[...monthSchemes].reverse().map(s => {
                    const cfg = STATUS_CONFIG[s.status] ?? STATUS_CONFIG.draft;
                    return (
                      <button
                        key={s.id}
                        onClick={() => { setSelectedSchemeId(s.id); setSchemeSelectorOpen(false); }}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-left hover:bg-brand-gray transition-colors ${s.id === selectedSchemeId ? 'bg-brand-gray' : ''}`}
                      >
                        <span className="text-xs font-medium text-brand-black">{s.label}</span>
                        <span className={`text-[10px] font-semibold ${cfg.color}`}>{cfg.label}</span>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {isPending && (
            <div className="flex items-center gap-3">
              {approvalState.submittedBy && (
                <div className="flex items-center gap-2 text-xs text-brand-gray-5">
                  <User size={12} />
                  <span>Submitted by <span className="font-semibold text-brand-black">{approvalState.submittedBy}</span></span>
                </div>
              )}
              <button
                onClick={() => setShowRejectModal(true)}
                className="flex items-center gap-2 px-4 py-2 rounded-xl border border-red-200 text-red-600 text-sm font-semibold hover:bg-red-50 transition-all"
              >
                <XCircle size={14} />
                Reject
              </button>
              <button
                onClick={handleApprove}
                className="flex items-center gap-2 px-4 py-2 rounded-xl bg-brand-green text-white text-sm font-semibold hover:bg-brand-green-dark transition-all shadow-sm"
              >
                <CheckCircle size={14} />
                Approve
              </button>
            </div>
          )}

          {approvalState.status === 'approved' && isCurrentMonth && (
            <div className="flex items-center gap-2 bg-brand-green-light border border-brand-green/20 rounded-xl px-4 py-2">
              <CheckCircle size={14} className="text-brand-green" />
              <span className="text-xs font-semibold text-brand-green-dark">Approved by {approvalState.approvedBy}</span>
            </div>
          )}

          {approvalState.status === 'rejected' && isCurrentMonth && (
            <div className="flex items-center gap-2 bg-red-50 border border-red-200 rounded-xl px-4 py-2">
              <XCircle size={14} className="text-red-500" />
              <span className="text-xs font-semibold text-red-600">Rejected — Awaiting revision</span>
            </div>
          )}
        </div>

        <div className="bg-white border-b border-brand-gray-2 px-6 flex-shrink-0">
          <div className="flex gap-1">
            {([
              { id: 'letter', label: 'Scheme Letter', icon: FileText },
              { id: 'delta', label: `Changes${deltaCount > 0 ? ` (${deltaCount})` : ''}`, icon: Zap },
              { id: 'history', label: 'History', icon: Clock },
            ] as const).map(tab => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-4 py-3 text-xs font-semibold border-b-2 transition-all ${
                  activeTab === tab.id
                    ? 'border-brand-black text-brand-black'
                    : 'border-transparent text-brand-gray-4 hover:text-brand-gray-5'
                }`}
              >
                <tab.icon size={12} />
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === 'letter' && <SchemeLetterView scheme={selectedScheme} />}

          {activeTab === 'delta' && (
            <div className="max-w-2xl mx-auto py-6">
              {deltaCount > 0 ? (
                <>
                  <div className="mb-4 px-4">
                    <div className="bg-brand-orange-light border border-brand-orange/20 rounded-2xl px-5 py-4 flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                        <Zap size={16} className="text-brand-orange" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-brand-black">
                          {deltaCount} change{deltaCount !== 1 ? 's' : ''} from previous month
                        </p>
                        <p className="text-[11px] text-brand-gray-5 mt-0.5">
                          Showing all regional overrides and value modifications made for {selectedScheme.label}
                        </p>
                      </div>
                    </div>
                  </div>
                  <DeltaPanel scheme={selectedScheme} />
                </>
              ) : (
                <div className="flex flex-col items-center justify-center py-24 text-center px-6">
                  <div className="w-14 h-14 rounded-full bg-brand-gray flex items-center justify-center mb-4">
                    <Zap size={22} className="text-brand-gray-4" />
                  </div>
                  <p className="text-sm font-semibold text-brand-black mb-1">No changes recorded</p>
                  <p className="text-xs text-brand-gray-4">This scheme has no delta changes from the previous month.</p>
                </div>
              )}
            </div>
          )}

          {activeTab === 'history' && (
            <div className="max-w-2xl mx-auto py-6 px-4">
              <p className="text-xs font-semibold text-brand-gray-4 uppercase tracking-wider mb-4">All Scheme Months</p>
              <div className="space-y-3">
                {[...monthSchemes].reverse().map(scheme => {
                  const cfg = STATUS_CONFIG[scheme.status] ?? STATUS_CONFIG.draft;
                  const deltas = scheme.deltaLog ?? [];
                  const uniqueEditors = [...new Set(deltas.map(d => d.user))];

                  return (
                    <button
                      key={scheme.id}
                      onClick={() => { setSelectedSchemeId(scheme.id); setActiveTab('letter'); }}
                      className={`w-full bg-white rounded-2xl border p-5 text-left hover:border-brand-gray-3 transition-all ${
                        scheme.id === selectedSchemeId ? 'border-brand-black ring-1 ring-brand-black/10' : 'border-brand-gray-2'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center gap-2">
                          <span className="text-sm font-semibold text-brand-black">{scheme.label}</span>
                          <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${cfg.bg} ${cfg.color}`}>
                            {cfg.label}
                          </span>
                        </div>
                        {scheme.finalizedDate && (
                          <span className="text-[11px] text-brand-gray-4">{scheme.finalizedDate}</span>
                        )}
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-1.5 text-[11px] text-brand-gray-4">
                          <Zap size={10} />
                          <span>{deltas.length} change{deltas.length !== 1 ? 's' : ''}</span>
                        </div>
                        {uniqueEditors.length > 0 && (
                          <div className="flex items-center gap-1.5 text-[11px] text-brand-gray-4">
                            <User size={10} />
                            <span>{uniqueEditors.join(', ')}</span>
                          </div>
                        )}
                        {scheme.regionCount !== undefined && (
                          <div className="flex items-center gap-1.5 text-[11px] text-brand-gray-4">
                            <MessageSquare size={10} />
                            <span>{scheme.regionCount} region{scheme.regionCount !== 1 ? 's' : ''}</span>
                          </div>
                        )}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {pendingScheme && isPending && (
        <div className="w-72 flex-shrink-0 bg-white border-l border-brand-gray-2 flex flex-col overflow-hidden">
          <div className="px-4 py-3.5 border-b border-brand-gray-2 flex items-center gap-2 flex-shrink-0">
            <Clock size={14} className="text-brand-yellow" />
            <span className="text-sm font-semibold text-brand-black">Pending Review</span>
          </div>

          <div className="flex-1 overflow-y-auto">
            <div className="p-4">
              <div className="bg-brand-yellow-light border border-brand-yellow/20 rounded-xl p-4 mb-4">
                <p className="text-xs font-semibold text-brand-black mb-1">
                  {pendingScheme.label} awaits your approval
                </p>
                {approvalState.submittedBy && (
                  <div className="flex items-center gap-1.5 mt-2">
                    <div className="w-5 h-5 rounded-full bg-brand-black flex items-center justify-center">
                      <span className="text-[8px] font-bold text-white">{approvalState.submittedBy.substring(0, 1)}</span>
                    </div>
                    <span className="text-[11px] text-brand-gray-5">
                      Submitted by <span className="font-semibold text-brand-black">{approvalState.submittedBy}</span>
                    </span>
                  </div>
                )}
                {approvalState.submittedAt && (
                  <p className="text-[10px] text-brand-gray-4 mt-1">
                    {new Date(approvalState.submittedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                  </p>
                )}
              </div>

              <div className="space-y-2">
                <button
                  onClick={handleApprove}
                  className="w-full flex items-center justify-center gap-2 bg-brand-green text-white text-sm font-semibold py-3 rounded-xl hover:bg-brand-green-dark transition-all"
                >
                  <CheckCircle size={14} />
                  Approve Scheme
                </button>
                <button
                  onClick={() => setShowRejectModal(true)}
                  className="w-full flex items-center justify-center gap-2 border border-red-200 text-red-600 text-sm font-semibold py-3 rounded-xl hover:bg-red-50 transition-all"
                >
                  <RotateCcw size={14} />
                  Request Revision
                </button>
              </div>

              <div className="mt-5">
                <p className="text-[11px] font-semibold text-brand-gray-4 uppercase tracking-wider mb-3">
                  Changes Summary ({deltaCount})
                </p>
                <div className="overflow-y-auto max-h-64">
                  <DeltaPanel scheme={pendingScheme} />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {showRejectModal && (
        <RejectionModal
          onConfirm={handleReject}
          onCancel={() => setShowRejectModal(false)}
        />
      )}
    </div>
  );
}
