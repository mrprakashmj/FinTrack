'use client';

import * as React from 'react';
import { Pie, PieChart, Cell } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ChartContainer, ChartTooltip, ChartTooltipContent, ChartConfig } from '@/components/ui/chart';
import { useTransactions } from '@/hooks/useTransactions';
import { EXPENSE_CATEGORIES } from '@/lib/constants';

export default function SpendingChart() {
  const { transactions } = useTransactions();

  const chartData = React.useMemo(() => {
    const expenseData = transactions.filter((t) => t.type === 'expense');
    const spendingByCategory = expenseData.reduce((acc, transaction) => {
      const categoryLabel = EXPENSE_CATEGORIES.find(c => c.value === transaction.category)?.label || 'Other';
      if (!acc[categoryLabel]) {
        acc[categoryLabel] = 0;
      }
      acc[categoryLabel] += transaction.amount;
      return acc;
    }, {} as { [key: string]: number });

    return Object.entries(spendingByCategory).map(([category, amount]) => ({
      category,
      amount,
    }));
  }, [transactions]);

  const chartConfig = React.useMemo(() => {
    const config: ChartConfig = {};
    chartData.forEach((data, index) => {
      config[data.category] = {
        label: data.category,
        color: `hsl(var(--chart-${(index % 5) + 1}))`,
      };
    });
    return config;
  }, [chartData]);


  if (chartData.length === 0) {
    return (
        <Card>
            <CardHeader>
                <CardTitle>Spending by Category</CardTitle>
                <CardDescription>A pie chart showing your expense distribution.</CardDescription>
            </CardHeader>
            <CardContent className="flex items-center justify-center h-60">
                <p className="text-muted-foreground">No expense data to display.</p>
            </CardContent>
        </Card>
    )
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Spending by Category</CardTitle>
        <CardDescription>A pie chart showing your expense distribution.</CardDescription>
      </CardHeader>
      <CardContent className="flex aspect-square items-center justify-center pb-0">
        <ChartContainer config={chartConfig} className="mx-auto aspect-square max-h-[300px]">
          <PieChart>
            <ChartTooltip content={<ChartTooltipContent nameKey="amount" hideLabel />} />
            <Pie data={chartData} dataKey="amount" nameKey="category" innerRadius={60}>
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartConfig[entry.category]?.color} />
              ))}
            </Pie>
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
