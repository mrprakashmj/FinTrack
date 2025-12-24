'use client';

import {
  createContext,
  useEffect,
  type ReactNode,
  useMemo,
  useCallback,
} from 'react';
import {
  collection,
  addDoc,
  serverTimestamp,
  query,
  orderBy,
} from 'firebase/firestore';
import type { Transaction } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';
import { useFirestore, useCollection, useMemoFirebase } from '@/firebase';
import { addDocumentNonBlocking } from '@/firebase/non-blocking-updates';

type State = {
  transactions: Transaction[];
};

const initialState: State = {
  transactions: [],
};

interface TransactionContextType extends State {
  addTransaction: (transaction: Omit<Transaction, 'id' | 'userId' | 'date'> & { date: Date }) => void;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  loading: boolean;
  error: Error | null;
}

export const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const { user, loading: authLoading } = useAuth();
  const firestore = useFirestore();

  const transactionsCollectionRef = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'transactions');
  }, [firestore, user]);

  const transactionsQuery = useMemoFirebase(() => {
    if (!transactionsCollectionRef) return null;
    return query(transactionsCollectionRef, orderBy('date', 'desc'));
  }, [transactionsCollectionRef]);

  const { data: transactions, isLoading: transactionsLoading, error } = useCollection<Transaction>(transactionsQuery);

  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'userId' | 'date'> & { date: Date }) => {
    if (transactionsCollectionRef) {
      const newTransaction = {
        ...transactionData,
        date: transactionData.date.toISOString(),
        userId: user!.uid,
      };
      // We generate a client-side ID for optimistic updates, though Firestore will assign its own.
      const optimisticTransaction: Transaction = { ...newTransaction, id: crypto.randomUUID() };

      // Non-blocking write to Firestore
      addDocumentNonBlocking(transactionsCollectionRef, newTransaction);
    }
  }, [transactionsCollectionRef, user]);

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const totals = (transactions || []).reduce(
      (acc, t) => {
        if (t.type === 'income') {
          acc.income += t.amount;
        } else {
          acc.expenses += t.amount;
        }
        return acc;
      },
      { income: 0, expenses: 0 }
    );
    return {
      totalIncome: totals.income,
      totalExpenses: totals.expenses,
      balance: totals.income - totals.expenses,
    };
  }, [transactions]);
  

  const value = {
    transactions: transactions || [],
    addTransaction,
    totalIncome,
    totalExpenses,
    balance,
    loading: authLoading || transactionsLoading,
    error: error as Error | null,
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
}
