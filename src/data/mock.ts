/**
 * Demo data used in "demo mode". Shapes follow the web app's API types; dates are
 * generated relative to today so the demo always looks current.
 */
import { todayIso } from '../lib/format';
import type {
  Advance, AppNotification, Asset, AssetRequest, Employee, Expense, ExpenseCategory, LeaveBalance, LeaveRequest, LeaveType, Loan,
  Payslip, Policy, Ticket,
} from './types';

const ago = (days: number, hour = 10) => {
  const d = new Date();
  d.setDate(d.getDate() - days);
  d.setHours(hour, 15, 0, 0);
  return d.toISOString();
};
const d = (offset: number) => todayIso(offset);

export const DEMO_PASSWORD = 'Demo@1234';

const baseEmployee: Omit<Employee, 'id' | 'firstName' | 'lastName' | 'employeeCode' | 'designation' | 'department' | 'workEmail' | 'reportsTo'> = {
  division: 'Technology',
  workLocation: 'Riyadh, Saudi Arabia',
  typeOfHire: 'Full-time',
  joiningDate: '2023-03-12',
  personalEmail: 'omar.personal@example.com',
  personalPhone: '+966 55 123 4567',
  dateOfBirth: '1994-07-18',
  gender: 'Male',
  maritalStatus: 'Married',
  nationality: 'Saudi Arabia',
  address: { line1: 'Building 14, King Fahd Road', line2: 'Apt 6', city: 'Riyadh', state: 'Riyadh Province', country: 'Saudi Arabia', postalCode: '12271' },
  emergencyContact: { name: 'Layla Farooq', relationship: 'Spouse', phone: '+966 55 765 4321', email: 'layla@example.com' },
  bank: { bankName: 'Saudi National Bank', beneficiaryName: 'Omar Farooq', iban: 'SA03 8000 0000 6080 1016 7519', swift: 'NCBKSAJE', currency: 'SAR', country: 'Saudi Arabia', verified: true },
  education: [
    { id: 'ed1', institution: 'King Saud University', degree: 'BSc', fieldOfStudy: 'Computer Science', year: '2016' },
    { id: 'ed2', institution: 'KFUPM', degree: 'MSc', fieldOfStudy: 'Software Engineering', year: '2019' },
  ],
  dependants: [{ id: 'dp1', fullName: 'Yusuf Farooq', relationship: 'Son', dateOfBirth: '2021-05-02' }],
  payCurrency: 'SAR',
  status: 'active',
};

export const DEMO_ACCOUNTS: Record<string, { roles: ('employee' | 'hr' | 'admin')[]; employee: Employee }> = {
  'employee@hrconnect.ai': {
    roles: ['employee'],
    employee: {
      ...baseEmployee,
      id: 'emp-142',
      firstName: 'Omar',
      lastName: 'Farooq',
      employeeCode: 'EMP-0142',
      designation: 'Senior Software Engineer',
      department: 'Engineering',
      workEmail: 'employee@hrconnect.ai',
      reportsTo: { name: 'Hina Malik', designation: 'HR Manager' },
    },
  },
  'manager@hrconnect.ai': {
    roles: ['hr', 'employee'],
    employee: {
      ...baseEmployee,
      id: 'emp-021',
      firstName: 'Hina',
      lastName: 'Malik',
      employeeCode: 'EMP-0021',
      designation: 'HR Manager',
      department: 'Human Resources',
      division: 'Corporate',
      workEmail: 'manager@hrconnect.ai',
      gender: 'Female',
      personalEmail: 'hina.personal@example.com',
      bank: { ...baseEmployee.bank, beneficiaryName: 'Hina Malik' },
      emergencyContact: { name: 'Asad Malik', relationship: 'Brother', phone: '+966 50 111 2233' },
      dependants: [],
      reportsTo: { name: 'Faisal Al-Harbi', designation: 'Chief People Officer' },
    },
  },
};

