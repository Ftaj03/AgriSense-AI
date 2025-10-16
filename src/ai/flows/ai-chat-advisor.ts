'use server';

/**
 * @fileOverview A bilingual AI chat advisor for farmers.
 *
 * - aiChatAdvisor - A function that handles the AI chat advisory process.
 * - AIChatAdvisorInput - The input type for the aiChatAdvisor function.
 * - AIChatAdvisorOutput - The return type for the aiChatAdvisor function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AIChatAdvisorInputSchema = z.object({
  query: z.string().describe('The farmer’s question in Urdu or English.'),
  language: z.enum(['ur', 'en']).describe('The language of the query.'),
});
export type AIChatAdvisorInput = z.infer<typeof AIChatAdvisorInputSchema>;

const AIChatAdvisorOutputSchema = z.object({
  advice: z.string().describe('The AI assistant’s advice in Urdu or English.'),
});
export type AIChatAdvisorOutput = z.infer<typeof AIChatAdvisorOutputSchema>;

export async function aiChatAdvisor(input: AIChatAdvisorInput): Promise<AIChatAdvisorOutput> {
  return aiChatAdvisorFlow(input);
}

const prompt = ai.definePrompt({
  name: 'aiChatAdvisorPrompt',
  input: {schema: AIChatAdvisorInputSchema},
  output: {schema: AIChatAdvisorOutputSchema},
  prompt: `You are a helpful AI assistant providing agricultural advice to farmers in Pakistan.
Respond to the farmer's question in the same language as the question.

Question: {{{query}}}`,
});

const aiChatAdvisorFlow = ai.defineFlow(
  {
    name: 'aiChatAdvisorFlow',
    inputSchema: AIChatAdvisorInputSchema,
    outputSchema: AIChatAdvisorOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
