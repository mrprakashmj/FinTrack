import type { LucideIcon } from 'lucide-react';
import {
  Banknote,
  Briefcase,
  Gift,
  HandCoins,
  Home,
  Pizza,
  Popcorn,
  HeartPulse,
  Train,
  CircleHelp,
} from 'lucide-react';

export type Category = {
  value: string;
  label: string;
  icon: LucideIcon;
};

export const INCOME_CATEGORIES: Category[] = [
  { value: 'salary', label: 'Salary', icon: Briefcase },
  { value: 'freelance', label: 'Freelance', icon: HandCoins },
  { value: 'investment', label: 'Investment', icon: Banknote },
  { value: 'gift', label: 'Gift', icon: Gift },
];

export const EXPENSE_CATEGORIES: Category[] = [
  { value: 'food', label: 'Food', icon: Pizza },
  { value: 'transport', label: 'Transport', icon: Train },
  { value: 'housing', label: 'Housing', icon: Home },
  { value: 'entertainment', label: 'Entertainment', icon: Popcorn },
  { value: 'health', label: 'Health', icon: HeartPulse },
  { value: 'other', label: 'Other', icon: CircleHelp },
];

export const ALL_CATEGORIES = [...INCOME_CATEGORIES, ...EXPENSE_CATEGORIES];
