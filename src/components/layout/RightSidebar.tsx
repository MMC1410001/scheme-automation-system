import { ArrowRight, CheckCircle, Clock, RefreshCw, Send, Trash2, XCircle, Zap } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';

export default function RightSidebar() {
  const {
    deltas, clearDeltas, approvalState,
    setActiveView, activeView, monthSchemes, submitForApproval,
  } = useScheme();
  const { currentUser } = useAuth();

  const activeScheme = monthSchemes.find(s => s.status === 'draft' || s.status === 'rejected');
  const canSubmit = activeScheme && deltas.length > 0 && approvalState.status === 'idle';
  const isRejected = approvalState.status === 'rejected';

  const groupedDeltas = deltas.reduce<Record<string, typeof deltas>>((acc, d) => {
    if (!acc[d.regionName]) acc[d.regionName] = [];
    acc[d.regionName].push(d);
    return acc;
  }, {});

  const formatTime = (ts: string) => {
    try {
      return new Date(ts).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
    } catch {
      return '';
    }
  };

  return (
    <aside className="w-72 flex-shrink-0 bg-white border-l border-brand-gray-2 flex flex-col h-full animate-slide-in-right">
      <div className="px-4 py-3.5 border-b border-brand-gray-2 flex items-center justify-between flex-shrink-0">
        <div className="flex items-center gap-2">
          <Zap size={14} className="text-brand-yellow" />
          <span className="text-sm font-semibold text-brand-black">Live Delta</span>
          {deltas.length > 0 && (
            <span className="bg-brand-orange text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
              {deltas.length}
            </span>
          )}
        </div>
        {deltas.length > 0 && (
          <button
            onClick={clearDeltas}
            className="flex items-center gap-1 text-[11px] text-brand-gray-4 hover:text-brand-orange transition-colors"
            title="Clear delta log"
          >
            <Trash2 size={12} />
          </button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto">
        {deltas.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center px-6 py-12">
            <div className="w-10 h-10 rounded-full bg-brand-gray flex items-center justify-center mb-3">
              <Zap size={18} className="text-brand-gray-4" />
            </div>
            <p className="text-xs font-medium text-brand-gray-5 mb-1">No changes yet</p>
            <p className="text-[11px] text-brand-gray-4 leading-relaxed">
              Edit regional values to track overrides here.
            </p>
          </div>
        ) : (
          <div className="p-3 space-y-3">
            {Object.entries(groupedDeltas).map(([regionName, regionDeltas]) => (
              <div key={regionName} className="animate-slide-up">
                <p className="text-[10px] font-bold text-brand-orange uppercase tracking-widest px-1 mb-1.5">
                  {regionName}
                </p>
                <div className="space-y-1.5">
                  {regionDeltas.map(delta => (
                    <div key={delta.id} className="bg-brand-orange-light border border-brand-orange/20 rounded-lg p-2.5">
                      <div className="flex items-center justify-between mb-1">
                        <span className="text-[10px] font-semibold text-brand-black truncate">
                          {delta.blockTitle}
                        </span>
                        <span className="text-[9px] text-brand-gray-4 ml-2 flex-shrink-0">
                          {formatTime(delta.timestamp)}
                        </span>
                      </div>
                      <p className="text-[10px] text-brand-gray-4 mb-1.5">{delta.rowLabel} · {delta.fieldLabel}</p>
                      <div className="flex items-center gap-1.5 mb-1.5">
                        <span className="font-mono text-[10px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded line-through">{delta.oldValue}</span>
                        <ArrowRight size={9} className="text-brand-gray-4 flex-shrink-0" />
                        <span className="font-mono text-[10px] bg-brand-green-light text-brand-green-dark px-1.5 py-0.5 rounded font-semibold">{delta.newValue}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <div className="w-4 h-4 rounded-full bg-brand-black flex items-center justify-center flex-shrink-0">
                          <span className="text-[8px] font-bold text-white">{delta.user.substring(0, 1)}</span>
                        </div>
                        <span className="text-[10px] text-brand-gray-4">{delta.user}</span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="p-3 border-t border-brand-gray-2 space-y-2 flex-shrink-0">
        {canSubmit && activeView === 'editor' && (
          <button
            onClick={() => {
              submitForApproval(currentUser?.name ?? 'Maker');
              setActiveView('approval');
            }}
            className="w-full bg-brand-black text-white text-xs font-semibold py-2.5 rounded-lg hover:bg-brand-black/80 transition-all flex items-center justify-center gap-2 shadow-sm"
          >
            <Send size={12} />
            Submit for Approval
          </button>
        )}

        {approvalState.status === 'pending' && (
          <div className="bg-brand-yellow-light border border-brand-yellow/30 rounded-lg p-3 flex items-center gap-2">
            <Clock size={13} className="text-brand-yellow flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-brand-black">Pending Approval</p>
              <p className="text-[10px] text-brand-gray-5">{deltas.length} change{deltas.length !== 1 ? 's' : ''} submitted</p>
            </div>
          </div>
        )}

        {approvalState.status === 'approved' && (
          <div className="bg-brand-green-light border border-brand-green/30 rounded-lg p-3 flex items-center gap-2">
            <CheckCircle size={13} className="text-brand-green flex-shrink-0" />
            <div>
              <p className="text-xs font-semibold text-brand-black">Approved</p>
              <p className="text-[10px] text-brand-gray-5">Ready for finalization</p>
            </div>
          </div>
        )}

        {isRejected && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-3">
            <div className="flex items-center gap-2 mb-1.5">
              <XCircle size={13} className="text-red-500 flex-shrink-0" />
              <p className="text-xs font-semibold text-brand-black">Rejected</p>
            </div>
            {approvalState.rejectionComment && (
              <p className="text-[10px] text-red-600 mb-2 leading-relaxed">"{approvalState.rejectionComment}"</p>
            )}
            <button
              onClick={() => setActiveView('editor')}
              className="w-full flex items-center justify-center gap-1.5 text-[11px] font-semibold text-white bg-red-500 hover:bg-red-600 py-1.5 rounded-lg transition-colors"
            >
              <RefreshCw size={11} />
              Revise & Resubmit
            </button>
          </div>
        )}

        {activeView === 'editor' && approvalState.status === 'idle' && deltas.length === 0 && (
          <p className="text-[11px] text-brand-gray-4 text-center leading-relaxed">
            Make regional overrides to enable submission.
          </p>
        )}
      </div>
    </aside>
  );
}
