'use server';

/**
 * @fileOverview A flow that uses Genkit and the Gemini model to analyze the user's expense data and provide personalized savings recommendations.
 *
 * - spendingInsightsFlow - A function that takes user expense data as input and returns AI-generated savings recommendations.
 * - SpendingInsightsInput - The input type for the spendingInsightsFlow function.
 * - SpendingInsightsOutput - The return type for the spendingInsightsFlow function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SpendingInsightsInputSchema = z.object({
  expenseData: z.string().describe('A JSON string of the user\'s expense data.'),
});
export type SpendingInsightsInput = z.infer<typeof SpendingInsightsInputSchema>;

const SpendingInsightsOutputSchema = z.object({
  recommendations: z.string().describe('AI-generated savings recommendations based on the user\'s expense data.'),
});
export type SpendingInsightsOutput = z.infer<typeof SpendingInsightsOutputSchema>;

export async function getSpendingInsights(input: SpendingInsightsInput): Promise<SpendingInsightsOutput> {
  return spendingInsightsFlow(input);
}

const spendingInsightsPrompt = ai.definePrompt({
  name: 'spendingInsightsPrompt',
  input: {schema: SpendingInsightsInputSchema},
  output: {schema: SpendingInsightsOutputSchema},
  prompt: `You are a personal finance advisor. Analyze the user\'s expense data provided in JSON format and provide actionable insights and savings recommendations.

Expense Data: {{{expenseData}}}`,
});

const spendingInsightsFlow = ai.defineFlow(
  {
    name: 'spendingInsightsFlow',
    inputSchema: SpendingInsightsInputSchema,
    outputSchema: SpendingInsightsOutputSchema,
  },
  async input => {
    const {output} = await spendingInsightsPrompt(input);
    return output!;
  }
);
