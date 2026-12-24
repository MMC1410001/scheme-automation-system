import { useState } from 'react';
import { AlertTriangle, Check, CheckSquare, Download, FileText, Loader2, Merge, Wrench, X, Zap } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';

type GenerationState = 'idle' | 'loading' | 'done';

interface MergedGroup {
  id: string;
  name: string;
  regionIds: string[];
}

function GroupNameModal({ selectedRegionNames, onConfirm, onCancel }: {
  selectedRegionNames: string[];
  onConfirm: (name: string) => void;
  onCancel: () => void;
}) {
  const suggested = selectedRegionNames.map(n => n.split(' ')[0]).join(' & ') + ' Zone';
  const [name, setName] = useState(suggested);

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-green-light rounded-full flex items-center justify-center">
              <Merge size={14} className="text-brand-green" />
            </div>
            <h2 className="font-semibold text-brand-black">Name This Group</h2>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-brand-gray-5 mb-4 leading-relaxed">
            You are grouping <strong className="text-brand-black">{selectedRegionNames.join(', ')}</strong> into a single PDF output. Provide a name for this group.
          </p>
          <input
            autoFocus
            value={name}
            onChange={e => setName(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && name.trim()) onConfirm(name.trim()); }}
            placeholder="e.g., North Zone"
            className="w-full text-sm text-brand-black bg-brand-gray rounded-xl px-4 py-2.5 border border-brand-gray-2 outline-none focus:border-brand-gray-3 transition-colors placeholder:text-brand-gray-4"
          />
        </div>
        <div className="px-6 py-4 border-t border-brand-gray-2 flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors">
            Cancel
          </button>
          <button
            onClick={() => { if (name.trim()) onConfirm(name.trim()); }}
            disabled={!name.trim()}
            className="flex-1 py-2.5 bg-brand-green text-white rounded-lg text-sm font-semibold hover:bg-brand-green-dark transition-colors disabled:opacity-50"
          >
            Create Group
          </button>
        </div>
      </div>
    </div>
  );
}

