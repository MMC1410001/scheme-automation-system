import React, { createContext, useContext, useState, useCallback } from 'react';
import { AppState, AppView, Block, BlockType, DeltaEntry, MonthScheme, Region, SchemeStatus, TableRow, Template } from '../types';
import { DEFAULT_BLOCKS, DEFAULT_MONTH_SCHEMES, DEFAULT_REGIONS, DEFAULT_TEMPLATES } from '../data/mockData';

interface AppContextValue extends AppState {
  setActiveView: (view: AppView) => void;
  setSelectedMonth: (month: MonthScheme | null) => void;
  setSelectedRegionId: (id: string) => void;
  addRegion: (name: string) => void;
  addBlock: (type: BlockType) => void;
  updateBlock: (blockId: string, updates: Partial<Block>) => void;
  deleteBlock: (blockId: string) => void;
  moveBlock: (blockId: string, direction: 'up' | 'down') => void;
  updateCellValue: (blockId: string, rowId: string, colId: string, value: string, regionId: string | null) => void;
  updateRowApplicableRegions: (blockId: string, rowId: string, regions: string[]) => void;
  updateBlockApplicableRegions: (blockId: string, regions: string[]) => void;
  addTableRow: (blockId: string) => void;
  deleteTableRow: (blockId: string, rowId: string) => void;
  addTemplate: (name: string) => void;
  updateTemplate: (id: string, name: string) => void;
  deleteTemplate: (id: string) => void;
  updateRegionTemplate: (regionId: string, templateId: string) => void;
  addMonthScheme: () => void;
  updateMonthSchemeStatus: (id: string, status: SchemeStatus, finalizedDate?: string) => void;
  setApprovalStatus: (status: AppState['approvalStatus']) => void;
  clearDeltas: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [activeView, setActiveView] = useState<AppView>('dashboard');
  const [selectedMonth, setSelectedMonth] = useState<MonthScheme | null>(null);
  const [selectedRegionId, setSelectedRegionId] = useState<string>('master');
  const [regions, setRegions] = useState<Region[]>(DEFAULT_REGIONS);
  const [blocks, setBlocks] = useState<Block[]>(DEFAULT_BLOCKS);
  const [templates, setTemplates] = useState<Template[]>(DEFAULT_TEMPLATES);
  const [deltas, setDeltas] = useState<DeltaEntry[]>([]);
  const [approvalStatus, setApprovalStatus] = useState<AppState['approvalStatus']>('idle');
  const [monthSchemes, setMonthSchemes] = useState<MonthScheme[]>(DEFAULT_MONTH_SCHEMES);

  const addRegion = useCallback((name: string) => {
    const id = `reg-${Date.now()}`;
    setRegions(prev => [...prev, { id, name, templateId: 'tpl-basic', isActive: true }]);
  }, []);

  const addBlock = useCallback((type: BlockType) => {
    const id = `blk-${Date.now()}`;
    const newBlock: Block = { id, type, applicableRegions: [] };
    if (type === 'table') {
      newBlock.tableTitle = 'New Table';
      newBlock.columns = [
        { id: `col-${Date.now()}-1`, label: 'Column 1' },
        { id: `col-${Date.now()}-2`, label: 'Column 2' },
      ];
      newBlock.rows = [
        { id: `row-${Date.now()}`, cells: {}, applicableRegions: [], regionalOverrides: {} },
      ];
    } else if (type === 'text') {
      newBlock.content = 'Enter your text here...';
    } else if (type === 'note') {
      newBlock.content = 'Enter your note here...';
    } else if (type === 'image') {
      newBlock.imageUrl = 'https://images.pexels.com/photos/1571463/pexels-photo-1571463.jpeg?auto=compress&cs=tinysrgb&w=800';
      newBlock.imageCaption = 'Promotional Banner';
    }
    setBlocks(prev => [...prev, newBlock]);
  }, []);

  const updateBlock = useCallback((blockId: string, updates: Partial<Block>) => {
    setBlocks(prev => prev.map(b => b.id === blockId ? { ...b, ...updates } : b));
  }, []);

  const deleteBlock = useCallback((blockId: string) => {
    setBlocks(prev => prev.filter(b => b.id !== blockId));
  }, []);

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

