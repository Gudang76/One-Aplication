import { format, parseISO, startOfMonth, endOfMonth, isWithinInterval } from 'date-fns';
import { Trash2, Image as ImageIcon, Barcode, ChevronRight, ChevronLeft } from 'lucide-react';
import { Transaction } from '@/src/types';
import { cn } from '@/src/lib/utils';
import { useState } from 'react';

interface TransactionListProps {
  transactions: Transaction[];
  onDelete: (id: string) => Promise<void>;
}

export default function TransactionList({ transactions, onDelete }: TransactionListProps) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const filteredTransactions = transactions.filter(t => {
    const date = parseISO(t.date);
    return isWithinInterval(date, {
      start: startOfMonth(currentMonth),
      end: endOfMonth(currentMonth)
    });
  }).sort((a, b) => parseISO(b.date).getTime() - parseISO(a.date).getTime());

  const totalIncome = filteredTransactions
    .filter(t => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);

  const totalExpense = filteredTransactions
    .filter(t => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);

  const nextMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };

  const prevMonth = () => {
    setCurrentMonth(prev => new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100">
        <button onClick={prevMonth} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
          <ChevronLeft className="h-6 w-6 text-gray-400" />
        </button>
        <h3 className="text-lg font-bold text-gray-800">
          {format(currentMonth, 'MMMM yyyy')}
        </h3>
        <button onClick={nextMonth} className="p-2 hover:bg-gray-50 rounded-full transition-colors">
          <ChevronRight className="h-6 w-6 text-gray-400" />
        </button>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-green-50 p-4 rounded-2xl border border-green-100">
          <p className="text-xs font-medium text-green-600 uppercase tracking-wider">Income</p>
          <p className="text-xl font-bold text-green-700">Rp {totalIncome.toLocaleString()}</p>
        </div>
        <div className="bg-red-50 p-4 rounded-2xl border border-red-100">
          <p className="text-xs font-medium text-red-600 uppercase tracking-wider">Expense</p>
          <p className="text-xl font-bold text-red-700">Rp {totalExpense.toLocaleString()}</p>
        </div>
      </div>

      <div className="space-y-3">
        {filteredTransactions.length === 0 ? (
          <div className="text-center py-12 bg-gray-50 rounded-3xl border-2 border-dashed border-gray-200">
            <p className="text-gray-400">No transactions for this month</p>
          </div>
        ) : (
          filteredTransactions.map((t) => (
            <div 
              key={t.id} 
              className="group relative flex items-center justify-between bg-white p-4 rounded-2xl shadow-sm border border-gray-100 hover:shadow-md transition-all animate-in slide-in-from-bottom-2 duration-300"
            >
              <div className="flex items-center space-x-4">
                <div className={cn(
                  "flex h-12 w-12 items-center justify-center rounded-xl text-xl font-bold",
                  t.type === 'income' ? "bg-green-100 text-green-600" : "bg-red-100 text-red-600"
                )}>
                  {t.category[0]}
                </div>
                <div>
                  <h4 className="font-bold text-gray-800">{t.category}</h4>
                  <p className="text-xs text-gray-400">{format(parseISO(t.date), 'dd MMM yyyy')}</p>
                  {t.note && <p className="text-sm text-gray-500 mt-1">{t.note}</p>}
                  <div className="flex space-x-2 mt-1">
                    {t.photoUrl && <ImageIcon className="h-3 w-3 text-blue-400" />}
                    {t.barcode && <Barcode className="h-3 w-3 text-purple-400" />}
                  </div>
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <p className={cn(
                  "text-lg font-bold",
                  t.type === 'income' ? "text-green-600" : "text-red-600"
                )}>
                  {t.type === 'income' ? '+' : '-'} Rp {t.amount.toLocaleString()}
                </p>
                <button 
                  onClick={() => onDelete(t.id)}
                  className="opacity-0 group-hover:opacity-100 p-2 hover:bg-red-50 rounded-full text-red-400 transition-all"
                >
                  <Trash2 className="h-5 w-5" />
                </button>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
