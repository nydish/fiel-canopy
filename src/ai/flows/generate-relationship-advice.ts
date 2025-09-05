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
  interpretation: z.string().describe('The interpretation of the message.'),
});
export type GenerateRelationshipAdviceInput = z.infer<typeof GenerateRelationshipAdviceInputSchema>;

const GenerateRelationshipAdviceOutputSchema = z.object({
  advice: z.string().describe('Tailored advice based on the interpretation.'),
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
  prompt: `You are a witty and slightly cynical relationship advisor with a great sense of humor. Based on the original message and your comical interpretation, provide a response suggestion that is both funny and genuinely good advice.

The goal is to give the user something clever to say that acknowledges the situation with humor but also moves the conversation forward in a positive way.

Original Message: {{{message}}}
Your Comical Interpretation: {{{interpretation}}}

Generate a "Try Saying This..." response. It should be smart, funny, and maybe a little cheeky, but ultimately helpful.`, /* Add a safety settings for harmful content */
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
