
import React, { useState, useEffect, useMemo, useCallback, memo } from 'react';
import { 
  Plus, Settings, PieChart, Home, Trash2, 
  ArrowUpCircle, ArrowDownCircle, Download,
  Globe, Moon, Sun, Lock, X, Search, SlidersHorizontal, 
  FileText, Check, ChevronRight,
  Facebook, Mail, Send, Calendar, Target, Shield,
  ChevronLeft, Share2, Globe2, Quote, User, AlertTriangle, RefreshCcw
} from 'lucide-react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer
} from 'recharts';
import { 
  Transaction, TransactionType, Language, Theme, CurrencyPosition, PlannedExpense 
} from './types';
import { TRANSLATIONS, CATEGORIES, SOCIAL_LINKS } from './constants';
import { formatCurrency, exportTransactionsToCSV, exportTransactionsToPDF, getStorageData, setStorageData } from './utils';

// --- Performance Optimized Sub-Components ---

const AppLogo = memo(({ size = 'sm' }: { size?: 'sm' | 'lg' }) => {
  const isLarge = size === 'lg';
  return (
    <div className="relative group select-none flex items-center justify-center">
      <div className={`relative ${isLarge ? 'w-24 h-24' : 'w-14 h-14'} transition-all duration-500 ease-out group-hover:scale-110`}>
        <svg viewBox="0 0 100 100" className="w-full h-full drop-shadow-xl">
          <path d="M22 42 L36 28 V62 L22 76 Z" fill="currentColor" className="text-[#1F1F1F] dark:text-slate-100 transition-colors duration-500" />
          <path d="M43 28 L57 14 V46 H43 Z" fill="currentColor" className="text-[#1F1F1F] dark:text-slate-100 transition-colors duration-500" />
          <path d="M43 54 H57 V90 L43 76 Z" fill="currentColor" className="text-[#1F1F1F] dark:text-slate-100 transition-colors duration-500" />
          <path d="M64 28 L78 42 V76 L64 62 Z" fill="currentColor" className="text-[#1F1F1F] dark:text-slate-100 transition-colors duration-500" />
        </svg>
      </div>
    </div>
  );
});

const PinScreen = memo(({ onUnlock, storedPin, language }: { onUnlock: (pin: string) => void; storedPin: string | null; language: Language; }) => {
  const t = TRANSLATIONS[language];
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);

  const handlePress = useCallback((v: string) => {
    if (pin.length >= 4) return;
    const nextPin = pin + v;
    setPin(nextPin);

    if (nextPin.length === 4) {
      if (!storedPin || nextPin === storedPin) {
        setTimeout(() => onUnlock(nextPin), 150);
      } else {
        setError(true);
        setTimeout(() => { setError(false); setPin(''); }, 600);
      }
    }
  }, [pin, storedPin, onUnlock]);

  const handleDel = useCallback(() => setPin(p => p.slice(0, -1)), []);

  return (
    <div className={`fixed inset-0 bg-white dark:bg-[#0a0c1b] z-50 flex flex-col items-center justify-center p-6 transition-colors ${language === 'bn' ? 'font-bangla' : ''}`}>
      <div className="mb-10 text-center animate-in zoom-in duration-700">
        <div className="mx-auto mb-6 flex justify-center"><AppLogo size="lg" /></div>
        <h1 className="text-4xl font-black text-[#1F1F1F] dark:text-white tracking-tighter mb-2">
          {!storedPin ? (language === 'bn' ? 'স্বাগতম' : 'Welcome') : t.appName}
        </h1>
        <p className="text-slate-400 font-bold uppercase text-[10px] tracking-[0.4em]">
          {!storedPin ? (language === 'bn' ? '৪ সংখ্যার পিন সেট করুন' : 'Set your 4-digit PIN') : t.enterPin}
        </p>
      </div>
      <div className={`flex gap-4 mb-12 ${error ? 'animate-shake' : ''}`}>
        {[...Array(4)].map((_, i) => (
          <div key={i} className={`w-4 h-4 rounded-full border-2 transition-all duration-300 ${pin.length > i ? 'bg-[#1F1F1F] border-[#1F1F1F] dark:bg-white dark:border-white scale-125 shadow-lg' : 'border-slate-300 dark:border-slate-800'}`} />
        ))}
      </div>
      <div className="grid grid-cols-3 gap-5 w-full max-w-[280px]">
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'del'].map((val, idx) => (
          <button
            key={idx}
            onClick={() => val === 'del' ? handleDel() : val !== '' && handlePress(val.toString())}
            className={`h-16 w-16 rounded-[20px] flex items-center justify-center text-xl font-bold transition-all active:scale-90 ${
              val === '' ? 'invisible' : 'bg-slate-50 dark:bg-[#161a33] text-slate-800 dark:text-white border border-slate-100 dark:border-white/5 shadow-sm active:bg-[#1F1F1F] active:text-white'
            }`}
          >
            {val === 'del' ? <Trash2 className="text-rose-500" size={20} /> : val}
          </button>
        ))}
      </div>
    </div>
  );
});

