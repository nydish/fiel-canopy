'use server';
/**
 * @fileOverview Decoding relationship implications based on the message and relationship stage.
 *
 * - decodeRelationshipImplications - A function that decodes relationship implications.
 * - DecodeRelationshipImplicationsInput - The input type for the decodeRelationshipImplications function.
 * - DecodeRelationshipImplicationsOutput - The return type for the decodeRelationshipImplications function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const DecodeRelationshipImplicationsInputSchema = z.object({
  message: z.string().describe('The message or conversation snippet to analyze.'),
  relationshipStage: z
    .enum(['Just Met', 'Dating', 'Serious', 'Complicated'])
    .describe('The current stage of the relationship.'),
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
  prompt: `You are an expert relationship advisor. Analyze the given message within the context of the current relationship stage and provide insightful interpretations and tailored advice.

Message: {{{message}}}
Relationship Stage: {{{relationshipStage}}}

Consider factors like word choice, context, and the relationship stage to decode hidden meanings and potential intentions. Offer specific, actionable advice to improve communication and navigate the relationship effectively.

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
