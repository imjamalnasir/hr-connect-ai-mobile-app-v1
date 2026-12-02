/**
 * App state + actions. In demo mode everything is held in memory; each action notes the
 * backend endpoint it maps to (same endpoints the web app calls via hrconnect-frontend/src/api).
 */
import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import * as M from '../data/mock';
import type {
  Advance, AppNotification, ApprovalKind, AssetRequest, Employee, Expense, LeaveRequest, Loan, Session, Ticket,
} from '../data/types';
import { todayIso } from '../lib/format';

type Result = { ok: true } | { ok: false; error: string };

interface AppState {
  session: Session | null;
  employee: Employee;
  isApprover: boolean;
  // data
  leaves: LeaveRequest[];
  loans: Loan[];
  expenses: Expense[];
  advances: Advance[];
  assetRequests: AssetRequest[];
  notifications: AppNotification[];
  tickets: Ticket[];
  team: { leaves: LeaveRequest[]; expenses: Expense[]; advances: Advance[]; loans: Loan[] };
  unreadCount: number;
  pendingApprovals: number;
  // auth
  login: (email: string, password: string) => Promise<Result | { ok: false; requiresPasswordReset: true; email: string }>;
  logout: () => void;
  forgotPassword: (email: string) => Promise<Result>;
  verifyOtp: (email: string, otp: string) => Promise<Result>;
  resetPassword: (password: string) => Promise<Result>;
  activateAccount: (email: string, currentPassword: string, newPassword: string) => Promise<Result>;
  changePassword: (current: string, next: string) => Promise<Result>;
  // self-service
  updateContact: (c: { personalEmail: string; personalPhone: string }) => void;
  saveLeave: (r: { id?: string; leaveTypeId: string; startDate: string; endDate: string; days: number; reason: string; attachments: string[] }) => void;
  deleteLeave: (id: string) => void;
  saveLoan: (l: { id?: string; principal: number; months: number; reason: string }) => void;
  deleteLoan: (id: string) => void;
  saveExpense: (e: Omit<Expense, 'id' | 'code' | 'employeeId' | 'employeeName' | 'status' | 'createdAt' | 'currency'> & { id?: string }) => void;
  deleteExpense: (id: string) => void;
  resubmitExpense: (id: string) => void;
  saveAdvance: (a: { id?: string; name: string; amount: number; purpose: string }) => void;
  deleteAdvance: (id: string) => void;
  requestAsset: (r: Omit<AssetRequest, 'id' | 'status' | 'requestDate'>) => void;
  markRead: (ids: string[]) => void;
  markAllRead: () => void;
  createTicket: (t: Pick<Ticket, 'subject' | 'description' | 'category' | 'priority' | 'module'>) => string;
  commentTicket: (id: string, body: string) => void;
  decide: (kind: ApprovalKind, id: string, decision: 'approve' | 'reject', rejectionReason?: string) => void;
}