const MonthPicker = memo(({ date, onChange, language }: { date: Date; onChange: (d: Date) => void; language: Language }) => {
  const months = language === 'bn' ? 
    ["জানুয়ারি", "ফেব্রুয়ারি", "মার্চ", "এপ্রিল", "মে", "জুন", "জুলাই", "আগস্ট", "সেপ্টেম্বর", "অক্টোবর", "নভেম্বর", "ডিসেম্বর"] :
    ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
  
  return (
    <div className="flex items-center justify-between bg-white dark:bg-[#161a33] rounded-[24px] p-4 mb-6 shadow-sm border border-slate-100 dark:border-white/5">
      <button onClick={() => onChange(new Date(date.getFullYear(), date.getMonth() - 1, 1))} className="w-11 h-11 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl text-slate-400 transition-colors">
        <ChevronLeft size={20} />
      </button>
      <div className="text-center">
        <h3 className="font-black text-slate-900 dark:text-white leading-none mb-1 text-lg">{months[date.getMonth()]}</h3>
        <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{date.getFullYear()}</p>
      </div>
      <button onClick={() => onChange(new Date(date.getFullYear(), date.getMonth() + 1, 1))} className="w-11 h-11 flex items-center justify-center hover:bg-slate-100 dark:hover:bg-white/10 rounded-xl text-slate-400 transition-colors">
        <ChevronRight size={20} />
      </button>
    </div>
  );
});

const TransactionItem = memo(({ trans, language, currencySymbol, currencyPosition, onDelete }: { trans: Transaction; language: Language; currencySymbol: string; currencyPosition: CurrencyPosition; onDelete: (id: string) => void; }) => {
  const [showDelete, setShowDelete] = useState(false);
  return (
    <div className={`relative overflow-hidden bg-white dark:bg-[#161a33] rounded-[22px] shadow-sm border border-slate-100 dark:border-white/5 transition-all duration-300 ${trans.type === 'income' ? 'hover:border-emerald-200 dark:hover:border-emerald-900' : 'hover:border-rose-200 dark:hover:border-rose-900'}`} onClick={() => setShowDelete(!showDelete)}>
      <div className={`p-4 flex items-center justify-between transition-transform duration-300 ${showDelete ? '-translate-x-16' : ''}`}>
        <div className="flex items-center gap-4">
          <div className={`w-12 h-12 rounded-[16px] flex items-center justify-center ${trans.type === 'income' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-500/10' : 'bg-rose-50 text-rose-600 dark:bg-rose-500/10'}`}>
            {trans.type === 'income' ? <ArrowDownCircle size={24} /> : <ArrowUpCircle size={24} />}
          </div>
          <div className="max-w-[140px]">
            <h4 className="font-bold text-[15px] text-slate-900 dark:text-slate-100 truncate">{trans.category}</h4>
            <p className="text-[11px] text-slate-400 font-medium truncate">{trans.note || '---'}</p>
          </div>
        </div>
        <div className="text-right">
          <p className={`font-black text-[15px] ${trans.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}`}>
            {trans.type === 'income' ? '+' : '-'}{formatCurrency(trans.amount, language, currencySymbol, currencyPosition)}
          </p>
          <p className="text-[9px] text-slate-400 font-bold uppercase tracking-tighter mt-1">{trans.date}</p>
        </div>
      </div>
      <button onClick={(e) => { e.stopPropagation(); onDelete(trans.id); }} className="absolute right-0 top-0 bottom-0 w-16 bg-rose-500 text-white flex items-center justify-center active:bg-rose-600 transition-colors"><Trash2 size={20} /></button>
    </div>
  );
});