export const LEAVE_TYPES: LeaveType[] = [
  { id: 'lt-annual', name: 'Annual Leave', code: 'AL', daysPerYear: 21, accrualType: 'monthly', isPaid: true },
  { id: 'lt-sick', name: 'Sick Leave', code: 'SL', daysPerYear: 10, accrualType: 'yearly', isPaid: true },
  { id: 'lt-casual', name: 'Casual Leave', code: 'CL', daysPerYear: 6, accrualType: 'yearly', isPaid: true },
  { id: 'lt-unpaid', name: 'Unpaid Leave', code: 'UL', daysPerYear: 30, accrualType: 'none', isPaid: false },
];

const year = new Date().getFullYear();
export const LEAVE_BALANCES: LeaveBalance[] = [
  { leaveTypeId: 'lt-annual', year, allocated: 21, used: 9, carriedForward: 4, balance: 16 },
  { leaveTypeId: 'lt-sick', year, allocated: 10, used: 2, carriedForward: 0, balance: 8 },
  { leaveTypeId: 'lt-casual', year, allocated: 6, used: 3, carriedForward: 0, balance: 3 },
  { leaveTypeId: 'lt-unpaid', year, allocated: 30, used: 0, carriedForward: 0, balance: 30 },
];

export const myLeaves = (empId: string, name: string): LeaveRequest[] => [
  { id: 'lr-1', employeeId: empId, employeeName: name, leaveTypeId: 'lt-annual', startDate: d(14), endDate: d(18), days: 5, reason: 'Family trip to Abha.', status: 'pending', createdAt: ago(1), attachments: [] },
  { id: 'lr-2', employeeId: empId, employeeName: name, leaveTypeId: 'lt-sick', startDate: d(-20), endDate: d(-19), days: 2, reason: 'Flu — doctor advised rest.', status: 'approved', createdAt: ago(21), attachments: ['medical-note.pdf'] },
  { id: 'lr-3', employeeId: empId, employeeName: name, leaveTypeId: 'lt-casual', startDate: d(-45), endDate: d(-45), days: 1, reason: 'Personal errand.', status: 'rejected', rejectionReason: 'Release week — please pick another day.', createdAt: ago(50), attachments: [] },
  { id: 'lr-4', employeeId: empId, employeeName: name, leaveTypeId: 'lt-annual', startDate: d(-90), endDate: d(-84), days: 5, reason: 'Umrah.', status: 'approved', createdAt: ago(110), attachments: [] },
];

function makePayslips(): Payslip[] {
  const out: Payslip[] = [];
  const now = new Date();
  for (let i = 1; i <= 6; i++) {
    const dt = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const bonus = i === 2 ? 1500 : 0;
    const earnings = [
      { name: 'Basic Salary', amount: 14000 },
      { name: 'Housing Allowance', amount: 3500 },
      { name: 'Transport Allowance', amount: 1000 },
      ...(bonus ? [{ name: 'Performance Bonus', amount: bonus }] : []),
    ];
    const deductions = [
      { name: 'GOSI (Employee 9.75%)', amount: 1706.25 },
      { name: 'Loan EMI — LN-0031', amount: 1250 },
    ];
    const gross = earnings.reduce((s, e) => s + e.amount, 0);
    const td = deductions.reduce((s, e) => s + e.amount, 0);
    const adjustments = i === 1 ? 420 : 0; // expense reimbursement via payroll
    out.push({
      id: `ps-${i}`,
      payslipNumber: `PS-${dt.getFullYear()}${String(dt.getMonth() + 1).padStart(2, '0')}-0142`,
      month: dt.getMonth() + 1,
      year: dt.getFullYear(),
      setupName: 'KSA Monthly Payroll',
      currency: 'SAR',
      gross,
      totalDeductions: td,
      adjustments,
      net: gross - td + adjustments,
      earnings,
      deductions,
      generatedOn: new Date(dt.getFullYear(), dt.getMonth(), 27).toISOString(),
    });
  }
  return out;
}
export const PAYSLIPS = makePayslips();

