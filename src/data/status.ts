/** Status → label/tone maps. Labels copied from hrconnect-frontend/src/components/status/registry.ts and page code. */
import type { Tone } from '../theme';
import type {
  AdvanceStatus, AssetStatus, ClaimStatus, LeaveStatus, LoanStatus, NotificationCategory, PolicyCategory, TicketCategory, TicketStatus,
} from './types';

type Meta = { label: string; tone: Tone };

export const LEAVE_STATUS: Record<LeaveStatus, Meta> = {
  pending: { label: 'Pending', tone: 'warning' },
  approved: { label: 'Approved', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
};

export const CLAIM_STATUS: Record<ClaimStatus, Meta> = {
  pending_approval: { label: 'Pending', tone: 'warning' },
  approved: { label: 'Approved', tone: 'info' },
  rejected: { label: 'Rejected', tone: 'danger' },
  paid: { label: 'Paid', tone: 'success' },
};

export const ADVANCE_STATUS: Record<AdvanceStatus, Meta> = {
  ...CLAIM_STATUS,
  completed: { label: 'Completed', tone: 'neutral' },
};

export const LOAN_STATUS: Record<LoanStatus, Meta> = {
  pending_approval: { label: 'Pending', tone: 'warning' },
  approved: { label: 'Approved', tone: 'info' },
  active: { label: 'Active', tone: 'primary' },
  paused: { label: 'EMI Paused', tone: 'neutral' },
  completed: { label: 'Completed', tone: 'success' },
  rejected: { label: 'Rejected', tone: 'danger' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export const INSTALLMENT_STATUS: Record<string, Meta> = {
  disbursement: { label: 'Disbursement', tone: 'info' },
  pending: { label: 'Pending', tone: 'neutral' },
  paid: { label: 'Paid', tone: 'success' },
  cancelled: { label: 'Cancelled', tone: 'neutral' },
};

export const ASSET_STATUS: Record<AssetStatus, Meta> = {
  in_stock: { label: 'In Stock', tone: 'info' },
  assigned: { label: 'Assigned', tone: 'success' },
  in_repair: { label: 'In Repair', tone: 'warning' },
  retired: { label: 'Retired', tone: 'neutral' },
  lost: { label: 'Lost', tone: 'danger' },
};

export const REQUEST_STATUS: Record<'pending' | 'approved' | 'rejected', Meta> = LEAVE_STATUS;

export const TICKET_STATUS: Record<TicketStatus, Meta> = {
  new: { label: 'New', tone: 'info' },
  open: { label: 'Open', tone: 'primary' },
  in_progress: { label: 'In Progress', tone: 'warning' },
  pending_customer: { label: 'Pending Customer', tone: 'warning' },
  resolved: { label: 'Resolved', tone: 'success' },
  closed: { label: 'Closed', tone: 'neutral' },
};

export const TICKET_CATEGORY: Record<TicketCategory, string> = {
  general: 'General',
  billing: 'Billing',
  technical: 'Technical',
  account: 'Account',
  feature_request: 'Feature Request',
  other: 'Other',
};

export const PRIORITY: Record<'low' | 'medium' | 'high', Meta> = {
  low: { label: 'Low', tone: 'neutral' },
  medium: { label: 'Medium', tone: 'warning' },
  high: { label: 'High', tone: 'danger' },
};

export const POLICY_CATEGORY: Record<PolicyCategory, string> = {
  hr: 'HR',
  finance: 'Finance',
  it: 'IT',
  'health-safety': 'Health & Safety',
  general: 'General',
};

export const NOTIFICATION_CATEGORY: Record<NotificationCategory, { label: string; icon: string; tone: Tone }> = {
  leave: { label: 'Leave', icon: 'calendar', tone: 'primary' },
  expense: { label: 'Expense', icon: 'file-text', tone: 'info' },
  advance: { label: 'Advance', icon: 'dollar-sign', tone: 'info' },
  loan: { label: 'Loan', icon: 'briefcase', tone: 'primary' },
  bank: { label: 'Bank', icon: 'credit-card', tone: 'neutral' },
  asset: { label: 'Asset', icon: 'monitor', tone: 'neutral' },
  payroll: { label: 'Payroll', icon: 'credit-card', tone: 'success' },
  policy: { label: 'Policy', icon: 'book-open', tone: 'warning' },
  document: { label: 'Document', icon: 'paperclip', tone: 'neutral' },
  probation: { label: 'Probation', icon: 'award', tone: 'warning' },
  separation: { label: 'Separation', icon: 'log-out', tone: 'danger' },
  general: { label: 'General', icon: 'bell', tone: 'neutral' },
};
