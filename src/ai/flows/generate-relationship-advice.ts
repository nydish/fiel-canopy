'use server';

/**
 * @fileOverview A relationship advice AI agent.
 *
 * - generateRelationshipAdvice - A function that handles the relationship advice generation process.
 * - GenerateRelationshipAdviceInput - The input type for the generateRelationshipAdvice function.
 * - GenerateRelationshipAdviceOutput - The return type for the generateRelationshipAdvice function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateRelationshipAdviceInputSchema = z.object({
  message: z.string().describe('The message to analyze.'),
  relationshipStage: z
    .string()
    .describe(
      'The current stage of the relationship (e.g., Just Met, Dating, Serious, Complicated).' /* EnumType: ['Just Met', 'Dating', 'Serious', 'Complicated']*/
    ),
  interpretation: z.string().describe('The interpretation of the message.'),
});
export type GenerateRelationshipAdviceInput = z.infer<typeof GenerateRelationshipAdviceInputSchema>;

const GenerateRelationshipAdviceOutputSchema = z.object({
  advice: z.string().describe('Tailored advice based on the interpretation and relationship stage.'),
});
export type GenerateRelationshipAdviceOutput = z.infer<typeof GenerateRelationshipAdviceOutputSchema>;

export async function generateRelationshipAdvice(
  input: GenerateRelationshipAdviceInput
): Promise<GenerateRelationshipAdviceOutput> {
  return generateRelationshipAdviceFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateRelationshipAdvicePrompt',
  input: {schema: GenerateRelationshipAdviceInputSchema},
  output: {schema: GenerateRelationshipAdviceOutputSchema},
  prompt: `You are a relationship expert. Based on the interpretation of the message and the current stage of the relationship, provide tailored advice to improve communication.

Message: {{{message}}}
Relationship Stage: {{{relationshipStage}}}
Interpretation: {{{interpretation}}}

Advice:`, /* Add a safety settings for harmful content */
  config: {
    safetySettings: [
      {
        category: 'HARM_CATEGORY_HATE_SPEECH',
        threshold: 'BLOCK_ONLY_HIGH',
      },
      {
        category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
        threshold: 'BLOCK_NONE',
      },
      {
        category: 'HARM_CATEGORY_HARASSMENT',
        threshold: 'BLOCK_MEDIUM_AND_ABOVE',
      },
      {
        category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
        threshold: 'BLOCK_LOW_AND_ABOVE',
      },
    ],
  },
});

const generateRelationshipAdviceFlow = ai.defineFlow(
  {
    name: 'generateRelationshipAdviceFlow',
    inputSchema: GenerateRelationshipAdviceInputSchema,
    outputSchema: GenerateRelationshipAdviceOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
