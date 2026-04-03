/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Plus, 
  Wallet, 
  TrendingUp, 
  TrendingDown, 
  Bot, 
  LogOut, 
  LogIn, 
  Loader2,
  PieChart,
  History,
  MessageSquare,
  Sparkles
} from 'lucide-react';
import { 
  onAuthStateChanged, 
  signInWithPopup, 
  GoogleAuthProvider, 
  signOut,
  User
} from 'firebase/auth';
import { collection, query, where, onSnapshot, addDoc, deleteDoc, doc, orderBy } from 'firebase/firestore';
import { auth, db } from './firebase';
import { Transaction } from './types';
import { cn } from './lib/utils';
import TransactionForm from './components/TransactionForm';
import TransactionList from './components/TransactionList';
import AIAgent from './components/AIAgent';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [showAI, setShowAI] = useState(false);
  const [activeTab, setActiveTab] = useState<'history' | 'stats'>('history');

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setUser(user);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setTransactions([]);
      return;
    }

    const q = query(
      collection(db, 'transactions'),
      where('userId', '==', user.uid),
      orderBy('date', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const docs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      })) as Transaction[];
      setTransactions(docs);
    }, (error) => {
      console.error("Firestore Error:", error);
    });

    return () => unsubscribe();
  }, [user]);

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login Error:", error);
    }
  };

  const handleLogout = () => signOut(auth);

  const saveTransaction = async (data: Omit<Transaction, 'id' | 'userId' | 'createdAt'>) => {
    if (!user) return;
    try {
      // Remove undefined fields as Firestore doesn't support them
      const cleanData = Object.fromEntries(
        Object.entries(data).filter(([_, v]) => v !== undefined)
      );

      await addDoc(collection(db, 'transactions'), {
        ...cleanData,
        userId: user.uid,
        createdAt: new Date().toISOString()
      });
    } catch (error) {
      console.error("Save Error:", error);
      throw error;
    }
  };

  const deleteTransaction = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'transactions', id));
    } catch (error) {
      console.error("Delete Error:", error);
    }
  };

  const totalBalance = transactions.reduce((sum, t) => 
    t.type === 'income' ? sum + t.amount : sum - t.amount, 0
  );

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-gray-50">
        <div className="text-center">
          <Loader2 className="mx-auto h-12 w-12 animate-spin text-blue-600" />
          <p className="mt-4 text-gray-500 font-medium">Loading FinTrack AI...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-gradient-to-br from-blue-600 to-indigo-700 p-6 text-white text-center">
        <div className="mb-8 flex h-24 w-24 items-center justify-center rounded-3xl bg-white/20 backdrop-blur-xl shadow-2xl animate-bounce">
          <Wallet className="h-12 w-12" />
        </div>
        <h1 className="mb-4 text-5xl font-black tracking-tight">FinTrack AI</h1>
        <p className="mb-12 max-w-md text-lg text-blue-100 font-medium">
          The smartest way to track your finances with AI insights, photo receipts, and barcode scanning.
        </p>
        <button
          onClick={handleLogin}
          className="flex items-center space-x-3 rounded-2xl bg-white px-8 py-4 text-lg font-bold text-blue-600 shadow-2xl hover:bg-blue-50 active:scale-95 transition-all"
        >
          <LogIn className="h-6 w-6" />
          <span>Get Started with Google</span>
        </button>
        <div className="mt-12 flex items-center space-x-2 text-sm text-blue-200">
          <Sparkles className="h-4 w-4" />
          <span>Powered by Gemini 3.1 Flash</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 pb-24">
      {/* Header */}
      <header className="sticky top-0 z-30 bg-white/80 backdrop-blur-md border-b border-gray-100 px-6 py-4">
        <div className="mx-auto max-w-2xl flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-lg shadow-blue-200">
              <Wallet className="h-6 w-6" />
            </div>
            <h1 className="text-xl font-black text-gray-800 tracking-tight">FinTrack AI</h1>
          </div>
          <div className="flex items-center space-x-4">
            <button 
              onClick={() => setShowAI(!showAI)}
              className={cn(
                "flex h-10 w-10 items-center justify-center rounded-full transition-all",
                showAI ? "bg-blue-600 text-white shadow-lg" : "bg-blue-50 text-blue-600 hover:bg-blue-100"
              )}
            >
              <Bot className="h-6 w-6" />
            </button>
            <button 
              onClick={handleLogout}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-gray-100 text-gray-500 hover:bg-red-50 hover:text-red-500 transition-all"
            >
              <LogOut className="h-5 w-5" />
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-6 py-8">
        {/* Balance Card */}
        <div className="mb-8 overflow-hidden rounded-[2.5rem] bg-gradient-to-br from-blue-600 to-indigo-700 p-8 text-white shadow-2xl shadow-blue-200 relative">
          <div className="absolute top-0 right-0 p-8 opacity-10">
            <Wallet className="h-32 w-32" />
          </div>
          <p className="mb-2 text-sm font-medium text-blue-100 uppercase tracking-widest">Total Balance</p>
          <h2 className="mb-8 text-5xl font-black tracking-tight">
            Rp {totalBalance.toLocaleString()}
          </h2>
          <div className="flex space-x-4">
            <div className="flex-1 rounded-3xl bg-white/10 backdrop-blur-md p-4 border border-white/10">
              <div className="flex items-center space-x-2 text-green-300 mb-1">
                <TrendingUp className="h-4 w-4" />
                <span className="text-xs font-bold uppercase">Income</span>
              </div>
              <p className="text-lg font-bold">
                Rp {transactions.filter(t => t.type === 'income').reduce((s, t) => s + t.amount, 0).toLocaleString()}
              </p>
            </div>
            <div className="flex-1 rounded-3xl bg-white/10 backdrop-blur-md p-4 border border-white/10">
              <div className="flex items-center space-x-2 text-red-300 mb-1">
                <TrendingDown className="h-4 w-4" />
                <span className="text-xs font-bold uppercase">Expense</span>
              </div>
              <p className="text-lg font-bold">
                Rp {transactions.filter(t => t.type === 'expense').reduce((s, t) => s + t.amount, 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="mb-6 flex space-x-2 bg-gray-100 p-1.5 rounded-2xl">
          <button
            onClick={() => setActiveTab('history')}
            className={cn(
              "flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl font-bold transition-all",
              activeTab === 'history' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <History className="h-5 w-5" />
            <span>History</span>
          </button>
          <button
            onClick={() => setActiveTab('stats')}
            className={cn(
              "flex-1 flex items-center justify-center space-x-2 py-3 rounded-xl font-bold transition-all",
              activeTab === 'stats' ? "bg-white text-blue-600 shadow-sm" : "text-gray-500 hover:text-gray-700"
            )}
          >
            <PieChart className="h-5 w-5" />
            <span>Stats</span>
          </button>
        </div>

        {activeTab === 'history' ? (
          <TransactionList transactions={transactions} onDelete={deleteTransaction} />
        ) : (
          <div className="bg-white p-8 rounded-3xl border border-gray-100 text-center py-20">
            <PieChart className="h-16 w-16 text-gray-200 mx-auto mb-4" />
            <h3 className="text-xl font-bold text-gray-800 mb-2">Visual Insights Coming Soon</h3>
            <p className="text-gray-500">We're building beautiful charts to help you visualize your spending habits.</p>
          </div>
        )}
      </main>

      {/* Floating Action Button */}
      <button
        onClick={() => setShowForm(true)}
        className="fixed bottom-8 right-8 flex h-16 w-16 items-center justify-center rounded-full bg-blue-600 text-white shadow-2xl shadow-blue-400 hover:bg-blue-700 hover:scale-110 active:scale-95 transition-all z-40"
      >
        <Plus className="h-8 w-8" />
      </button>

      {/* Modals */}
      {showForm && (
        <TransactionForm 
          onSave={saveTransaction} 
          onClose={() => setShowForm(false)} 
        />
      )}

      {showAI && (
        <div className="fixed inset-0 z-50 md:inset-auto md:bottom-28 md:right-8 md:w-[400px]">
          <AIAgent 
            transactions={transactions} 
            onClose={() => setShowAI(false)} 
          />
        </div>
      )}

      {/* Mobile Bottom Nav Hint */}
      {!showAI && !showForm && (
        <div className="fixed bottom-8 left-1/2 -translate-x-1/2 bg-white/90 backdrop-blur-md border border-gray-100 px-6 py-3 rounded-full shadow-xl flex items-center space-x-6 z-30">
          <button className="text-blue-600"><History className="h-6 w-6" /></button>
          <button 
            onClick={() => setShowAI(true)}
            className="text-gray-400 hover:text-blue-600 transition-colors"
          >
            <MessageSquare className="h-6 w-6" />
          </button>
          <div className="w-12 h-12" /> {/* Space for FAB */}
          <button className="text-gray-400 hover:text-blue-600 transition-colors"><PieChart className="h-6 w-6" /></button>
          <button className="text-gray-400 hover:text-blue-600 transition-colors"><Bot className="h-6 w-6" /></button>
        </div>
      )}
    </div>
  );
}
