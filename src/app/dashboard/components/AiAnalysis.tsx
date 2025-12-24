'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { useTransactions } from '@/hooks/useTransactions';
import { getSpendingInsights } from '@/ai/flows/spending-insights-flow';
import { Loader2, Sparkles } from 'lucide-react';

export default function AiAnalysis() {
  const { transactions } = useTransactions();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [insights, setInsights] = useState('');

  const handleAnalysis = async () => {
    setLoading(true);
    setInsights('');
    
    const expenseData = transactions.filter((t) => t.type === 'expense');

    if (expenseData.length === 0) {
        toast({
            variant: 'default',
            title: 'Not Enough Data',
            description: 'You need at least one expense to get AI insights.',
        });
        setLoading(false);
        return;
    }

    try {
      const result = await getSpendingInsights({ expenseData: JSON.stringify(expenseData) });
      setInsights(result.recommendations);
    } catch (error) {
      console.error('AI analysis failed:', error);
      toast({
        variant: 'destructive',
        title: 'Analysis Failed',
        description: 'Could not generate AI insights. Please try again later.',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          AI-Powered Spending Analysis
        </CardTitle>
        <CardDescription>
          Click the button to get personalized savings recommendations based on your spending habits.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={handleAnalysis} disabled={loading}>
          {loading ? (
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
          ) : (
            <Sparkles className="mr-2 h-4 w-4" />
          )}
          Generate Insights
        </Button>
        {loading && (
          <div className="flex items-center space-x-2 text-muted-foreground">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing your expenses...</span>
          </div>
        )}
        {insights && (
          <div className="prose prose-sm max-w-none rounded-lg border bg-muted/50 p-4 text-sm">
            <h3 className="font-semibold text-foreground">Your Personalized Recommendations:</h3>
            <p className="text-foreground/90 whitespace-pre-wrap">{insights}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
