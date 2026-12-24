import { useRef, useState } from 'react';
import { Block } from '../../types';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';
import BlockWrapper from './BlockWrapper';

interface TextBlockProps {
  block: Block;
  isMaster: boolean;
}

export default function TextBlock({ block, isMaster }: TextBlockProps) {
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
      {editing && isMaster ? (
        <textarea
          autoFocus
          defaultValue={block.content ?? ''}
          onChange={e => updateBlock(block.id, { content: e.target.value })}
          onBlur={e => handleBlur(e.target.value)}
          className="w-full text-sm text-brand-gray-5 leading-relaxed bg-brand-gray rounded-lg p-3 border-0 outline-none resize-none min-h-[100px] font-normal"
        />
      ) : (
        <p
          onClick={handleEdit}
          className={`text-sm text-brand-gray-5 leading-relaxed whitespace-pre-wrap ${isMaster ? 'cursor-text hover:bg-brand-gray rounded-lg p-3 -m-1 transition-colors' : 'p-0'}`}
        >
          {block.content || <span className="text-brand-gray-3 italic">Click to edit text...</span>}
        </p>
      )}
    </BlockWrapper>
  );
}
