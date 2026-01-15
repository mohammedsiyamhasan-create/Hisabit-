
import { Transaction, CurrencyPosition } from './types';
import { jsPDF } from 'jspdf';
import 'jspdf-autotable';

export const formatCurrency = (amount: number, language: 'en' | 'bn', symbol: string = '৳', position: CurrencyPosition = 'prefix') => {
  const locale = language === 'bn' ? 'bn-BD' : 'en-IN';
  const formattedAmount = amount.toLocaleString(locale, { minimumFractionDigits: 0, maximumFractionDigits: 2 });
  
  return position === 'prefix' ? `${symbol} ${formattedAmount}` : `${formattedAmount} ${symbol}`;
};

export const exportTransactionsToCSV = (transactions: Transaction[], filename: string) => {
  const headers = ['Date', 'Type', 'Category', 'Amount', 'Note'];
  const rows = transactions.map(t => [
    t.date,
    t.type,
    t.category,
    t.amount.toString(),
    t.note || ''
  ]);

  const csvContent = [
    headers.join(','),
    ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
  ].join('\n');

  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  if (link.download !== undefined) {
    const url = URL.createObjectURL(blob);
    link.setAttribute('href', url);
    link.setAttribute('download', filename);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  }
};

export const exportTransactionsToPDF = (
  transactions: Transaction[], 
  language: 'en' | 'bn', 
  symbol: string, 
  position: CurrencyPosition,
  reportTitle: string,
  userName?: string,
  mobileNumber?: string
) => {
  const doc = new jsPDF();
  
  // Calculate Summaries
  const totalIncome = transactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const totalExpense = transactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = totalIncome - totalExpense;

  // Header - Branding
  doc.setFontSize(24);
  doc.setTextColor(18, 24, 45); // Dark slate
  doc.setFont('helvetica', 'bold');
  doc.text('HISABIT', 14, 22);
  
  doc.setFontSize(10);
  doc.setTextColor(100);
  doc.setFont('helvetica', 'normal');
  doc.text(reportTitle, 14, 30);
  doc.text(`Generated on: ${new Date().toLocaleString()}`, 14, 36);

  // User Profile Info
  if (userName || mobileNumber) {
    doc.setDrawColor(230);
    doc.line(140, 15, 140, 38);
    doc.setFontSize(9);
    doc.setTextColor(80);
    if (userName) doc.text(`User: ${userName}`, 145, 22);
    if (mobileNumber) doc.text(`Mob: ${mobileNumber}`, 145, 28);
    doc.text(`Status: Verified Account`, 145, 34);
  }

  // Summary Box
  doc.setDrawColor(240);
  doc.setFillColor(248, 250, 252);
  doc.roundedRect(14, 45, 182, 35, 3, 3, 'FD');
  
  doc.setFontSize(12);
  doc.setTextColor(18, 24, 45);
  doc.setFont('helvetica', 'bold');
  doc.text('Financial Statement Summary', 20, 53);
  
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(100);
  doc.text(`Total Income:`, 20, 62);
  doc.setTextColor(16, 185, 129); // emerald-500
  doc.text(`${formatCurrency(totalIncome, 'en', symbol, position)}`, 60, 62);
  
  doc.setTextColor(100);
  doc.text(`Total Expense:`, 20, 68);
  doc.setTextColor(244, 63, 94); // rose-500
  doc.text(`${formatCurrency(totalExpense, 'en', symbol, position)}`, 60, 68);
  
  doc.setDrawColor(230);
  doc.line(20, 71, 100, 71);
  
  doc.setFontSize(11);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(18, 24, 45);
  doc.text(`Net Balance:`, 20, 76);
  const balanceColor = balance >= 0 ? [16, 185, 129] : [244, 63, 94];
  doc.setTextColor(balanceColor[0], balanceColor[1], balanceColor[2]);
  doc.text(`${formatCurrency(balance, 'en', symbol, position)}`, 60, 76);

  // Table
  const tableHeaders = [['Date', 'Category', 'Type', 'Amount', 'Note']];
  const tableData = transactions.map(t => [
    t.date,
    t.category,
    t.type.toUpperCase(),
    formatCurrency(t.amount, 'en', symbol, position),
    t.note || '-'
  ]);

  (doc as any).autoTable({
    startY: 88,
    head: tableHeaders,
    body: tableData,
    headStyles: { fillColor: [18, 24, 45], fontStyle: 'bold', fontSize: 10 },
    bodyStyles: { fontSize: 9 },
    alternateRowStyles: { fillColor: [250, 251, 253] },
    margin: { top: 88 },
    theme: 'striped',
    columnStyles: {
      3: { fontStyle: 'bold', halign: 'right' },
    }
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(8);
    doc.setTextColor(150);
    doc.text(`Page ${i} of ${pageCount} - Hisabit Financial Tracker`, 105, 285, { align: 'center' });
  }

  doc.save(`Hisabit_Statement_${new Date().getTime()}.pdf`);
};

export const getStorageData = <T,>(key: string, defaultValue: T): T => {
  const stored = localStorage.getItem(key);
  if (!stored) return defaultValue;
  try {
    return JSON.parse(stored) as T;
  } catch (e) {
    return defaultValue;
  }
};

export const setStorageData = <T,>(key: string, value: T): void => {
  localStorage.setItem(key, JSON.stringify(value));
};