function schedule(principal: number, emi: number, startOffsetMonths: number, paidCount: number) {
  const rows = [];
  let bal = principal;
  const now = new Date();
  rows.push({ installmentNumber: 0, dueDate: new Date(now.getFullYear(), now.getMonth() + startOffsetMonths - 1, 1).toISOString().slice(0, 10), amount: principal, balanceAfter: principal, status: 'disbursement' as const });
  let n = 1;
  while (bal > 0.001) {
    const amt = Math.min(emi, bal);
    bal = +(bal - amt).toFixed(2);
    const due = new Date(now.getFullYear(), now.getMonth() + startOffsetMonths + n - 1, 1);
    const paid = n <= paidCount;
    rows.push({
      installmentNumber: n,
      dueDate: due.toISOString().slice(0, 10),
      amount: amt,
      balanceAfter: bal,
      status: paid ? ('paid' as const) : ('pending' as const),
      paidAt: paid ? new Date(due.getFullYear(), due.getMonth(), 27).toISOString() : undefined,
    });
    n++;
  }
  return rows;
}

export const myLoans = (empId: string, name: string): Loan[] => [
  {
    id: 'ln-31', code: 'LN-0031', employeeId: empId, employeeName: name, principal: 15000, monthlyDeduction: 1250, outstanding: 8750,
    startDate: d(-160), endDate: d(200), reason: 'Car down-payment.', status: 'active', createdAt: ago(170),
    schedule: schedule(15000, 1250, -5, 5),
    history: [
      { month: 'Submitted', status: 'Pending', note: 'Loan request submitted' },
      { month: 'Approved', status: 'Approved', note: 'Approved by HR' },
      { month: 'Disbursed', status: 'Active', note: 'Disbursed with payroll' },
    ],
  },
  {
    id: 'ln-44', code: 'LN-0044', employeeId: empId, employeeName: name, principal: 6000, monthlyDeduction: 1000, outstanding: 6000,
    startDate: d(0), endDate: d(180), reason: 'Home appliance purchase.', status: 'pending_approval', createdAt: ago(2),
    schedule: schedule(6000, 1000, 1, 0),
    history: [{ month: 'Submitted', status: 'Pending', note: 'Loan request submitted' }],
  },
];

export const EXPENSE_CATEGORIES: ExpenseCategory[] = [
  { id: 'ec-travel', name: 'Travel', icon: 'navigation' },
  { id: 'ec-meals', name: 'Meals & Entertainment', icon: 'coffee' },
  { id: 'ec-supplies', name: 'Office Supplies', icon: 'package' },
  { id: 'ec-transport', name: 'Local Transport', icon: 'truck' },
  { id: 'ec-training', name: 'Training & Courses', icon: 'book' },
  { id: 'ec-telecom', name: 'Mobile & Internet', icon: 'smartphone' },
];

export const myExpenses = (empId: string, name: string): Expense[] => [
  { id: 'ex-1', code: 'EXP-0210', employeeId: empId, employeeName: name, categoryId: 'ec-travel', amount: 860, currency: 'SAR', expenseDate: d(-3), description: 'Flight to Jeddah — client workshop.', settlement: 'advance', advanceId: 'adv-7', status: 'pending_approval', attachments: ['boarding-pass.pdf'], createdAt: ago(3) },
  { id: 'ex-2', code: 'EXP-0198', employeeId: empId, employeeName: name, categoryId: 'ec-meals', amount: 245.5, currency: 'SAR', expenseDate: d(-12), description: 'Team lunch with client stakeholders.', settlement: 'payroll', status: 'approved', attachments: ['receipt-1198.jpg'], createdAt: ago(12) },
  { id: 'ex-3', code: 'EXP-0176', employeeId: empId, employeeName: name, categoryId: 'ec-transport', amount: 420, currency: 'SAR', expenseDate: d(-34), description: 'Uber rides — onsite week.', settlement: 'payroll', status: 'paid', attachments: ['uber.pdf'], createdAt: ago(34), payrollRun: 'KSA Monthly Payroll — last month', paidAt: ago(5) },
  { id: 'ex-4', code: 'EXP-0169', employeeId: empId, employeeName: name, categoryId: 'ec-supplies', amount: 1199, currency: 'SAR', expenseDate: d(-40), description: 'Ergonomic keyboard.', settlement: 'payroll', status: 'rejected', rejectionReason: 'Please request through the Asset Store instead.', attachments: [], createdAt: ago(40) },
];

