import { useRef } from 'react';
import { Image as ImageIcon, Star, Upload } from 'lucide-react';
import { Block } from '../../types';
import { useScheme } from '../../context/SchemeContext';
import BlockWrapper from './BlockWrapper';

interface ImageBlockProps {
  block: Block;
  isMaster: boolean;
}

export default function ImageBlock({ block, isMaster }: ImageBlockProps) {
  const { updateBlock } = useScheme();
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = ev => {
      updateBlock(block.id, { imageUrl: ev.target?.result as string });
    };
    reader.readAsDataURL(file);
  };

  return (
    <BlockWrapper block={block} isMaster={isMaster}>
      {block.imageUrl ? (
        <div className="rounded-lg overflow-hidden border border-brand-gray-2">
          <img
            src={block.imageUrl}
            alt={block.imageCaption ?? 'Block image'}
            className="w-full max-h-64 object-cover"
          />
          <div className="px-3 py-2 bg-brand-gray flex items-center justify-between border-t border-brand-gray-2">
            <input
              value={block.imageCaption ?? ''}
              onChange={e => updateBlock(block.id, { imageCaption: e.target.value })}
              readOnly={!isMaster}
              placeholder="Image caption..."
              className="text-xs text-brand-gray-5 bg-transparent outline-none w-48"
            />
            {isMaster && (
              <div className="flex items-center gap-2">
                <button
                  onClick={() => updateBlock(block.id, { isMandatory: !block.isMandatory })}
                  className={`flex items-center gap-1 text-[10px] font-semibold px-2 py-0.5 rounded-full transition-colors ${
                    block.isMandatory
                      ? 'bg-brand-yellow-light text-amber-600 border border-brand-yellow/30'
                      : 'text-brand-gray-4 border border-brand-gray-2 hover:border-brand-yellow'
                  }`}
                >
                  <Star size={9} />
                  {block.isMandatory ? 'Mandatory' : 'Optional'}
                </button>
                <button
                  onClick={() => fileRef.current?.click()}
                  className="text-[10px] font-semibold text-brand-green hover:text-brand-green-dark transition-colors"
                >
                  Replace
                </button>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div
          onClick={() => isMaster && fileRef.current?.click()}
          className={`h-40 border-2 border-dashed border-brand-gray-3 rounded-lg flex flex-col items-center justify-center gap-3 text-brand-gray-4 transition-all ${isMaster ? 'cursor-pointer hover:border-brand-green hover:bg-brand-green-light/20' : ''}`}
        >
          <div className="w-10 h-10 rounded-full bg-brand-gray flex items-center justify-center">
            <ImageIcon size={18} />
          </div>
          {isMaster ? (
            <>
              <p className="text-sm font-medium">Click to upload image</p>
              <p className="text-xs text-brand-gray-4 flex items-center gap-1.5">
                <Upload size={11} />
                PNG, JPG, GIF supported
              </p>
            </>
          ) : (
            <p className="text-sm">No image set</p>
          )}
        </div>
      )}
      {isMaster && (
        <input ref={fileRef} type="file" accept="image/*" onChange={handleFile} className="hidden" />
      )}
    </BlockWrapper>
  );
}
