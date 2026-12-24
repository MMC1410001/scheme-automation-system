import { useEffect, useRef, useState } from 'react';
import { ChevronDown, Search } from 'lucide-react';

interface SearchDropdownProps {
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string, label: string) => void;
  placeholder?: string;
  disabled?: boolean;
}

export default function SearchDropdown({ options, value, onChange, placeholder = 'Select...', disabled }: SearchDropdownProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const selectedLabel = options.find(o => o.id === value)?.label ?? '';

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const filtered = options.filter(o => o.label.toLowerCase().includes(query.toLowerCase()));

  return (
    <div ref={ref} className="relative w-full">
      <button
        type="button"
        disabled={disabled}
        onClick={() => { setOpen(p => !p); setQuery(''); }}
        className={`w-full flex items-center justify-between gap-1.5 px-2.5 py-1.5 rounded-lg border text-xs transition-all
          ${disabled ? 'bg-brand-gray/40 border-brand-gray-2 text-brand-gray-3 cursor-not-allowed' : 'bg-white border-brand-gray-2 hover:border-brand-gray-3 text-brand-black cursor-pointer'}
          ${open ? 'border-brand-green/50 ring-1 ring-brand-green/20' : ''}`}
      >
        <span className={`truncate ${!selectedLabel ? 'text-brand-gray-3 italic' : ''}`}>
          {selectedLabel || placeholder}
        </span>
        <ChevronDown size={11} className={`flex-shrink-0 text-brand-gray-4 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>

      {open && (
        <div className="absolute z-50 top-full mt-1.5 left-0 w-56 bg-[#1a1a1a] rounded-2xl shadow-2xl overflow-hidden border border-white/10 animate-slide-up">
          <div className="px-3 pt-3 pb-2">
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-2.5 py-1.5">
              <Search size={11} className="text-white/40 flex-shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search..."
                className="flex-1 text-xs outline-none bg-transparent text-white placeholder:text-white/30"
              />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto px-2 pb-2 space-y-0.5">
            {filtered.length === 0 && (
              <p className="px-3 py-2 text-xs text-white/30 italic">No results</p>
            )}
            {filtered.map(o => {
              const isSelected = value === o.id;
              return (
                <button
                  key={o.id}
                  onClick={() => { onChange(o.id, o.label); setOpen(false); }}
                  className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-2.5
                    ${isSelected
                      ? 'bg-brand-green text-white shadow-sm'
                      : 'text-white/70 hover:text-white hover:bg-white/10'
                    }`}
                >
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 transition-colors ${isSelected ? 'bg-white' : 'bg-white/30'}`} />
                  <span className="truncate">{o.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
