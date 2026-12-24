import { useEffect, useRef, useState } from 'react';
import { Check, ChevronDown, ChevronRight, Globe, Plus, Warehouse, X } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';

interface RegionDropdownProps {
  selected: string[];
  onChange: (regions: string[]) => void;
  compact?: boolean;
}

export default function RegionDropdown({ selected, onChange, compact = false }: RegionDropdownProps) {
  const { zones, regions } = useScheme();
  const [open, setOpen] = useState(false);
  const [expandedZones, setExpandedZones] = useState<Set<string>>(new Set());
  const [expandedRegions, setExpandedRegions] = useState<Set<string>>(new Set());
  const ref = useRef<HTMLDivElement>(null);

  const allRegions = regions.filter(r => r.type === 'region');
  const allDepots = regions.filter(r => r.type === 'depot');
  const isAll = selected.length === 0;
  const topZones = zones.filter(z => z.id !== 'zone-all');

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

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

  const toggle = (id: string) => {
    if (selected.includes(id)) {
      onChange(selected.filter(r => r !== id));
    } else {
      onChange([...selected, id]);
    }
  };

  const getZoneIds = (zoneId: string) => {
    const zoneRegionIds = allRegions.filter(r => r.zoneId === zoneId).map(r => r.id);
    const zoneDepotIds = allDepots.filter(d => {
      const parent = allRegions.find(r => r.id === d.parentRegionId);
      return parent?.zoneId === zoneId;
    }).map(d => d.id);
    return [...zoneRegionIds, ...zoneDepotIds];
  };

  const toggleZoneAll = (zoneId: string) => {
    const allZoneIds = getZoneIds(zoneId);
    const allSelected = allZoneIds.every(id => selected.includes(id));
    if (allSelected) {
      onChange(selected.filter(id => !allZoneIds.includes(id)));
    } else {
      const newSelected = [...selected];
      allZoneIds.forEach(id => { if (!newSelected.includes(id)) newSelected.push(id); });
      onChange(newSelected);
    }
  };

  const removeChip = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    onChange(selected.filter(r => r !== id));
  };

  const isZoneSelected = (zoneId: string) => {
    const ids = getZoneIds(zoneId);
    return ids.length > 0 && ids.every(id => selected.includes(id));
  };

  const isZonePartial = (zoneId: string) => {
    const ids = getZoneIds(zoneId);
    return ids.some(id => selected.includes(id)) && !ids.every(id => selected.includes(id));
  };

  // Build smart chip labels: if all regions of a zone are selected, show zone name as chip
  const buildChips = (): Array<{ id: string; label: string; type: 'zone' | 'region' | 'depot' }> => {
    if (isAll) return [];

    const chips: Array<{ id: string; label: string; type: 'zone' | 'region' | 'depot' }> = [];
    const coveredIds = new Set<string>();

    // Check if entire zones are selected
    for (const zone of topZones) {
      const zoneIds = getZoneIds(zone.id);
      if (zoneIds.length > 0 && zoneIds.every(id => selected.includes(id))) {
        chips.push({ id: `zone:${zone.id}`, label: zone.name, type: 'zone' });
        zoneIds.forEach(id => coveredIds.add(id));
      }
    }

    // Remaining individual selections
    for (const id of selected) {
      if (coveredIds.has(id)) continue;
      const region = regions.find(r => r.id === id);
      if (region) {
        chips.push({ id, label: region.name, type: region.type });
      }
    }

    return chips;
  };

  const chips = buildChips();

  const removeChipById = (chipId: string, e: React.MouseEvent) => {
    e.stopPropagation();
    if (chipId.startsWith('zone:')) {
      const zoneId = chipId.replace('zone:', '');
      const zoneIds = getZoneIds(zoneId);
      onChange(selected.filter(id => !zoneIds.includes(id)));
    } else {
      onChange(selected.filter(r => r !== chipId));
    }
  };

  const dropdownContent = (
    <div className="py-1 max-h-72 overflow-y-auto">
      <button
        onClick={() => { onChange([]); setOpen(false); }}
        className={`w-full flex items-center justify-between px-3 py-2 text-xs hover:bg-brand-gray transition-colors ${isAll ? 'text-brand-black font-semibold' : 'text-brand-gray-5'}`}
      >
        <span>All Regions</span>
        {isAll && <Check size={11} className="text-brand-green" />}
      </button>
      <div className="h-px bg-brand-gray-2 mx-2 my-1" />

      {topZones.map(zone => {
        const zoneRegions = allRegions.filter(r => r.zoneId === zone.id);
        const isExpanded = expandedZones.has(zone.id);
        const zoneSelected = isZoneSelected(zone.id);
        const zonePartial = isZonePartial(zone.id);

        return (
          <div key={zone.id}>
            <div className="flex items-center">
              <button
                onClick={() => toggleZone(zone.id)}
                className="p-1 ml-1 text-brand-gray-4 hover:text-brand-black flex-shrink-0 transition-colors"
              >
                {isExpanded ? <ChevronDown size={10} /> : <ChevronRight size={10} />}
              </button>
              <button
                onClick={() => toggleZoneAll(zone.id)}
                className={`flex-1 flex items-center justify-between pr-3 py-1.5 text-xs transition-colors hover:bg-brand-gray rounded-r-lg
                  ${zoneSelected ? 'text-brand-black font-semibold' : zonePartial ? 'text-brand-black font-medium' : 'text-brand-gray-5'}`}
              >
                <span>{zone.name}</span>
                {zoneSelected && <Check size={10} className="text-brand-green" />}
                {zonePartial && !zoneSelected && <div className="w-2 h-2 rounded-sm bg-brand-green/50" />}
              </button>
            </div>

            {isExpanded && (
              <div className="ml-3 animate-fade-in">
                {zoneRegions.map(region => {
                  const regionDepots = allDepots.filter(d => d.parentRegionId === region.id);
                  const hasDepots = regionDepots.length > 0;
                  const isRegExpanded = expandedRegions.has(region.id);

                  return (
                    <div key={region.id}>
                      <div className="flex items-center">
                        {hasDepots ? (
                          <button
                            onClick={() => toggleRegionExpand(region.id)}
                            className="p-1 ml-1 text-brand-gray-4 hover:text-brand-black flex-shrink-0 transition-colors"
                          >
                            {isRegExpanded ? <ChevronDown size={9} /> : <ChevronRight size={9} />}
                          </button>
                        ) : (
                          <div className="w-5 ml-1 flex-shrink-0" />
                        )}
                        <button
                          onClick={() => toggle(region.id)}
                          className={`flex-1 flex items-center justify-between pr-3 py-1.5 text-xs transition-colors hover:bg-brand-gray
                            ${selected.includes(region.id) ? 'text-brand-black font-semibold' : 'text-brand-gray-5'}`}
                        >
                          <span>{region.name}</span>
                          {selected.includes(region.id) && <Check size={10} className="text-brand-green" />}
                        </button>
                      </div>

                      {hasDepots && isRegExpanded && (
                        <div className="ml-6 animate-fade-in">
                          {regionDepots.map(depot => (
                            <button
                              key={depot.id}
                              onClick={() => toggle(depot.id)}
                              className={`w-full flex items-center justify-between pr-3 pl-2 py-1.5 text-xs transition-colors hover:bg-brand-gray
                                ${selected.includes(depot.id) ? 'text-brand-black font-semibold' : 'text-brand-gray-5'}`}
                            >
                              <div className="flex items-center gap-1.5">
                                <Warehouse size={9} className="text-brand-gray-4 flex-shrink-0" />
                                <span>{depot.name}</span>
                              </div>
                              {selected.includes(depot.id) && <Check size={10} className="text-brand-green" />}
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
    </div>
  );

  if (compact) {
    return (
      <div ref={ref} className="relative">
        <div className="flex flex-wrap items-center gap-1">
          {isAll ? (
            <button
              onClick={e => { e.stopPropagation(); setOpen(!open); }}
              className="flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-blue-50 text-blue-600 border border-blue-100 hover:bg-blue-100 transition-colors"
            >
              <Globe size={9} />
              All Regions
              <ChevronDown size={8} />
            </button>
          ) : (
            <>
              {chips.map(chip => (
                <span
                  key={chip.id}
                  className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-full text-[10px] font-medium bg-brand-orange-light text-brand-orange border border-brand-orange/20"
                >
                  {chip.type === 'depot' && <Warehouse size={8} />}
                  {chip.label}
                  <button
                    onClick={e => removeChipById(chip.id, e)}
                    className="hover:text-red-500 transition-colors ml-0.5"
                  >
                    <X size={8} />
                  </button>
                </span>
              ))}
              <button
                onClick={e => { e.stopPropagation(); setOpen(!open); }}
                className="flex items-center gap-0.5 px-1 py-0.5 rounded-full text-[10px] text-brand-gray-4 hover:text-brand-black border border-dashed border-brand-gray-3 hover:border-brand-gray-4 transition-colors"
              >
                <Plus size={8} />
              </button>
            </>
          )}
        </div>
        {open && (
          <div className="absolute top-full left-0 mt-1 bg-white border border-brand-gray-2 rounded-xl shadow-lg z-30 w-56 animate-slide-up">
            {dropdownContent}
          </div>
        )}
      </div>
    );
  }

  return (
    <div ref={ref} className="relative">
      <div
        onClick={e => { e.stopPropagation(); setOpen(!open); }}
        className="flex flex-wrap items-center gap-1.5 min-h-[32px] px-2 py-1.5 rounded-lg border border-brand-gray-2 bg-white hover:border-brand-gray-3 cursor-pointer transition-all max-w-xs"
      >
        {isAll ? (
          <>
            <Globe size={11} className="text-blue-400 flex-shrink-0" />
            <span className="text-xs text-brand-gray-5">All Regions</span>
            <ChevronDown size={10} className="text-brand-gray-4 flex-shrink-0" />
          </>
        ) : (
          <>
            {chips.map(chip => (
              <span
                key={chip.id}
                className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium bg-orange-50 text-brand-orange border border-brand-orange/25"
              >
                {chip.type === 'depot' && <Warehouse size={9} className="opacity-70" />}
                {chip.label}
                <button
                  onClick={e => removeChipById(chip.id, e)}
                  className="flex items-center justify-center w-3 h-3 rounded-full hover:bg-brand-orange/20 text-brand-orange/60 hover:text-brand-orange transition-colors ml-0.5"
                >
                  <X size={7} />
                </button>
              </span>
            ))}
            <ChevronDown size={10} className="text-brand-gray-4 flex-shrink-0" />
          </>
        )}
      </div>
      {open && (
        <div className="absolute top-full right-0 mt-1 bg-white border border-brand-gray-2 rounded-xl shadow-xl z-30 w-56 animate-slide-up">
          {dropdownContent}
        </div>
      )}
    </div>
  );
}
