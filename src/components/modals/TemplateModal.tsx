import { useState } from 'react';
import { Check, FileText, Globe, Lock, Pencil, Plus, Trash2, X } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { Template } from '../../types';

interface TemplateModalProps {
  onClose: () => void;
}

interface TemplateEditorPanelProps {
  template: Template;
  onSave: (updates: Partial<Template>) => void;
  onClose: () => void;
}

function TemplateEditorPanel({ template, onSave, onClose }: TemplateEditorPanelProps) {
  const { regions } = useScheme();
  const [name, setName] = useState(template.name);
  const [description, setDescription] = useState(template.description ?? '');
  const [assignedRegions, setAssignedRegions] = useState<string[]>(template.assignedRegions ?? []);
  const [mandatorySections, setMandatorySections] = useState<string[]>(template.mandatorySections ?? []);
  const [newSection, setNewSection] = useState('');

  const allRegions = regions.filter(r => r.type === 'region');

  const toggleRegion = (id: string) => {
    setAssignedRegions(prev => prev.includes(id) ? prev.filter(r => r !== id) : [...prev, id]);
  };

  const addSection = () => {
    const trimmed = newSection.trim();
    if (trimmed && !mandatorySections.includes(trimmed)) {
      setMandatorySections(prev => [...prev, trimmed]);
      setNewSection('');
    }
  };

  const removeSection = (section: string) => {
    setMandatorySections(prev => prev.filter(s => s !== section));
  };

  const handleSave = () => {
    if (!name.trim()) return;
    onSave({ name: name.trim(), description, assignedRegions, mandatorySections });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[60] flex">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="absolute right-0 top-0 h-full w-[420px] bg-white shadow-2xl flex flex-col animate-slide-in-right">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="font-semibold text-brand-black">Edit Template</h3>
            <p className="text-xs text-brand-gray-4 mt-0.5">{template.name}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          <div>
            <label className="text-xs font-semibold text-brand-gray-5 uppercase tracking-wider block mb-2">Template Name</label>
            <input
              value={name}
              onChange={e => setName(e.target.value)}
              className="w-full text-sm text-brand-black bg-brand-gray rounded-xl px-4 py-2.5 border border-brand-gray-2 outline-none focus:border-brand-gray-3 transition-colors"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-brand-gray-5 uppercase tracking-wider block mb-2">Description</label>
            <textarea
              value={description}
              onChange={e => setDescription(e.target.value)}
              rows={3}
              placeholder="Describe when this template should be used..."
              className="w-full text-sm text-brand-black bg-brand-gray rounded-xl px-4 py-2.5 border border-brand-gray-2 outline-none resize-none focus:border-brand-gray-3 transition-colors placeholder:text-brand-gray-4"
            />
          </div>

          <div>
            <label className="text-xs font-semibold text-brand-gray-5 uppercase tracking-wider block mb-2 flex items-center gap-1.5">
              <Globe size={11} />
              Assigned Regions
            </label>
            <div className="space-y-1.5">
              {allRegions.map(region => (
                <button
                  key={region.id}
                  onClick={() => toggleRegion(region.id)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-sm transition-all text-left
                    ${assignedRegions.includes(region.id)
                      ? 'border-brand-green bg-brand-green-light text-brand-green-dark font-medium'
                      : 'border-brand-gray-2 hover:border-brand-gray-3 text-brand-gray-5'
                    }`}
                >
                  {region.name}
                  {assignedRegions.includes(region.id) && <Check size={13} className="text-brand-green" />}
                </button>
              ))}
              {allRegions.length === 0 && (
                <p className="text-xs text-brand-gray-4 py-2">No regions configured yet.</p>
              )}
            </div>
          </div>

          <div>
            <label className="text-xs font-semibold text-brand-gray-5 uppercase tracking-wider block mb-2">Mandatory Sections</label>
            <p className="text-[11px] text-brand-gray-4 mb-2 leading-relaxed">
              Image blocks with matching captions marked as mandatory will be validated at finalization.
            </p>
            <div className="space-y-1.5 mb-2">
              {mandatorySections.map(section => (
                <div key={section} className="flex items-center justify-between px-3 py-2 bg-brand-gray rounded-lg">
                  <span className="text-xs text-brand-black font-medium">{section}</span>
                  <button onClick={() => removeSection(section)} className="text-brand-gray-4 hover:text-red-500 transition-colors p-0.5">
                    <X size={12} />
                  </button>
                </div>
              ))}
              {mandatorySections.length === 0 && (
                <p className="text-xs text-brand-gray-4 py-1">No mandatory sections yet.</p>
              )}
            </div>
            <div className="flex gap-2">
              <input
                value={newSection}
                onChange={e => setNewSection(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') addSection(); }}
                placeholder="e.g., Super Shine Display Contest"
                className="flex-1 text-xs text-brand-black bg-brand-gray rounded-lg px-3 py-2 border border-brand-gray-2 outline-none focus:border-brand-gray-3 placeholder:text-brand-gray-4"
              />
              <button
                onClick={addSection}
                className="px-3 py-2 bg-brand-black text-white text-xs font-semibold rounded-lg hover:bg-brand-black/80 transition-colors"
              >
                <Plus size={12} />
              </button>
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-brand-gray-2 flex gap-3 flex-shrink-0">
          <button onClick={onClose} className="flex-1 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors">
            Cancel
          </button>
          <button onClick={handleSave} className="flex-1 py-2.5 bg-brand-black text-white rounded-lg text-sm font-semibold hover:bg-brand-black/80 transition-colors">
            Save Template
          </button>
        </div>
      </div>
    </div>
  );
}

export default function TemplateModal({ onClose }: TemplateModalProps) {
  const { templates, addTemplate, updateTemplate, deleteTemplate } = useScheme();
  const [editingTemplate, setEditingTemplate] = useState<Template | null>(null);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState('');

  const handleAdd = () => {
    if (newName.trim()) {
      addTemplate({
        name: newName.trim(),
        description: '',
        isDefault: false,
        assignedRegions: [],
        mandatorySections: [],
      });
      setNewName('');
      setAdding(false);
    }
  };

  const handleSaveEdit = (id: string, updates: Partial<Template>) => {
    updateTemplate(id, updates);
    setEditingTemplate(null);
  };

  return (
    <>
      <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in">
        <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg mx-4 animate-slide-up">
          <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-brand-gray rounded-full flex items-center justify-center">
                <FileText size={15} className="text-brand-gray-5" />
              </div>
              <div>
                <h2 className="font-semibold text-brand-black">Manage PDF Templates</h2>
                <p className="text-[11px] text-brand-gray-4">{templates.length} template{templates.length !== 1 ? 's' : ''} configured</p>
              </div>
            </div>
            <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
              <X size={16} />
            </button>
          </div>

          <div className="px-6 py-4 space-y-2 max-h-72 overflow-y-auto">
            {templates.map(tpl => (
              <div
                key={tpl.id}
                className="flex items-center justify-between p-3.5 border border-brand-gray-2 rounded-xl hover:border-brand-gray-3 transition-colors"
              >
                <div className="flex items-center gap-3">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${tpl.isDefault ? 'bg-brand-black' : 'bg-brand-gray'}`}>
                    <FileText size={14} className={tpl.isDefault ? 'text-white' : 'text-brand-gray-5'} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-brand-black">{tpl.name}</p>
                    {tpl.description && (
                      <p className="text-[10px] text-brand-gray-4 mt-0.5 line-clamp-1">{tpl.description}</p>
                    )}
                    <div className="flex items-center gap-2 mt-0.5">
                      {tpl.isDefault && (
                        <div className="flex items-center gap-1">
                          <Lock size={9} className="text-brand-gray-4" />
                          <span className="text-[10px] text-brand-gray-4">System Default</span>
                        </div>
                      )}
                      {tpl.assignedRegions.length > 0 && (
                        <span className="text-[10px] text-blue-500">{tpl.assignedRegions.length} region{tpl.assignedRegions.length !== 1 ? 's' : ''}</span>
                      )}
                      {tpl.mandatorySections.length > 0 && (
                        <span className="text-[10px] text-amber-500">{tpl.mandatorySections.length} mandatory</span>
                      )}
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setEditingTemplate(tpl)}
                    className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 hover:text-brand-black transition-colors"
                  >
                    <Pencil size={13} />
                  </button>
                  {!tpl.isDefault && (
                    <button
                      onClick={() => deleteTemplate(tpl.id)}
                      className="p-1.5 rounded-lg hover:bg-red-50 text-brand-gray-4 hover:text-red-500 transition-colors"
                    >
                      <Trash2 size={13} />
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="px-6 pb-4">
            {adding ? (
              <div className="border border-brand-gray-3 bg-brand-gray/50 rounded-xl p-3 animate-slide-up">
                <input
                  autoFocus
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  onKeyDown={e => { if (e.key === 'Enter') handleAdd(); if (e.key === 'Escape') setAdding(false); }}
                  placeholder="Template name (e.g., Premium Depot Template)"
                  className="w-full text-sm bg-transparent outline-none text-brand-black placeholder:text-brand-gray-4 mb-2"
                />
                <div className="flex gap-2">
                  <button onClick={handleAdd} className="px-3 py-1.5 bg-brand-black text-white text-xs font-semibold rounded-lg hover:bg-brand-black/80 transition-colors">
                    Create Template
                  </button>
                  <button onClick={() => setAdding(false)} className="px-3 py-1.5 text-xs text-brand-gray-5 hover:text-brand-black transition-colors">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => setAdding(true)}
                className="w-full flex items-center justify-center gap-2 py-2.5 border-2 border-dashed border-brand-gray-3 rounded-xl text-sm text-brand-gray-4 hover:text-brand-black hover:border-brand-gray-4 transition-all"
              >
                <Plus size={14} />
                Add Template
              </button>
            )}
          </div>

          <div className="px-6 py-4 border-t border-brand-gray-2">
            <button
              onClick={onClose}
              className="w-full py-2.5 bg-brand-black text-white text-sm font-semibold rounded-lg hover:bg-brand-black/80 transition-colors"
            >
              Done
            </button>
          </div>
        </div>
      </div>

      {editingTemplate && (
        <TemplateEditorPanel
          template={editingTemplate}
          onSave={(updates) => handleSaveEdit(editingTemplate.id, updates)}
          onClose={() => setEditingTemplate(null)}
        />
      )}
    </>
  );
}
