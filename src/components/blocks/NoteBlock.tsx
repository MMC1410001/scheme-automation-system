import { useRef, useState } from 'react';
import { AlertCircle } from 'lucide-react';
import { Block } from '../../types';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';
import BlockWrapper from './BlockWrapper';

interface NoteBlockProps {
  block: Block;
  isMaster: boolean;
}

export default function NoteBlock({ block, isMaster }: NoteBlockProps) {
  const { updateBlock, updateBlockContent } = useScheme();
  const { currentUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const oldContentRef = useRef<string>('');

  const handleEdit = () => {
    if (!isMaster) return;
    oldContentRef.current = block.content ?? '';
    setEditing(true);
  };

  const handleBlur = (value: string) => {
    setEditing(false);
    updateBlockContent(block.id, value, oldContentRef.current, currentUser?.name ?? 'Unknown');
  };

  return (
    <BlockWrapper block={block} isMaster={isMaster}>
      <div className="bg-brand-yellow-light border border-brand-yellow/30 rounded-lg p-4 flex gap-3">
        <AlertCircle size={16} className="text-amber-500 flex-shrink-0 mt-0.5" />
        {editing && isMaster ? (
          <textarea
            autoFocus
            defaultValue={block.content ?? ''}
            onChange={e => updateBlock(block.id, { content: e.target.value })}
            onBlur={e => handleBlur(e.target.value)}
            className="flex-1 text-sm text-amber-800 leading-relaxed bg-transparent border-0 outline-none resize-none min-h-[60px]"
          />
        ) : (
          <p
            onClick={handleEdit}
            className={`flex-1 text-sm text-amber-800 leading-relaxed whitespace-pre-wrap ${isMaster ? 'cursor-text' : ''}`}
          >
            {block.content || <span className="text-amber-400 italic">Click to edit note...</span>}
          </p>
        )}
      </div>
    </BlockWrapper>
  );
}
