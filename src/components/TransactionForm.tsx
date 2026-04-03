import { useState, useRef } from 'react';
import { Camera, Barcode, X, Image as ImageIcon, Loader2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { Transaction } from '@/src/types';
import BarcodeScanner from './BarcodeScanner';

interface TransactionFormProps {
  onSave: (transaction: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => Promise<void>;
  onClose: () => void;
}

export default function TransactionForm({ onSave, onClose }: TransactionFormProps) {
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('Food');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [note, setNote] = useState('');
  const [type, setType] = useState<'income' | 'expense'>('expense');
  const [photo, setPhoto] = useState<string | null>(null);
  const [barcode, setBarcode] = useState<string | null>(null);
  const [isScanning, setIsScanning] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const categories = [
    'Food', 'Transport', 'Shopping', 'Entertainment', 'Health', 'Bills', 'Salary', 'Investment', 'Other'
  ];

  const handlePhotoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setPhoto(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || isSaving) return;

    setIsSaving(true);
    try {
      await onSave({
        amount: parseFloat(amount),
        category,
        date: new Date(date).toISOString(),
        note,
        type,
        photoUrl: photo || undefined,
        barcode: barcode || undefined,
      });
      onClose();
    } catch (error) {
      console.error("Failed to save transaction", error);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
      <div className="w-full max-w-lg overflow-hidden rounded-3xl bg-white shadow-2xl animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between border-b border-gray-100 px-6 py-4">
          <h2 className="text-xl font-bold text-gray-800">Add Transaction</h2>
          <button onClick={onClose} className="rounded-full p-2 hover:bg-gray-100 transition-colors">
            <X className="h-6 w-6 text-gray-500" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          <div className="flex justify-center space-x-2">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={cn(
                "flex-1 rounded-xl py-3 font-semibold transition-all",
                type === 'expense' ? "bg-red-500 text-white shadow-lg shadow-red-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              )}
            >
              Expense
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={cn(
                "flex-1 rounded-xl py-3 font-semibold transition-all",
                type === 'income' ? "bg-green-500 text-white shadow-lg shadow-green-200" : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              )}
            >
              Income
            </button>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Amount</label>
              <div className="relative">
                <span className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400 font-bold">Rp</span>
                <input
                  type="number"
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="0"
                  className="w-full rounded-2xl border-2 border-gray-100 bg-gray-50 px-12 py-4 text-2xl font-bold focus:border-blue-500 focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full rounded-xl border-2 border-gray-100 bg-gray-50 px-4 py-3 focus:border-blue-500 focus:bg-white focus:outline-none transition-all"
                >
                  {categories.map(c => <option key={c} value={c}>{c}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full rounded-xl border-2 border-gray-100 bg-gray-50 px-4 py-3 focus:border-blue-500 focus:bg-white focus:outline-none transition-all"
                />
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Note</label>
              <textarea
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="What was this for?"
                className="w-full rounded-xl border-2 border-gray-100 bg-gray-50 px-4 py-3 focus:border-blue-500 focus:bg-white focus:outline-none transition-all resize-none h-24"
              />
            </div>

            <div className="flex space-x-4">
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Receipt Photo</label>
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="relative flex h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 hover:bg-gray-100 transition-all overflow-hidden"
                >
                  {photo ? (
                    <img src={photo} alt="Receipt" className="h-full w-full object-cover" referrerPolicy="no-referrer" />
                  ) : (
                    <>
                      <Camera className="mb-2 h-8 w-8 text-gray-400" />
                      <span className="text-xs text-gray-500">Add Photo</span>
                    </>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handlePhotoUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              </div>
              <div className="flex-1">
                <label className="block text-sm font-medium text-gray-700 mb-1">Barcode</label>
                <div 
                  onClick={() => setIsScanning(true)}
                  className="flex h-32 cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed border-gray-200 bg-gray-50 hover:bg-gray-100 transition-all"
                >
                  {barcode ? (
                    <div className="text-center p-2">
                      <Barcode className="mx-auto mb-1 h-8 w-8 text-blue-500" />
                      <span className="text-xs font-mono text-gray-600 break-all">{barcode}</span>
                    </div>
                  ) : (
                    <>
                      <Barcode className="mb-2 h-8 w-8 text-gray-400" />
                      <span className="text-xs text-gray-500">Scan Barcode</span>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>

          <button
            type="submit"
            disabled={isSaving}
            className="w-full rounded-2xl bg-blue-600 py-4 text-lg font-bold text-white shadow-xl shadow-blue-200 hover:bg-blue-700 active:scale-[0.98] transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center"
          >
            {isSaving ? <Loader2 className="h-6 w-6 animate-spin" /> : "Save Transaction"}
          </button>
        </form>

        {isScanning && (
          <BarcodeScanner 
            onScan={(text) => setBarcode(text)} 
            onClose={() => setIsScanning(false)} 
          />
        )}
      </div>
    </div>
  );
}