const PlannedItem = memo(({ plan, language, currencySymbol, currencyPosition, onDelete }: { plan: PlannedExpense; language: Language; currencySymbol: string; currencyPosition: CurrencyPosition; onDelete: (id: string) => void; }) => {
  const t = TRANSLATIONS[language];
  return (
    <div className="relative group bg-slate-50 dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10 rounded-[20px] p-4 flex items-center justify-between transition-all hover:bg-slate-100 dark:hover:bg-white/10">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 bg-white dark:bg-[#161a33] rounded-[14px] flex items-center justify-center text-[#1F1F1F] dark:text-slate-200 shadow-sm border border-slate-100 dark:border-white/5">
          <Target size={18} />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h4 className="font-bold text-[14px] text-slate-800 dark:text-slate-100">{plan.category}</h4>
            <span className={`text-[8px] font-black uppercase px-2 py-0.5 rounded-full ${plan.targetDate === 'today' ? 'bg-[#1F1F1F] text-white' : 'bg-slate-200 text-slate-600 dark:bg-slate-700 dark:text-slate-300'}`}>
              {plan.targetDate === 'today' ? t.today : t.tomorrow}
            </span>
          </div>
          <p className="text-[11px] text-slate-400 font-medium">{plan.note || '---'}</p>
        </div>
      </div>
      <div className="flex items-center gap-4">
        <p className="font-black text-[14px] text-slate-600 dark:text-slate-300">{formatCurrency(plan.amount, language, currencySymbol, currencyPosition)}</p>
        <button onClick={() => onDelete(plan.id)} className="text-slate-300 hover:text-rose-500 transition-colors opacity-0 group-hover:opacity-100 p-2"><Trash2 size={18} /></button>
      </div>
    </div>
  );
});

// --- Modals ---

const ModalWrapper = ({ children, onClose, language }: { children?: React.ReactNode; onClose: () => void; language: Language }) => (
  <div className={`fixed inset-0 z-[60] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-300 ${language === 'bn' ? 'font-bangla' : ''}`}>
    <div className="bg-white dark:bg-[#0a0c1b] w-full max-w-md rounded-t-[36px] sm:rounded-[36px] p-8 shadow-2xl animate-in slide-in-from-bottom-full duration-500 border-t dark:border-white/5">
      {children}
    </div>
    <div className="absolute inset-0 -z-10" onClick={onClose} />
  </div>
);

const AddTransactionModal = memo(({ onClose, onAdd, language }: { onClose: () => void; onAdd: (t: Transaction) => void; language: Language; }) => {
  const t = TRANSLATIONS[language];
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');

  return (
    <ModalWrapper onClose={onClose} language={language}>
      <div className="flex items-center justify-between mb-8"><h2 className="text-2xl font-black text-slate-900 dark:text-white">{t.addTransaction}</h2><button onClick={onClose} className="w-11 h-11 flex items-center justify-center bg-slate-50 dark:bg-[#161a33] rounded-full text-slate-400"><X size={20} /></button></div>
      <form onSubmit={(e) => { e.preventDefault(); if(amount) onAdd({ id: crypto.randomUUID(), amount: Number(amount), type, category, date, note }); }} className="space-y-6">
        <div className="flex p-1.5 bg-slate-100 dark:bg-[#161a33] rounded-[20px]">
          <button type="button" onClick={() => setType('expense')} className={`flex-1 py-3.5 rounded-[16px] font-bold transition-all ${type === 'expense' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400'}`}>{t.expense}</button>
          <button type="button" onClick={() => setType('income')} className={`flex-1 py-3.5 rounded-[16px] font-bold transition-all ${type === 'income' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400'}`}>{t.income}</button>
        </div>
        <div className="space-y-4">
          <div className="text-center py-6"><span className="text-[10px] font-bold text-slate-400 uppercase block mb-1 tracking-widest">{t.amount}</span><input type="number" autoFocus value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-transparent text-center text-6xl font-black focus:outline-none text-slate-900 dark:text-white" placeholder="0" required /></div>
          <div className="grid grid-cols-2 gap-4">
            <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-slate-50 dark:bg-[#161a33] border-none rounded-[18px] p-4.5 font-bold text-slate-900 dark:text-white outline-none">{(type === 'income' ? CATEGORIES.income : CATEGORIES.expense).map(c => <option key={c} value={c}>{c}</option>)}</select>
            <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full bg-slate-50 dark:bg-[#161a33] border-none rounded-[18px] p-4.5 font-bold text-slate-900 dark:text-white outline-none" />
          </div>
          <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder={t.note} className="w-full bg-slate-50 dark:bg-[#161a33] border-none rounded-[18px] p-4.5 font-bold text-slate-900 dark:text-white outline-none" />
        </div>
        <button type="submit" className="w-full py-5 bg-[#1F1F1F] text-white font-black rounded-[24px] shadow-2xl active:scale-95 transition-all text-xl">{t.save}</button>
      </form>
    </ModalWrapper>
  );
});

const AddPlanModal = memo(({ onClose, onAdd, language }: { onClose: () => void; onAdd: (p: PlannedExpense) => void; language: Language; }) => {
  const t = TRANSLATIONS[language];
  const [targetDate, setTargetDate] = useState<'today' | 'tomorrow'>('today');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState(CATEGORIES.expense[0]);
  const [note, setNote] = useState('');

  return (
    <ModalWrapper onClose={onClose} language={language}>
      <div className="flex items-center justify-between mb-8"><div className="flex items-center gap-2"><Target size={22} className="text-slate-400" /><h2 className="text-2xl font-black text-slate-900 dark:text-white">{t.addPlan}</h2></div><button onClick={onClose} className="w-11 h-11 flex items-center justify-center bg-slate-50 dark:bg-[#161a33] rounded-full text-slate-400"><X size={20} /></button></div>
      <form onSubmit={(e) => { e.preventDefault(); if(amount) onAdd({ id: crypto.randomUUID(), amount: Number(amount), category, targetDate, note }); }} className="space-y-6">
        <div className="flex p-1.5 bg-slate-100 dark:bg-[#161a33] rounded-[20px]">
          <button type="button" onClick={() => setTargetDate('today')} className={`flex-1 py-3 rounded-[16px] font-bold transition-all ${targetDate === 'today' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400'}`}>{t.today}</button>
          <button type="button" onClick={() => setTargetDate('tomorrow')} className={`flex-1 py-3 rounded-[16px] font-bold transition-all ${targetDate === 'tomorrow' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400'}`}>{t.tomorrow}</button>
        </div>
        <div className="space-y-4">
          <div className="text-center py-6"><span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">{t.amount}</span><input type="number" autoFocus value={amount} onChange={e => setAmount(e.target.value)} className="w-full bg-transparent text-center text-6xl font-black focus:outline-none text-slate-900 dark:text-white" placeholder="0" required /></div>
          <select value={category} onChange={e => setCategory(e.target.value)} className="w-full bg-slate-50 dark:bg-[#161a33] border-none rounded-[18px] p-4.5 font-bold text-slate-900 dark:text-white outline-none">{CATEGORIES.expense.map(c => <option key={c} value={c}>{c}</option>)}</select>
          <input type="text" value={note} onChange={e => setNote(e.target.value)} placeholder={t.planNote} className="w-full bg-slate-50 dark:bg-[#161a33] border-none rounded-[18px] p-4.5 font-bold text-slate-900 dark:text-white outline-none" />
        </div>
        <button type="submit" className="w-full py-5 bg-[#1F1F1F] text-white font-black rounded-[24px] shadow-2xl active:scale-95 transition-all text-xl">{t.save}</button>
      </form>
    </ModalWrapper>
  );
});

const ChangePinModal = memo(({ currentPin, onClose, onSave, language }: { currentPin: string; onClose: () => void; onSave: (p: string) => void; language: Language; }) => {
  const t = TRANSLATIONS[language];
  const [step, setStep] = useState<0 | 1 | 2>(0);
  const [input, setInput] = useState('');
  const [newPin, setNewPin] = useState('');
  const [error, setError] = useState('');

  const handlePress = useCallback((v: string) => {
    if (input.length >= 4) return;
    const nextInput = input + v;
    setInput(nextInput);
    if (nextInput.length === 4) {
      setTimeout(() => {
        if (step === 0) {
          if (nextInput === currentPin) { setStep(1); setInput(''); } 
          else { setError(t.currentPinIncorrect); setTimeout(() => { setInput(''); setError(''); }, 600); }
        } else if (step === 1) { setNewPin(nextInput); setStep(2); setInput(''); } 
        else if (step === 2) {
          if (nextInput === newPin) { onSave(nextInput); } 
          else { setError(t.pinMismatch); setTimeout(() => { setInput(''); setError(''); }, 600); }
        }
      }, 300);
    }
  }, [input, step, currentPin, newPin, onSave, t]);

  return (
    <div className={`fixed inset-0 z-[70] flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-md ${language === 'bn' ? 'font-bangla' : ''}`}>
      <div className="bg-white dark:bg-[#0a0c1b] w-full max-w-[320px] rounded-[36px] p-8 shadow-2xl relative border border-white/10 animate-in zoom-in-95 duration-300">
        <button onClick={onClose} className="absolute right-6 top-6 text-slate-400"><X size={20} /></button>
        <div className="text-center mb-8"><div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center text-slate-900 dark:text-white mx-auto mb-4 shadow-inner"><Shield size={32} /></div><h2 className="text-xl font-black text-slate-900 dark:text-white tracking-tight">{t.changePin}</h2><p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">{step === 0 ? t.enterCurrentPin : step === 1 ? t.enterNewPin : t.confirmNewPin}</p></div>
        <div className={`flex gap-3.5 justify-center mb-10 ${error ? 'animate-shake' : ''}`}>{[...Array(4)].map((_, i) => (<div key={i} className={`w-3.5 h-3.5 rounded-full border-2 transition-all duration-300 ${input.length > i ? 'bg-[#1F1F1F] border-[#1F1F1F] dark:bg-white dark:border-white scale-125 shadow-md' : 'border-slate-200 dark:border-slate-800'}`} />))}</div>
        {error && <p className="text-rose-500 text-[10px] font-black text-center -mt-6 mb-6 uppercase tracking-tighter">{error}</p>}
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6, 7, 8, 9, '', 0, 'del'].map((val, idx) => (
            <button key={idx} onClick={() => val === 'del' ? setInput(p => p.slice(0, -1)) : val !== '' && handlePress(val.toString())} className={`h-14 w-14 rounded-[18px] flex items-center justify-center text-lg font-bold transition-all active:scale-90 ${val === '' ? 'invisible' : 'bg-slate-50 dark:bg-[#161a33] text-slate-800 dark:text-white border border-slate-100 dark:border-white/5 active:bg-[#1F1F1F] active:text-white shadow-sm'}`}>{val === 'del' ? <Trash2 size={18} /> : val}</button>
          ))}
        </div>
      </div>
    </div>
  );
});

// --- Main App Component ---

export default function App() {
  const [isLocked, setIsLocked] = useState(true);
  const [activeTab, setActiveTab] = useState<'home' | 'reports' | 'settings'>('home');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showPlanModal, setShowPlanModal] = useState(false);
  const [showChangePinModal, setShowChangePinModal] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  
  const [transactions, setTransactions] = useState<Transaction[]>(() => getStorageData('transactions', []));
  const [plannedExpenses, setPlannedExpenses] = useState<PlannedExpense[]>(() => getStorageData('plannedExpenses', []));
  const [language, setLanguage] = useState<Language>(() => getStorageData('language', 'bn'));
  const [theme, setTheme] = useState<Theme>(() => getStorageData('theme', 'light'));
  const [pin, setPin] = useState<string | null>(() => getStorageData('pin', null));
  const [currencySymbol, setCurrencySymbol] = useState<string>(() => getStorageData('currencySymbol', '৳'));
  const [currencyPosition, setCurrencyPosition] = useState<CurrencyPosition>(() => getStorageData('currencyPosition', 'prefix'));
  const [viewDate, setViewDate] = useState(new Date());

  const [userName, setUserName] = useState<string>(() => getStorageData('userName', ''));
  const [mobileNumber, setMobileNumber] = useState<string>(() => getStorageData('mobileNumber', ''));
  const [joiningDate] = useState<string>(() => getStorageData('joiningDate', new Date().toLocaleDateString('bn-BD')));

  useEffect(() => {
    setStorageData('transactions', transactions);
    setStorageData('plannedExpenses', plannedExpenses);
    setStorageData('language', language);
    setStorageData('theme', theme);
    setStorageData('pin', pin);
    setStorageData('userName', userName);
    setStorageData('mobileNumber', mobileNumber);
    setStorageData('joiningDate', joiningDate);
    if (theme === 'dark') document.documentElement.classList.add('dark');
    else document.documentElement.classList.remove('dark');
  }, [transactions, plannedExpenses, language, theme, pin, userName, mobileNumber, joiningDate]);

  const handleUnlock = useCallback((enteredPin: string) => {
    if (!pin) setPin(enteredPin);
    setIsLocked(false);
  }, [pin]);

  const handleResetApp = useCallback(() => {
    const confirmMsg = language === 'bn' 
      ? 'আপনি কি নিশ্চিত? আপনার সকল ডাটা ডিলিট হয়ে যাবে।' 
      : 'Are you sure? All your data will be permanently deleted.';
    if (confirm(confirmMsg)) {
      localStorage.clear();
      window.location.reload();
    }
  }, [language]);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');
  const [filterMinAmount, setFilterMinAmount] = useState('');
  const [filterMaxAmount, setFilterMaxAmount] = useState('');

  const filteredTransactions = useMemo(() => {
    const month = viewDate.getMonth();
    const year = viewDate.getFullYear();
    return transactions.filter(t => {
      const d = new Date(t.date);
      if (d.getMonth() !== month || d.getFullYear() !== year) return false;
      const matchesSearch = t.category.toLowerCase().includes(searchQuery.toLowerCase()) || (t.note && t.note.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesCategory = filterCategory === 'All' || t.category === filterCategory;
      const matchesMin = filterMinAmount === '' || t.amount >= Number(filterMinAmount);
      const matchesMax = filterMaxAmount === '' || t.amount <= Number(filterMaxAmount);
      return matchesSearch && matchesCategory && matchesMin && matchesMax;
    });
  }, [transactions, viewDate, searchQuery, filterCategory, filterMinAmount, filterMaxAmount]);

  const stats = useMemo(() => {
    const currentMonthTransactions = transactions.filter(t => {
      const d = new Date(t.date);
      return d.getMonth() === viewDate.getMonth() && d.getFullYear() === viewDate.getFullYear();
    });
    const income = currentMonthTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
    const expense = currentMonthTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
    return { income, expense, balance: income - expense };
  }, [transactions, viewDate]);

  const chartData = useMemo(() => {
    const month = viewDate.getMonth();
    const year = viewDate.getFullYear();
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    const days = [];
    for (let i = 1; i <= daysInMonth; i++) {
      const dayTrans = transactions.filter(t => {
        const d = new Date(t.date);
        return d.getDate() === i && d.getMonth() === month && d.getFullYear() === year;
      });
      days.push({
        label: i < 10 ? `0${i}` : `${i}`,
        income: dayTrans.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0),
        expense: dayTrans.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0),
      });
    }
    return days;
  }, [transactions, viewDate]);

  const addTransaction = useCallback((t: Transaction) => { setTransactions(prev => [t, ...prev]); setShowAddModal(false); }, []);
  const addPlan = useCallback((p: PlannedExpense) => { setPlannedExpenses(prev => [p, ...prev]); setShowPlanModal(false); }, []);
  const deleteTransaction = useCallback((id: string) => { 
    const confirmMsg = language === 'bn' ? 'এটি ডিলিট করতে চান?' : 'Delete this record?';
    if (confirm(confirmMsg)) setTransactions(prev => prev.filter(t => t.id !== id)); 
  }, [language]);
  const deletePlan = useCallback((id: string) => { setPlannedExpenses(prev => prev.filter(p => p.id !== id)); }, []);

  const t = TRANSLATIONS[language];

  if (isLocked) {
    return <PinScreen storedPin={pin} onUnlock={handleUnlock} language={language} />;
  }

  return (
    <div className={`min-h-screen bg-slate-50 dark:bg-[#0a0c1b] transition-colors pb-32 ${language === 'bn' ? 'font-bangla' : ''}`}>
      <div className="max-w-md mx-auto px-6 pt-10">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-4 group">
            <AppLogo />
            <div className="max-w-[180px]">
              <h1 className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter leading-none">{t.appName}</h1>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mt-1.5 truncate">
                {userName ? `${userName} - ${t.dashboard}` : t.dashboard}
              </p>
            </div>
          </div>
          <button onClick={() => setIsLocked(true)} className="w-12 h-12 bg-white dark:bg-[#161a33] rounded-[18px] flex items-center justify-center text-slate-400 hover:text-slate-900 dark:hover:text-white shadow-sm border border-slate-100 dark:border-white/5 active:scale-95 transition-all">
            <Lock size={18} />
          </button>
        </header>

        <main className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          {activeTab === 'home' && (
            <React.Fragment>
              <MonthPicker date={viewDate} onChange={setViewDate} language={language} />

              <div className="relative overflow-hidden bg-[#1F1F1F] dark:bg-[#161a33] rounded-[36px] p-8 text-white shadow-2xl border border-white/5">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-3xl -mr-32 -mt-32 rounded-full" />
                <div className="relative z-10">
                  <p className="text-white/60 text-[11px] font-bold uppercase tracking-widest mb-1.5">{language === 'en' ? 'Available Balance' : 'বর্তমান ব্যালেন্স'}</p>
                  <h2 className="text-4xl font-black tracking-tighter mb-8 tabular-nums">{formatCurrency(stats.balance, language, currencySymbol, currencyPosition)}</h2>
                  <div className="grid grid-cols-2 gap-3 sm:gap-4">
                    <div className="bg-white/10 dark:bg-emerald-500/10 backdrop-blur-md rounded-[22px] p-3.5 sm:p-4.5 border border-white/10 flex flex-col items-center">
                      <div className="flex items-center gap-2 mb-1.5 self-start">
                        <ArrowDownCircle size={14} className="text-emerald-400" />
                        <span className="text-[9px] font-bold uppercase text-white/50">{t.income}</span>
                      </div>
                      <p className="font-bold text-sm sm:text-lg tabular-nums text-emerald-400">{formatCurrency(stats.income, language, currencySymbol, currencyPosition)}</p>
                    </div>
                    <div className="bg-white/10 dark:bg-rose-500/10 backdrop-blur-md rounded-[22px] p-3.5 sm:p-4.5 border border-white/10 flex flex-col items-center">
                      <div className="flex items-center gap-2 mb-1.5 self-start">
                        <ArrowUpCircle size={14} className="text-rose-400" />
                        <span className="text-[9px] font-bold uppercase text-white/50">{t.expense}</span>
                      </div>
                      <p className="font-bold text-sm sm:text-lg tabular-nums text-rose-400">{formatCurrency(stats.expense, language, currencySymbol, currencyPosition)}</p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-white/5 rounded-[32px] p-7 border border-slate-100 dark:border-white/5 relative overflow-hidden group shadow-sm">
                <div className="absolute -top-4 -right-4 text-slate-100 dark:text-white/5 group-hover:scale-110 transition-transform duration-1000">
                  <Quote size={80} />
                </div>
                <div className="relative z-10">
                  <p className="text-slate-700 dark:text-slate-300 font-medium italic text-[15px] leading-relaxed mb-4">
                    {t.quranVerse}
                  </p>
                  <div className="flex items-center justify-end gap-2">
                    <div className="h-px w-8 bg-slate-200 dark:bg-slate-700" />
                    <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                      {t.quranReference}
                    </p>
                  </div>
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <div className="flex items-center gap-2">
                    <Calendar size={18} className="text-[#1F1F1F] dark:text-slate-400" />
                    <h3 className="font-black text-slate-900 dark:text-white text-lg">{t.planner}</h3>
                  </div>
                  <button onClick={() => setShowPlanModal(true)} className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#1F1F1F] text-white rounded-full text-[10px] font-black uppercase tracking-wider hover:bg-slate-800 transition-all shadow-md">
                    <Plus size={14} /> {t.addPlan}
                  </button>
                </div>
                <div className="space-y-3">
                  {plannedExpenses.length > 0 ? plannedExpenses.map(plan => (
                    <PlannedItem key={plan.id} plan={plan} language={language} currencySymbol={currencySymbol} currencyPosition={currencyPosition} onDelete={deletePlan} />
                  )) : (
                    <div className="p-8 text-center bg-white dark:bg-white/5 border border-dashed border-slate-200 dark:border-white/10 rounded-[28px]">
                      <p className="text-[11px] font-bold text-slate-400">{t.noPlans}</p>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-4">
                <div className="flex items-center justify-between px-1">
                  <h3 className="font-black text-slate-900 dark:text-white text-lg">{t.recentTransactions}</h3>
                  <button onClick={() => setShowFilters(!showFilters)} className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${showFilters ? 'bg-[#1F1F1F] text-white shadow-lg' : 'bg-white dark:bg-[#161a33] text-slate-400 border border-slate-100 dark:border-white/5'}`}><SlidersHorizontal size={18} /></button>
                </div>

                <div className="relative group">
                  <div className="absolute inset-y-0 left-4 flex items-center pointer-events-none text-slate-400 group-focus-within:text-[#1F1F1F] transition-colors"><Search size={18} /></div>
                  <input type="text" value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} placeholder={t.search} className="w-full bg-white dark:bg-[#161a33] border border-slate-100 dark:border-white/5 rounded-[22px] py-4.5 pl-12 pr-4 text-[15px] font-bold text-slate-900 dark:text-white placeholder-slate-400 focus:outline-none focus:ring-4 focus:ring-[#1F1F1F]/5 shadow-sm transition-all" />
                </div>

                <div className="space-y-3">
                  {filteredTransactions.length > 0 ? filteredTransactions.map(tr => (
                    <TransactionItem key={tr.id} trans={tr} language={language} currencySymbol={currencySymbol} currencyPosition={currencyPosition} onDelete={deleteTransaction} />
                  )) : (
                    <div className="text-center py-16 bg-white dark:bg-[#161a33] rounded-[32px] border border-dashed border-slate-200 dark:border-white/10 shadow-sm">
                      <Search className="mx-auto text-slate-200 mb-4" size={40} />
                      <p className="text-slate-400 text-sm font-bold">{t.noTransactions}</p>
                    </div>
                  )}
                </div>
            </React.Fragment>
          )}

          {activeTab === 'reports' && (
            <div className="space-y-8 animate-in fade-in duration-500">
              <div className="flex items-center justify-between">
                <h2 className="text-3xl font-black text-slate-900 dark:text-white">{t.reports}</h2>
                <div className="flex gap-2">
                  <button onClick={() => exportTransactionsToCSV(transactions, 'Hisabit_Report.csv')} title="Export CSV" className="w-11 h-11 bg-white dark:bg-[#161a33] rounded-xl flex items-center justify-center text-emerald-600 shadow-sm border border-slate-100 dark:border-white/5 hover:bg-emerald-50 transition-colors"><Download size={20} /></button>
                  <button onClick={() => exportTransactionsToPDF(transactions, language, currencySymbol, currencyPosition, 'Full Statement', userName, mobileNumber)} title="Export PDF" className="w-11 h-11 bg-white dark:bg-[#161a33] rounded-xl flex items-center justify-center text-[#1F1F1F] dark:text-white shadow-sm border border-slate-100 dark:border-white/5 hover:bg-slate-50 transition-colors"><FileText size={20} /></button>
                </div>
              </div>
              <MonthPicker date={viewDate} onChange={setViewDate} language={language} />
              <div className="bg-white dark:bg-[#161a33] rounded-[36px] p-6 shadow-sm border border-slate-100 dark:border-white/5">
                <h3 className="font-bold text-sm uppercase tracking-widest text-slate-400 mb-8">{t.trends}</h3>
                <div className="h-64">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={chartData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} opacity={0.1} />
                      <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 10, fontWeight: 800, fill: '#94a3b8' }} />
                      <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ borderRadius: '20px', border: 'none', backgroundColor: '#1F1F1F', color: '#fff', boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1)' }} />
                      <Bar name={t.income} dataKey="income" fill="#10b981" radius={[6, 6, 0, 0]} barSize={10} />
                      <Bar name={t.expense} dataKey="expense" fill="#f43f5e" radius={[6, 6, 0, 0]} barSize={10} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          )}

          {activeTab === 'settings' && (
            <div className="space-y-6 animate-in fade-in duration-500 pb-20">
              <div className="bg-[#1F1F1F] rounded-[44px] overflow-hidden shadow-2xl border border-white/5">
                <div className="h-40 bg-gradient-to-br from-[#2d3748] to-[#1a202c] relative rounded-b-[44px]">
                  <div className="absolute -bottom-16 left-8 flex items-end gap-5">
                    <div className="w-32 h-32 bg-white dark:bg-[#161a33] rounded-[44px] p-2 shadow-2xl border border-white/10 flex items-center justify-center overflow-hidden">
                      <div className="w-full h-full bg-slate-50 dark:bg-[#1e2235] rounded-[36px] flex items-center justify-center text-4xl font-black text-[#1F1F1F] dark:text-white">
                        {userName ? userName[0].toUpperCase() : <User size={40} className="text-slate-300" />}
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-20 p-8 space-y-8 text-white">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-2xl font-black mb-2">{userName || (language === 'bn' ? 'ইউজার প্রোফাইল' : 'User Profile')}</h2>
                      <div className="flex gap-4">
                        <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest">
                          {language === 'bn' ? 'ব্যক্তিগত একাউন্ট' : 'Personal Account'}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{joiningDate}</span>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-5">
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{t.userName}</label>
                      <input type="text" value={userName} onChange={(e) => setUserName(e.target.value)} placeholder={language === 'bn' ? 'আপনার নাম' : 'Your Name'} className="w-full bg-white/5 border border-white/10 rounded-[22px] p-4.5 text-[15px] font-bold focus:outline-none focus:ring-2 focus:ring-white/10" />
                    </div>
                    <div className="space-y-3">
                      <label className="text-[11px] font-bold text-slate-400 uppercase tracking-widest">{t.mobileNumber}</label>
                      <input type="tel" value={mobileNumber} onChange={(e) => setMobileNumber(e.target.value)} placeholder="01XXX-XXXXXX" className="w-full bg-white/5 border border-white/10 rounded-[22px] p-4.5 text-[15px] font-bold focus:outline-none focus:ring-2 focus:ring-white/10" />
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-[#161a33] rounded-[36px] p-2 shadow-sm border border-slate-100 dark:border-white/5">
                <button onClick={() => setLanguage(l => l === 'en' ? 'bn' : 'en')} className="w-full flex items-center justify-between p-5 border-b border-slate-50 dark:border-white/5 rounded-t-[32px]">
                  <div className="flex items-center gap-4"><Globe size={22} className="text-slate-400" /><span className="font-bold text-slate-900 dark:text-slate-100">{t.language}</span></div>
                  <span className="text-xs font-black uppercase text-slate-400">{language === 'en' ? 'English' : 'বাংলা'}</span>
                </button>
                <button onClick={() => setTheme(th => th === 'light' ? 'dark' : 'light')} className="w-full flex items-center justify-between p-5 border-b border-slate-50 dark:border-white/5">
                  <div className="flex items-center gap-4">{theme === 'light' ? <Sun size={22} className="text-slate-400" /> : <Moon size={22} className="text-slate-400" />}<span className="font-bold text-slate-900 dark:text-slate-100">Theme</span></div>
                  <span className="text-xs font-black uppercase text-slate-400">{theme}</span>
                </button>
                <button onClick={() => setShowChangePinModal(true)} className="w-full flex items-center justify-between p-5 border-b border-slate-50 dark:border-white/5">
                  <div className="flex items-center gap-4"><Shield size={22} className="text-slate-400" /><span className="font-bold text-slate-900 dark:text-slate-100">{t.changePin}</span></div>
                  <ChevronRight size={18} className="text-slate-300" />
                </button>
                <button onClick={handleResetApp} className="w-full flex items-center justify-between p-5 rounded-b-[32px] text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-500/10 transition-colors">
                  <div className="flex items-center gap-4"><RefreshCcw size={22} /><span className="font-bold">{language === 'bn' ? 'সব ডেটা মুছুন' : 'Reset All Data'}</span></div>
                  <AlertTriangle size={18} />
                </button>
              </div>

              <div className="p-6 text-center">
                 <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-4 opacity-50">{t.developerContact}</p>
                 <div className="flex justify-center gap-4">
                  {SOCIAL_LINKS.map(link => (
                    <a key={link.name} href={link.url} target="_blank" rel="noopener noreferrer" className="w-10 h-10 bg-white dark:bg-[#161a33] rounded-full flex items-center justify-center text-slate-400 hover:text-[#1F1F1F] dark:hover:text-white shadow-sm border border-slate-100 dark:border-white/5 transition-all">
                      {link.type === 'facebook' && <Facebook size={18} />}
                      {link.type === 'mail' && <Mail size={18} />}
                      {link.type === 'send' && <Send size={18} />}
                      {link.type === 'external' && <Globe2 size={18} />}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>

        <nav className="fixed bottom-8 left-1/2 -translate-x-1/2 w-[90%] max-w-sm bg-white dark:bg-[#161a33] rounded-[32px] p-2.5 flex items-center justify-around shadow-2xl border border-slate-100 dark:border-white/5 z-[50]">
          <button onClick={() => setActiveTab('home')} className={`p-4.5 rounded-[22px] transition-all ${activeTab === 'home' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}><Home size={22} strokeWidth={2.5} /></button>
          <button onClick={() => setShowAddModal(true)} className="w-16 h-16 bg-[#1F1F1F] text-white rounded-full flex items-center justify-center shadow-2xl hover:scale-110 active:scale-90 transition-all border-4 border-white dark:border-[#161a33] -mt-8"><Plus size={36} strokeWidth={3} /></button>
          <button onClick={() => setActiveTab('reports')} className={`p-4.5 rounded-[22px] transition-all ${activeTab === 'reports' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}><PieChart size={22} strokeWidth={2.5} /></button>
          <button onClick={() => setActiveTab('settings')} className={`p-4.5 rounded-[22px] transition-all ${activeTab === 'settings' ? 'bg-[#1F1F1F] text-white shadow-lg' : 'text-slate-400 hover:text-slate-600'}`}><Settings size={22} strokeWidth={2.5} /></button>
        </nav>

        {showAddModal && <AddTransactionModal onClose={() => setShowAddModal(false)} onAdd={addTransaction} language={language} />}
        {showPlanModal && <AddPlanModal onClose={() => setShowPlanModal(false)} onAdd={addPlan} language={language} />}
        {showChangePinModal && <ChangePinModal currentPin={pin || ''} onClose={() => setShowChangePinModal(false)} onSave={(newPin) => { setPin(newPin); setShowChangePinModal(false); }} language={language} />}
      </div>
    </div>
  );
}
