export interface Transaction {
  id: string;
  userId: string;
  amount: number;
  category: string;
  date: string; // ISO string
  note: string;
  photoUrl?: string;
  barcode?: string;
  type: 'income' | 'expense';
  createdAt: string;
}

export interface UserProfile {
  uid: string;
  email: string;
  displayName: string;
  photoURL?: string;
  monthlyBudget?: number;
}

export interface ChatMessage {
  role: 'user' | 'model';
  content: string;
}
