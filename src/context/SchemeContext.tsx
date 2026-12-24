import React, { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import {
  AppState, AppView, ApprovalState, Block, BlockType, DeltaEntry,
  MonthScheme, Region, RegionGroup, SchemeStatus, TableRow, Template, Toast, Zone,
} from '../types';
import {
  DEFAULT_BLOCKS, DEFAULT_MONTH_SCHEMES, DEFAULT_REGIONS, DEFAULT_TEMPLATES, DEFAULT_ZONES,
} from '../data/mockData';
import { supabase } from '../lib/supabase';

const LS_KEYS = {
  templates: 'schemeGen_pdfTemplates',
  deltaLog: 'schemeGen_deltaLog',
  approvalState: 'schemeGen_approvalState',
  zones: 'schemeGen_zones',
  regions: 'schemeGen_regions',
  blocks: 'schemeGen_blocks',
  monthSchemes: 'schemeGen_monthSchemes',
  regionGroups: 'schemeGen_regionGroups',
};

function lsGet<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (raw === null) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function lsSet(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {}
}

interface SchemeContextValue extends AppState {
  setActiveView: (view: AppView) => void;
  setSelectedMonth: (month: MonthScheme | null) => void;
  setSelectedRegionId: (id: string) => void;
  addRegion: (name: string, type: 'region' | 'depot', parentRegionId?: string) => void;
  addBlock: (type: BlockType, columns?: { label: string }[]) => void;
  updateBlock: (blockId: string, updates: Partial<Block>) => void;
  deleteBlock: (blockId: string) => void;
  moveBlock: (blockId: string, direction: 'up' | 'down') => void;
  duplicateBlock: (blockId: string) => void;
  reorderBlocks: (newOrder: Block[]) => void;
  updateCellValue: (blockId: string, rowId: string, colId: string, value: string, regionId: string | null, userName?: string, oldValue?: string) => void;
  updateBlockContent: (blockId: string, content: string, oldContent: string, userName?: string) => void;
  updateRowApplicableRegions: (blockId: string, rowId: string, regions: string[]) => void;
  updateBlockApplicableRegions: (blockId: string, regions: string[]) => void;
  addTableRow: (blockId: string) => void;
  deleteTableRow: (blockId: string, rowId: string) => void;
  addTemplate: (tpl: Omit<Template, 'id'>) => Promise<void>;
  updateTemplate: (id: string, updates: Partial<Template>) => Promise<void>;
  deleteTemplate: (id: string) => Promise<void>;
  updateRegionTemplate: (regionId: string, templateId: string) => void;
  addMonthScheme: () => void;
  updateMonthSchemeStatus: (id: string, status: SchemeStatus, finalizedDate?: string) => void;
  setApprovalState: (state: ApprovalState) => void;
  submitForApproval: (userName: string) => void;
  recallSubmission: () => void;
  approveScheme: (approverName: string) => void;
  rejectScheme: (comment: string) => void;
  refreshApprovalState: (monthSchemeId: string) => Promise<void>;
  clearDeltas: () => void;
  resetToBase: () => void;
  addRegionGroup: (name: string, regionIds: string[]) => void;
  removeRegionGroup: (groupId: string) => void;
  toasts: Toast[];
  addToast: (message: string, type?: Toast['type']) => void;
  removeToast: (id: string) => void;
}

const SchemeContext = createContext<SchemeContextValue | null>(null);

function buildApprovalStateFromRow(row: Record<string, unknown> | null | undefined): ApprovalState {
  if (!row) return { status: 'idle' };
  const status = (row.approval_status as string) ?? 'idle';
  if (status === 'idle') return { status: 'idle' };
  return {
    status: status as ApprovalState['status'],
    submittedAt: row.approval_submitted_at as string | undefined,
    submittedBy: row.approval_submitted_by as string | undefined,
    approvedAt: row.approval_approved_at as string | undefined,
    approvedBy: row.approval_approved_by as string | undefined,
    rejectionComment: row.approval_rejection_comment as string | undefined,
  };
}

export function SchemeProvider({ children }: { children: React.ReactNode }) {
  const [activeView, setActiveViewState] = useState<AppView>('dashboard');
  const [selectedMonth, setSelectedMonthState] = useState<MonthScheme | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('master');
  const [zones] = useState<Zone[]>(DEFAULT_ZONES);
  const [regions, setRegions] = useState<Region[]>(() => {
    const stored = lsGet<Region[]>(LS_KEYS.regions, DEFAULT_REGIONS);
    // If stored data lacks zoneId (old format), reset to defaults
    const hasZoneIds = stored.some(r => r.zoneId);
    return hasZoneIds ? stored : DEFAULT_REGIONS;
  });
  const [blocks, setBlocks] = useState<Block[]>(() => {
    const BLOCKS_VERSION = '2';
    const storedVersion = localStorage.getItem('schemeGen_blocksVersion');
    const stored = lsGet<Block[]>(LS_KEYS.blocks, DEFAULT_BLOCKS);
    const newInBill = DEFAULT_BLOCKS.find(b => b.id === 'blk-inbill')!;
    if (storedVersion !== BLOCKS_VERSION) {
      // Force-replace blk-inbill with the current seed (picks up multi-row category format)
      localStorage.setItem('schemeGen_blocksVersion', BLOCKS_VERSION);
      return stored.map(b => b.id === 'blk-inbill' ? newInBill : b);
    }
    // Even if version matches, guard against old single-column format without preset
    return stored.map(b => (b.id === 'blk-inbill' && b.preset !== 'inbill') ? newInBill : b);
  });
  const [templates, setTemplates] = useState<Template[]>(() => lsGet(LS_KEYS.templates, DEFAULT_TEMPLATES));
  const [deltas, setDeltas] = useState<DeltaEntry[]>(() => lsGet(LS_KEYS.deltaLog, []));
  const [approvalState, setApprovalStateInternal] = useState<ApprovalState>(() =>
    lsGet(LS_KEYS.approvalState, { status: 'idle' as const })
  );
  const [monthSchemes, setMonthSchemes] = useState<MonthScheme[]>(() =>
    lsGet(LS_KEYS.monthSchemes, DEFAULT_MONTH_SCHEMES)
  );
  const [regionGroups, setRegionGroups] = useState<RegionGroup[]>(() =>
    lsGet(LS_KEYS.regionGroups, [])
  );
  const [toasts, setToasts] = useState<Toast[]>([]);
  const toastTimers = useRef<Record<string, ReturnType<typeof setTimeout>>>({});

  useEffect(() => { lsSet(LS_KEYS.zones, zones); }, [zones]);
  useEffect(() => { lsSet(LS_KEYS.regions, regions); }, [regions]);
  useEffect(() => { lsSet(LS_KEYS.blocks, blocks); }, [blocks]);
  useEffect(() => { lsSet(LS_KEYS.templates, templates); }, [templates]);
  useEffect(() => { lsSet(LS_KEYS.deltaLog, deltas); }, [deltas]);
  useEffect(() => { lsSet(LS_KEYS.approvalState, approvalState); }, [approvalState]);
  useEffect(() => { lsSet(LS_KEYS.monthSchemes, monthSchemes); }, [monthSchemes]);
  useEffect(() => { lsSet(LS_KEYS.regionGroups, regionGroups); }, [regionGroups]);

  useEffect(() => {
    supabase.from('scheme_templates').select('*').order('created_at').then(({ data }) => {
      if (data && data.length > 0) {
        const mapped: Template[] = data.map(d => ({
          id: d.id,
          name: d.name,
          description: d.description ?? '',
          isDefault: d.is_default ?? false,
          assignedRegions: d.assigned_regions ?? [],
          mandatorySections: d.mandatory_sections ?? [],
        }));
        setTemplates(mapped);
        lsSet(LS_KEYS.templates, mapped);
      }
    });
  }, []);

  useEffect(() => {
    supabase.from('month_schemes').select('*').order('year').then(({ data }) => {
      if (!data || data.length === 0) return;
      const mapped: MonthScheme[] = data.map(d => ({
        id: d.id,
        label: d.label,
        month: d.month,
        year: d.year,
        status: d.status as SchemeStatus,
        finalizedDate: d.finalized_date ?? undefined,
        deltaLog: Array.isArray(d.delta_log) ? (d.delta_log as DeltaEntry[]) : undefined,
        regionCount: d.region_count ?? undefined,
        depotCount: d.depot_count ?? undefined,
      }));
      setMonthSchemes(mapped);
      lsSet(LS_KEYS.monthSchemes, mapped);

      setSelectedMonthState(prev => {
        if (!prev) return prev;
        const updated = mapped.find(m => m.id === prev.id);
        if (!updated) return prev;
        const approvalStatus = data.find(d => d.id === prev.id);
        const newApprovalState = buildApprovalStateFromRow(approvalStatus);
        setApprovalStateInternal(newApprovalState);
        lsSet(LS_KEYS.approvalState, newApprovalState);
        return updated;
      });
    });
  }, []);

  const addToast = useCallback((message: string, type: Toast['type'] = 'success') => {
    const id = `toast-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev, { id, message, type }]);
    toastTimers.current[id] = setTimeout(() => {
      setToasts(prev => prev.filter(t => t.id !== id));
      delete toastTimers.current[id];
    }, 3500);
  }, []);

  const removeToast = useCallback((id: string) => {
    clearTimeout(toastTimers.current[id]);
    delete toastTimers.current[id];
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const setActiveView = useCallback((view: AppView) => setActiveViewState(view), []);
  const setSelectedMonth = useCallback((month: MonthScheme | null) => setSelectedMonthState(month), []);

  const addRegion = useCallback((name: string, type: 'region' | 'depot' = 'region', parentRegionId?: string) => {
    const id = `reg-${Date.now()}`;
    setRegions(prev => [...prev, { id, name, type, parentRegionId, templateId: 'tpl-basic', isActive: true }]);
    addToast(`${type === 'depot' ? 'Depot' : 'Region'} "${name}" added.`);
  }, [addToast]);

  const addBlock = useCallback((type: BlockType, columns?: { label: string }[]) => {
    const id = `blk-${Date.now()}`;
    const newBlock: Block = { id, type, applicableRegions: [] };
    if (type === 'table') {
      newBlock.tableTitle = 'New Table';
      if (columns && columns.length > 0) {
        newBlock.columns = columns.map((c, i) => ({ id: `col-${Date.now()}-${i}`, label: c.label }));
      } else {
        newBlock.columns = [
          { id: `col-${Date.now()}-1`, label: 'Column 1' },
          { id: `col-${Date.now()}-2`, label: 'Column 2' },
        ];
      }
      newBlock.rows = [{ id: `row-${Date.now()}`, cells: {}, applicableRegions: [], regionalOverrides: {} }];
    } else if (type === 'text' || type === 'note') {
      newBlock.content = '';
    } else if (type === 'image') {
      newBlock.imageCaption = 'Promotional Banner';
    }
    setBlocks(prev => [...prev, newBlock]);
    addToast('Section added.');
  }, [addToast]);

  const updateBlock = useCallback((blockId: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, ...updates } : b));
  }, []);

  const deleteBlock = useCallback((blockId: string) => {
    setBlocks(prev => prev.filter(b => b.id !== blockId));
    addToast('Section deleted.', 'info');
  }, [addToast]);

  const moveBlock = useCallback((blockId: string, direction: 'up' | 'down') => {
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === blockId);
      if (idx === -1) return prev;
      const newIdx = direction === 'up' ? idx - 1 : idx + 1;
      if (newIdx < 0 || newIdx >= prev.length) return prev;
      const arr = [...prev];
      [arr[idx], arr[newIdx]] = [arr[newIdx], arr[idx]];
      return arr;
    });
  }, []);

  const duplicateBlock = useCallback((blockId: string) => {
    setBlocks(prev => {
      const idx = prev.findIndex(b => b.id === blockId);
      if (idx === -1) return prev;
      const original = prev[idx];
      const copy: Block = { ...JSON.parse(JSON.stringify(original)), id: `blk-${Date.now()}` };
      if (copy.rows) {
        copy.rows = copy.rows.map(r => ({ ...r, id: `row-${Date.now()}-${Math.random()}` }));
      }
      const arr = [...prev];
      arr.splice(idx + 1, 0, copy);
      return arr;
    });
    addToast('Section duplicated.');
  }, [addToast]);

  const reorderBlocks = useCallback((newOrder: Block[]) => setBlocks(newOrder), []);

  const updateBlockContent = useCallback((blockId: string, content: string, oldContent: string, userName?: string) => {
    setBlocks(prev => {
      const block = prev.find(b => b.id === blockId);
      if (block && oldContent !== content) {
        const blockLabel = block.type === 'note' ? 'Note' : 'Text';
        const deltaEntry: DeltaEntry = {
          id: `delta-${Date.now()}-${Math.random()}`,
          regionId: 'master',
          regionName: 'Master',
          blockTitle: blockLabel,
          rowLabel: 'Content',
          fieldLabel: 'Text',
          oldValue: oldContent || '(empty)',
          newValue: content || '(empty)',
          timestamp: new Date().toISOString(),
          user: userName ?? 'Unknown',
        };
        setDeltas(d => [deltaEntry, ...d]);
      }
      return prev.map(b => b.id === blockId ? { ...b, content } : b);
    });
  }, []);

  const updateCellValue = useCallback((
    blockId: string, rowId: string, colId: string, value: string, regionId: string | null, userName?: string, oldValue?: string,
  ) => {
    setBlocks(prev => prev.map(block => {
      if (block.id !== blockId || !block.rows) return block;
      const updatedRows = block.rows.map(row => {
        if (row.id !== rowId) return row;
        if (!regionId || regionId === 'master') {
          if (oldValue !== undefined && oldValue !== value) {
            const col = block.columns?.find(c => c.id === colId);
            const deltaEntry: DeltaEntry = {
              id: `delta-${Date.now()}-${Math.random()}`,
              regionId: 'master',
              regionName: 'Master',
              blockTitle: block.tableTitle ?? 'Table',
              rowLabel: row.cells[block.columns?.[0]?.id ?? ''] ?? rowId,
              fieldLabel: col?.label ?? colId,
              oldValue,
              newValue: value,
              timestamp: new Date().toISOString(),
              user: userName ?? 'Unknown',
            };
            setDeltas(d => [deltaEntry, ...d]);
          }
          return { ...row, cells: { ...row.cells, [colId]: value } };
        }
        const regionOverrides = row.regionalOverrides[regionId] || {};
        if (oldValue !== undefined && oldValue !== value) {
          const col = block.columns?.find(c => c.id === colId);
          setRegions(rgs => {
            const region = rgs.find(r => r.id === regionId);
            const deltaEntry: DeltaEntry = {
              id: `delta-${Date.now()}-${Math.random()}`,
              regionId,
              regionName: region?.name ?? regionId,
              blockTitle: block.tableTitle ?? 'Table',
              rowLabel: row.cells[block.columns?.[0]?.id ?? ''] ?? rowId,
              fieldLabel: col?.label ?? colId,
              oldValue,
              newValue: value,
              timestamp: new Date().toISOString(),
              user: userName ?? 'Unknown',
            };
            setDeltas(d => [deltaEntry, ...d]);
            return rgs;
          });
        }
        return {
          ...row,
          regionalOverrides: {
            ...row.regionalOverrides,
            [regionId]: { ...regionOverrides, [colId]: value },
          },
        };
      });
      return { ...block, rows: updatedRows };
    }));
  }, []);

  const updateRowApplicableRegions = useCallback((blockId: string, rowId: string, regionsList: string[]) => {
    setBlocks(prev => prev.map(block => {
      if (block.id !== blockId || !block.rows) return block;
      return {
        ...block,
        rows: block.rows.map(row => row.id === rowId ? { ...row, applicableRegions: regionsList } : row),
      };
    }));
  }, []);

  const updateBlockApplicableRegions = useCallback((blockId: string, regionsList: string[]) => {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, applicableRegions: regionsList } : b));
  }, []);

  const addTableRow = useCallback((blockId: string) => {
    setBlocks(prev => prev.map(block => {
      if (block.id !== blockId || !block.rows) return block;
      const newRow: TableRow = { id: `row-${Date.now()}`, cells: {}, applicableRegions: [], regionalOverrides: {} };
      return { ...block, rows: [...block.rows, newRow] };
    }));
  }, []);

  const deleteTableRow = useCallback((blockId: string, rowId: string) => {
    setBlocks(prev => prev.map(block => {
      if (block.id !== blockId || !block.rows) return block;
      return { ...block, rows: block.rows.filter(r => r.id !== rowId) };
    }));
  }, []);

  const addTemplate = useCallback(async (tpl: Omit<Template, 'id'>) => {
    const { data, error } = await supabase.from('scheme_templates').insert({
      name: tpl.name,
      description: tpl.description,
      is_default: tpl.isDefault,
      assigned_regions: tpl.assignedRegions,
      mandatory_sections: tpl.mandatorySections,
    }).select().maybeSingle();

    if (!error && data) {
      const newTpl: Template = {
        id: data.id,
        name: data.name,
        description: data.description ?? '',
        isDefault: data.is_default ?? false,
        assignedRegions: data.assigned_regions ?? [],
        mandatorySections: data.mandatory_sections ?? [],
      };
      setTemplates(prev => [...prev, newTpl]);
    } else {
      const id = `tpl-${Date.now()}`;
      setTemplates(prev => [...prev, { ...tpl, id }]);
    }
    addToast(`Template "${tpl.name}" created.`);
  }, [addToast]);

  const updateTemplate = useCallback(async (id: string, updates: Partial<Template>) => {
    const dbUpdates: Record<string, unknown> = {};
    if (updates.name !== undefined) dbUpdates.name = updates.name;
    if (updates.description !== undefined) dbUpdates.description = updates.description;
    if (updates.isDefault !== undefined) dbUpdates.is_default = updates.isDefault;
    if (updates.assignedRegions !== undefined) dbUpdates.assigned_regions = updates.assignedRegions;
    if (updates.mandatorySections !== undefined) dbUpdates.mandatory_sections = updates.mandatorySections;
    await supabase.from('scheme_templates').update(dbUpdates).eq('id', id);
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, ...updates } : t));
    addToast('Template saved.');
  }, [addToast]);

  const deleteTemplate = useCallback(async (id: string) => {
    await supabase.from('scheme_templates').delete().eq('id', id);
    setTemplates(prev => prev.filter(t => t.id !== id || t.isDefault));
    addToast('Template deleted.', 'info');
  }, [addToast]);

  const updateRegionTemplate = useCallback((regionId: string, templateId: string) => {
    setRegions(prev => prev.map(r => r.id === regionId ? { ...r, templateId } : r));
    addToast('Template assigned.');
  }, [addToast]);

  const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];

  const addMonthScheme = useCallback(() => {
    const lastScheme = monthSchemes[monthSchemes.length - 1];
    const newMonth = lastScheme ? (lastScheme.month % 12) + 1 : 4;
    const newYear = lastScheme && lastScheme.month === 12 ? lastScheme.year + 1 : (lastScheme?.year ?? 2026);
    const label = `${MONTHS[newMonth - 1]} ${newYear}`;
    const newScheme: MonthScheme = {
      id: `ms-${Date.now()}`,
      label,
      month: newMonth,
      year: newYear,
      status: 'draft',
      regionCount: regions.filter(r => r.type === 'region').length,
      depotCount: regions.filter(r => r.type === 'depot').length,
    };
    setMonthSchemes(prev => [...prev, newScheme]);
    setSelectedMonthState(newScheme);
    setActiveViewState('editor');
    setSelectedRegionId('master');
    setApprovalStateInternal({ status: 'idle' });
    setDeltas([]);
    addToast(`${label} scheme started.`);
  }, [monthSchemes, regions, addToast]);

  const updateMonthSchemeStatus = useCallback((id: string, status: SchemeStatus, finalizedDate?: string) => {
    setMonthSchemes(prev => prev.map(s => s.id === id ? { ...s, status, ...(finalizedDate ? { finalizedDate } : {}) } : s));
    setSelectedMonthState(prev => prev?.id === id ? { ...prev, status, ...(finalizedDate ? { finalizedDate } : {}) } : prev);
  }, []);

  const setApprovalState = useCallback((state: ApprovalState) => {
    setApprovalStateInternal(state);
  }, []);

  const submitForApproval = useCallback((userName: string) => {
    const now = new Date().toISOString();
    const newState: ApprovalState = { status: 'pending', submittedAt: now, submittedBy: userName };
    setApprovalStateInternal(newState);
    setDeltas(currentDeltas => {
      setSelectedMonthState(prev => {
        if (!prev) return prev;
        const updated = { ...prev, status: 'pending_approval' as SchemeStatus, deltaLog: currentDeltas };
        supabase.from('month_schemes').update({
          status: 'pending_approval',
          delta_log: currentDeltas,
          approval_status: 'pending',
          approval_submitted_at: now,
          approval_submitted_by: userName,
          approval_approved_at: null,
          approval_approved_by: '',
          approval_rejection_comment: '',
        }).eq('id', prev.id).then(() => {});
        return updated;
      });
      setMonthSchemes(prev => prev.map(s => {
        if (s.status !== 'draft' && s.status !== 'rejected') return s;
        return { ...s, status: 'pending_approval', deltaLog: currentDeltas };
      }));
      return currentDeltas;
    });
    addToast('Submitted for approval.', 'success');
  }, [addToast]);

  const recallSubmission = useCallback(() => {
    const idleState: ApprovalState = { status: 'idle' };
    setApprovalStateInternal(idleState);
    setSelectedMonthState(prev => {
      if (!prev) return prev;
      supabase.from('month_schemes').update({
        status: 'draft',
        approval_status: 'idle',
        approval_submitted_at: null,
        approval_submitted_by: '',
        approval_approved_at: null,
        approval_approved_by: '',
        approval_rejection_comment: '',
      }).eq('id', prev.id).then(() => {});
      return { ...prev, status: 'draft' as SchemeStatus };
    });
    setMonthSchemes(prev => prev.map(s =>
      s.status === 'pending_approval' ? { ...s, status: 'draft' as SchemeStatus } : s
    ));
    addToast('Submission recalled. You can now resubmit.', 'info');
  }, [addToast]);

  const approveScheme = useCallback((approverName: string) => {
    const now = new Date().toISOString();
    const newState: ApprovalState = {
      status: 'approved',
      submittedAt: approvalState.submittedAt,
      submittedBy: approvalState.submittedBy,
      approvedAt: now,
      approvedBy: approverName,
    };
    setApprovalStateInternal(newState);
    setSelectedMonthState(prev => {
      if (!prev) return prev;
      supabase.from('month_schemes').update({
        status: 'approved',
        approval_status: 'approved',
        approval_approved_at: now,
        approval_approved_by: approverName,
      }).eq('id', prev.id).then(() => {});
      return { ...prev, status: 'approved' };
    });
    setMonthSchemes(prev => prev.map(s => s.status === 'pending_approval' ? { ...s, status: 'approved' } : s));
    addToast('Scheme approved. Finalization is now unlocked.', 'success');
  }, [approvalState, addToast]);

  const rejectScheme = useCallback((comment: string) => {
    const newState: ApprovalState = {
      status: 'rejected',
      submittedAt: approvalState.submittedAt,
      submittedBy: approvalState.submittedBy,
      rejectionComment: comment,
    };
    setApprovalStateInternal(newState);
    setSelectedMonthState(prev => {
      if (!prev) return prev;
      supabase.from('month_schemes').update({
        status: 'rejected',
        approval_status: 'rejected',
        approval_rejection_comment: comment,
      }).eq('id', prev.id).then(() => {});
      return { ...prev, status: 'rejected' };
    });
    setMonthSchemes(prev => prev.map(s => s.status === 'pending_approval' ? { ...s, status: 'rejected' } : s));
    addToast('Scheme rejected. Changes required.', 'error');
  }, [approvalState, addToast]);

  const refreshApprovalState = useCallback(async (monthSchemeId: string) => {
    const { data } = await supabase
      .from('month_schemes')
      .select('*')
      .eq('id', monthSchemeId)
      .maybeSingle();
    if (!data) return;
    const newApproval = buildApprovalStateFromRow(data as Record<string, unknown>);
    setApprovalStateInternal(newApproval);
    lsSet(LS_KEYS.approvalState, newApproval);
    const updatedScheme: MonthScheme = {
      id: data.id,
      label: data.label,
      month: data.month,
      year: data.year,
      status: data.status as SchemeStatus,
      finalizedDate: data.finalized_date ?? undefined,
      deltaLog: Array.isArray(data.delta_log) ? (data.delta_log as DeltaEntry[]) : undefined,
      regionCount: data.region_count ?? undefined,
      depotCount: data.depot_count ?? undefined,
    };
    setSelectedMonthState(updatedScheme);
    setMonthSchemes(prev => prev.map(s => s.id === updatedScheme.id ? updatedScheme : s));
  }, []);

  const clearDeltas = useCallback(() => setDeltas([]), []);

  const resetToBase = useCallback(() => {
    const resetBlocks = JSON.parse(JSON.stringify(DEFAULT_BLOCKS)) as Block[];
    setBlocks(resetBlocks);
    setDeltas([]);
    setApprovalStateInternal({ status: 'idle' });
    setSelectedMonthState(prev => prev ? { ...prev, status: 'draft', deltaLog: undefined } : prev);
    setMonthSchemes(prev => prev.map(s =>
      (s.status === 'draft' || s.status === 'pending_approval' || s.status === 'rejected')
        ? { ...s, status: 'draft', deltaLog: undefined }
        : s
    ));
    addToast('Scheme reset to base. All changes discarded.', 'info');
  }, [addToast]);

  const addRegionGroup = useCallback((name: string, regionIds: string[]) => {
    const id = `grp-${Date.now()}`;
    setRegionGroups(prev => [...prev, { id, name, regionIds }]);
    addToast(`Group "${name}" created.`);
  }, [addToast]);

  const removeRegionGroup = useCallback((groupId: string) => {
    setRegionGroups(prev => prev.filter(g => g.id !== groupId));
    addToast('Group removed.', 'info');
  }, [addToast]);

  const value: SchemeContextValue = {
    activeView, setActiveView,
    selectedMonth, setSelectedMonth,
    selectedRegionId, setSelectedRegionId,
    zones,
    regions, addRegion,
    blocks, addBlock, updateBlock, deleteBlock, moveBlock, duplicateBlock, reorderBlocks,
    updateCellValue, updateBlockContent, updateRowApplicableRegions, updateBlockApplicableRegions,
    addTableRow, deleteTableRow,
    templates, addTemplate, updateTemplate, deleteTemplate,
    updateRegionTemplate,
    deltas, clearDeltas, resetToBase,
    approvalState, setApprovalState, submitForApproval, recallSubmission, approveScheme, rejectScheme, refreshApprovalState,
    monthSchemes, addMonthScheme, updateMonthSchemeStatus,
    regionGroups, addRegionGroup, removeRegionGroup,
    toasts, addToast, removeToast,
  };

  return <SchemeContext.Provider value={value}>{children}</SchemeContext.Provider>;
}

export function useScheme() {
  const ctx = useContext(SchemeContext);
  if (!ctx) throw new Error('useScheme must be used within SchemeProvider');
  return ctx;
}