export const myAdvances = (empId: string, name: string): Advance[] => [
  { id: 'adv-7', code: 'ADV-0007', employeeId: empId, employeeName: name, name: 'Client Visit - Jeddah', amount: 2500, amountUsed: 0, currency: 'SAR', purpose: 'Travel and accommodation for the Q4 client workshop.', status: 'paid', createdAt: ago(20), payrollRun: 'KSA Monthly Payroll — last month', paidAt: ago(6) },
  { id: 'adv-9', code: 'ADV-0009', employeeId: empId, employeeName: name, name: 'Conference - LEAP 2027', amount: 4000, amountUsed: 0, currency: 'SAR', purpose: 'Registration and hotel for LEAP tech conference.', status: 'pending_approval', createdAt: ago(1) },
  { id: 'adv-3', code: 'ADV-0003', employeeId: empId, employeeName: name, name: 'Onsite week - Dammam', amount: 1500, amountUsed: 1500, currency: 'SAR', purpose: 'Hotel and meals for onsite deployment.', status: 'completed', createdAt: ago(120), paidAt: ago(100) },
];

export const MY_ASSETS: Asset[] = [
  { id: 'as-1', tag: 'AST-00451', name: 'MacBook Pro 14"', category: 'Laptops', brand: 'Apple', model: 'M3 Pro', serial: 'C02FK3XYMD6T', condition: 'Good', warrantyUntil: d(260), status: 'assigned' },
  { id: 'as-2', tag: 'AST-00788', name: 'Dell UltraSharp 27"', category: 'Monitors', brand: 'Dell', model: 'U2723QE', serial: 'CN0H9T7K', condition: 'Excellent', warrantyUntil: d(540), status: 'assigned' },
  { id: 'as-3', tag: 'AST-01022', name: 'iPhone 15', category: 'Mobile Phones', brand: 'Apple', model: 'A3090', serial: 'F2LZK0QWN72J', condition: 'Good', warrantyUntil: d(-20), status: 'assigned' },
];

export const STORE_ITEMS: Asset[] = [
  { id: 'st-1', tag: '', name: 'Logitech MX Keys', category: 'Accessories', brand: 'Logitech', model: 'MX Keys S', serial: '', condition: 'New', status: 'in_stock', estimatedCost: 449 },
  { id: 'st-2', tag: '', name: 'Sony WH-1000XM5', category: 'Accessories', brand: 'Sony', model: 'WH-1000XM5', serial: '', condition: 'New', status: 'in_stock', estimatedCost: 1399 },
  { id: 'st-3', tag: '', name: 'Dell UltraSharp 27"', category: 'Monitors', brand: 'Dell', model: 'U2723QE', serial: '', condition: 'New', status: 'in_stock', estimatedCost: 2299 },
  { id: 'st-4', tag: '', name: 'Lenovo ThinkPad X1', category: 'Laptops', brand: 'Lenovo', model: 'Carbon Gen 12', serial: '', condition: 'New', status: 'in_stock', estimatedCost: 7899 },
  { id: 'st-5', tag: '', name: 'Ergonomic Chair', category: 'Furniture', brand: 'Herman Miller', model: 'Aeron', serial: '', condition: 'New', status: 'in_stock', estimatedCost: 5600 },
];

export const MY_ASSET_REQUESTS: AssetRequest[] = [
  { id: 'ar-1', assetName: 'Logitech MX Keys', category: 'Accessories', requestDate: d(-2), reason: 'Current keyboard has failing keys.', priority: 'medium', status: 'pending' },
  { id: 'ar-2', assetName: 'iPhone 15', category: 'Mobile Phones', requestDate: d(-200), reason: 'On-call rotation.', priority: 'high', status: 'approved' },
];

