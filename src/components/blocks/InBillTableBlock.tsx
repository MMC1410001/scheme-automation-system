import { useRef, useState } from 'react';
import { ArrowDown, ArrowUp, Check, ChevronDown, Pencil, Plus, Search, Trash2, X } from 'lucide-react';
import { Block, PercentPeriod, TableRow } from '../../types';
import { useScheme } from '../../context/SchemeContext';
import { CATEGORY_OPTIONS, CATEGORY_PRODUCTS, SUBTYPE_OPTIONS, DEFAULT_PERCENT_PERIODS } from '../../data/inBillMaster';
import BlockWrapper from './BlockWrapper';
import RegionDropdown from './RegionDropdown';
import SearchDropdown from '../ui/SearchDropdown';

interface Props {
  block: Block;
  isMaster: boolean;
  regionId: string;
}

// ---- Subtype pill selector ----
function SubtypePills({ value, onChange, disabled }: { value: string; onChange: (v: string) => void; disabled?: boolean }) {
  return (
    <div className="flex flex-wrap gap-1">
      {SUBTYPE_OPTIONS.map(opt => {
        const selected = value === opt || (!value && opt === 'None');
        return (
          <button
            key={opt}
            type="button"
            disabled={disabled}
            onClick={() => !disabled && onChange(opt)}
            className={`px-2.5 py-1 rounded-full text-[10px] font-semibold transition-all border
              ${selected
                ? 'bg-brand-green text-white border-brand-green shadow-sm'
                : disabled
                  ? 'bg-brand-gray/40 text-brand-gray-3 border-brand-gray-2 cursor-not-allowed'
                  : 'bg-white text-brand-gray-4 border-brand-gray-2 hover:border-brand-gray-3 hover:text-brand-black cursor-pointer'
              }`}
          >
            {opt}
          </button>
        );
      })}
    </div>
  );
}

