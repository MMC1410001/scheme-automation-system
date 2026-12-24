import { useState } from 'react';
import { ChevronDown, ChevronUp, Copy, GripVertical, Trash2, X } from 'lucide-react';
import { Block } from '../../types';
import { useScheme } from '../../context/SchemeContext';
import RegionDropdown from './RegionDropdown';

interface BlockWrapperProps {
  block: Block;
  children: React.ReactNode;
  isMaster: boolean;
}

const BLOCK_TYPE_LABELS: Record<string, { label: string; color: string }> = {
  text: { label: 'Text', color: 'bg-blue-50 text-blue-600' },
  note: { label: 'Note', color: 'bg-brand-yellow-light text-amber-600' },
  table: { label: 'Table', color: 'bg-brand-green-light text-brand-green-dark' },
  image: { label: 'Image', color: 'bg-orange-50 text-brand-orange' },
};

function ConfirmDeleteModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onCancel} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-80 p-6 animate-slide-up">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-sm font-bold text-brand-black">Delete Section?</h3>
          <button onClick={onCancel} className="p-1 rounded hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={14} />
          </button>
        </div>
        <p className="text-xs text-brand-gray-5 leading-relaxed mb-5">
          This will permanently remove the section and all its content. This action cannot be undone.
        </p>
        <div className="flex gap-2">
          <button onClick={onCancel} className="flex-1 py-2 text-xs font-semibold border border-brand-gray-2 rounded-lg hover:bg-brand-gray transition-colors text-brand-gray-5">
            Cancel
          </button>
          <button
            onClick={onConfirm}
            className="flex-1 py-2 text-xs font-semibold bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>
    </div>
  );
}

export default function BlockWrapper({ block, children, isMaster }: BlockWrapperProps) {
  const { deleteBlock, moveBlock, duplicateBlock, updateBlockApplicableRegions, blocks } = useScheme();
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const blockIdx = blocks.findIndex(b => b.id === block.id);
  const meta = BLOCK_TYPE_LABELS[block.type];

  const overrideRegions = block.rows
    ? [...new Set(block.rows.flatMap(r => Object.keys(r.regionalOverrides).filter(rid => Object.keys(r.regionalOverrides[rid]).length > 0)))]
    : [];

  return (
    <>
      <div className="group relative border border-brand-gray-2 rounded-xl bg-white hover:border-brand-gray-3 transition-all hover:shadow-sm">
        <div className="flex items-start justify-between gap-3 px-4 py-2.5 border-b border-brand-gray-2">
          <div className="flex items-center gap-2.5 flex-shrink-0">
            <div className="cursor-grab active:cursor-grabbing text-brand-gray-3 hover:text-brand-gray-4 transition-colors">
              <GripVertical size={14} />
            </div>
            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full ${meta.color}`}>
              {meta.label}
            </span>
            {block.tableTitle && (
              <span className="text-xs font-semibold text-brand-black">{block.tableTitle}</span>
            )}
            {overrideRegions.length > 0 && isMaster && (
              <span className="text-[10px] bg-brand-orange-light text-brand-orange border border-brand-orange/20 px-2 py-0.5 rounded-full font-semibold">
                {overrideRegions.length} region override{overrideRegions.length !== 1 ? 's' : ''}
              </span>
            )}
          </div>
          <div className="flex items-start gap-2 flex-shrink-0">
            {isMaster && (
              <RegionDropdown
                selected={block.applicableRegions}
                onChange={r => updateBlockApplicableRegions(block.id, r)}
              />
            )}
            {isMaster && (
              <div className="flex items-center gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                <button
                  onClick={() => moveBlock(block.id, 'up')}
                  disabled={blockIdx === 0}
                  className="p-1.5 rounded hover:bg-brand-gray disabled:opacity-30 text-brand-gray-4 hover:text-brand-black transition-colors"
                  title="Move up"
                >
                  <ChevronUp size={13} />
                </button>
                <button
                  onClick={() => moveBlock(block.id, 'down')}
                  disabled={blockIdx === blocks.length - 1}
                  className="p-1.5 rounded hover:bg-brand-gray disabled:opacity-30 text-brand-gray-4 hover:text-brand-black transition-colors"
                  title="Move down"
                >
                  <ChevronDown size={13} />
                </button>
                <button
                  onClick={() => duplicateBlock(block.id)}
                  className="p-1.5 rounded hover:bg-brand-gray text-brand-gray-4 hover:text-brand-black transition-colors"
                  title="Duplicate"
                >
                  <Copy size={13} />
                </button>
                <button
                  onClick={() => setShowDeleteConfirm(true)}
                  className="p-1.5 rounded hover:bg-red-50 text-brand-gray-4 hover:text-red-500 transition-colors"
                  title="Delete"
                >
                  <Trash2 size={13} />
                </button>
              </div>
            )}
          </div>
        </div>
        <div className="px-4 py-4">{children}</div>
      </div>

      {showDeleteConfirm && (
        <ConfirmDeleteModal
          onConfirm={() => { deleteBlock(block.id); setShowDeleteConfirm(false); }}
          onCancel={() => setShowDeleteConfirm(false)}
        />
      )}
    </>
  );
}
