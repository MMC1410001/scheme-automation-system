import { useState, useEffect } from 'react';
import { ArrowRight, CheckCircle, Clock, CreditCard as Edit3, Mail, RotateCcw, ThumbsUp, ThumbsDown, Undo2, User, XCircle } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';

function RejectionModal({ onConfirm, onCancel }: { onConfirm: (comment: string) => void; onCancel: () => void }) {
  const [comment, setComment] = useState('');

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
              <XCircle size={14} className="text-red-500" />
            </div>
            <h2 className="font-semibold text-brand-black">Reject Scheme</h2>
          </div>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-brand-gray-5 mb-4 leading-relaxed">
            Please provide a mandatory reason for rejection. This will be visible to the Maker for revision.
          </p>
          <textarea
            autoFocus
            value={comment}
            onChange={e => setComment(e.target.value)}
            placeholder="e.g., Discount slabs for Karnataka West region need revision. The 15% slab should apply only above ₹50,000 turnover..."
            className="w-full text-sm text-brand-black bg-brand-gray rounded-xl p-3 border border-brand-gray-2 outline-none resize-none min-h-[100px] focus:border-brand-gray-3 transition-colors placeholder:text-brand-gray-4"
          />
          <p className="text-[11px] text-brand-gray-4 mt-1.5">{comment.length}/500 characters</p>
        </div>
        <div className="px-6 py-4 border-t border-brand-gray-2 flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors">
            Cancel
          </button>
          <button
            onClick={() => { if (comment.trim()) onConfirm(comment.trim()); }}
            disabled={!comment.trim()}
            className="flex-1 py-2.5 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            Confirm Rejection
          </button>
        </div>
      </div>
    </div>
  );
}

