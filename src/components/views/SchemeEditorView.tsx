import { useState } from 'react';
import { ChevronDown, Eye, FileText, LayoutTemplate, Plus, Send, Star, Trash2, X } from 'lucide-react';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';
import { Block, BlockType } from '../../types';
import TextBlock from '../blocks/TextBlock';
import NoteBlock from '../blocks/NoteBlock';
import DataTableBlock from '../blocks/DataTableBlock';
import InBillTableBlock from '../blocks/InBillTableBlock';
import ImageBlock from '../blocks/ImageBlock';
import AddSectionModal from '../modals/AddSectionModal';
import TemplateModal from '../modals/TemplateModal';

function PreviewModal({ onClose }: { onClose: () => void }) {
  const { blocks, regions, selectedMonth } = useScheme();
  return (
    <div className="fixed inset-0 bg-black/60 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-3xl max-h-[90vh] flex flex-col animate-slide-up">
        <div className="px-6 py-4 border-b border-brand-gray-2 flex items-center justify-between flex-shrink-0">
          <div>
            <h2 className="font-semibold text-brand-black">Scheme Preview</h2>
            <p className="text-xs text-brand-gray-4 mt-0.5">{selectedMonth?.label} — Master Base Scheme (Print View)</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="flex-1 overflow-y-auto p-8 bg-gray-50">
          <div className="bg-white rounded-xl border border-brand-gray-2 shadow-sm p-8 max-w-2xl mx-auto">
            <div className="flex items-center justify-between mb-6 pb-4 border-b-2 border-brand-black">
              <div>
                <h1 className="text-xl font-bold text-brand-black">Acme Paints Paints</h1>
                <p className="text-sm text-brand-gray-5 mt-0.5">Scheme — {selectedMonth?.label}</p>
              </div>
              <div className="text-right">
                <p className="text-xs text-brand-gray-4">Total Regions</p>
                <p className="text-lg font-bold text-brand-black">{regions.filter(r => r.type === 'region').length}</p>
              </div>
            </div>
            <div className="space-y-6">
              {blocks.map(block => (
                <div key={block.id}>
                  {block.type === 'text' && (
                    <div>
                      <p className="text-sm text-brand-gray-5 leading-relaxed whitespace-pre-wrap">{block.content || '(empty)'}</p>
                    </div>
                  )}
                  {block.type === 'note' && (
                    <div className="bg-brand-yellow-light border-l-4 border-brand-yellow p-4 rounded-r-lg">
                      <p className="text-sm text-amber-800 leading-relaxed">{block.content || '(empty note)'}</p>
                    </div>
                  )}
                  {block.type === 'table' && block.columns && block.rows && (
                    <div>
                      <h3 className="text-sm font-bold text-brand-black mb-2">{block.tableTitle}</h3>
                      <table className="w-full text-xs border border-brand-gray-2 rounded-lg overflow-hidden border-collapse">
                        <thead>
                          <tr className="bg-brand-gray">
                            {block.columns.map(col => (
                              <th key={col.id} className="text-left px-3 py-2 font-semibold text-brand-gray-5 border-b border-brand-gray-2 text-[10px] uppercase tracking-wide">{col.label}</th>
                            ))}
                          </tr>
                        </thead>
                        <tbody>
                          {block.rows.map((row, i) => (
                            <tr key={row.id} className={`border-b border-brand-gray-2/50 ${i % 2 === 1 ? 'bg-brand-gray/20' : ''}`}>
                              {block.columns!.map(col => (
                                <td key={col.id} className="px-3 py-2.5 text-brand-black font-semibold whitespace-nowrap">{row.cells[col.id] ?? ''}</td>
                              ))}
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                  {block.type === 'image' && (
                    <div className="border border-brand-gray-2 rounded-xl overflow-hidden">
                      {block.imageUrl ? (
                        <img src={block.imageUrl} alt={block.imageCaption} className="w-full max-h-48 object-cover" />
                      ) : (
                        <div className="h-24 bg-brand-gray flex items-center justify-center text-brand-gray-4 text-sm">{block.imageCaption || 'No image'}</div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function ScrapConfirmModal({ onConfirm, onCancel }: { onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-red-50 rounded-full flex items-center justify-center">
              <Trash2 size={14} className="text-red-500" />
            </div>
            <h2 className="font-semibold text-brand-black">Scrap All Changes?</h2>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-brand-gray-5 mb-4 leading-relaxed">
            This will discard <strong>all edits</strong> made to the current scheme and restore the base template. This action cannot be undone.
          </p>
          <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-xs text-red-700 space-y-1">
            <p>All regional overrides will be cleared</p>
            <p>All delta / change log entries will be removed</p>
            <p>Scheme status will revert to <strong>Draft</strong></p>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-brand-gray-2 flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 bg-red-500 text-white rounded-lg text-sm font-semibold hover:bg-red-600 transition-colors">
            Scrap & Reset to Base
          </button>
        </div>
      </div>
    </div>
  );
}

function SubmitConfirmModal({ deltaCount, submitterName, onConfirm, onCancel }: { deltaCount: number; submitterName: string; onConfirm: () => void; onCancel: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md animate-slide-up">
        <div className="px-6 py-5 border-b border-brand-gray-2 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 bg-brand-green-light rounded-full flex items-center justify-center">
              <Send size={14} className="text-brand-green" />
            </div>
            <h2 className="font-semibold text-brand-black">Submit for Approval?</h2>
          </div>
          <button onClick={onCancel} className="p-1.5 rounded-lg hover:bg-brand-gray text-brand-gray-4 transition-colors">
            <X size={16} />
          </button>
        </div>
        <div className="px-6 py-5">
          <p className="text-sm text-brand-gray-5 mb-4 leading-relaxed">
            You are about to submit the current scheme for manager approval. This will lock the editor until a decision is made.
          </p>
          <div className="bg-brand-gray rounded-xl p-4 space-y-2 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-brand-gray-4">Delta entries recorded</span>
              <span className="font-semibold text-brand-black">{deltaCount} change{deltaCount !== 1 ? 's' : ''}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-gray-4">Submitted by</span>
              <span className="font-semibold text-brand-black">{submitterName}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-brand-gray-4">Sent to</span>
              <span className="font-semibold text-brand-black">Himanshu (MD)</span>
            </div>
          </div>
        </div>
        <div className="px-6 py-4 border-t border-brand-gray-2 flex gap-3">
          <button onClick={onCancel} className="flex-1 py-2.5 border border-brand-gray-2 rounded-lg text-sm font-medium text-brand-gray-5 hover:bg-brand-gray transition-colors">
            Cancel
          </button>
          <button onClick={onConfirm} className="flex-1 py-2.5 bg-brand-green text-white rounded-lg text-sm font-semibold hover:bg-brand-green-dark transition-colors">
            Submit for Approval
          </button>
        </div>
      </div>
    </div>
  );
}

export default function SchemeEditorView() {
  const { blocks, selectedRegionId, regions, templates, updateRegionTemplate, addBlock, selectedMonth, submitForApproval, deltas, approvalState, setActiveView, resetToBase } = useScheme();
  const { currentUser } = useAuth();
  const [showAddSection, setShowAddSection] = useState(false);
  const [showTemplateModal, setShowTemplateModal] = useState(false);
  const [showPreview, setShowPreview] = useState(false);
  const [showSubmitConfirm, setShowSubmitConfirm] = useState(false);
  const [showScrapConfirm, setShowScrapConfirm] = useState(false);

  const isMaster = selectedRegionId === 'master';
  const currentRegion = regions.find(r => r.id === selectedRegionId);
  const isLocked = approvalState.status === 'pending';

  const visibleBlocks = blocks.filter(block => {
    if (isMaster) return true;
    if (block.applicableRegions.length === 0) return true;
    return block.applicableRegions.includes(selectedRegionId);
  });

  const handleAddBlock = (type: BlockType, columns?: { label: string }[]) => {
    addBlock(type, columns);
  };

  const handleSubmit = () => {
    submitForApproval(currentUser?.name ?? 'Maker');
    setShowSubmitConfirm(false);
    setActiveView('approval');
  };

  const handleScrap = () => {
    resetToBase();
    setShowScrapConfirm(false);
  };

  const renderBlock = (block: Block) => {
    const props = { block, isMaster, key: block.id };
    switch (block.type) {
      case 'text': return <TextBlock {...props} />;
      case 'note': return <NoteBlock {...props} />;
      case 'table':
        if (block.preset === 'inbill') {
          return <InBillTableBlock {...props} regionId={selectedRegionId} />;
        }
        return <DataTableBlock {...props} regionId={selectedRegionId} />;
      case 'image': return <ImageBlock {...props} />;
      default: return null;
    }
  };

  return (
    <div className="flex-1 overflow-y-auto bg-brand-gray/30">
      <div className="sticky top-0 z-10 bg-white border-b border-brand-gray-2 px-6 py-3 flex items-center justify-between shadow-sm">
        {isMaster ? (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <Star size={15} className="text-brand-yellow" />
              <span className="text-sm font-semibold text-brand-black">Master Base Scheme</span>
              <span className="text-xs text-brand-gray-4">— Pan India</span>
            </div>
            <span className="bg-brand-yellow-light text-amber-600 text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Master
            </span>
          </div>
        ) : (
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-brand-green" />
              <span className="text-sm font-semibold text-brand-black">Regional Settings:</span>
              <span className="text-sm font-bold text-brand-green">{currentRegion?.name}</span>
            </div>
            <span className="bg-brand-green-light text-brand-green-dark text-[10px] font-semibold px-2 py-0.5 rounded-full uppercase tracking-wide">
              Regional View
            </span>
          </div>
        )}

        <div className="flex items-center gap-2.5">
          {selectedMonth && (
            <span className="text-xs text-brand-gray-4 font-medium bg-brand-gray px-2.5 py-1 rounded-full">
              {selectedMonth.label}
            </span>
          )}
          {!isMaster && currentRegion && (
            <div className="flex items-center gap-2">
              <FileText size={13} className="text-brand-gray-4" />
              <span className="text-xs text-brand-gray-4">Template:</span>
              <div className="relative">
                <select
                  value={currentRegion.templateId}
                  onChange={e => updateRegionTemplate(currentRegion.id, e.target.value)}
                  className="text-xs font-semibold text-brand-black bg-white border border-brand-gray-2 rounded-lg pl-2.5 pr-6 py-1.5 appearance-none cursor-pointer hover:border-brand-gray-3 outline-none"
                >
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
                <ChevronDown size={11} className="absolute right-2 top-1/2 -translate-y-1/2 text-brand-gray-4 pointer-events-none" />
              </div>
            </div>
          )}
          <button
            onClick={() => setShowPreview(true)}
            className="flex items-center gap-1.5 text-xs text-brand-gray-5 hover:text-brand-black border border-brand-gray-2 hover:border-brand-gray-3 px-3 py-1.5 rounded-lg transition-all"
          >
            <Eye size={12} />
            Preview
          </button>
          {isMaster && (
            <button
              onClick={() => setShowTemplateModal(true)}
              className="flex items-center gap-1.5 text-xs text-brand-gray-5 hover:text-brand-black border border-brand-gray-2 hover:border-brand-gray-3 px-3 py-1.5 rounded-lg transition-all"
            >
              <LayoutTemplate size={12} />
              Templates
              {templates.length > 0 && (
                <span className="bg-brand-gray-2 text-brand-gray-5 text-[9px] font-bold px-1.5 py-0.5 rounded-full ml-0.5">
                  {templates.length}
                </span>
              )}
            </button>
          )}
          {isMaster && !isLocked && (
            <button
              onClick={() => setShowScrapConfirm(true)}
              className="flex items-center gap-1.5 text-xs text-red-500 hover:text-red-600 border border-red-200 hover:border-red-300 hover:bg-red-50 px-3 py-1.5 rounded-lg transition-all"
            >
              <Trash2 size={12} />
              Scrap Changes
            </button>
          )}
          {isMaster && !isLocked && (
            <button
              onClick={() => setShowAddSection(true)}
              className="flex items-center gap-2 bg-brand-black text-white text-xs font-semibold px-3.5 py-2 rounded-lg hover:bg-brand-black/80 transition-all"
            >
              <Plus size={13} />
              Add Section
            </button>
          )}
          {isMaster && !isLocked && (
            <button
              onClick={() => setShowSubmitConfirm(true)}
              className="flex items-center gap-2 bg-brand-green text-white text-xs font-semibold px-3.5 py-2 rounded-lg hover:bg-brand-green-dark transition-all"
            >
              <Send size={12} />
              Submit
              {deltas.length > 0 && (
                <span className="bg-white/20 text-white text-[9px] font-bold px-1.5 py-0.5 rounded-full">
                  {deltas.length}
                </span>
              )}
            </button>
          )}
          {isLocked && (
            <span className="flex items-center gap-1.5 text-xs font-semibold text-amber-600 bg-brand-yellow-light px-3 py-1.5 rounded-lg border border-brand-yellow/30">
              Pending Approval
            </span>
          )}
        </div>
      </div>

      <div className="p-6 max-w-4xl mx-auto">
        {isLocked && (
          <div className="mb-4 bg-brand-yellow-light border border-brand-yellow/30 rounded-xl p-4 flex items-start gap-3">
            <Send size={15} className="text-amber-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-amber-700">Scheme Submitted for Approval</p>
              <p className="text-[11px] text-amber-600/80 mt-0.5">
                The scheme has been sent to Himanshu (MD) for review. Editing is locked until a decision is made.
              </p>
            </div>
          </div>
        )}

        {approvalState.status === 'rejected' && approvalState.rejectionComment && (
          <div className="mb-4 bg-red-50 border border-red-200 rounded-xl p-4 flex items-start gap-3">
            <X size={15} className="text-red-500 flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-red-700">Scheme Rejected — Revision Required</p>
              <p className="text-[11px] text-red-600 mt-1 leading-relaxed">
                <strong>Reason:</strong> {approvalState.rejectionComment}
              </p>
            </div>
          </div>
        )}

        {!isMaster && (
          <div className="mb-4 bg-brand-green-light border border-brand-green/20 rounded-xl p-4 flex items-start gap-3">
            <Eye size={15} className="text-brand-green flex-shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-semibold text-brand-green-dark">Filtered Regional View — {currentRegion?.name}</p>
              <p className="text-[11px] text-brand-green-dark/70 mt-0.5">
                Showing {visibleBlocks.length} of {blocks.length} blocks applicable to this region.
                Edit values below to create regional overrides (highlighted in orange).
              </p>
            </div>
          </div>
        )}

        {visibleBlocks.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-center">
            <div className="w-14 h-14 rounded-full bg-brand-gray flex items-center justify-center mb-4">
              <LayoutTemplate size={22} className="text-brand-gray-4" />
            </div>
            <p className="text-sm font-semibold text-brand-gray-5 mb-1">No blocks visible for this region</p>
            <p className="text-xs text-brand-gray-4">
              {isMaster ? 'Click "+ Add Section" to begin building your scheme.' : 'No blocks are assigned to this region yet.'}
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {visibleBlocks.map(block => renderBlock(block))}
          </div>
        )}

        {isMaster && visibleBlocks.length > 0 && !isLocked && (
          <div className="mt-6">
            <button
              onClick={() => setShowAddSection(true)}
              className="w-full border-2 border-dashed border-brand-gray-3 rounded-xl py-4 flex items-center justify-center gap-2 text-sm text-brand-gray-4 hover:text-brand-black hover:border-brand-gray-4 hover:bg-white/50 transition-all"
            >
              <Plus size={16} />
              Add New Section Block
            </button>
          </div>
        )}
      </div>

      {showAddSection && (
        <AddSectionModal
          onSelect={handleAddBlock}
          onClose={() => setShowAddSection(false)}
        />
      )}
      {showTemplateModal && <TemplateModal onClose={() => setShowTemplateModal(false)} />}
      {showPreview && <PreviewModal onClose={() => setShowPreview(false)} />}
      {showScrapConfirm && (
        <ScrapConfirmModal
          onConfirm={handleScrap}
          onCancel={() => setShowScrapConfirm(false)}
        />
      )}
      {showSubmitConfirm && (
        <SubmitConfirmModal
          deltaCount={deltas.length}
          submitterName={currentUser?.name ?? 'Maker'}
          onConfirm={handleSubmit}
          onCancel={() => setShowSubmitConfirm(false)}
        />
      )}
    </div>
  );
}
