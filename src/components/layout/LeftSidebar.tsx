import { useState } from 'react';
import {
  CheckSquare, ChevronDown, ChevronRight,
  Globe, LayoutDashboard, MapPin, Plus, Send, Star, Warehouse, X, Layers,
} from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';

function AddRegionModal({ onClose }: { onClose: () => void }) {
  const { regions, zones, addRegion } = useScheme();
  const [name, setName] = useState('');
  const [type, setType] = useState<'region' | 'depot'>('region');
  const [zoneId, setZoneId] = useState('');
  const [parentRegionId, setParentRegionId] = useState('');

  const parentRegions = regions.filter(r => r.type === 'region');

  const handleSubmit = () => {
    if (!name.trim()) return;
    if (type === 'depot' && !parentRegionId) return;
    addRegion(name.trim(), type, type === 'depot' ? parentRegionId : undefined);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />
      <div className="relative bg-white rounded-2xl shadow-2xl w-80 animate-slide-up overflow-hidden">
        <div className="flex items-center justify-between px-5 py-4 border-b border-brand-gray-2">
          <h3 className="text-sm font-bold text-brand-black">Add Region / Depot</h3>
          <button onClick={onClose} className="p-1 rounded hover:bg-brand-gray text-brand-gray-4 hover:text-brand-black transition-colors">
            <X size={14} />
          </button>
        </div>

        <div className="p-5 space-y-4">
          <div>
            <label className="block text-xs font-semibold text-brand-gray-5 mb-1.5">Name</label>
            <input
              autoFocus
              value={name}
              onChange={e => setName(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSubmit()}
              placeholder="e.g., Hyderabad or Chennai Depot"
              className="w-full text-sm border border-brand-gray-2 rounded-lg px-3 py-2 outline-none focus:border-brand-green focus:ring-2 focus:ring-brand-green/10 transition-all"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-brand-gray-5 mb-1.5">Type</label>
            <div className="flex gap-2">
              {(['region', 'depot'] as const).map(t => (
                <button
                  key={t}
                  onClick={() => setType(t)}
                  className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold border transition-all capitalize
                    ${type === t
                      ? 'bg-brand-black text-white border-brand-black'
                      : 'bg-white text-brand-gray-5 border-brand-gray-2 hover:border-brand-gray-3'
                    }`}
                >
                  {t === 'region' ? <MapPin size={12} /> : <Warehouse size={12} />}
                  {t}
                </button>
              ))}
            </div>
          </div>

          {type === 'region' && (
            <div>
              <label className="block text-xs font-semibold text-brand-gray-5 mb-1.5">Zone</label>
              <select
                value={zoneId}
                onChange={e => setZoneId(e.target.value)}
                className="w-full text-sm border border-brand-gray-2 rounded-lg px-3 py-2 outline-none focus:border-brand-green transition-all"
              >
                <option value="">Select zone...</option>
                {zones.filter(z => z.id !== 'zone-all').map(z => (
                  <option key={z.id} value={z.id}>{z.name}</option>
                ))}
              </select>
            </div>
          )}

          {type === 'depot' && (
            <div>
              <label className="block text-xs font-semibold text-brand-gray-5 mb-1.5">Parent Region</label>
              <select
                value={parentRegionId}
                onChange={e => setParentRegionId(e.target.value)}
                className="w-full text-sm border border-brand-gray-2 rounded-lg px-3 py-2 outline-none focus:border-brand-green transition-all"
              >
                <option value="">Select region...</option>
                {parentRegions.map(r => (
                  <option key={r.id} value={r.id}>{r.name}</option>
                ))}
              </select>
            </div>
          )}
        </div>

        <div className="px-5 pb-5 flex gap-2">
          <button onClick={onClose} className="flex-1 py-2 text-xs font-semibold text-brand-gray-5 border border-brand-gray-2 rounded-lg hover:bg-brand-gray transition-colors">
            Cancel
          </button>
          <button
            onClick={handleSubmit}
            disabled={!name.trim() || (type === 'depot' && !parentRegionId)}
            className="flex-1 py-2 text-xs font-semibold bg-brand-black text-white rounded-lg hover:bg-brand-black/80 transition-colors disabled:opacity-40 disabled:cursor-not-allowed"
          >
            Add {type === 'depot' ? 'Depot' : 'Region'}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function LeftSidebar() {
  const {
    activeView, setActiveView, setSelectedMonth,
    selectedRegionId, setSelectedRegionId,
    zones, regions, approvalState, monthSchemes,
  } = useScheme();

  const [expandedZones, setExpandedZones] = useState<Set<string>>(new Set(['zone-south']));
  const [expandedRegions, setExpandedRegions] = useState<Set<string>>(new Set());
  const [showAddModal, setShowAddModal] = useState(false);

  const activeScheme = monthSchemes.find(s => s.status !== 'pdf_generated') ?? null;
  const isFinalizationUnlocked = approvalState.status === 'approved';

  const depots = regions.filter(r => r.type === 'depot');
  const topZones = zones.filter(z => z.id !== 'zone-all');

  const toggleZone = (zoneId: string) => {
    setExpandedZones(prev => {
      const next = new Set(prev);
      if (next.has(zoneId)) next.delete(zoneId);
      else next.add(zoneId);
      return next;
    });
  };

  const toggleRegionExpand = (regionId: string) => {
    setExpandedRegions(prev => {
      const next = new Set(prev);
      if (next.has(regionId)) next.delete(regionId);
      else next.add(regionId);
      return next;
    });
  };

  const selectRegion = (regionId: string) => {
    setSelectedRegionId(regionId);
    if (activeScheme) setSelectedMonth(activeScheme);
    if (activeView !== 'editor') setActiveView('editor');
  };

  const navBtn = (id: string, label: string, Icon: React.ElementType, badge?: string, disabled?: boolean) => (
    <button
      key={id}
      onClick={() => !disabled && setActiveView(id as never)}
      disabled={!!disabled}
      className={`w-full flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-all
        ${activeView === id
          ? 'bg-white text-brand-black font-semibold'
          : disabled
            ? 'text-white/20 cursor-not-allowed'
            : 'text-white/70 hover:bg-white/10 hover:text-white'
        }`}
    >
      <div className="flex items-center gap-3">
        <Icon size={15} />
        <span>{label}</span>
      </div>
      {badge && (
        <span className="bg-brand-orange text-white text-[10px] font-bold w-4 h-4 rounded-full flex items-center justify-center">
          {badge}
        </span>
      )}
      {disabled && <span className="text-[9px] text-white/30 font-medium uppercase tracking-wide">Locked</span>}
    </button>
  );

  return (
    <aside className="w-60 flex-shrink-0 bg-brand-black flex flex-col h-full overflow-hidden">
      <nav className="p-2 pt-3 flex-shrink-0">
        {navBtn('dashboard', 'Dashboard', LayoutDashboard)}
        <button
          onClick={() => { if (activeScheme) { setSelectedMonth(activeScheme); } setActiveView('editor'); }}
          className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-0.5 transition-all
            ${activeView === 'editor'
              ? 'bg-white text-brand-black font-semibold'
              : 'text-white/70 hover:bg-white/10 hover:text-white'
            }`}
        >
          <Globe size={15} />
          <span>Scheme Editor</span>
        </button>
        {navBtn('approval', 'Approval', Send, approvalState.status === 'pending' ? '1' : undefined)}
        {navBtn('finalization', 'Finalization', CheckSquare, undefined, !isFinalizationUnlocked)}
      </nav>

      {activeView === 'editor' && (
        <div className="flex-1 flex flex-col border-t border-white/10 overflow-hidden min-h-0">
          <div className="px-4 pt-3 pb-2 flex-shrink-0">
            <p className="text-white/40 text-[10px] font-semibold uppercase tracking-widest">Scheme Scope</p>
          </div>

          <div className="px-2 overflow-y-auto flex-1">
            {/* Master Base */}
            <button
              onClick={() => setSelectedRegionId('master')}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm mb-1 transition-all
                ${selectedRegionId === 'master'
                  ? 'bg-brand-yellow text-brand-black font-semibold'
                  : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
            >
              <Star size={14} className={selectedRegionId === 'master' ? 'text-brand-black' : 'text-brand-yellow'} />
              <span className="text-left leading-tight text-sm">
                <span className="block">Master Base</span>
                <span className="text-[10px] font-normal opacity-60">Pan-India</span>
              </span>
            </button>

            {/* All Zone header */}
            <div className="px-3 py-1.5 flex items-center gap-2 text-white/40">
              <Layers size={10} />
              <span className="text-[10px] font-semibold uppercase tracking-widest">All Zone</span>
            </div>

            {/* Zones */}
            {topZones.map(zone => {
              const zoneRegions = regions.filter(r => r.type === 'region' && r.zoneId === zone.id);
              const isZoneExpanded = expandedZones.has(zone.id);

              return (
                <div key={zone.id} className="mb-0.5">
                  <button
                    onClick={() => toggleZone(zone.id)}
                    className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg text-white/60 hover:text-white/90 hover:bg-white/8 transition-all"
                  >
                    <div className="flex items-center gap-2">
                      <div className="w-1.5 h-1.5 rounded-sm bg-white/20 flex-shrink-0" />
                      <span className="text-xs font-semibold">{zone.name}</span>
                      <span className="text-[9px] text-white/30 bg-white/10 rounded px-1">{zoneRegions.length}</span>
                    </div>
                    {isZoneExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                  </button>

                  {isZoneExpanded && (
                    <div className="ml-2 animate-fade-in">
                      {zoneRegions.map(region => {
                        const regionDepots = depots.filter(d => d.parentRegionId === region.id);
                        const hasDepots = regionDepots.length > 0;
                        const isRegionExpanded = expandedRegions.has(region.id);

                        return (
                          <div key={region.id}>
                            <div className="flex items-center">
                              {hasDepots ? (
                                <button
                                  onClick={() => toggleRegionExpand(region.id)}
                                  className="p-0.5 ml-1 text-white/30 hover:text-white/60 transition-colors flex-shrink-0"
                                >
                                  {isRegionExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
                                </button>
                              ) : (
                                <div className="w-4 ml-1 flex-shrink-0" />
                              )}
                              <button
                                onClick={() => selectRegion(region.id)}
                                className={`flex-1 flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs mb-0.5 transition-all min-w-0
                                  ${selectedRegionId === region.id
                                    ? 'bg-brand-green text-white font-semibold'
                                    : 'text-white/65 hover:bg-white/10 hover:text-white'
                                  }`}
                              >
                                <div className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${selectedRegionId === region.id ? 'bg-white' : 'bg-white/25'}`} />
                                <span className="text-left truncate">{region.name}</span>
                              </button>
                            </div>

                            {hasDepots && isRegionExpanded && (
                              <div className="ml-6 mb-1 animate-fade-in">
                                {regionDepots.map(depot => (
                                  <button
                                    key={depot.id}
                                    onClick={() => selectRegion(depot.id)}
                                    className={`w-full flex items-center gap-2 px-2 py-1.5 rounded-lg text-xs mb-0.5 transition-all
                                      ${selectedRegionId === depot.id
                                        ? 'bg-brand-green/70 text-white font-semibold'
                                        : 'text-white/45 hover:bg-white/10 hover:text-white/80'
                                      }`}
                                  >
                                    <Warehouse size={10} className="flex-shrink-0" />
                                    <span className="truncate">{depot.name}</span>
                                  </button>
                                ))}
                              </div>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })}

            <button
              onClick={() => setShowAddModal(true)}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-white/40 hover:text-white/70 hover:bg-white/5 transition-all mt-2 border border-dashed border-white/15"
            >
              <Plus size={12} />
              <span>Add Region / Depot</span>
            </button>
          </div>
        </div>
      )}

      {showAddModal && <AddRegionModal onClose={() => setShowAddModal(false)} />}
    </aside>
  );
}