function Timeline({ approvalState }: { approvalState: ReturnType<typeof useScheme>['approvalState'] }) {
  const steps = [
    {
      label: 'Draft Created',
      sublabel: 'Scheme initialized',
      done: true,
      icon: Edit3,
      color: 'bg-brand-green',
    },
    {
      label: 'Submitted for Approval',
      sublabel: approvalState.submittedAt
        ? new Date(approvalState.submittedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : 'Not yet submitted',
      done: ['pending', 'approved', 'rejected'].includes(approvalState.status),
      icon: Mail,
      color: 'bg-brand-green',
    },
    {
      label: approvalState.status === 'approved' ? 'Approved by MD' : 'MD Decision',
      sublabel: approvalState.status === 'approved' && approvalState.approvedAt
        ? new Date(approvalState.approvedAt).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })
        : approvalState.status === 'pending'
          ? 'Awaiting review'
          : 'Awaiting decision',
      done: approvalState.status === 'approved',
      rejected: false,
      icon: approvalState.status === 'approved' ? CheckCircle : Clock,
      color: 'bg-brand-green',
    },
  ];

  return (
    <div className="flex items-center gap-0 mb-6">
      {steps.map((step, i) => {
        const Icon = step.icon;
        return (
          <div key={i} className="flex items-center flex-1 last:flex-none">
            <div className="flex flex-col items-center">
              <div className={`w-8 h-8 rounded-full flex items-center justify-center ${step.done ? step.color : 'bg-brand-gray border-2 border-brand-gray-3'}`}>
                <Icon size={14} className={step.done ? 'text-white' : 'text-brand-gray-4'} />
              </div>
              <p className="text-[10px] font-semibold text-brand-black mt-1.5 text-center max-w-[80px] leading-tight">{step.label}</p>
              <p className="text-[9px] text-brand-gray-4 text-center max-w-[80px] leading-tight mt-0.5">{step.sublabel}</p>
            </div>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-0.5 mb-6 mx-1 ${step.done ? 'bg-brand-green' : 'bg-brand-gray-2'}`} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export default function ApprovalView() {
  const { deltas, approvalState, approveScheme, rejectScheme, recallSubmission, refreshApprovalState, setActiveView, selectedMonth } = useScheme();
  const { currentUser } = useAuth();
  const [showRejectModal, setShowRejectModal] = useState(false);

  useEffect(() => {
    if (selectedMonth?.id) {
      refreshApprovalState(selectedMonth.id);
    }
  }, [selectedMonth?.id, refreshApprovalState]);

  const displayDeltas = selectedMonth?.deltaLog && selectedMonth.deltaLog.length > 0
    ? selectedMonth.deltaLog
    : deltas;

  const groupedDeltas = displayDeltas.reduce<Record<string, typeof displayDeltas>>((acc, d) => {
    if (!acc[d.regionName]) acc[d.regionName] = [];
    acc[d.regionName].push(d);
    return acc;
  }, {});

  const isMD = currentUser?.role === 'md';

  const isPending = approvalState.status === 'pending';
  const isApproved = approvalState.status === 'approved';
  const isRejected = approvalState.status === 'rejected';

  const handleReject = (comment: string) => {
    rejectScheme(comment);
    setShowRejectModal(false);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-brand-gray/30 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-brand-black tracking-tight">
              Approval Status
            </h1>
            <p className="text-sm text-brand-gray-4 mt-1">
              Track the approval status of your submitted scheme.
            </p>
          </div>
          <div className="flex items-center gap-2">
            {isPending && (
              <span className="flex items-center gap-2 bg-brand-yellow-light text-amber-600 text-xs font-semibold px-3 py-1.5 rounded-full border border-brand-yellow/30">
                <Clock size={11} />
                Awaiting Approval
              </span>
            )}
            {isApproved && (
              <span className="flex items-center gap-2 bg-brand-green-light text-brand-green-dark text-xs font-semibold px-3 py-1.5 rounded-full border border-brand-green/30">
                <CheckCircle size={11} />
                Approved
              </span>
            )}
            {isRejected && (
              <span className="flex items-center gap-2 bg-red-50 text-red-600 text-xs font-semibold px-3 py-1.5 rounded-full border border-red-200">
                <XCircle size={11} />
                Rejected
              </span>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-brand-gray-2 shadow-sm p-6 mb-5">
          <p className="text-xs font-semibold text-brand-gray-4 uppercase tracking-wider mb-4">Approval Timeline</p>
          <Timeline approvalState={approvalState} />
        </div>

        {isRejected && approvalState.rejectionComment && (
          <div className="mb-5 bg-red-50 border border-red-200 rounded-2xl p-5">
            <div className="flex items-start gap-3">
              <XCircle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <p className="text-sm font-semibold text-red-700 mb-1">Rejection Reason</p>
                <p className="text-sm text-red-600 leading-relaxed">"{approvalState.rejectionComment}"</p>
                <p className="text-[11px] text-red-400 mt-2">— Himanshu, Managing Director</p>
              </div>
            </div>
            <button
              onClick={() => setActiveView('editor')}
              className="mt-4 flex items-center gap-2 px-4 py-2.5 bg-brand-black text-white text-xs font-semibold rounded-lg hover:bg-brand-black/80 transition-colors"
            >
              <RotateCcw size={12} />
              Revise & Resubmit
            </button>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-brand-gray-2 shadow-sm overflow-hidden">
          <div className="bg-brand-black px-6 py-4">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
                <Mail size={14} className="text-white" />
              </div>
              <div>
                <p className="text-xs text-white/50 font-medium">Internal Approval System</p>
                <p className="text-xs text-white/30">user@example.com</p>
              </div>
            </div>
            <div className="space-y-1.5 text-[11px] text-white/50">
              <div className="flex gap-3">
                <span className="w-8 text-white/30">To:</span>
                <span className="text-white/70">Himanshu (Managing Director) &lt;user@example.com&gt;</span>
              </div>
              <div className="flex gap-3">
                <span className="w-8 text-white/30">CC:</span>
                <span className="text-white/70">Scheme Management Team</span>
              </div>
              <div className="flex gap-3 mt-2">
                <span className="w-8 text-white/30">Sub:</span>
                <span className="text-white font-semibold">
                  Pending Approval: {selectedMonth?.label ?? 'March 2026'} Schemes Base Delta
                </span>
              </div>
            </div>
          </div>

          <div className="px-6 py-5">
            <div className="prose prose-sm max-w-none">
              <p className="text-sm text-brand-gray-5 mb-4 leading-relaxed">Dear Himanshu Ji,</p>
              <p className="text-sm text-brand-gray-5 mb-4 leading-relaxed">
                Please find below the aggregated scheme changes submitted for {selectedMonth?.label ?? 'March 2026'}.
                These modifications have been made by the Scheme Management team and require your approval before
                finalization and PDF generation.
              </p>
            </div>

            <div className="my-5 border border-brand-gray-2 rounded-xl overflow-hidden">
              <div className="px-4 py-3 bg-brand-gray border-b border-brand-gray-2 flex items-center justify-between">
                <span className="text-xs font-semibold text-brand-black uppercase tracking-wide">Change Summary</span>
                <span className="text-[11px] text-brand-gray-4">{displayDeltas.length} change{displayDeltas.length !== 1 ? 's' : ''} total</span>
              </div>

              {displayDeltas.length === 0 ? (
                <div className="py-8 text-center text-sm text-brand-gray-4">
                  No changes have been recorded.
                </div>
              ) : (
                <div>
                  {Object.entries(groupedDeltas).map(([regionName, regionDeltas]) => (
                    <div key={regionName} className="border-b border-brand-gray-2 last:border-0">
                      <div className="px-4 py-2.5 bg-brand-gray/50 flex items-center gap-2">
                        <div className="w-1.5 h-1.5 rounded-full bg-brand-orange" />
                        <span className="text-xs font-semibold text-brand-black">{regionName}</span>
                        <span className="text-[10px] text-brand-gray-4">— {regionDeltas.length} change{regionDeltas.length !== 1 ? 's' : ''}</span>
                      </div>
                      <table className="w-full">
                        <tbody>
                          {regionDeltas.map(delta => (
                            <tr key={delta.id} className="border-b border-brand-gray-2/50 last:border-0">
                              <td className="px-4 py-2.5 text-[11px] text-brand-gray-5">
                                <span className="font-medium text-brand-black">{delta.blockTitle}</span>
                                {' · '}{delta.rowLabel}
                              </td>
                              <td className="px-4 py-2.5 text-[11px] text-brand-gray-4">{delta.fieldLabel}</td>
                              <td className="px-4 py-2.5">
                                <div className="flex items-center gap-2">
                                  <span className="font-mono text-[11px] bg-red-50 text-red-600 px-1.5 py-0.5 rounded line-through">{delta.oldValue || '—'}</span>
                                  <ArrowRight size={10} className="text-brand-gray-4" />
                                  <span className="font-mono text-[11px] bg-brand-green-light text-brand-green-dark px-1.5 py-0.5 rounded font-semibold">{delta.newValue}</span>
                                </div>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <p className="text-sm text-brand-gray-5 mb-6 leading-relaxed">
              Kindly review the above changes and approve or reject. Upon approval, the scheme will proceed
              to the finalization stage for PDF generation and dispatch.
            </p>

            <div className="flex items-center gap-2 p-3 bg-brand-gray rounded-lg text-xs text-brand-gray-4">
              <User size={12} />
              <span>Submitted by <strong className="text-brand-black">{approvalState.submittedBy ?? 'Rajesh Kumar'}</strong>
                {approvalState.submittedAt && ` on ${new Date(approvalState.submittedAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' })}`}
              </span>
            </div>
          </div>

          {isPending && (
            <div className="px-6 py-4 border-t border-brand-gray-2 bg-brand-yellow-light/50">
              {isMD ? (
                <div className="flex items-center gap-3">
                  <p className="text-xs text-amber-600 font-medium flex items-center gap-2 flex-1">
                    <Clock size={12} />
                    Review the changes above and take action.
                  </p>
                  <button
                    onClick={() => setShowRejectModal(true)}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-red-200 text-red-600 text-xs font-semibold rounded-lg hover:bg-red-50 transition-colors"
                  >
                    <ThumbsDown size={12} />
                    Reject
                  </button>
                  <button
                    onClick={() => approveScheme(currentUser?.name ?? 'MD')}
                    className="flex items-center gap-2 px-4 py-2 bg-brand-green text-white text-xs font-semibold rounded-lg hover:bg-brand-green-dark transition-colors"
                  >
                    <ThumbsUp size={12} />
                    Approve
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <p className="text-xs text-amber-600 font-medium flex items-center gap-2 flex-1">
                    <Clock size={12} />
                    Awaiting MD review. Himanshu will approve or reject this scheme.
                  </p>
                  <button
                    onClick={recallSubmission}
                    className="flex items-center gap-2 px-4 py-2 bg-white border border-brand-gray-3 text-brand-gray-5 text-xs font-semibold rounded-lg hover:bg-brand-gray transition-colors"
                  >
                    <Undo2 size={12} />
                    Recall Submission
                  </button>
                </div>
              )}
            </div>
          )}

          {isApproved && (
            <div className="px-6 py-4 border-t border-brand-gray-2 bg-brand-green-light">
              <div className="flex items-center gap-2 text-brand-green-dark text-sm font-semibold">
                <CheckCircle size={15} />
                Approved by Himanshu — Scheme is ready for finalization.
              </div>
            </div>
          )}
        </div>
      </div>

      {showRejectModal && (
        <RejectionModal
          onConfirm={handleReject}
          onCancel={() => setShowRejectModal(false)}
        />
      )}
    </div>
  );
}
