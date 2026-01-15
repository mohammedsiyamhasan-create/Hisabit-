
export type Language = 'en' | 'bn';
export type Theme = 'light' | 'dark';
export type TransactionType = 'income' | 'expense';
export type CurrencyPosition = 'prefix' | 'suffix';

export interface Transaction {
  id: string;
  amount: number;
  category: string;
  type: TransactionType;
  date: string;
  note: string;
}

export interface PlannedExpense {
  id: string;
  amount: number;
  category: string;
  targetDate: 'today' | 'tomorrow';
  note: string;
}

export interface AppState {
  transactions: Transaction[];
  plannedExpenses: PlannedExpense[];
  language: Language;
  theme: Theme;
  pin: string | null;
  isLocked: boolean;
  userName?: string;
  mobileNumber?: string;
  email?: string;
  location?: string;
  bio?: string;
  joiningDate?: string;
}

export interface TranslationStrings {
  appName: string;
  totalBalance: string;
  totalIncome: string;
  totalIncomeLong: string;
  totalExpense: string;
  totalExpenseLong: string;
  recentTransactions: string;
  addTransaction: string;
  amount: string;
  category: string;
  type: string;
  income: string;
  expense: string;
  note: string;
  date: string;
  save: string;
  cancel: string;
  settings: string;
  language: string;
  darkMode: string;
  changePin: string;
  setupPin: string;
  enterPin: string;
  newPin: string;
  confirmPin: string;
  reports: string;
  downloadReport: string;
  noTransactions: string;
  dashboard: string;
  developerContact: string;
  invalidPin: string;
  pinSaved: string;
  delete: string;
  history: string;
  monthlyReport: string;
  dailyReport: string;
  trends: string;
  monthly: string;
  yearly: string;
  search: string;
  filters: string;
  minAmount: string;
  maxAmount: string;
  clearFilters: string;
  allCategories: string;
  currencySymbol: string;
  currencyPosition: string;
  prefix: string;
  suffix: string;
  userName: string;
  mobileNumber: string;
  profile: string;
  planner: string;
  addPlan: string;
  planned: string;
  today: string;
  tomorrow: string;
  planNote: string;
  noPlans: string;
  email: string;
  location: string;
  bio: string;
  editProfile: string;
  memberSince: string;
  security: string;
  enterCurrentPin: string;
  enterNewPin: string;
  confirmNewPin: string;
  pinChangedSuccess: string;
  pinMismatch: string;
  currentPinIncorrect: string;
  quranVerse: string;
  quranReference: string;
}