export default function FinalizationView() {
  const { regions, selectedMonth, updateMonthSchemeStatus, templates, blocks, setActiveView, addToast } = useScheme();
  const [selected, setSelected] = useState<string[]>([]);
  const [mergedGroups, setMergedGroups] = useState<MergedGroup[]>([]);
  const [validationDismissed, setValidationDismissed] = useState(false);
  const [genState, setGenState] = useState<GenerationState>('idle');
  const [showGroupNameModal, setShowGroupNameModal] = useState(false);

  const activeRegions = regions.filter(r => r.type === 'region' && !mergedGroups.some(g => g.regionIds.includes(r.id)));
  const allUnits = [
    ...activeRegions.map(r => ({ id: r.id, name: r.name, isMerged: false })),
    ...mergedGroups.map(g => ({ id: g.id, name: g.name, isMerged: true, regionIds: g.regionIds })),
  ];

  const canMerge = selected.length >= 2;

  const handleToggle = (id: string) => {
    setSelected(prev => prev.includes(id) ? prev.filter(s => s !== id) : [...prev, id]);
  };

  const handleMergeClick = () => {
    if (!canMerge) return;
    setShowGroupNameModal(true);
  };

  const handleGroupNameConfirm = (groupName: string) => {
    const newGroup: MergedGroup = { id: `grp-${Date.now()}`, name: groupName, regionIds: [...selected] };
    setMergedGroups(prev => [...prev, newGroup]);
    setSelected([]);
    setShowGroupNameModal(false);
    addToast(`Group "${groupName}" created.`);
  };

  const handleUnmerge = (groupId: string) => {
    setMergedGroups(prev => prev.filter(g => g.id !== groupId));
  };

  const getValidationErrors = () => {
    const errors: string[] = [];
    templates.forEach(tpl => {
      if (!tpl.mandatorySections || tpl.mandatorySections.length === 0) return;
      tpl.mandatorySections.forEach(sectionTitle => {
        const imageBlock = blocks.find(b => b.type === 'image' && b.imageCaption === sectionTitle && b.isMandatory);
        if (!imageBlock) {
          const affectedRegions = tpl.assignedRegions.length > 0
            ? regions.filter(r => tpl.assignedRegions.includes(r.id)).map(r => r.name)
            : [];
          if (affectedRegions.length > 0) {
            errors.push(`Mandatory poster block "${sectionTitle}" missing for ${affectedRegions.join(', ')}.`);
          }
        }
      });
    });
    return errors;
  };

  const validationErrors = getValidationErrors();
  const showValidation = !validationDismissed && validationErrors.length > 0;

  const handleGenerate = () => {
    setGenState('loading');
    setTimeout(() => {
      setGenState('done');
      if (selectedMonth) {
        const today = new Date().toLocaleDateString('en-GB', { day: '2-digit', month: 'short', year: 'numeric' });
        updateMonthSchemeStatus(selectedMonth.id, 'pdf_generated', today);
      }
    }, 2800);
  };

  if (genState === 'done') {
    return (
      <div className="flex-1 overflow-y-auto bg-brand-gray/30 flex items-center justify-center p-8">
        <div className="max-w-md w-full bg-white rounded-2xl border border-brand-gray-2 shadow-sm overflow-hidden text-center animate-slide-up">
          <div className="bg-brand-green p-8">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Check size={28} className="text-white" />
            </div>
            <h2 className="text-xl font-bold text-white">Generation Complete!</h2>
            <p className="text-white/80 text-sm mt-1">{selectedMonth?.label ?? 'March 2026'} Scheme PDFs</p>
          </div>
          <div className="p-6">
            <div className="bg-brand-gray rounded-xl p-4 mb-5 text-left">
              <div className="flex items-center justify-between text-xs text-brand-gray-4 mb-3">
                <span className="font-semibold uppercase tracking-wide">Generated Files</span>
                <span>{allUnits.length} PDFs</span>
              </div>
              <div className="space-y-1.5">
                {allUnits.map(unit => (
                  <div key={unit.id} className="flex items-center justify-between py-1.5 border-b border-brand-gray-2 last:border-0">
                    <div className="flex items-center gap-2">
                      <FileText size={12} className="text-brand-green" />
                      <span className="text-xs text-brand-black">{unit.name}_Scheme_{selectedMonth?.label?.replace(' ', '_') ?? 'Mar2026'}.pdf</span>
                    </div>
                    <span className="text-[10px] text-brand-gray-4">~240 KB</span>
                  </div>
                ))}
              </div>
            </div>
            <a
              href="#"
              onClick={e => e.preventDefault()}
              className="w-full flex items-center justify-center gap-2 bg-brand-black text-white py-3 rounded-xl text-sm font-semibold hover:bg-brand-black/80 transition-colors"
            >
              <Download size={15} />
              Download ZIP ({allUnits.length} PDFs)
            </a>
            <p className="text-[11px] text-brand-gray-4 mt-3">Files will be available for 7 days.</p>
          </div>
        </div>
      </div>
    );
  }

  if (genState === 'loading') {
    return (
      <div className="flex-1 flex items-center justify-center bg-brand-gray/30">
        <div className="text-center animate-fade-in">
          <div className="w-16 h-16 bg-white rounded-full flex items-center justify-center mx-auto mb-5 shadow-sm border border-brand-gray-2">
            <Loader2 size={26} className="text-brand-green animate-spin" />
          </div>
          <h2 className="text-lg font-bold text-brand-black mb-2">Generating PDFs...</h2>
          <p className="text-sm text-brand-gray-4 mb-6">Compiling regional schemes and applying templates.</p>
          <div className="w-64 mx-auto space-y-2">
            {allUnits.map((unit, i) => (
              <div key={unit.id} className="flex items-center gap-3 bg-white rounded-lg px-3 py-2 border border-brand-gray-2 text-xs text-brand-gray-5 shadow-sm">
                <FileText size={12} className="text-brand-green flex-shrink-0" />
                <span className="truncate">{unit.name}</span>
                <Loader2 size={11} className="text-brand-green animate-spin ml-auto flex-shrink-0" style={{ animationDelay: `${i * 0.2}s` }} />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto bg-brand-gray/30 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="flex items-start justify-between mb-6">
          <div>
            <h1 className="text-2xl font-bold text-brand-black tracking-tight">Finalization & Generation</h1>
            <p className="text-sm text-brand-gray-4 mt-1">{selectedMonth?.label ?? 'March 2026'} — Review, group regions, validate, and generate PDFs.</p>
          </div>
          <span className="flex items-center gap-1.5 bg-brand-green-light text-brand-green-dark text-xs font-semibold px-3 py-1.5 rounded-full border border-brand-green/20">
            <Check size={11} />
            Scheme Approved
          </span>
        </div>

        {showValidation && (
          <div className="mb-5 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3 animate-slide-up">
            <AlertTriangle size={16} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div className="flex-1">
              <p className="text-sm font-semibold text-red-700 mb-1">Validation {validationErrors.length === 1 ? 'Error' : 'Errors'}</p>
              {validationErrors.map((err, i) => (
                <p key={i} className="text-xs text-red-600 leading-relaxed">{err}</p>
              ))}
            </div>
            <div className="flex items-center gap-2 ml-2 flex-shrink-0">
              <button
                onClick={() => setActiveView('editor')}
                className="flex items-center gap-1.5 text-xs font-semibold text-white bg-red-500 hover:bg-red-600 px-3 py-1.5 rounded-lg transition-colors"
              >
                <Wrench size={11} />
                Fix
              </button>
              <button
                onClick={() => setValidationDismissed(true)}
                className="flex items-center gap-1.5 text-xs font-semibold text-red-600 hover:text-red-700 px-3 py-1.5 rounded-lg border border-red-200 hover:bg-red-100 transition-colors"
              >
                Bypass
              </button>
            </div>
          </div>
        )}

        <div className="bg-white rounded-2xl border border-brand-gray-2 shadow-sm overflow-hidden mb-5">
          <div className="px-6 py-4 border-b border-brand-gray-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <CheckSquare size={15} className="text-brand-gray-4" />
              <h2 className="text-sm font-semibold text-brand-black">Region Checklist</h2>
              <span className="text-[11px] text-brand-gray-4 bg-brand-gray px-2 py-0.5 rounded-full">{allUnits.length} units</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-xs text-brand-gray-4">{selected.length} selected</span>
              <button
                onClick={handleMergeClick}
                disabled={!canMerge}
                className={`flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all
                  ${canMerge
                    ? 'bg-brand-black text-white hover:bg-brand-black/80'
                    : 'bg-brand-gray text-brand-gray-4 cursor-not-allowed'
                  }`}
              >
                <Merge size={12} />
                Group Selected
              </button>
            </div>
          </div>

          <div className="p-4 space-y-2">
            {activeRegions.map(region => {
              const assignedTemplate = templates.find(t => t.assignedRegions.includes(region.id)) ?? templates.find(t => t.id === region.templateId) ?? templates[0];
              return (
                <div
                  key={region.id}
                  onClick={() => handleToggle(region.id)}
                  className={`flex items-center justify-between p-4 rounded-xl border cursor-pointer transition-all
                    ${selected.includes(region.id)
                      ? 'border-brand-green bg-brand-green-light'
                      : 'border-brand-gray-2 hover:border-brand-gray-3 bg-white'
                    }`}
                >
                  <div className="flex items-center gap-3">
                    <div className={`w-5 h-5 rounded flex items-center justify-center transition-colors
                      ${selected.includes(region.id) ? 'bg-brand-green' : 'border-2 border-brand-gray-3'}`}>
                      {selected.includes(region.id) ? <Check size={12} className="text-white" /> : null}
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-brand-black">{region.name}</p>
                      <p className="text-[11px] text-brand-gray-4">
                        {blocks.length} block{blocks.length !== 1 ? 's' : ''} · {assignedTemplate?.name ?? 'Basic Standard'} Template
                      </p>
                    </div>
                  </div>
                  <span className="text-[10px] font-semibold bg-brand-green-light text-brand-green-dark px-2 py-0.5 rounded-full">Ready</span>
                </div>
              );
            })}

            {mergedGroups.map(group => (
              <div
                key={group.id}
                className="flex items-center justify-between p-4 rounded-xl border border-brand-orange/30 bg-brand-orange-light"
              >
                <div className="flex items-center gap-3">
                  <div className="w-5 h-5 rounded bg-brand-orange flex items-center justify-center">
                    <Merge size={11} className="text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-brand-black flex items-center gap-2">
                      {group.name}
                      <span className="text-[10px] bg-brand-orange text-white px-1.5 py-0.5 rounded font-semibold">Merged</span>
                    </p>
                    <p className="text-[11px] text-brand-gray-5">
                      {regions.filter(r => group.regionIds.includes(r.id)).map(r => r.name).join(' + ')}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => handleUnmerge(group.id)}
                  className="text-brand-gray-4 hover:text-red-500 transition-colors p-1"
                >
                  <X size={14} />
                </button>
              </div>
            ))}

            {allUnits.length === 0 && (
              <div className="py-8 text-center text-sm text-brand-gray-4">
                No active regions configured.
              </div>
            )}
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-brand-gray-2 shadow-sm p-6 flex items-center justify-between">
          <div>
            <p className="text-sm font-semibold text-brand-black">Ready to generate</p>
            <p className="text-xs text-brand-gray-4 mt-0.5">{allUnits.length} PDF{allUnits.length !== 1 ? 's' : ''} will be generated for {selectedMonth?.label ?? 'March 2026'}</p>
          </div>
          <button
            onClick={handleGenerate}
            className="flex items-center gap-2 bg-brand-green text-white px-6 py-3 rounded-xl text-sm font-bold hover:bg-brand-green-dark transition-all shadow-sm"
          >
            <Zap size={16} />
            Generate Scheme PDFs
          </button>
        </div>
      </div>

      {showGroupNameModal && (
        <GroupNameModal
          selectedRegionNames={regions.filter(r => selected.includes(r.id)).map(r => r.name)}
          onConfirm={handleGroupNameConfirm}
          onCancel={() => setShowGroupNameModal(false)}
        />
      )}
    </div>
  );
}
