'use client';

import { Button } from '@/components/ui/button';
import SummaryCards from './components/SummaryCards';
import RecentTransactions from './components/RecentTransactions';
import SpendingChart from './components/SpendingChart';
import AiAnalysis from './components/AiAnalysis';
import AddTransactionSheet from './components/AddTransactionSheet';
import { useState } from 'react';
import { PlusCircle } from 'lucide-react';

export default function DashboardPage() {
  const [isSheetOpen, setIsSheetOpen] = useState(false);

  return (
    <>
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold tracking-tight md:text-3xl">Dashboard</h1>
        <Button onClick={() => setIsSheetOpen(true)}>
          <PlusCircle className="mr-2 h-4 w-4" /> Add Transaction
        </Button>
      </div>

      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <SummaryCards />
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <div className="xl:col-span-2">
          <RecentTransactions />
        </div>
        <SpendingChart />
      </div>
      <div className="grid gap-4 md:gap-8">
        <AiAnalysis />
      </div>
      <AddTransactionSheet isOpen={isSheetOpen} onOpenChange={setIsSheetOpen} />
    </>
  );
}
