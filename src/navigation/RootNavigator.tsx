import React from 'react';
import { Platform } from 'react-native';
import { NavigationContainer, DefaultTheme, LinkingOptions } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Feather } from '@expo/vector-icons';
import { useApp } from '../context/AppContext';
import { colors, fonts } from '../theme';
import type { AppStackParamList, AuthStackParamList, TabParamList } from './types';

import LoginScreen from '../screens/auth/LoginScreen';
import ForgotPasswordScreen from '../screens/auth/ForgotPasswordScreen';
import ActivateAccountScreen from '../screens/auth/ActivateAccountScreen';
import HomeScreen from '../screens/home/HomeScreen';
import ProfileScreen from '../screens/home/ProfileScreen';
import EditContactScreen from '../screens/home/EditContactScreen';
import LeaveScreen from '../screens/leave/LeaveScreen';
import ApplyLeaveScreen from '../screens/leave/ApplyLeaveScreen';
import LeaveDetailScreen from '../screens/leave/LeaveDetailScreen';
import PayScreen from '../screens/pay/PayScreen';
import PayslipDetailScreen from '../screens/pay/PayslipDetailScreen';
import LoansScreen from '../screens/pay/LoansScreen';
import LoanDetailScreen from '../screens/pay/LoanDetailScreen';
import ApplyLoanScreen from '../screens/pay/ApplyLoanScreen';
import ClaimsScreen from '../screens/claims/ClaimsScreen';
import ExpenseDetailScreen from '../screens/claims/ExpenseDetailScreen';
import NewExpenseScreen from '../screens/claims/NewExpenseScreen';
import AdvanceDetailScreen from '../screens/claims/AdvanceDetailScreen';
import NewAdvanceScreen from '../screens/claims/NewAdvanceScreen';
import MoreScreen from '../screens/more/MoreScreen';
import MyAssetsScreen from '../screens/more/MyAssetsScreen';
import AssetStoreScreen from '../screens/more/AssetStoreScreen';
import IdCardScreen from '../screens/more/IdCardScreen';
import NotificationsScreen from '../screens/more/NotificationsScreen';
import PoliciesScreen from '../screens/more/PoliciesScreen';
import PolicyDetailScreen from '../screens/more/PolicyDetailScreen';
import TicketsScreen from '../screens/more/TicketsScreen';
import TicketDetailScreen from '../screens/more/TicketDetailScreen';
import NewTicketScreen from '../screens/more/NewTicketScreen';
import AccountSettingsScreen from '../screens/more/AccountSettingsScreen';
import ApprovalsScreen from '../screens/approvals/ApprovalsScreen';
import ApprovalDetailScreen from '../screens/approvals/ApprovalDetailScreen';

const AuthStack = createNativeStackNavigator<AuthStackParamList>();
const AppStack = createNativeStackNavigator<AppStackParamList>();
const Tab = createBottomTabNavigator<TabParamList>();

const navTheme = {
  ...DefaultTheme,
  colors: { ...DefaultTheme.colors, primary: colors.primary, background: colors.background, card: colors.card, text: colors.foreground, border: colors.border },
};

const stackOptions = {
  headerTintColor: colors.primary,
  headerTitleStyle: { fontFamily: fonts.semibold, color: colors.foreground, fontSize: 17 },
  headerShadowVisible: false,
  headerStyle: { backgroundColor: colors.background },
  headerBackTitle: 'Back',
  contentStyle: { backgroundColor: colors.background },
} as const;

const TAB_ICONS: Record<keyof TabParamList, React.ComponentProps<typeof Feather>['name']> = {
  Home: 'home',
  Leave: 'calendar',
  Pay: 'credit-card',
  Claims: 'file-text',
  More: 'grid',
};