  const updateCellValue = useCallback((
    blockId: string,
    rowId: string,
    colId: string,
    value: string,
    regionId: string | null
  ) => {
    setBlocks(prev => prev.map(block => {
      if (block.id !== blockId || !block.rows) return block;
      const updatedRows = block.rows.map(row => {
        if (row.id !== rowId) return row;
        if (!regionId || regionId === 'master') {
          return { ...row, cells: { ...row.cells, [colId]: value } };
        }
        const region = regions.find(r => r.id === regionId);
        const regionOverrides = row.regionalOverrides[regionId] || {};
        const oldValue = regionOverrides[colId] ?? row.cells[colId] ?? '';
        if (oldValue !== value) {
          const col = block.columns?.find(c => c.id === colId);
          const deltaEntry: DeltaEntry = {
            id: `delta-${Date.now()}-${Math.random()}`,
            regionId,
            regionName: region?.name ?? regionId,
            blockTitle: block.tableTitle ?? 'Table',
            rowLabel: row.cells[block.columns?.[0]?.id ?? ''] ?? rowId,
            fieldLabel: col?.label ?? colId,
            oldValue,
            newValue: value,
            timestamp: new Date(),
          };
          setDeltas(d => [deltaEntry, ...d]);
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
  }, [regions]);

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
      const newRow: TableRow = {
        id: `row-${Date.now()}`,
        cells: {},
        applicableRegions: [],
        regionalOverrides: {},
      };
      return { ...block, rows: [...block.rows, newRow] };
    }));
  }, []);

  const deleteTableRow = useCallback((blockId: string, rowId: string) => {
    setBlocks(prev => prev.map(block => {
      if (block.id !== blockId || !block.rows) return block;
      return { ...block, rows: block.rows.filter(r => r.id !== rowId) };
    }));
  }, []);

  const addTemplate = useCallback((name: string) => {
    const id = `tpl-${Date.now()}`;
    setTemplates(prev => [...prev, { id, name, isDefault: false }]);
  }, []);

  const updateTemplate = useCallback((id: string, name: string) => {
    setTemplates(prev => prev.map(t => t.id === id ? { ...t, name } : t));
  }, []);

  const deleteTemplate = useCallback((id: string) => {
    setTemplates(prev => prev.filter(t => t.id !== id || t.isDefault));
  }, []);

  const updateRegionTemplate = useCallback((regionId: string, templateId: string) => {
    setRegions(prev => prev.map(r => r.id === regionId ? { ...r, templateId } : r));
  }, []);

  const addMonthScheme = useCallback(() => {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    const lastScheme = monthSchemes[monthSchemes.length - 1];
    const newMonth = lastScheme ? (lastScheme.month % 12) + 1 : 3;
    const newYear = lastScheme && lastScheme.month === 12 ? lastScheme.year + 1 : (lastScheme?.year ?? 2026);
    const label = `${months[newMonth - 1]} ${newYear}`;
    const newScheme: MonthScheme = {
      id: `ms-${Date.now()}`,
      label,
      month: newMonth,
      year: newYear,
      status: 'draft',
    };
    setMonthSchemes(prev => [...prev, newScheme]);
    setSelectedMonth(newScheme);
    setActiveView('editor');
    setSelectedRegionId('master');
    setApprovalStatus('idle');
  }, [monthSchemes]);

  const updateMonthSchemeStatus = useCallback((id: string, status: SchemeStatus, finalizedDate?: string) => {
    setMonthSchemes(prev => prev.map(s => s.id === id ? { ...s, status, ...(finalizedDate ? { finalizedDate } : {}) } : s));
    setSelectedMonth(prev => prev?.id === id ? { ...prev, status, ...(finalizedDate ? { finalizedDate } : {}) } : prev);
  }, []);

  const clearDeltas = useCallback(() => setDeltas([]), []);

  const value: AppContextValue = {
    activeView, setActiveView,
    selectedMonth, setSelectedMonth,
    selectedRegionId, setSelectedRegionId,
    regions, addRegion,
    blocks, addBlock, updateBlock, deleteBlock, moveBlock,
    updateCellValue, updateRowApplicableRegions, updateBlockApplicableRegions,
    addTableRow, deleteTableRow,
    templates, addTemplate, updateTemplate, deleteTemplate,
    updateRegionTemplate,
    deltas, clearDeltas,
    approvalStatus, setApprovalStatus,
    monthSchemes, addMonthScheme, updateMonthSchemeStatus,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used within AppProvider');
  return ctx;
}
