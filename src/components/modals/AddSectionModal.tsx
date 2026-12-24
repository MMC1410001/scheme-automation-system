import { useState } from 'react';
import { AlertCircle, Image, Plus, Table, Text, Trash2, X } from 'lucide-react';
import { BlockType } from '../../types';

interface AddSectionModalProps {
  onSelect: (type: BlockType, columns?: { label: string }[]) => void;
  onClose: () => void;
}

const BLOCK_OPTIONS: Array<{
  type: BlockType;
  icon: React.ReactNode;
  label: string;
  description: string;
  color: string;
  bg: string;
}> = [
  {
    type: 'text',
    icon: <Text size={20} />,
    label: 'Text / Paragraph',
    description: 'Add a rich text block for introductions, partner messages, or descriptions.',
    color: 'text-blue-600',
    bg: 'bg-blue-50 group-hover:bg-blue-100',
  },
  {
    type: 'note',
    icon: <AlertCircle size={20} />,
    label: 'Note / Callout',
    description: 'Highlight important information with a styled callout banner.',
    color: 'text-amber-600',
    bg: 'bg-amber-50 group-hover:bg-amber-100',
  },
  {
    type: 'table',
    icon: <Table size={20} />,
    label: 'Data Table',
    description: 'Create structured offer tables with regional overrides and slabs.',
    color: 'text-brand-green-dark',
    bg: 'bg-brand-green-light group-hover:bg-green-100',
  },
  {
    type: 'image',
    icon: <Image size={20} />,
    label: 'Image / Poster',
    description: 'Embed a promotional banner, display poster, or scheme visual.',
    color: 'text-brand-orange',
    bg: 'bg-brand-orange-light group-hover:bg-orange-100',
  },
];

function TableColumnBuilder({ onConfirm, onBack }: {
  onConfirm: (columns: { label: string }[]) => void;
  onBack: () => void;
}) {
  const [columns, setColumns] = useState<{ id: string; label: string }[]>([
    { id: 'c1', label: 'Column 1' },
    { id: 'c2', label: 'Column 2' },
  ]);
  const [newLabel, setNewLabel] = useState('');

  const addColumn = () => {
    const label = newLabel.trim() || `Column ${columns.length + 1}`;
    setColumns(prev => [...prev, { id: `c${Date.now()}`, label }]);
    setNewLabel('');
  };

  const removeColumn = (id: string) => {
    if (columns.length <= 1) return;
    setColumns(prev => prev.filter(c => c.id !== id));
  };

  const updateLabel = (id: string, label: string) => {
    setColumns(prev => prev.map(c => c.id === id ? { ...c, label } : c));
  };

  return (
    <div className="p-4">
      <div className="mb-4">
        <h3 className="text-sm font-semibold text-brand-black mb-1">Configure Table Columns</h3>
        <p className="text-xs text-brand-gray-4">Define the columns for your data table. You can add more columns later.</p>
      </div>

      <div className="space-y-2 mb-3 max-h-48 overflow-y-auto">
        {columns.map((col, i) => (
          <div key={col.id} className="flex items-center gap-2">
            <span className="text-[10px] font-bold text-brand-gray-4 w-5 text-center">{i + 1}</span>
            <input
              value={col.label}
              onChange={e => updateLabel(col.id, e.target.value)}
              placeholder={`Column ${i + 1}`}
              className="flex-1 text-sm text-brand-black bg-brand-gray rounded-lg px-3 py-2 border border-brand-gray-2 outline-none focus:border-brand-gray-3 transition-colors placeholder:text-brand-gray-4"
            />
            <button
              onClick={() => removeColumn(col.id)}
              disabled={columns.length <= 1}
              className="p-2 text-brand-gray-4 hover:text-red-500 disabled:opacity-30 disabled:cursor-not-allowed transition-colors rounded-lg hover:bg-red-50"
            >
              <Trash2 size={13} />
            </button>
          </div>
        ))}
      </div>

      <div className="flex items-center gap-2 mb-5">
        <input
          value={newLabel}
          onChange={e => setNewLabel(e.target.value)}
          onKeyDown={e => { if (e.key === 'Enter') addColumn(); }}
          placeholder="Add column name..."
          className="flex-1 text-xs text-brand-black bg-brand-gray rounded-lg px-3 py-2 border border-brand-gray-2 outline-none focus:border-brand-gray-3 placeholder:text-brand-gray-4"
        />
        <button
          onClick={addColumn}
          className="flex items-center gap-1 px-3 py-2 text-xs font-medium text-brand-green hover:text-brand-green-dark border border-brand-green/30 bg-brand-green-light rounded-lg transition-colors"
        >
          <Plus size={12} />
          Add
        </button>
      </div>

      <div className="flex gap-2">
        <button onClick={onBack} className="flex-1 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors">
          Back
        </button>
        <button
          onClick={() => onConfirm(columns.map((c, i) => ({ label: c.label || `Column ${i + 1}` })))}
          className="flex-1 py-2.5 bg-brand-green text-white rounded-lg text-sm font-semibold hover:bg-brand-green-dark transition-colors"
        >
          Create Table
        </button>
      </div>
    </div>
  );
}

export default function AddSectionModal({ onSelect, onClose }: AddSectionModalProps) {
  const [tableBuilderOpen, setTableBuilderOpen] = useState(false);

  const handleSelect = (type: BlockType) => {
    if (type === 'table') {
      setTableBuilderOpen(true);
    } else {
      onSelect(type);
      onClose();
    }
  };

  const handleTableConfirm = (columns: { label: string }[]) => {
    onSelect('table', columns);
    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
          <div>
            <h2 className="font-semibold text-brand-black">
              {tableBuilderOpen ? 'Configure Data Table' : 'Add Section Block'}
            </h2>
            <p className="text-xs text-brand-gray-4 mt-0.5">
              {tableBuilderOpen ? 'Define columns before creating the table' : 'Choose a block type to add to the scheme'}
            </p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>

        {tableBuilderOpen ? (
          <TableColumnBuilder
            onConfirm={handleTableConfirm}
            onBack={() => setTableBuilderOpen(false)}
          />
        ) : (
          <div className="p-4 grid grid-cols-2 gap-3">
            {BLOCK_OPTIONS.map(opt => (
              <button
                key={opt.type}
                onClick={() => handleSelect(opt.type)}
                className="group text-left p-4 border border-brand-gray-2 rounded-xl hover:border-brand-gray-3 hover:shadow-sm transition-all"
              >
                <div className={`w-10 h-10 rounded-xl flex items-center justify-center mb-3 transition-colors ${opt.bg}`}>
                  <span className={opt.color}>{opt.icon}</span>
                </div>
                <p className="text-sm font-semibold text-brand-black mb-1">{opt.label}</p>
                <p className="text-[11px] text-brand-gray-4 leading-relaxed">{opt.description}</p>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
