'use client';

import * as React from 'react';
import { Pie, PieChart, Cell, Tooltip, Legend } from 'recharts';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useTransactions } from '@/hooks/useTransactions';
import { EXPENSE_CATEGORIES } from '@/lib/constants';
import { ChartConfig } from '@/components/ui/chart';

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
      name: category,
      value: amount,
    }));
  }, [transactions]);
  
  const chartConfig = React.useMemo(() => {
    const config: ChartConfig = {};
    chartData.forEach((data, index) => {
      config[data.name] = {
        label: data.name,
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
      <CardContent className="flex items-center justify-center pb-0">
        <PieChart width={300} height={300}>
            <Pie
              data={chartData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              innerRadius={60}
              outerRadius={80}
              paddingAngle={5}
            >
              {chartData.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={chartConfig[entry.name]?.color} />
              ))}
            </Pie>
            <Tooltip
                contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    borderColor: 'hsl(var(--border))',
                }}
            />
            <Legend />
          </PieChart>
      </CardContent>
    </Card>
  );
}
