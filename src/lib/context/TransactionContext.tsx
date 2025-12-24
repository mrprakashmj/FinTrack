'use client';

import {
  createContext,
  useReducer,
  useEffect,
  type ReactNode,
  useMemo,
  useCallback,
} from 'react';
import type { Transaction, TransactionType } from '@/lib/types';
import { useAuth } from '@/hooks/useAuth';

type State = {
  transactions: Transaction[];
};

type Action = { type: 'SET_TRANSACTIONS'; payload: Transaction[] } | { type: 'ADD_TRANSACTION'; payload: Transaction };

const initialState: State = {
  transactions: [],
};

function transactionReducer(state: State, action: Action): State {
  switch (action.type) {
    case 'SET_TRANSACTIONS':
      return { transactions: action.payload };
    case 'ADD_TRANSACTION':
      return { transactions: [action.payload, ...state.transactions] };
    default:
      return state;
  }
}

interface TransactionContextType extends State {
  addTransaction: (transaction: Omit<Transaction, 'id' | 'userId'>) => void;
  totalIncome: number;
  totalExpenses: number;
  balance: number;
  loading: boolean;
}

export const TransactionContext = createContext<TransactionContextType | undefined>(undefined);

export function TransactionProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(transactionReducer, initialState);
  const { user, loading: authLoading } = useAuth();

  const storageKey = useMemo(() => user ? `fintrack-transactions-${user.uid}` : null, [user]);

  useEffect(() => {
    if (storageKey) {
      try {
        const storedTransactions = localStorage.getItem(storageKey);
        if (storedTransactions) {
          dispatch({ type: 'SET_TRANSACTIONS', payload: JSON.parse(storedTransactions) });
        }
      } catch (error) {
        console.error("Failed to parse transactions from localStorage", error);
      }
    }
  }, [storageKey]);

  useEffect(() => {
    if (storageKey) {
      try {
        localStorage.setItem(storageKey, JSON.stringify(state.transactions));
      } catch (error) {
        console.error("Failed to save transactions to localStorage", error);
      }
    }
  }, [state.transactions, storageKey]);

  const addTransaction = useCallback((transactionData: Omit<Transaction, 'id' | 'userId'>) => {
    if (user) {
      const newTransaction: Transaction = {
        ...transactionData,
        id: crypto.randomUUID(),
        userId: user.uid,
      };
      dispatch({ type: 'ADD_TRANSACTION', payload: newTransaction });
    }
  }, [user]);

  const { totalIncome, totalExpenses, balance } = useMemo(() => {
    const totals = state.transactions.reduce(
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
  }, [state.transactions]);
  

  const value = {
    ...state,
    addTransaction,
    totalIncome,
    totalExpenses,
    balance,
    loading: authLoading
  };

  return (
    <TransactionContext.Provider value={value}>
      {children}
    </TransactionContext.Provider>
  );
}
