/**
 * Domain types — trimmed copies of the web app's API types
 * (hrconnect-frontend/src/api/<module>/<module>.types.ts). Money is kept in major
 * units here; the API sends BigInt minor-unit strings (see src/api/README in the web app).
 */
export type Role = 'super_admin' | 'admin' | 'hr' | 'employee';

export interface Employee {
  id: string;
  firstName: string;
  lastName: string;
  employeeCode: string;
  designation: string;
  department: string;
  division: string;
  workLocation: string;
  typeOfHire: string;
  joiningDate: string;
  workEmail: string;
  personalEmail: string;
  personalPhone: string;
  dateOfBirth: string;
  gender: string;
  maritalStatus: string;
  nationality: string;
  reportsTo: { name: string; designation: string };
  address: { line1: string; line2?: string; city: string; state?: string; country: string; postalCode?: string };
  emergencyContact: { name: string; relationship: string; phone: string; email?: string };
  bank: { bankName: string; beneficiaryName: string; iban: string; swift?: string; currency: string; country: string; verified: boolean };
  education: { id: string; institution: string; degree: string; fieldOfStudy: string; year: string }[];
  dependants: { id: string; fullName: string; relationship: string; dateOfBirth?: string }[];
  payCurrency: string;
  status: 'active' | 'probation' | 'separated';
}

export interface Session {
  accessToken: string;
  user: { id: string; email: string; roles: Role[] };
  employee: Employee;
}

/* Leave — /leave-management, /leave-requests, /leave-balances */
export interface LeaveType {
  id: string;
  name: string;
  code: string;
  daysPerYear: number;
  accrualType: 'none' | 'monthly' | 'yearly';
  isPaid: boolean;
}
export interface LeaveBalance {
  leaveTypeId: string;
  year: number;
  allocated: number;
  used: number;
  carriedForward: number;
  balance: number;
}
export type LeaveStatus = 'pending' | 'approved' | 'rejected';
export interface LeaveRequest {
  id: string;
  employeeId: string;
  employeeName: string;
  leaveTypeId: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: LeaveStatus;
  rejectionReason?: string;
  createdAt: string;
  attachments: string[];
}

/* Payslips — /payslips/mine */
export interface PayLine {
  name: string;
  amount: number;
}
export interface Payslip {
  id: string;
  payslipNumber: string;
  month: number;
  year: number;
  setupName: string;
  currency: string;
  gross: number;
  totalDeductions: number;
  adjustments: number;
  net: number;
  earnings: PayLine[];
  deductions: PayLine[];
  generatedOn: string;
}

/* Loans — /loans */
export type LoanStatus = 'pending_approval' | 'approved' | 'active' | 'paused' | 'completed' | 'rejected' | 'cancelled';
export interface Installment {
  installmentNumber: number;
  dueDate: string;
  amount: number;
  balanceAfter: number;
  status: 'disbursement' | 'pending' | 'paid' | 'cancelled';
  paidAt?: string;
}
export interface Loan {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  principal: number;
  monthlyDeduction: number;
  outstanding: number;
  startDate: string;
  endDate: string;
  reason: string;
  status: LoanStatus;
  rejectionReason?: string;
  createdAt: string;
  schedule: Installment[];
  history: { month: string; status: string; note: string }[];
}

/* Expenses & advances — /expenses, /advances, /expense-categories */
export type ClaimStatus = 'pending_approval' | 'approved' | 'rejected' | 'paid';
export type AdvanceStatus = ClaimStatus | 'completed';
export interface ExpenseCategory {
  id: string;
  name: string;
  icon: string;
}
export interface Expense {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  categoryId: string;
  amount: number;
  currency: string;
  expenseDate: string;
  description: string;
  settlement: 'payroll' | 'advance';
  advanceId?: string;
  status: ClaimStatus;
  rejectionReason?: string;
  attachments: string[];
  createdAt: string;
  payrollRun?: string;
  paidAt?: string;
}
export interface Advance {
  id: string;
  code: string;
  employeeId: string;
  employeeName: string;
  name: string;
  amount: number;
  amountUsed: number;
  currency: string;
  purpose: string;
  status: AdvanceStatus;
  rejectionReason?: string;
  createdAt: string;
  payrollRun?: string;
  paidAt?: string;
}

/* Assets — /assets, /asset-requests (backend not ported yet, see README) */
export type AssetStatus = 'in_stock' | 'assigned' | 'in_repair' | 'retired' | 'lost';
export interface Asset {
  id: string;
  tag: string;
  name: string;
  category: string;
  brand: string;
  model: string;
  serial: string;
  condition: string;
  warrantyUntil?: string;
  status: AssetStatus;
  estimatedCost?: number;
}
export interface AssetRequest {
  id: string;
  assetName: string;
  category: string;
  requestDate: string;
  reason: string;
  priority: 'low' | 'medium' | 'high';
  status: 'pending' | 'approved' | 'rejected';
}

/* Notifications — /notifications */
export type NotificationCategory =
  | 'leave' | 'expense' | 'advance' | 'loan' | 'bank' | 'asset' | 'payroll' | 'policy' | 'document' | 'probation' | 'separation' | 'general';
export interface AppNotification {
  id: string;
  title: string;
  body: string;
  category: NotificationCategory;
  severity: 'info' | 'warning' | 'urgent';
  link?: { screen: string; params?: Record<string, string> };
  readAt?: string;
  createdAt: string;
}

/* Policies — /policies */
export type PolicyCategory = 'hr' | 'finance' | 'it' | 'health-safety' | 'general';
export interface Policy {
  id: string;
  title: string;
  description: string;
  category: PolicyCategory;
  effectiveDate: string;
  fileName: string;
  summary: string[];
}

/* Tickets — /tickets */
export type TicketStatus = 'new' | 'open' | 'in_progress' | 'pending_customer' | 'resolved' | 'closed';
export type TicketCategory = 'general' | 'billing' | 'technical' | 'account' | 'feature_request' | 'other';
export interface TicketMessage {
  id: string;
  author: string;
  fromSupport: boolean;
  body: string;
  createdAt: string;
}
export interface Ticket {
  id: string;
  ticketNumber: string;
  subject: string;
  description: string;
  category: TicketCategory;
  priority: 'low' | 'medium' | 'high';
  module?: string;
  status: TicketStatus;
  assignee?: string;
  createdAt: string;
  updatedAt: string;
  messages: TicketMessage[];
  history: { at: string; text: string }[];
}

export type ApprovalKind = 'leave' | 'expense' | 'advance' | 'loan';
