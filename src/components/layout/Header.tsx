import { useEffect, useRef, useState } from 'react';
import { ChevronRight, HelpCircle, LogOut, Settings, X } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';

const ROLE_LABELS: Record<string, string> = {
  maker: 'Maker',
  checker: 'Checker',
  approver: 'Approver',
  admin: 'Admin',
};

const VIEW_LABELS: Record<string, string> = {
  dashboard: 'Dashboard',
  editor: 'Scheme Editor',
  approval: 'Approval',
  finalization: 'Finalization & Generation',
};

function SettingsPanel({ onClose }: { onClose: () => void }) {
  const { currentUser, logout } = useAuth();

  return (
    <div className="absolute right-0 top-full mt-2 w-72 bg-white rounded-2xl border border-brand-gray-2 shadow-xl z-50 overflow-hidden animate-slide-up">
      <div className="bg-brand-black px-4 py-4">
        <div className="flex items-center justify-between mb-3">
          <span className="text-[11px] font-semibold text-white/50 uppercase tracking-wider">Account</span>
          <button onClick={onClose} className="p-1 rounded hover:bg-white/10 text-white/50 hover:text-white transition-colors">
            <X size={13} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-white/10 border border-white/20 flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-white">{currentUser?.initials ?? '?'}</span>
          </div>
          <div>
            <p className="text-sm font-semibold text-white leading-none">{currentUser?.name ?? 'User'}</p>
            <p className="text-[11px] text-white/50 mt-0.5">{ROLE_LABELS[currentUser?.role ?? 'maker']}</p>
            <p className="text-[10px] text-white/30 mt-0.5">{currentUser?.email}</p>
          </div>
        </div>
      </div>

      <div className="p-3">
        <div className="mb-1">
          <p className="text-[10px] font-semibold text-brand-gray-4 uppercase tracking-wider px-2 py-1.5">Help</p>
          <div className="space-y-0.5">
            <button className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-brand-gray text-left transition-colors">
              <div className="w-6 h-6 rounded-lg bg-blue-50 flex items-center justify-center">
                <HelpCircle size={11} className="text-blue-500" />
              </div>
              <span className="text-xs font-medium text-brand-black">User Guide</span>
            </button>
          </div>
        </div>

        <div className="h-px bg-brand-gray-2 my-2" />

        <button
          onClick={() => logout()}
          className="w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg hover:bg-red-50 text-left transition-colors group"
        >
          <div className="w-6 h-6 rounded-lg bg-red-50 group-hover:bg-red-100 flex items-center justify-center transition-colors">
            <LogOut size={11} className="text-red-500" />
          </div>
          <span className="text-xs font-medium text-red-600">Sign Out</span>
        </button>
      </div>
    </div>
  );
}

export default function Header() {
  const { activeView, selectedMonth } = useScheme();
  const { currentUser } = useAuth();
  const [settingsOpen, setSettingsOpen] = useState(false);
  const settingsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (settingsRef.current && !settingsRef.current.contains(e.target as Node)) {
        setSettingsOpen(false);
      }
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  return (
    <header className="h-14 bg-white border-b border-brand-gray-2 flex items-center justify-between px-6 flex-shrink-0 z-20">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-3">
          <img src="/logo.png" alt="Acme Paints" className="h-9 object-contain" />
          <div className="h-5 w-px bg-brand-gray-3" />
          <span className="text-sm font-semibold text-brand-black tracking-tight">Scheme Gen</span>
        </div>
        <div className="flex items-center gap-1 text-xs text-brand-gray-4">
          <span>{VIEW_LABELS[activeView] ?? 'Overview'}</span>
          {selectedMonth && (
            <>
              <ChevronRight size={12} />
              <span className="text-brand-black font-medium">{selectedMonth.label}</span>
            </>
          )}
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div ref={settingsRef} className="relative">
          <button
            onClick={() => setSettingsOpen(prev => !prev)}
            className={`flex items-center gap-2 pl-3 pr-2 py-1.5 rounded-full border transition-all
              ${settingsOpen
                ? 'bg-brand-black border-brand-black text-white'
                : 'border-brand-gray-2 hover:border-brand-gray-3 hover:bg-brand-gray text-brand-gray-5'
              }`}
          >
            <div className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold
              ${settingsOpen ? 'bg-white/20 text-white' : 'bg-brand-black text-white'}`}>
              {currentUser?.initials ?? '?'}
            </div>
            <div className="text-xs text-left hidden sm:block">
              <span className={`font-semibold block leading-none ${settingsOpen ? 'text-white' : 'text-brand-black'}`}>
                {currentUser?.name ?? 'User'}
              </span>
            </div>
            <Settings size={13} className={`ml-0.5 transition-transform ${settingsOpen ? 'rotate-45 text-white' : 'text-brand-gray-4'}`} />
          </button>

          {settingsOpen && <SettingsPanel onClose={() => setSettingsOpen(false)} />}
        </div>
      </div>
    </header>
  );
}
