import { Copy, X } from 'lucide-react';

interface CloneModalProps {
  sourceLabel: string;
  targetLabel: string;
  onConfirm: () => void;
  onCancel: () => void;
}

export default function CloneModal({ sourceLabel, targetLabel, onConfirm, onCancel }: CloneModalProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-4 animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-green-light rounded-full flex items-center justify-center">
              <Copy size={15} className="text-brand-green" />
            </div>
            <h2 className="font-semibold text-brand-black">Draft New Month</h2>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="px-6 py-5">
          <p className="text-sm text-brand-gray-5 mb-4">
            Clone data from <span className="font-semibold text-brand-black">{sourceLabel}</span> to initialize{' '}
            <span className="font-semibold text-brand-black">{targetLabel}</span>?
          </p>
          <div className="bg-brand-gray rounded-xl p-4 space-y-2 text-xs text-brand-gray-5">
            <p className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-brand-green-light text-brand-green flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
              All blocks and section content will be copied
            </p>
            <p className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-brand-green-light text-brand-green flex items-center justify-center text-[10px] font-bold flex-shrink-0">✓</span>
              Regional overrides and settings preserved
            </p>
            <p className="flex items-center gap-2">
              <span className="w-4 h-4 rounded-full bg-brand-yellow-light text-amber-600 flex items-center justify-center text-[10px] font-bold flex-shrink-0">!</span>
              Approval status will be reset to Draft
            </p>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-brand-gray-2 flex gap-3">
          <button
            onClick={onCancel}
            className="flex-1 px-4 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 px-4 py-2.5 bg-brand-green text-white rounded-lg text-sm font-semibold hover:bg-brand-green-dark transition-colors"
          >
            Yes, Clone & Draft
          </button>
        </div>
      </div>
    </div>
  );
}