function Tabs() {
  const { unreadCount, pendingApprovals, isApprover } = useApp();
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        ...stackOptions,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarLabelStyle: { fontFamily: fonts.medium, fontSize: 11 },
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border, height: Platform.OS === 'web' ? 64 : undefined, paddingTop: 4 },
        tabBarIcon: ({ color, size }) => <Feather name={TAB_ICONS[route.name]} size={size - 2} color={color} />,
      })}
    >
      <Tab.Screen name="Home" component={HomeScreen} options={{ headerShown: false }} />
      <Tab.Screen name="Leave" component={LeaveScreen} options={{ title: 'My Leaves', tabBarLabel: 'Leave' }} />
      <Tab.Screen name="Pay" component={PayScreen} options={{ title: 'My Pay', tabBarLabel: 'Pay' }} />
      <Tab.Screen name="Claims" component={ClaimsScreen} options={{ title: 'My Claims', tabBarLabel: 'Claims' }} />
      <Tab.Screen
        name="More"
        component={MoreScreen}
        options={{
          title: 'More',
          tabBarBadge: unreadCount + (isApprover ? pendingApprovals : 0) || undefined,
          tabBarBadgeStyle: { backgroundColor: colors.destructive, fontSize: 10 },
        }}
      />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { isApprover } = useApp();
  return (
    <AppStack.Navigator screenOptions={stackOptions}>
      <AppStack.Screen name="Tabs" component={Tabs} options={{ headerShown: false }} />
      <AppStack.Screen name="Profile" component={ProfileScreen} options={{ title: 'My Profile' }} />
      <AppStack.Screen name="EditContact" component={EditContactScreen} options={{ title: 'Contact details', presentation: 'modal' }} />
      <AppStack.Screen name="ApplyLeave" component={ApplyLeaveScreen} options={{ title: 'New Leave Request', presentation: 'modal' }} />
      <AppStack.Screen name="LeaveDetail" component={LeaveDetailScreen} options={{ title: 'Leave Request Details' }} />
      <AppStack.Screen name="PayslipDetail" component={PayslipDetailScreen} options={{ title: 'Payslip' }} />
      <AppStack.Screen name="Loans" component={LoansScreen} options={{ title: 'My Loans' }} />
      <AppStack.Screen name="LoanDetail" component={LoanDetailScreen} options={{ title: 'Loan Details' }} />
      <AppStack.Screen name="ApplyLoan" component={ApplyLoanScreen} options={{ title: 'New Loan', presentation: 'modal' }} />
      <AppStack.Screen name="ExpenseDetail" component={ExpenseDetailScreen} options={{ title: 'Expense Details' }} />
      <AppStack.Screen name="NewExpense" component={NewExpenseScreen} options={{ title: 'New Expense', presentation: 'modal' }} />
      <AppStack.Screen name="AdvanceDetail" component={AdvanceDetailScreen} options={{ title: 'Advance Details' }} />
      <AppStack.Screen name="NewAdvance" component={NewAdvanceScreen} options={{ title: 'Request Advance', presentation: 'modal' }} />
      <AppStack.Screen name="MyAssets" component={MyAssetsScreen} options={{ title: 'My Assets' }} />
      <AppStack.Screen name="AssetStore" component={AssetStoreScreen} options={{ title: 'Asset Store' }} />
      <AppStack.Screen name="IdCard" component={IdCardScreen} options={{ title: 'My ID Card' }} />
      <AppStack.Screen name="Notifications" component={NotificationsScreen} options={{ title: 'Notifications' }} />
      <AppStack.Screen name="Policies" component={PoliciesScreen} options={{ title: 'Company Policies' }} />
      <AppStack.Screen name="PolicyDetail" component={PolicyDetailScreen} options={{ title: 'Policy' }} />
      <AppStack.Screen name="Tickets" component={TicketsScreen} options={{ title: 'Support' }} />
      <AppStack.Screen name="TicketDetail" component={TicketDetailScreen} options={{ title: 'Ticket' }} />
      <AppStack.Screen name="NewTicket" component={NewTicketScreen} options={{ title: 'New Ticket', presentation: 'modal' }} />
      <AppStack.Screen name="AccountSettings" component={AccountSettingsScreen} options={{ title: 'Settings' }} />
      {isApprover ? (
        <>
          <AppStack.Screen name="Approvals" component={ApprovalsScreen} options={{ title: 'Approvals' }} />
          <AppStack.Screen name="ApprovalDetail" component={ApprovalDetailScreen} options={{ title: 'Review Request' }} />
        </>
      ) : null}
    </AppStack.Navigator>
  );
}

function AuthNavigator() {
  return (
    <AuthStack.Navigator screenOptions={{ ...stackOptions, headerShown: false }}>
      <AuthStack.Screen name="Login" component={LoginScreen} />
      <AuthStack.Screen name="ForgotPassword" component={ForgotPasswordScreen} />
      <AuthStack.Screen name="ActivateAccount" component={ActivateAccountScreen} />
    </AuthStack.Navigator>
  );
}

/** Deep links (also gives each screen a URL on Expo web — handy for review). */
const linking: LinkingOptions<any> = {
  prefixes: ['hrconnect://'],
  config: {
    screens: {
      Login: 'login',
      ForgotPassword: 'forgot-password',
      ActivateAccount: 'activate-account',
      Tabs: { screens: { Home: '', Leave: 'leave', Pay: 'pay', Claims: 'claims', More: 'more' } },
      Profile: 'profile',
      EditContact: 'profile/contact',
      ApplyLeave: 'leave/new',
      LeaveDetail: 'leave/:id',
      PayslipDetail: 'payslips/:id',
      Loans: 'loans',
      ApplyLoan: 'loans/new',
      LoanDetail: 'loans/:id',
      NewExpense: 'expenses/new',
      ExpenseDetail: 'expenses/:id',
      NewAdvance: 'advances/new',
      AdvanceDetail: 'advances/:id',
      MyAssets: 'assets/mine',
      AssetStore: 'assets/store',
      IdCard: 'id-card',
      Notifications: 'notifications',
      Policies: 'policies',
      PolicyDetail: 'policies/:id',
      Tickets: 'tickets',
      NewTicket: 'tickets/new',
      TicketDetail: 'tickets/:id',
      AccountSettings: 'account-settings',
      Approvals: 'approvals',
      ApprovalDetail: 'approvals/:kind/:id',
    },
  },
};

export default function RootNavigator() {
  const { session } = useApp();
  return (
    <NavigationContainer theme={navTheme} linking={linking} documentTitle={{ formatter: (o, r) => `${o?.title ?? r?.name ?? 'HRConnect.AI'} · HRConnect.AI` }}>
      {session ? <AppNavigator /> : <AuthNavigator />}
    </NavigationContainer>
  );
}
