import { useState } from 'react';
import { Check, Pencil, Plus, Trash2 } from 'lucide-react';
import { Block } from '../../types';
import { useScheme } from '../../context/SchemeContext';
import { useAuth } from '../../context/AuthContext';
import BlockWrapper from './BlockWrapper';
import RegionDropdown from './RegionDropdown';
import SearchDropdown from '../ui/SearchDropdown';

// ---------- Inline percentage input ----------
function PercentInput({
  value,
  onChange,
  onBlur,
  readOnly,
  overridden,
}: {
  value: string;
  onChange: (v: string) => void;
  onBlur: (v: string) => void;
  readOnly?: boolean;
  overridden?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const numeric = value.replace('%', '').trim();

  if (readOnly) {
    return (
      <span className={`text-sm font-bold ${overridden ? 'text-brand-orange' : 'text-brand-black'}`}>
        {numeric ? `${numeric}%` : '—'}
      </span>
    );
  }

  return (
    <div className="relative flex items-center">
      <input
        value={focused ? numeric : (numeric ? `${numeric}%` : '')}
        onChange={e => onChange(e.target.value.replace('%', ''))}
        onFocus={() => setFocused(true)}
        onBlur={e => { setFocused(false); onBlur(e.target.value.replace('%', '')); }}
        readOnly={readOnly}
        placeholder="0%"
        className={`w-16 text-sm font-bold rounded px-2 py-1 outline-none text-center transition-all border
          ${overridden
            ? 'border-brand-orange bg-brand-orange-light text-brand-orange'
            : 'border-brand-gray-2 bg-white hover:border-brand-gray-3 text-brand-black focus:border-brand-green/50 focus:ring-1 focus:ring-brand-green/20'
          }`}
      />
    </div>
  );
}

// ---------- Main component ----------
export default function DataTableBlock({ block, isMaster, regionId }: DataTableBlockProps) {
  const { updateRowApplicableRegions, addTableRow, deleteTableRow, updateBlock } = useScheme();
  const { currentUser: _currentUser } = useAuth();
  const [editingTitleId, setEditingTitleId] = useState(false);
  const [titleDraft, setTitleDraft] = useState(block.tableTitle ?? '');

  if (!block.columns || !block.rows) return null;

  const blockHasSpecificRegions = block.applicableRegions.length > 0;
  const showRowRegions = isMaster && !blockHasSpecificRegions;

  const visibleRows = block.rows.filter(row => {
    if (isMaster) return true;
    if (row.applicableRegions.length === 0) return true;
    return row.applicableRegions.includes(regionId);
  });

  const saveTitle = () => {
    if (titleDraft.trim()) updateBlock(block.id, { tableTitle: titleDraft.trim() });
    else setTitleDraft(block.tableTitle ?? '');
    setEditingTitleId(false);
  };

  const getValueCol = (rowId: string, colId: string): string => {
    const row = block.rows!.find(r => r.id === rowId);
    if (!row) return '';
    if (!isMaster && regionId !== 'master') {
      return row.regionalOverrides[regionId]?.[colId] ?? row.cells[colId] ?? '';
    }
    return row.cells[colId] ?? '';
  };

  const isOverridden = (rowId: string, colId: string): boolean => {
    if (isMaster || regionId === 'master') return false;
    const row = block.rows!.find(r => r.id === rowId);
    return !!(row?.regionalOverrides[regionId]?.[colId] !== undefined);
  };

  const getOverrideCount = (rowId: string): number => {
    if (!isMaster) return 0;
    const row = block.rows!.find(r => r.id === rowId);
    if (!row) return 0;
    return Object.keys(row.regionalOverrides).filter(rid =>
      Object.keys(row.regionalOverrides[rid]).length > 0
    ).length;
  };

  const setColValue = (rowId: string, colId: string, newVal: string, oldVal: string) => {
    if (newVal === oldVal) return;
    const updatedRows = block.rows!.map(row => {
      if (row.id !== rowId) return row;
      if (!isMaster && regionId !== 'master') {
        return {
          ...row,
          regionalOverrides: {
            ...row.regionalOverrides,
            [regionId]: { ...(row.regionalOverrides[regionId] ?? {}), [colId]: newVal },
          },
        };
      }
      return { ...row, cells: { ...row.cells, [colId]: newVal } };
    });
    updateBlock(block.id, { rows: updatedRows });
  };

  const colCount = block.columns.length + (showRowRegions ? 1 : 0) + (isMaster ? 1 : 0);

  return (
    <BlockWrapper block={block} isMaster={isMaster}>
      {isMaster && (
        <div className="mb-3 flex items-center gap-3 flex-wrap">
          {editingTitleId ? (
            <input
              autoFocus
              value={titleDraft}
              onChange={e => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={e => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') { setTitleDraft(block.tableTitle ?? ''); setEditingTitleId(false); } }}
              className="text-sm font-semibold text-brand-black bg-brand-gray rounded px-2 py-1 outline-none border border-brand-green/40 max-w-xs"
            />
          ) : (
            <button
              onClick={() => { setTitleDraft(block.tableTitle ?? ''); setEditingTitleId(true); }}
              className="flex items-center gap-1.5 text-sm font-semibold text-brand-black hover:text-brand-gray-5 transition-colors group/title"
            >
              {block.tableTitle || 'Untitled Table'}
              <Pencil size={10} className="text-brand-gray-4 opacity-0 group-hover/title:opacity-100 transition-opacity" />
            </button>
          )}
        </div>
      )}

      <div className="overflow-x-auto rounded-xl border border-brand-gray-2">
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="bg-[#f5f5f3] border-b border-brand-gray-2">
              {block.columns.map(col => (
                <th key={col.id} className="text-left py-2.5 px-4 text-[10px] font-bold text-brand-gray-4 uppercase tracking-wider whitespace-nowrap" style={{ width: col.width }}>
                  {col.label}
                </th>
              ))}
              {showRowRegions && (
                <th className="text-left py-2.5 px-4 text-[10px] font-bold text-brand-gray-4 uppercase tracking-wider w-36">Regions</th>
              )}
              {isMaster && <th className="w-12" />}
            </tr>
          </thead>
          <tbody>
            {visibleRows.map((row) => {
              const overrideCount = getOverrideCount(row.id);

              return (
                <tr key={row.id} className="border-b border-brand-gray-2/60 last:border-0 group/row hover:bg-brand-gray/10 transition-colors">
                  {block.columns!.map(col => {
                    const val = getValueCol(row.id, col.id);
                    const overridden = isOverridden(row.id, col.id);
                    let savedVal = val;
                    const isDropdown = col.type === 'dropdown' && col.dropdownOptions;
                    const isReadOnly = !isMaster && regionId === 'master';

                    if (isDropdown) {
                      const dropdownOpts = (col.dropdownOptions ?? []).map(o => ({ id: o, label: o }));
                      return (
                        <td key={col.id} className="py-2.5 px-3 align-top">
                          {isReadOnly ? (
                            <span className={`text-sm font-medium ${overridden ? 'text-brand-orange' : 'text-brand-black'}`}>
                              {val || '—'}
                            </span>
                          ) : (
                            <SearchDropdown
                              options={dropdownOpts}
                              value={val}
                              onChange={(id) => setColValue(row.id, col.id, id, val)}
                              placeholder="Select category..."
                            />
                          )}
                        </td>
                      );
                    }

                    return (
                      <td key={col.id} className="py-2.5 px-4 align-top">
                        <PercentInput
                          value={val}
                          overridden={overridden}
                          readOnly={isReadOnly}
                          onChange={() => { savedVal = val; }}
                          onBlur={v => setColValue(row.id, col.id, v, savedVal)}
                        />
                      </td>
                    );
                  })}

                  {/* Row regions */}
                  {showRowRegions && (
                    <td className="py-2.5 px-4 align-top">
                      <div className="flex flex-wrap items-center gap-1">
                        <RegionDropdown
                          selected={row.applicableRegions}
                          onChange={r => updateRowApplicableRegions(block.id, row.id, r)}
                          compact
                        />
                        {overrideCount > 0 && (
                          <span className="text-[9px] bg-brand-orange-light text-brand-orange border border-brand-orange/20 px-1.5 py-0.5 rounded-full font-semibold">
                            {overrideCount}
                          </span>
                        )}
                      </div>
                    </td>
                  )}

                  {/* Delete */}
                  {isMaster && (
                    <td className="py-2.5 px-2 align-top">
                      <button
                        onClick={() => deleteTableRow(block.id, row.id)}
                        className="p-1.5 rounded hover:bg-red-50 text-brand-gray-3 hover:text-red-500 transition-all opacity-0 group-hover/row:opacity-100"
                      >
                        <Trash2 size={12} />
                      </button>
                    </td>
                  )}
                </tr>
              );
            })}

            {visibleRows.length === 0 && (
              <tr>
                <td colSpan={colCount} className="py-10 text-center text-xs text-brand-gray-3 italic">
                  No rows yet — click "Add Row" below to get started.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {isMaster && (
        <button
          onClick={() => addTableRow(block.id)}
          className="mt-3 flex items-center gap-1.5 text-xs text-brand-green hover:text-brand-green-dark font-medium transition-colors"
        >
          <Plus size={13} />
          Add Row
        </button>
      )}
    </BlockWrapper>
  );
}
