import type { NavigatorScreenParams } from '@react-navigation/native';

export type AuthStackParamList = {
  Login: { email?: string } | undefined;
  ForgotPassword: { email?: string } | undefined;
  ActivateAccount: { email?: string; currentPassword?: string } | undefined;
};

export type TabParamList = {
  Home: undefined;
  Leave: { view?: 'requests' | 'balances' } | undefined;
  Pay: undefined;
  Claims: { tab?: 'expenses' | 'advances' } | undefined;
  More: undefined;
};

export type AppStackParamList = {
  Tabs: NavigatorScreenParams<TabParamList>;
  // Profile
  Profile: undefined;
  EditContact: undefined;
  // Leave
  ApplyLeave: { id?: string; start?: string } | undefined;
  LeaveDetail: { id: string };
  // Pay
  PayslipDetail: { id: string };
  Loans: undefined;
  LoanDetail: { id: string };
  ApplyLoan: { id?: string } | undefined;
  // Claims
  ExpenseDetail: { id: string };
  NewExpense: { id?: string } | undefined;
  AdvanceDetail: { id: string };
  NewAdvance: { id?: string } | undefined;
  // More
  MyAssets: undefined;
  AssetStore: undefined;
  IdCard: undefined;
  Notifications: undefined;
  Policies: undefined;
  PolicyDetail: { id: string };
  Tickets: undefined;
  TicketDetail: { id: string };
  NewTicket: undefined;
  AccountSettings: undefined;
  // Approvals (manager / HR)
  Approvals: undefined;
  ApprovalDetail: { kind: 'leave' | 'expense' | 'advance' | 'loan'; id: string };
};
