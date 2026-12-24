export type BlockType = 'text' | 'note' | 'table' | 'image';

export type AppView = 'dashboard' | 'editor' | 'approval' | 'finalization';

export type UserRole = 'maker' | 'md';

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
}

export interface Template {
  id: string;
  name: string;
  description: string;
  isDefault: boolean;
  assignedRegions: string[];
  mandatorySections: string[];
}

export interface Zone {
  id: string;
  name: string;
}

export interface Region {
  id: string;
  name: string;
  type: 'region' | 'depot';
  parentRegionId?: string;
  zoneId?: string;
  templateId: string;
  isActive: boolean;
}

export interface TableColumn {
  id: string;
  label: string;
  width?: string;
  type?: 'text' | 'percent' | 'dropdown';
  dropdownOptions?: string[];
}

export interface TableRow {
  id: string;
  cells: Record<string, string>;
  applicableRegions: string[];
  regionalOverrides: Record<string, Record<string, string>>;
}

export interface PercentPeriod {
  id: string;
  label: string;
}

export interface Block {
  id: string;
  type: BlockType;
  applicableRegions: string[];
  content?: string;
  tableTitle?: string;
  columns?: TableColumn[];
  rows?: TableRow[];
  imageUrl?: string;
  imageCaption?: string;
  isMandatory?: boolean;
  preset?: 'inbill';
  percentPeriods?: PercentPeriod[];
}

export interface DeltaEntry {
  id: string;
  regionId: string;
  regionName: string;
  blockTitle: string;
  rowLabel: string;
  fieldLabel: string;
  oldValue: string;
  newValue: string;
  timestamp: string;
  user: string;
}

export type SchemeStatus = 'draft' | 'pending_approval' | 'approved' | 'rejected' | 'pdf_generated';

export interface MonthScheme {
  id: string;
  label: string;
  month: number;
  year: number;
  status: SchemeStatus;
  finalizedDate?: string;
  deltaLog?: DeltaEntry[];
  regionCount?: number;
  depotCount?: number;
}

export interface ApprovalState {
  status: 'idle' | 'pending' | 'approved' | 'rejected';
  submittedAt?: string;
  submittedBy?: string;
  approvedAt?: string;
  approvedBy?: string;
  rejectionComment?: string;
}

export interface RegionGroup {
  id: string;
  name: string;
  regionIds: string[];
}

export interface AppState {
  activeView: AppView;
  selectedMonth: MonthScheme | null;
  selectedRegionId: string;
  zones: Zone[];
  regions: Region[];
  blocks: Block[];
  templates: Template[];
  deltas: DeltaEntry[];
  approvalState: ApprovalState;
  monthSchemes: MonthScheme[];
  regionGroups: RegionGroup[];
}

export interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}
