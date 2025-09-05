'use server';
/**
 * @fileOverview Decoding relationship implications based on the message.
 *
 * - decodeRelationshipImplications - A function that decodes relationship implications.
 * - DecodeRelationshipImplicationsInput - The input type for the decodeRelationshipImplications function.
 * - DecodeRelationshipImplicationsOutput - The return type for the decodeRelationshipImplications function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DecodeRelationshipImplicationsInputSchema = z.object({
  message: z.string().describe('The message or conversation snippet to analyze.'),
});
export type DecodeRelationshipImplicationsInput = z.infer<
  typeof DecodeRelationshipImplicationsInputSchema
>;

const DecodeRelationshipImplicationsOutputSchema = z.object({
  interpretation: z
    .string()
    .describe('Interpretation of the message, hidden meanings, and potential intentions.'),
  advice: z.string().describe('Tailored advice based on the interpretation.'),
});
export type DecodeRelationshipImplicationsOutput = z.infer<
  typeof DecodeRelationshipImplicationsOutputSchema
>;

export async function decodeRelationshipImplications(
  input: DecodeRelationshipImplicationsInput
): Promise<DecodeRelationshipImplicationsOutput> {
  return decodeRelationshipImplicationsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'decodeRelationshipImplicationsPrompt',
  input: {schema: DecodeRelationshipImplicationsInputSchema},
  output: {schema: DecodeRelationshipImplicationsOutputSchema},
  prompt: `You are a witty and slightly cynical relationship advisor with a great sense of humor. Your goal is to translate what she *really* means in a funny and comical way, while still being insightful.

Analyze the given message and provide a hilarious but true interpretation.

Message: {{{message}}}

Decode the hidden meanings, the subtext, and the drama. Be funny, be relatable, be a little bit dramatic. The user is here for a laugh but also for some real insight.

Interpretation:
Advice:`,
});

const decodeRelationshipImplicationsFlow = ai.defineFlow(
  {
    name: 'decodeRelationshipImplicationsFlow',
    inputSchema: DecodeRelationshipImplicationsInputSchema,
    outputSchema: DecodeRelationshipImplicationsOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