const Ctx = createContext<AppState | null>(null);
const wait = (ms = 450) => new Promise((r) => setTimeout(r, ms));
let seq = 100;
const nextId = (p: string) => `${p}-${++seq}`;

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [password, setPassword] = useState(M.DEMO_PASSWORD);
  const [employee, setEmployee] = useState<Employee>(M.DEMO_ACCOUNTS['employee@hrconnect.ai'].employee);
  const [leaves, setLeaves] = useState<LeaveRequest[]>([]);
  const [loans, setLoans] = useState<Loan[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [advances, setAdvances] = useState<Advance[]>([]);
  const [assetRequests, setAssetRequests] = useState<AssetRequest[]>(M.MY_ASSET_REQUESTS);
  const [notifications, setNotifications] = useState<AppNotification[]>(M.NOTIFICATIONS);
  const [tickets, setTickets] = useState<Ticket[]>(M.TICKETS);
  const [team, setTeam] = useState({ leaves: M.TEAM_LEAVES, expenses: M.TEAM_EXPENSES, advances: M.TEAM_ADVANCES, loans: M.TEAM_LOANS });

  const isApprover = !!session?.user.roles.some((r) => r === 'hr' || r === 'admin');
  const fullName = `${employee.firstName} ${employee.lastName}`;

  /* ---------- auth: POST /auth/login, /auth/forgot-password, /auth/verify-otp, /auth/reset-password, /auth/activate-account ---------- */
  const startSession = (email: string) => {
    const acct = M.DEMO_ACCOUNTS[email];
    const emp = acct.employee;
    const name = `${emp.firstName} ${emp.lastName}`;
    setEmployee(emp);
    setLeaves(M.myLeaves(emp.id, name));
    setLoans(M.myLoans(emp.id, name));
    setExpenses(M.myExpenses(emp.id, name));
    setAdvances(M.myAdvances(emp.id, name));
    setSession({ accessToken: 'demo-token', user: { id: `u-${emp.id}`, email, roles: acct.roles }, employee: emp });
  };

  const login: AppState['login'] = async (email, pw) => {
    await wait();
    const key = email.trim().toLowerCase();
    if (key === 'new@hrconnect.ai' && pw === 'Temp@1234') return { ok: false, requiresPasswordReset: true, email: key };
    if (!M.DEMO_ACCOUNTS[key] || pw !== password) return { ok: false, error: 'Wrong email or password.' };
    startSession(key);
    return { ok: true };
  };
  const logout = () => setSession(null);
  const forgotPassword = async (_email: string): Promise<Result> => {
    await wait();
    return { ok: true };
  };
  const verifyOtp = async (_email: string, otp: string): Promise<Result> => {
    await wait();
    return otp === '123456' ? { ok: true } : { ok: false, error: 'Invalid or expired OTP. Please try again.' };
  };
  const resetPassword = async (pw: string): Promise<Result> => {
    await wait();
    setPassword(pw);
    return { ok: true };
  };
  const activateAccount = async (email: string, current: string, next: string): Promise<Result> => {
    await wait();
    if (current !== 'Temp@1234') return { ok: false, error: 'The temporary password is incorrect.' };
    setPassword(next);
    startSession(email.toLowerCase() === 'new@hrconnect.ai' ? 'employee@hrconnect.ai' : email.toLowerCase() in M.DEMO_ACCOUNTS ? email.toLowerCase() : 'employee@hrconnect.ai');
    return { ok: true };
  };
  /* PATCH /users/me/password */
  const changePassword = async (current: string, next: string): Promise<Result> => {
    await wait();
    if (current !== password) return { ok: false, error: 'Current password is incorrect.' };
    if (current === next) return { ok: false, error: 'Choose a different password' };
    setPassword(next);
    return { ok: true };
  };

  /* PATCH /employees/me/contact */
  const updateContact: AppState['updateContact'] = (c) => setEmployee((e) => ({ ...e, ...c }));

  /* POST /leave-requests | PATCH /leave-requests/:id | DELETE /leave-requests/:id */
  const saveLeave: AppState['saveLeave'] = (r) => {
    if (r.id) {
      setLeaves((ls) => ls.map((l) => (l.id === r.id ? { ...l, ...r, id: l.id } : l)));
    } else {
      setLeaves((ls) => [{ ...r, id: nextId('lr'), employeeId: employee.id, employeeName: fullName, status: 'pending', createdAt: new Date().toISOString() }, ...ls]);
    }
  };
  const deleteLeave = (id: string) => setLeaves((ls) => ls.filter((l) => l.id !== id));

  /* POST /loans { employeeId, principal, monthlyDeduction, startDate, endDate, reason } */
  const saveLoan: AppState['saveLoan'] = ({ id, principal, months, reason }) => {
    const emi = Math.ceil((principal / months) * 100) / 100;
    const end = new Date();
    end.setMonth(end.getMonth() + months);
    const base = { principal, monthlyDeduction: emi, outstanding: principal, reason, startDate: todayIso(), endDate: end.toISOString().slice(0, 10) };
    const sched = Array.from({ length: months }, (_, i) => {
      const due = new Date();
      due.setMonth(due.getMonth() + i + 1, 1);
      const amt = i === months - 1 ? +(principal - emi * (months - 1)).toFixed(2) : emi;
      return { installmentNumber: i + 1, dueDate: due.toISOString().slice(0, 10), amount: amt, balanceAfter: Math.max(0, +(principal - emi * (i + 1)).toFixed(2)), status: 'pending' as const };
    });
    if (id) setLoans((ls) => ls.map((l) => (l.id === id ? { ...l, ...base, status: 'pending_approval', schedule: sched } : l)));
    else
      setLoans((ls) => [
        { ...base, id: nextId('ln'), code: `LN-00${seq}`, employeeId: employee.id, employeeName: fullName, status: 'pending_approval', createdAt: new Date().toISOString(), schedule: sched, history: [{ month: 'Submitted', status: 'Pending', note: 'Loan request submitted' }] },
        ...ls,
      ]);
  };
  const deleteLoan = (id: string) => setLoans((ls) => ls.filter((l) => l.id !== id));

  /* POST /expenses | PATCH /expenses/:id | POST /expenses/:id/resubmit | DELETE /expenses/:id */
  const saveExpense: AppState['saveExpense'] = (e) => {
    if (e.id) setExpenses((xs) => xs.map((x) => (x.id === e.id ? { ...x, ...e, id: x.id } : x)));
    else
      setExpenses((xs) => [
        { ...e, id: nextId('ex'), code: `EXP-0${seq + 120}`, employeeId: employee.id, employeeName: fullName, status: 'pending_approval', currency: employee.payCurrency, createdAt: new Date().toISOString() },
        ...xs,
      ]);
  };
  const deleteExpense = (id: string) => setExpenses((xs) => xs.filter((x) => x.id !== id));
  const resubmitExpense = (id: string) => setExpenses((xs) => xs.map((x) => (x.id === id ? { ...x, status: 'pending_approval', rejectionReason: undefined } : x)));

  /* POST /advances | PATCH /advances/:id | DELETE /advances/:id */
  const saveAdvance: AppState['saveAdvance'] = (a) => {
    if (a.id) setAdvances((xs) => xs.map((x) => (x.id === a.id ? { ...x, ...a, id: x.id } : x)));
    else
      setAdvances((xs) => [
        { ...a, id: nextId('adv'), code: `ADV-00${seq % 100}`, employeeId: employee.id, employeeName: fullName, amountUsed: 0, currency: employee.payCurrency, status: 'pending_approval', createdAt: new Date().toISOString() },
        ...xs,
      ]);
  };
  const deleteAdvance = (id: string) => setAdvances((xs) => xs.filter((x) => x.id !== id));

  /* POST /asset-requests (backend not ported yet) */
  const requestAsset: AppState['requestAsset'] = (r) => setAssetRequests((xs) => [{ ...r, id: nextId('ar'), status: 'pending', requestDate: todayIso() }, ...xs]);

  /* POST /notifications/mark-read { ids } | POST /notifications/mark-all-read */
  const markRead = useCallback((ids: string[]) => {
    const now = new Date().toISOString();
    setNotifications((ns) => ns.map((n) => (ids.includes(n.id) && !n.readAt ? { ...n, readAt: now } : n)));
  }, []);
  const markAllRead = () => {
    const now = new Date().toISOString();
    setNotifications((ns) => ns.map((n) => (n.readAt ? n : { ...n, readAt: now })));
  };

  /* POST /tickets | POST /tickets/:id/messages */
  const createTicket: AppState['createTicket'] = (t) => {
    const id = nextId('tk');
    const now = new Date().toISOString();
    setTickets((ts) => [
      { ...t, id, ticketNumber: `TCK-1${seq}`, status: 'new', createdAt: now, updatedAt: now, messages: [], history: [{ at: now, text: 'Ticket created' }] },
      ...ts,
    ]);
    return id;
  };
  const commentTicket = (id: string, body: string) => {
    const now = new Date().toISOString();
    setTickets((ts) => ts.map((t) => (t.id === id ? { ...t, updatedAt: now, messages: [...t.messages, { id: nextId('m'), author: fullName, fromSupport: false, body, createdAt: now }] } : t)));
  };

  /* POST /{leave-requests|expenses|advances|loans}/:id/decision { decision, rejectionReason? } */
  const decide: AppState['decide'] = (kind, id, decision, rejectionReason) => {
    setTeam((t) => {
      const next = { ...t };
      if (kind === 'leave') next.leaves = t.leaves.map((x) => (x.id === id ? { ...x, status: decision === 'approve' ? 'approved' : 'rejected', rejectionReason } : x));
      if (kind === 'expense') next.expenses = t.expenses.map((x) => (x.id === id ? { ...x, status: decision === 'approve' ? 'approved' : 'rejected', rejectionReason } : x));
      if (kind === 'advance') next.advances = t.advances.map((x) => (x.id === id ? { ...x, status: decision === 'approve' ? 'approved' : 'rejected', rejectionReason } : x));
      if (kind === 'loan') next.loans = t.loans.map((x) => (x.id === id ? { ...x, status: decision === 'approve' ? 'approved' : 'rejected', rejectionReason } : x));
      return next;
    });
  };

  const unreadCount = notifications.filter((n) => !n.readAt).length;
  const pendingApprovals =
    team.leaves.filter((x) => x.status === 'pending').length +
    team.expenses.filter((x) => x.status === 'pending_approval').length +
    team.advances.filter((x) => x.status === 'pending_approval').length +
    team.loans.filter((x) => x.status === 'pending_approval').length;

  const value = useMemo<AppState>(
    () => ({
      session, employee, isApprover, leaves, loans, expenses, advances, assetRequests, notifications, tickets, team, unreadCount, pendingApprovals,
      login, logout, forgotPassword, verifyOtp, resetPassword, activateAccount, changePassword, updateContact, saveLeave, deleteLeave, saveLoan, deleteLoan,
      saveExpense, deleteExpense, resubmitExpense, saveAdvance, deleteAdvance, requestAsset, markRead, markAllRead, createTicket, commentTicket, decide,
    }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [session, employee, leaves, loans, expenses, advances, assetRequests, notifications, tickets, team, password],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error('useApp outside AppProvider');
  return v;
}