// ---- Multi-product chip selector ----
function ProductSelector({ category, selected, onChange, disabled }: {
  category: string; selected: string[]; onChange: (p: string[]) => void; disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const ref = useRef<HTMLDivElement>(null);

  const available = CATEGORY_PRODUCTS[category] ?? [];
  const filtered = available.filter(p => p.toLowerCase().includes(query.toLowerCase()));

  const toggle = (p: string) =>
    onChange(selected.includes(p) ? selected.filter(x => x !== p) : [...selected, p]);

  return (
    <div ref={ref} className="relative">
      <div className="flex flex-wrap gap-1 min-h-[20px]">
        {selected.map(p => (
          <span key={p} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-medium bg-brand-green-light text-brand-green-dark border border-brand-green/20">
            <span className="max-w-[150px] truncate">{p}</span>
            {!disabled && (
              <button type="button" onClick={() => onChange(selected.filter(x => x !== p))} className="hover:text-red-500 transition-colors">
                <X size={8} />
              </button>
            )}
          </span>
        ))}
        {!disabled && (
          <button
            type="button"
            disabled={!category}
            onClick={() => { if (category) { setOpen(p => !p); setQuery(''); } }}
            title={!category ? 'Select a category first' : 'Add product'}
            className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-full text-[10px] font-medium border transition-all
              ${!category
                ? 'bg-brand-gray/40 border-brand-gray-2 text-brand-gray-3 cursor-not-allowed'
                : 'bg-white border-dashed border-brand-gray-3 text-brand-gray-4 hover:border-brand-green hover:text-brand-green cursor-pointer'
              }`}
          >
            <Plus size={9} /> Add
          </button>
        )}
      </div>
      {open && (
        <div
          ref={ref}
          className="absolute z-50 top-full mt-1.5 left-0 w-64 bg-[#1a1a1a] rounded-2xl shadow-2xl overflow-hidden border border-white/10 animate-slide-up"
          onMouseLeave={() => setOpen(false)}
        >
          <div className="px-3 pt-3 pb-2">
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-2.5 py-1.5">
              <Search size={11} className="text-white/40 flex-shrink-0" />
              <input
                autoFocus
                value={query}
                onChange={e => setQuery(e.target.value)}
                placeholder="Search products..."
                className="flex-1 text-xs outline-none bg-transparent text-white placeholder:text-white/30"
              />
            </div>
          </div>
          <div className="max-h-52 overflow-y-auto px-2 pb-2 space-y-0.5">
            {filtered.length === 0 && <p className="px-3 py-2 text-xs text-white/30 italic">No products</p>}
            {filtered.map(p => {
              const isSel = selected.includes(p);
              return (
                <button key={p} onClick={() => toggle(p)} className={`w-full text-left px-3 py-2 rounded-xl text-xs font-medium transition-all flex items-center gap-2.5
                  ${isSel ? 'bg-brand-green text-white' : 'text-white/70 hover:text-white hover:bg-white/10'}`}>
                  <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${isSel ? 'bg-white' : 'bg-white/30'}`} />
                  <span className="truncate flex-1">{p}</span>
                  {isSel && <Check size={10} className="flex-shrink-0" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

// ---- Percent input cell ----
function PercentInput({ value, onChange, readOnly, overridden }: {
  value: string; onChange: (v: string) => void; readOnly?: boolean; overridden?: boolean;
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
    <input
      value={focused ? numeric : numeric ? `${numeric}%` : ''}
      onChange={e => onChange(e.target.value.replace('%', ''))}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      placeholder="0%"
      className={`w-16 text-sm font-bold rounded px-2 py-1 outline-none text-center transition-all border
        ${overridden
          ? 'border-brand-orange bg-brand-orange-light text-brand-orange'
          : 'border-brand-gray-2 bg-white hover:border-brand-gray-3 text-brand-black focus:border-brand-green/50 focus:ring-1 focus:ring-brand-green/20'
        }`}
    />
  );
}

// ---- Period label header ----
function PeriodHeader({ period, onRename, canEdit }: { period: PercentPeriod; onRename: (l: string) => void; canEdit: boolean }) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState(period.label);

  const save = () => {
    if (draft.trim()) onRename(draft.trim()); else setDraft(period.label);
    setEditing(false);
  };

  if (editing) {
    return (
      <input
        autoFocus value={draft}
        onChange={e => setDraft(e.target.value)}
        onBlur={save}
        onKeyDown={e => { if (e.key === 'Enter') save(); if (e.key === 'Escape') { setDraft(period.label); setEditing(false); } }}
        className="w-16 text-[10px] font-bold text-center bg-brand-gray border border-brand-green/40 rounded px-1 py-0.5 outline-none"
      />
    );
  }

  return (
    <button
      onClick={() => canEdit && setEditing(true)}
      className={`flex items-center gap-1 group/ph ${canEdit ? 'cursor-pointer hover:text-brand-black' : 'cursor-default'} text-brand-gray-4`}
    >
      <span className="text-[10px] font-bold uppercase tracking-wider">{period.label}</span>
      {canEdit && <Pencil size={8} className="opacity-0 group-hover/ph:opacity-100 transition-opacity" />}
    </button>
  );
}

// ---- Category header cell (editable in master) ----
function CategoryCell({ category, onChange, isMaster, onAddRow, rowSpan }: {
  category: string; onChange: (cat: string) => void;
  isMaster: boolean; onAddRow: () => void; rowSpan: number;
}) {
  const options = CATEGORY_OPTIONS.map(c => ({ id: c, label: c }));

  return (
    <td
      rowSpan={rowSpan}
      className="py-3 px-3 align-top border-b border-brand-gray-2/60 bg-[#fafafa] w-48"
      style={{ verticalAlign: 'top' }}
    >
      <div className="flex flex-col gap-2">
        {isMaster ? (
          <SearchDropdown
            options={options}
            value={category}
            onChange={id => onChange(id)}
            placeholder="Select category..."
          />
        ) : (
          <span className="text-xs font-semibold text-brand-black leading-snug">{category || '—'}</span>
        )}
        {isMaster && (
          <button
            onClick={onAddRow}
            className="flex items-center gap-1 text-[10px] text-brand-green hover:text-brand-green-dark font-semibold transition-colors mt-0.5 group/add"
          >
            <span className="w-4 h-4 rounded-full border border-dashed border-brand-green group-hover/add:bg-brand-green group-hover/add:border-brand-green group-hover/add:text-white transition-all flex items-center justify-center">
              <Plus size={9} />
            </span>
            Add Row
          </button>
        )}
      </div>
    </td>
  );
}

// ---- Main component ----
export default function InBillTableBlock({ block, isMaster, regionId }: Props) {
  const { updateBlock, deleteTableRow, updateRowApplicableRegions } = useScheme();

  const periods: PercentPeriod[] = block.percentPeriods ?? DEFAULT_PERCENT_PERIODS;
  const rows: TableRow[] = block.rows ?? [];

  const [editingTitle, setEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(block.tableTitle ?? '');

  const isReadOnly = !isMaster && regionId === 'master';

  // Filter rows visible for this region
  const visibleRows = rows.filter(row =>
    isMaster || row.applicableRegions.length === 0 || row.applicableRegions.includes(regionId)
  );

  // Group visible rows by category (ordered by first appearance)
  type Group = { category: string; rows: TableRow[] };
  const groups: Group[] = [];
  const groupIndex: Record<string, number> = {};
  for (const row of visibleRows) {
    const cat = row.cells['col-cat'] ?? '';
    if (groupIndex[cat] === undefined) {
      groupIndex[cat] = groups.length;
      groups.push({ category: cat, rows: [] });
    }
    groups[groupIndex[cat]].rows.push(row);
  }

  // ---- Helpers ----

  const getCell = (rowId: string, colId: string): string => {
    const row = rows.find(r => r.id === rowId);
    if (!row) return '';
    if (!isMaster && regionId !== 'master') {
      return row.regionalOverrides[regionId]?.[colId] ?? row.cells[colId] ?? '';
    }
    return row.cells[colId] ?? '';
  };

  const isOverridden = (rowId: string, colId: string): boolean => {
    if (isMaster || regionId === 'master') return false;
    const row = rows.find(r => r.id === rowId);
    return row?.regionalOverrides[regionId]?.[colId] !== undefined;
  };

  const setCell = (rowId: string, colId: string, val: string) => {
    const updated = rows.map(row => {
      if (row.id !== rowId) return row;
      if (!isMaster && regionId !== 'master') {
        return { ...row, regionalOverrides: { ...row.regionalOverrides, [regionId]: { ...(row.regionalOverrides[regionId] ?? {}), [colId]: val } } };
      }
      return { ...row, cells: { ...row.cells, [colId]: val } };
    });
    updateBlock(block.id, { rows: updated });
  };

  const parseProducts = (rowId: string): string[] => {
    const raw = getCell(rowId, 'col-prod');
    try { return JSON.parse(raw); } catch { return raw ? [raw] : []; }
  };

  const setProducts = (rowId: string, products: string[]) =>
    setCell(rowId, 'col-prod', JSON.stringify(products));

  // When category changes on a group, update ALL rows in that group
  const changeCategoryForGroup = (oldCat: string, newCat: string) => {
    const updated = rows.map(row =>
      row.cells['col-cat'] === oldCat ? { ...row, cells: { ...row.cells, 'col-cat': newCat } } : row
    );
    updateBlock(block.id, { rows: updated });
  };

  // Add a new row under a given category (inserted right after the last row of that group)
  const addRowUnderCategory = (cat: string) => {
    const newRow: TableRow = {
      id: `ib-${Date.now()}`,
      cells: { 'col-cat': cat, 'col-subtype': 'None', 'col-prod': '[]', 'col-pct1': '', 'col-pct2': '', 'col-pct3': '' },
      applicableRegions: [],
      regionalOverrides: {},
    };
    // Insert after the last row of this category group
    const lastIdx = rows.reduce((acc, r, i) => r.cells['col-cat'] === cat ? i : acc, -1);
    const updated = [...rows];
    updated.splice(lastIdx + 1, 0, newRow);
    updateBlock(block.id, { rows: updated });
  };

  // Add a brand-new category group at the bottom
  const addCategoryGroup = () => {
    const newRow: TableRow = {
      id: `ib-${Date.now()}`,
      cells: { 'col-cat': '', 'col-subtype': 'None', 'col-prod': '[]', 'col-pct1': '', 'col-pct2': '', 'col-pct3': '' },
      applicableRegions: [],
      regionalOverrides: {},
    };
    updateBlock(block.id, { rows: [...rows, newRow] });
  };

  // Reorder a row within its category group
  const moveRow = (rowId: string, direction: 'up' | 'down') => {
    const cat = rows.find(r => r.id === rowId)?.cells['col-cat'] ?? '';
    const groupRows = rows.filter(r => r.cells['col-cat'] === cat);
    const localIdx = groupRows.findIndex(r => r.id === rowId);
    const targetLocalIdx = direction === 'up' ? localIdx - 1 : localIdx + 1;
    if (targetLocalIdx < 0 || targetLocalIdx >= groupRows.length) return;

    // Swap in the full rows array by finding actual indices
    const globalIdx = rows.findIndex(r => r.id === rowId);
    const targetId = groupRows[targetLocalIdx].id;
    const targetGlobalIdx = rows.findIndex(r => r.id === targetId);

    const updated = [...rows];
    [updated[globalIdx], updated[targetGlobalIdx]] = [updated[targetGlobalIdx], updated[globalIdx]];
    updateBlock(block.id, { rows: updated });
  };

  const renamePeriod = (periodId: string, label: string) =>
    updateBlock(block.id, { percentPeriods: periods.map(p => p.id === periodId ? { ...p, label } : p) });

  const addPeriod = () => {
    const n = periods.length + 1;
    updateBlock(block.id, { percentPeriods: [...periods, { id: `col-pct${n}-${Date.now()}`, label: `Period ${n}` }] });
  };

  const removePeriod = (periodId: string) => {
    if (periods.length <= 1) return;
    updateBlock(block.id, { percentPeriods: periods.filter(p => p.id !== periodId) });
  };

  const saveTitle = () => {
    if (titleDraft.trim()) updateBlock(block.id, { tableTitle: titleDraft.trim() });
    else setTitleDraft(block.tableTitle ?? '');
    setEditingTitle(false);
  };

  const totalCols = 2 + periods.length + (isMaster ? 2 : 1); // category + (subtype+product) + periods + applicability + [delete+reorder]

  return (
    <BlockWrapper block={block} isMaster={isMaster}>
      {/* Title */}
      {isMaster && (
        <div className="mb-3">
          {editingTitle ? (
            <input
              autoFocus value={titleDraft}
              onChange={e => setTitleDraft(e.target.value)}
              onBlur={saveTitle}
              onKeyDown={e => { if (e.key === 'Enter') saveTitle(); if (e.key === 'Escape') { setTitleDraft(block.tableTitle ?? ''); setEditingTitle(false); } }}
              className="text-sm font-semibold text-brand-black bg-brand-gray rounded px-2 py-1 outline-none border border-brand-green/40 max-w-xs"
            />
          ) : (
            <button onClick={() => { setTitleDraft(block.tableTitle ?? ''); setEditingTitle(true); }}
              className="flex items-center gap-1.5 text-sm font-semibold text-brand-black hover:text-brand-gray-5 transition-colors group/title">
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
              <th className="text-left py-2.5 px-4 text-[10px] font-bold text-brand-gray-4 uppercase tracking-wider w-48">
                Category
              </th>
              <th className="text-left py-2.5 px-4 text-[10px] font-bold text-brand-gray-4 uppercase tracking-wider">
                Subtype &amp; Products
              </th>
              {periods.map(period => (
                <th key={period.id} className="py-2.5 px-3 text-center w-24">
                  <div className="flex items-center justify-center gap-1 group/col">
                    <PeriodHeader period={period} onRename={l => renamePeriod(period.id, l)} canEdit={isMaster} />
                    {isMaster && periods.length > 1 && (
                      <button onClick={() => removePeriod(period.id)}
                        className="opacity-0 group-hover/col:opacity-100 text-brand-gray-3 hover:text-red-400 transition-all">
                        <X size={8} />
                      </button>
                    )}
                  </div>
                </th>
              ))}
              {isMaster && (
                <th className="py-2.5 px-2 w-8">
                  <button onClick={addPeriod} title="Add period"
                    className="flex items-center justify-center w-5 h-5 rounded-full border border-dashed border-brand-gray-3 text-brand-gray-3 hover:border-brand-green hover:text-brand-green transition-all">
                    <Plus size={9} />
                  </button>
                </th>
              )}
              <th className="text-left py-2.5 px-4 text-[10px] font-bold text-brand-gray-4 uppercase tracking-wider w-36">
                Applicability
              </th>
              {isMaster && <th className="w-16" />}
            </tr>
          </thead>
          <tbody>
            {groups.length === 0 && (
              <tr>
                <td colSpan={totalCols} className="py-10 text-center text-xs text-brand-gray-3 italic">
                  No rows yet — click "Add Category" below to get started.
                </td>
              </tr>
            )}
            {groups.map(group => {
              return group.rows.map((row, rowIdxInGroup) => {
                const isFirstInGroup = rowIdxInGroup === 0;
                const cat = group.category;
                const subtype = getCell(row.id, 'col-subtype') || 'None';
                const products = parseProducts(row.id);
                const subtypeDisplay = subtype !== 'None' ? subtype : null;

                return (
                  <tr
                    key={row.id}
                    className={`border-b border-brand-gray-2/60 last:border-0 group/row hover:bg-brand-gray/10 transition-colors align-top
                      ${isFirstInGroup ? 'border-t-2 border-t-brand-gray-2' : ''}`}
                  >
                    {/* Category cell — rowSpan covers all rows in the group */}
                    {isFirstInGroup && (
                      <CategoryCell
                        category={cat}
                        rowSpan={group.rows.length}
                        isMaster={isMaster}
                        onChange={newCat => changeCategoryForGroup(cat, newCat)}
                        onAddRow={() => addRowUnderCategory(cat)}
                      />
                    )}

                    {/* Subtype + Products */}
                    <td className="py-3 px-3 align-top">
                      {isReadOnly ? (
                        <div className="space-y-1">
                          {subtypeDisplay && (
                            <span className="inline-block text-[10px] font-semibold text-brand-green bg-brand-green-light px-2 py-0.5 rounded-full border border-brand-green/20">
                              {subtypeDisplay}
                            </span>
                          )}
                          <div className="text-xs text-brand-black leading-relaxed">
                            {products.length > 0 ? products.join(', ') : '—'}
                          </div>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <SubtypePills value={subtype} disabled={!isMaster} onChange={v => setCell(row.id, 'col-subtype', v)} />
                          <ProductSelector
                            category={cat}
                            selected={products}
                            disabled={!isMaster}
                            onChange={prods => setProducts(row.id, prods)}
                          />
                        </div>
                      )}
                    </td>

                    {/* Percent columns */}
                    {periods.map(period => {
                      const val = getCell(row.id, period.id);
                      const overridden = isOverridden(row.id, period.id);
                      return (
                        <td key={period.id} className="py-3 px-3 align-middle text-center">
                          <PercentInput
                            value={val}
                            overridden={overridden}
                            readOnly={isReadOnly}
                            onChange={v => setCell(row.id, period.id, v)}
                          />
                        </td>
                      );
                    })}

                    {/* Add-period spacer */}
                    {isMaster && <td className="py-3 px-2 align-middle" />}

                    {/* Applicability */}
                    <td className="py-3 px-3 align-top">
                      {isMaster ? (
                        <RegionDropdown
                          selected={row.applicableRegions}
                          onChange={r => updateRowApplicableRegions(block.id, row.id, r)}
                          compact
                        />
                      ) : (
                        <span className="text-[10px] text-brand-gray-4">
                          {row.applicableRegions.length === 0 ? 'All Regions' : `${row.applicableRegions.length} region(s)`}
                        </span>
                      )}
                    </td>

                    {/* Row actions: reorder + delete */}
                    {isMaster && (
                      <td className="py-3 px-2 align-middle">
                        <div className="flex flex-col items-center gap-0.5 opacity-0 group-hover/row:opacity-100 transition-opacity">
                          <button
                            onClick={() => moveRow(row.id, 'up')}
                            disabled={rowIdxInGroup === 0}
                            className="p-1 rounded hover:bg-brand-gray text-brand-gray-3 hover:text-brand-black transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                            title="Move up"
                          >
                            <ArrowUp size={11} />
                          </button>
                          <button
                            onClick={() => deleteTableRow(block.id, row.id)}
                            className="p-1 rounded hover:bg-red-50 text-brand-gray-3 hover:text-red-500 transition-all"
                            title="Delete row"
                          >
                            <Trash2 size={11} />
                          </button>
                          <button
                            onClick={() => moveRow(row.id, 'down')}
                            disabled={rowIdxInGroup === group.rows.length - 1}
                            className="p-1 rounded hover:bg-brand-gray text-brand-gray-3 hover:text-brand-black transition-all disabled:opacity-20 disabled:cursor-not-allowed"
                            title="Move down"
                          >
                            <ArrowDown size={11} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              });
            })}
          </tbody>
        </table>
      </div>

      {isMaster && (
        <button
          onClick={addCategoryGroup}
          className="mt-3 flex items-center gap-1.5 text-xs text-brand-green hover:text-brand-green-dark font-medium transition-colors"
        >
          <Plus size={13} />
          Add Category
        </button>
      )}
    </BlockWrapper>
  );
}