export const NOTIFICATIONS: AppNotification[] = [
  { id: 'n1', title: 'Payslip available', body: 'Your payslip for last month is ready to view.', category: 'payroll', severity: 'info', link: { screen: 'PayslipDetail', params: { id: 'ps-1' } }, createdAt: ago(0, 9) },
  { id: 'n2', title: 'Expense approved', body: 'EXP-0198 (SAR 245.50) was approved and will be reimbursed via payroll.', category: 'expense', severity: 'info', link: { screen: 'ExpenseDetail', params: { id: 'ex-2' } }, createdAt: ago(0, 8) },
  { id: 'n3', title: 'Leave request submitted', body: 'Your Annual Leave request is awaiting approval.', category: 'leave', severity: 'info', link: { screen: 'LeaveDetail', params: { id: 'lr-1' } }, createdAt: ago(1) },
  { id: 'n4', title: 'Advance paid', body: 'ADV-0007 Client Visit - Jeddah was paid. Remember to file expenses against it.', category: 'advance', severity: 'warning', link: { screen: 'AdvanceDetail', params: { id: 'adv-7' } }, createdAt: ago(6), readAt: ago(5) },
  { id: 'n5', title: 'New policy published', body: 'Remote Work Policy v2 is now effective.', category: 'policy', severity: 'info', link: { screen: 'PolicyDetail', params: { id: 'po-2' } }, createdAt: ago(9), readAt: ago(8) },
  { id: 'n6', title: 'Bank account verified', body: 'HR verified your bank account details.', category: 'bank', severity: 'info', createdAt: ago(30), readAt: ago(29) },
];

export const POLICIES: Policy[] = [
  { id: 'po-1', title: 'Leave & Attendance Policy', description: 'Entitlements, approval flow and public holidays.', category: 'hr', effectiveDate: '2026-01-01', fileName: 'leave-attendance-2026.pdf', summary: ['Annual leave accrues monthly (21 days/year).', 'Requests need manager approval before travel is booked.', 'Sick leave over 2 days needs a medical note.'] },
  { id: 'po-2', title: 'Remote Work Policy', description: 'Eligibility and expectations for hybrid work.', category: 'hr', effectiveDate: d(-9), fileName: 'remote-work-v2.pdf', summary: ['Up to 2 remote days per week with manager agreement.', 'Core hours 10:00–15:00 local time.'] },
  { id: 'po-3', title: 'Travel & Expense Policy', description: 'Limits, receipts and reimbursement timelines.', category: 'finance', effectiveDate: '2025-07-01', fileName: 'travel-expense.pdf', summary: ['Claims within 30 days with a receipt.', 'Reimbursed with the next payroll run.', 'Advances must be settled with expense claims.'] },
  { id: 'po-4', title: 'Acceptable Use of IT Assets', description: 'Use and care of company devices and accounts.', category: 'it', effectiveDate: '2025-03-15', fileName: 'it-acceptable-use.pdf', summary: ['Report lost devices to IT within 24 hours.', 'No personal software on company laptops.'] },
  { id: 'po-5', title: 'Workplace Health & Safety', description: 'Emergency procedures and incident reporting.', category: 'health-safety', effectiveDate: '2025-01-01', fileName: 'hse-handbook.pdf', summary: ['Know your floor’s assembly point.', 'Report incidents via a support ticket.'] },
];

