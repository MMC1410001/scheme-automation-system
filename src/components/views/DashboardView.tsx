import { useState } from 'react';
import {
  Archive, ArrowRight, Check, CheckCircle, ChevronRight, Clock,
  Download, FileText, History, Lock, Play, Plus, Settings2, Sparkles, X, Zap,
} from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { DeltaEntry, MonthScheme, SchemeStatus } from '../../types';
import CloneModal from '../modals/CloneModal';
import TemplateModal from '../modals/TemplateModal';

const STEPS = [
  { label: 'Drafting', sublabel: 'Build master scheme blocks', status: 'draft' as SchemeStatus },
  { label: 'Pending Approval', sublabel: 'Awaiting manager sign-off', status: 'pending_approval' as SchemeStatus },
  { label: 'Approved', sublabel: 'Ready to generate PDFs', status: 'approved' as SchemeStatus },
  { label: 'PDFs Generated', sublabel: 'Scheme cycle complete', status: 'pdf_generated' as SchemeStatus },
];

const STATUS_IDX: Record<SchemeStatus, number> = {
  draft: 0, pending_approval: 1, rejected: 1, approved: 2, pdf_generated: 3,
};

const SHORT_MONTHS = ['', 'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const FULL_MONTHS = ['', 'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'];

function WorkflowStepper({ scheme }: { scheme: MonthScheme }) {
  const currentIdx = STATUS_IDX[scheme.status];
  return (
    <div className="flex items-start gap-0 mt-6">
      {STEPS.map((step, i) => {
        const state = i < currentIdx ? 'done' : i === currentIdx ? 'active' : 'upcoming';
        return (
          <div key={step.status} className="flex items-start flex-1">
            <div className="flex flex-col items-center flex-1">
              <div className="flex items-center w-full">
                <div className={`relative z-10 w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 border-2 transition-all
                  ${state === 'done' ? 'bg-brand-green border-brand-green text-white' : ''}
                  ${state === 'active' ? 'bg-brand-black border-brand-black text-white ring-4 ring-brand-black/10' : ''}
                  ${state === 'upcoming' ? 'bg-white border-brand-gray-3 text-brand-gray-4' : ''}`}>
                  {state === 'done' ? <Check size={14} strokeWidth={2.5} /> : <span className="text-[11px] font-bold">{i + 1}</span>}
                </div>
                {i < STEPS.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-1 rounded-full transition-all ${state === 'done' ? 'bg-brand-green' : 'bg-brand-gray-3'}`} />
                )}
              </div>
              <div className="mt-2.5 pr-3 w-full">
                <p className={`text-[11px] font-semibold leading-tight
                  ${state === 'active' ? 'text-brand-black' : state === 'done' ? 'text-brand-green-dark' : 'text-brand-gray-4'}`}>
                  {step.label}
                </p>
                <p className="text-[10px] text-brand-gray-4 mt-0.5">{step.sublabel}</p>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function DeltaLogDrawer({ scheme, onClose }: { scheme: MonthScheme; onClose: () => void }) {
  const log = scheme.deltaLog ?? [];
  const grouped = log.reduce<Record<string, DeltaEntry[]>>((acc, d) => {
    if (!acc[d.regionName]) acc[d.regionName] = [];
    acc[d.regionName].push(d);
    return acc;
  }, {});

  const formatDate = (ts: string) => {
    try {
      return new Date(ts).toLocaleString('en-IN', {
        day: '2-digit', month: 'short', year: 'numeric',
        hour: '2-digit', minute: '2-digit',
      });
    } catch { return ts; }
  };

  return (
    <div className="fixed inset-0 z-50 flex">
      <div className="flex-1 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="w-[460px] bg-white flex flex-col h-full shadow-2xl animate-slide-in-right">
        <div className="flex items-center justify-between px-6 py-4 border-b border-brand-gray-2 flex-shrink-0">
          <div>
            <h2 className="text-sm font-bold text-brand-black">Delta Log</h2>
            <p className="text-[11px] text-brand-gray-4 mt-0.5">{scheme.label} — {log.length} change{log.length !== 1 ? 's' : ''}</p>
          </div>
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-5">
          {log.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-full text-center">
              <History size={32} className="text-brand-gray-3 mb-3" />
              <p className="text-sm text-brand-gray-4">No changes were logged for this month.</p>
            </div>
          ) : (
            <div className="space-y-5">
              {Object.entries(grouped).map(([regionName, entries]) => (
                <div key={regionName}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full bg-brand-orange" />
                    <span className="text-xs font-bold text-brand-black">{regionName}</span>
                    <span className="text-[10px] text-brand-gray-4">— {entries.length} change{entries.length !== 1 ? 's' : ''}</span>
                  </div>
                  <div className="space-y-2">
                    {entries.map(entry => (
                      <div key={entry.id} className="bg-brand-gray rounded-xl p-3">
                        <div className="flex items-center justify-between mb-1.5">
                          <span className="text-[10px] font-semibold text-brand-black">{entry.blockTitle} · {entry.rowLabel}</span>
                          <span className="text-[9px] text-brand-gray-4">{formatDate(entry.timestamp)}</span>
                        </div>
                        <p className="text-[10px] text-brand-gray-4 mb-1.5">{entry.fieldLabel} · by {entry.user}</p>
                        <div className="flex items-center gap-2">
                          <span className="font-mono text-[11px] bg-red-50 text-red-600 px-2 py-0.5 rounded line-through">{entry.oldValue}</span>
                          <ArrowRight size={10} className="text-brand-gray-4 flex-shrink-0" />
                          <span className="font-mono text-[11px] bg-brand-green-light text-brand-green-dark px-2 py-0.5 rounded font-semibold">{entry.newValue}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function PDFDownloadModal({ scheme, onClose }: { scheme: MonthScheme; onClose: () => void }) {
  const { addToast } = useScheme();
  const regions = ['Kerala', 'Karnataka West', 'Tamil Nadu', 'Mumbai East', 'Mumbai West', 'Delhi NCR', 'Kolkata'];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-96 animate-slide-up overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-gray-2">
          <div>
            <h3 className="text-sm font-bold text-brand-black">Download PDFs</h3>
            <p className="text-[11px] text-brand-gray-4 mt-0.5">{scheme.label} — {regions.length} files</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={14} />
          </button>
        </div>
        <div className="p-4 space-y-1.5">
          {regions.map(region => (
            <div key={region} className="flex items-center justify-between p-3 rounded-xl border border-brand-gray-2 hover:bg-brand-gray/30 transition-colors">
              <div className="flex items-center gap-2.5">
                <FileText size={14} className="text-brand-green" />
                <span className="text-sm font-medium text-brand-black">{region}_{scheme.label.replace(' ', '_')}.pdf</span>
              </div>
              <button
                onClick={() => { addToast(`Downloading ${region}.pdf...`, 'info'); }}
                className="flex items-center gap-1.5 text-xs font-semibold text-brand-green hover:text-brand-green-dark transition-colors"
              >
                <Download size={13} />
                Download
              </button>
            </div>
          ))}
        </div>
        <div className="px-5 pb-5">
          <button
            onClick={() => { addToast('Downloading all PDFs as ZIP...', 'info'); onClose(); }}
            className="w-full bg-brand-black text-white py-2.5 rounded-xl text-sm font-semibold hover:bg-brand-black/80 transition-colors flex items-center justify-center gap-2"
          >
            <Download size={14} />
            Download All (.zip)
          </button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardView() {
  const { monthSchemes, addMonthScheme, setActiveView, setSelectedMonth, regions } = useScheme();
  const [showCloneModal, setShowCloneModal] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [deltaLogScheme, setDeltaLogScheme] = useState<MonthScheme | null>(null);
  const [pdfScheme, setPdfScheme] = useState<MonthScheme | null>(null);

  const archiveSchemes = monthSchemes.filter(s => s.status === 'pdf_generated');
  const activeScheme = monthSchemes.find(s => s.status !== 'pdf_generated') ?? null;
  const canStartNext = !activeScheme;

  const lastArchived = archiveSchemes[archiveSchemes.length - 1];
  const nextMonthNum = lastArchived ? (lastArchived.month % 12) + 1 : 4;
  const nextYear = lastArchived && lastArchived.month === 12 ? lastArchived.year + 1 : (lastArchived?.year ?? 2026);
  const nextLabel = `${FULL_MONTHS[nextMonthNum]} ${nextYear}`;

  const handleConfirmClone = () => {
    setShowCloneModal(false);
    addMonthScheme();
  };

  const openScheme = (scheme: MonthScheme) => {
    setSelectedMonth(scheme);
    const idx = STATUS_IDX[scheme.status];
    if (idx === 0 || scheme.status === 'rejected') setActiveView('editor');
    else if (idx === 1) setActiveView('approval');
    else if (idx === 2) setActiveView('finalization');
    else setActiveView('dashboard');
  };

  const currentStepIdx = activeScheme ? STATUS_IDX[activeScheme.status] : -1;
  const regionCount = regions.filter(r => r.type === 'region').length;
  const depotCount = regions.filter(r => r.type === 'depot').length;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F7F7F7] p-8">
      <div className="max-w-4xl mx-auto space-y-7">

        <div className="flex items-start justify-between">
          <div>
            <h1 className="text-2xl font-bold text-brand-black tracking-tight">Scheme Dashboard</h1>
            <p className="text-sm text-brand-gray-4 mt-1">Manage monthly scheme generation across all regions.</p>
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowTemplateModal(true)}
              className="flex items-center gap-2 px-4 py-2 bg-white border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:shadow-sm transition-all"
            >
              <Settings2 size={14} />
              Manage PDF Templates
            </button>
            <button
              onClick={() => canStartNext && setShowCloneModal(true)}
              disabled={!canStartNext}
              title={!canStartNext ? 'Complete the current active scheme first' : 'Start the next scheme cycle'}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-semibold transition-all
                ${canStartNext
                  ? 'bg-brand-black text-white hover:bg-brand-black/80 shadow-sm'
                  : 'bg-brand-gray-2 text-brand-gray-4 cursor-not-allowed'}`}
            >
              {canStartNext ? <Plus size={15} /> : <Lock size={14} />}
              Start Next Month
            </button>
          </div>
        </div>

        <section>
          <div className="flex items-center gap-2 mb-3">
            <Sparkles size={13} className="text-brand-yellow" />
            <h2 className="text-[11px] font-semibold text-brand-gray-4 uppercase tracking-widest">Current Working Scheme</h2>
          </div>

          {activeScheme ? (
            <div className="bg-white rounded-2xl border border-brand-gray-2 shadow-sm overflow-hidden">
              <div className="h-1 bg-gradient-to-r from-brand-green via-brand-yellow to-brand-orange" />
              <div className="px-7 py-6">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-3 mb-1">
                      <h3 className="text-xl font-bold text-brand-black">{activeScheme.label}</h3>
                      <span className={`text-[10px] font-semibold uppercase tracking-wide px-2.5 py-1 rounded-full
                        ${activeScheme.status === 'draft' ? 'bg-brand-gray text-brand-gray-5' : ''}
                        ${activeScheme.status === 'pending_approval' ? 'bg-brand-yellow-light text-amber-700' : ''}
                        ${activeScheme.status === 'approved' ? 'bg-brand-green-light text-brand-green-dark' : ''}
                        ${activeScheme.status === 'rejected' ? 'bg-red-50 text-red-600' : ''}
                      `}>
                        {activeScheme.status === 'draft' && 'In Progress'}
                        {activeScheme.status === 'pending_approval' && 'Awaiting Approval'}
                        {activeScheme.status === 'approved' && 'Approved'}
                        {activeScheme.status === 'rejected' && 'Rejected'}
                      </span>
                    </div>
                    <p className="text-[11px] text-brand-gray-4">
                      Step {currentStepIdx + 1} of {STEPS.length}
                      <span className="mx-1.5 text-brand-gray-3">·</span>
                      {STEPS[currentStepIdx]?.label}
                    </p>
                  </div>
                  <div className="text-right bg-brand-gray rounded-xl px-4 py-2.5">
                    <p className="text-[10px] text-brand-gray-4 font-medium uppercase tracking-wider mb-0.5">Fiscal Year</p>
                    <p className="text-sm font-bold text-brand-black">FY 2025–26</p>
                  </div>
                </div>

                <WorkflowStepper scheme={activeScheme} />

                <div className="mt-7 pt-5 border-t border-brand-gray-2 flex items-center gap-5">
                  <button
                    onClick={() => openScheme(activeScheme)}
                    className={`flex items-center gap-2.5 px-6 py-3 rounded-xl text-sm font-bold transition-all shadow-sm
                      ${currentStepIdx === 0 || activeScheme.status === 'rejected' ? 'bg-brand-black hover:bg-brand-black/80 text-white' : ''}
                      ${activeScheme.status === 'pending_approval' ? 'bg-brand-yellow hover:bg-amber-400 text-brand-black' : ''}
                      ${activeScheme.status === 'approved' ? 'bg-brand-green hover:bg-brand-green-dark text-white' : ''}
                    `}
                  >
                    {currentStepIdx === 0 || activeScheme.status === 'rejected' ? <Play size={15} /> : null}
                    {activeScheme.status === 'pending_approval' ? <Clock size={15} /> : null}
                    {activeScheme.status === 'approved' ? <Zap size={15} /> : null}
                    {currentStepIdx === 0 || activeScheme.status === 'rejected' ? 'Continue Drafting' : ''}
                    {activeScheme.status === 'pending_approval' ? 'Review Pending Approval' : ''}
                    {activeScheme.status === 'approved' ? 'Finalize & Generate PDFs' : ''}
                    <ChevronRight size={15} />
                  </button>
                  <div className="flex items-center gap-5 text-[11px] text-brand-gray-4">
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-green inline-block" />
                      {regionCount} Regions
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-brand-orange inline-block" />
                      {depotCount} Depots
                    </span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-dashed border-brand-gray-3 p-12 text-center">
              <div className="w-12 h-12 bg-brand-gray rounded-2xl flex items-center justify-center mx-auto mb-4">
                <FileText size={20} className="text-brand-gray-4" />
              </div>
              <p className="text-sm font-semibold text-brand-black mb-1">No active scheme</p>
              <p className="text-xs text-brand-gray-4 mb-5 max-w-xs mx-auto leading-relaxed">
                All previous schemes are finalized. Click "Start Next Month" to begin the next cycle.
              </p>
              <button
                onClick={() => setShowCloneModal(true)}
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-brand-black text-white rounded-xl text-sm font-semibold hover:bg-brand-black/80 transition-all"
              >
                <Plus size={15} />
                Start Next Month
              </button>
            </div>
          )}
        </section>

        <section>
          <div className="flex items-center gap-2.5 mb-3">
            <History size={13} className="text-brand-gray-4" />
            <h2 className="text-[11px] font-semibold text-brand-gray-4 uppercase tracking-widest">Historical Archives</h2>
            <span className="bg-brand-gray text-brand-gray-5 text-[10px] font-semibold px-2 py-0.5 rounded-full">
              {archiveSchemes.length} finalized
            </span>
          </div>

          {archiveSchemes.length === 0 ? (
            <div className="bg-white rounded-2xl border border-brand-gray-2 p-10 text-center">
              <Archive size={24} className="text-brand-gray-3 mx-auto mb-3" />
              <p className="text-xs text-brand-gray-4">No archived schemes yet.</p>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-brand-gray-2 shadow-sm overflow-hidden">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-brand-gray-2 bg-brand-gray/50">
                    <th className="text-left px-6 py-3 text-[11px] font-semibold text-brand-gray-4 uppercase tracking-wider">Month & Year</th>
                    <th className="text-left px-6 py-3 text-[11px] font-semibold text-brand-gray-4 uppercase tracking-wider">Finalized</th>
                    <th className="text-left px-6 py-3 text-[11px] font-semibold text-brand-gray-4 uppercase tracking-wider">Regions</th>
                    <th className="text-left px-6 py-3 text-[11px] font-semibold text-brand-gray-4 uppercase tracking-wider">Depots</th>
                    <th className="text-right px-6 py-3 text-[11px] font-semibold text-brand-gray-4 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {[...archiveSchemes].reverse().map(scheme => (
                    <tr key={scheme.id} className="border-b border-brand-gray-2/50 last:border-0 hover:bg-brand-gray/20 transition-colors">
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-brand-black rounded-xl flex flex-col items-center justify-center text-white flex-shrink-0">
                            <span className="text-[9px] font-bold leading-none">{SHORT_MONTHS[scheme.month]}</span>
                            <span className="text-[8px] leading-none text-white/60 mt-0.5">{scheme.year}</span>
                          </div>
                          <div>
                            <p className="text-sm font-semibold text-brand-black">{scheme.label}</p>
                            <div className="flex items-center gap-1 mt-0.5">
                              <CheckCircle size={10} className="text-brand-green" />
                              <span className="text-[10px] text-brand-green-dark font-medium">Archived</span>
                            </div>
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-brand-gray-5">{scheme.finalizedDate ?? '—'}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-brand-gray-5">{scheme.regionCount ?? 7}</span>
                      </td>
                      <td className="px-6 py-4">
                        <span className="text-sm text-brand-gray-5">{scheme.depotCount ?? 0}</span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => setDeltaLogScheme(scheme)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-gray-2 text-[11px] font-medium text-brand-gray-5 hover:bg-brand-gray hover:text-brand-black transition-all"
                          >
                            <History size={12} />
                            Delta Log
                          </button>
                          <button
                            onClick={() => setPdfScheme(scheme)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-brand-gray-2 text-[11px] font-medium text-brand-gray-5 hover:bg-brand-gray hover:text-brand-black transition-all"
                          >
                            <Download size={12} />
                            PDFs (.zip)
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </div>

      {showCloneModal && (
        <CloneModal
          sourceLabel={lastArchived?.label ?? 'Previous Month'}
          targetLabel={nextLabel}
          onConfirm={handleConfirmClone}
          onCancel={() => setShowCloneModal(false)}
        />
      )}
      {showTemplateModal && <TemplateModal onClose={() => setShowTemplateModal(false)} />}
      {deltaLogScheme && <DeltaLogDrawer scheme={deltaLogScheme} onClose={() => setDeltaLogScheme(null)} />}
      {pdfScheme && <PDFDownloadModal scheme={pdfScheme} onClose={() => setPdfScheme(null)} />}
    </div>
  );
}