export const TICKETS: Ticket[] = [
  {
    id: 'tk-1', ticketNumber: 'TCK-1042', subject: 'Payslip shows wrong housing allowance', description: 'My October payslip shows SAR 3,000 housing allowance instead of SAR 3,500.', category: 'billing', priority: 'medium', module: 'Payroll', status: 'in_progress', assignee: 'Payroll Support', createdAt: ago(4), updatedAt: ago(1),
    messages: [
      { id: 'm1', author: 'Omar Farooq', fromSupport: false, body: 'Attached the payslip for reference.', createdAt: ago(4) },
      { id: 'm2', author: 'Payroll Support', fromSupport: true, body: 'Thanks — we are checking the payroll setup and will correct it in the next run.', createdAt: ago(1) },
    ],
    history: [{ at: ago(4), text: 'Ticket created' }, { at: ago(3), text: 'Status changed to Open' }, { at: ago(1), text: 'Status changed to In Progress' }],
  },
  {
    id: 'tk-2', ticketNumber: 'TCK-0987', subject: 'Cannot upload receipt larger than 3MB', description: 'Phone photos fail to upload on the expense form.', category: 'technical', priority: 'low', module: 'Expenses', status: 'resolved', assignee: 'Support Desk', createdAt: ago(25), updatedAt: ago(20),
    messages: [{ id: 'm3', author: 'Support Desk', fromSupport: true, body: 'Receipts are limited to 3MB. Please compress the image or use PDF.', createdAt: ago(20) }],
    history: [{ at: ago(25), text: 'Ticket created' }, { at: ago(20), text: 'Status changed to Resolved' }],
  },
];

/* ---- Team requests awaiting a decision (manager / HR demo account) ---- */
export const TEAM_LEAVES: LeaveRequest[] = [
  { id: 'tlr-1', employeeId: 'emp-142', employeeName: 'Omar Farooq', leaveTypeId: 'lt-annual', startDate: d(14), endDate: d(18), days: 5, reason: 'Family trip to Abha.', status: 'pending', createdAt: ago(1), attachments: [] },
  { id: 'tlr-2', employeeId: 'emp-088', employeeName: 'Sara Al-Qahtani', leaveTypeId: 'lt-sick', startDate: d(0), endDate: d(1), days: 2, reason: 'Fever.', status: 'pending', createdAt: ago(0, 8), attachments: ['sick-note.jpg'] },
  { id: 'tlr-3', employeeId: 'emp-103', employeeName: 'Bilal Ahmed', leaveTypeId: 'lt-casual', startDate: d(7), endDate: d(7), days: 1, reason: 'Moving house.', status: 'pending', createdAt: ago(2), attachments: [] },
];
export const TEAM_EXPENSES: Expense[] = [
  { id: 'tex-1', code: 'EXP-0211', employeeId: 'emp-088', employeeName: 'Sara Al-Qahtani', categoryId: 'ec-training', amount: 1850, currency: 'SAR', expenseDate: d(-6), description: 'AWS certification exam fee.', settlement: 'payroll', status: 'pending_approval', attachments: ['aws-invoice.pdf'], createdAt: ago(5) },
  { id: 'tex-2', code: 'EXP-0210', employeeId: 'emp-142', employeeName: 'Omar Farooq', categoryId: 'ec-travel', amount: 860, currency: 'SAR', expenseDate: d(-3), description: 'Flight to Jeddah — client workshop.', settlement: 'advance', advanceId: 'adv-7', status: 'pending_approval', attachments: ['boarding-pass.pdf'], createdAt: ago(3) },
];
export const TEAM_ADVANCES: Advance[] = [
  { id: 'tadv-1', code: 'ADV-0009', employeeId: 'emp-142', employeeName: 'Omar Farooq', name: 'Conference - LEAP 2027', amount: 4000, amountUsed: 0, currency: 'SAR', purpose: 'Registration and hotel for LEAP tech conference.', status: 'pending_approval', createdAt: ago(1) },
];
export const TEAM_LOANS: Loan[] = [
  { ...myLoans('emp-142', 'Omar Farooq')[1], id: 'tln-1' },
  {
    id: 'tln-2', code: 'LN-0045', employeeId: 'emp-103', employeeName: 'Bilal Ahmed', principal: 12000, monthlyDeduction: 1000, outstanding: 12000, startDate: d(0), endDate: d(365),
    reason: 'Wedding expenses.', status: 'pending_approval', createdAt: ago(3), schedule: schedule(12000, 1000, 1, 0), history: [{ month: 'Submitted', status: 'Pending', note: 'Loan request submitted' }],
  },
];
