'use server';

/**
 * @fileOverview This file defines a Genkit flow for analyzing the sentiment of a user's message.
 *
 * It includes:
 * - analyzeMessageSentiment: The main function to trigger the sentiment analysis flow.
 * - AnalyzeMessageSentimentInput: The input type for the analyzeMessageSentiment function.
 * - AnalyzeMessageSentimentOutput: The output type for the analyzeMessageSentiment function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AnalyzeMessageSentimentInputSchema = z.object({
  message: z
    .string()
    .describe('The message to analyze for sentiment.'),
  relationshipStage: z.enum([
    'Just Met',
    'Dating',
    'Serious',
    'Complicated',
  ])
  .describe('The current stage of the relationship.'),
});

export type AnalyzeMessageSentimentInput = z.infer<typeof AnalyzeMessageSentimentInputSchema>;

const AnalyzeMessageSentimentOutputSchema = z.object({
  sentimentScore: z.number().describe('A numerical score representing the sentiment of the message. Higher values indicate more positive sentiment.'),
  sentimentLabel: z.string().describe('A descriptive label for the sentiment (e.g., positive, negative, neutral).'),
  interpretation: z.string().describe('An insightful interpretation of the message sentiment based on the relationship stage.'),
  advice: z.string().describe('Tailored advice based on the sentiment and relationship stage to improve communication.'),
});

export type AnalyzeMessageSentimentOutput = z.infer<typeof AnalyzeMessageSentimentOutputSchema>;

export async function analyzeMessageSentiment(input: AnalyzeMessageSentimentInput): Promise<AnalyzeMessageSentimentOutput> {
  return analyzeMessageSentimentFlow(input);
}

const prompt = ai.definePrompt({
  name: 'analyzeMessageSentimentPrompt',
  input: {schema: AnalyzeMessageSentimentInputSchema},
  output: {schema: AnalyzeMessageSentimentOutputSchema},
  prompt: `You are a relationship expert analyzing text messages for sentiment.

Analyze the following message and provide a sentiment score, label, interpretation, and advice based on the current relationship stage.

Message: {{{message}}}
Relationship Stage: {{{relationshipStage}}}

Consider factors like word choice, context, and the relationship stage to provide insightful interpretations and tailored advice.

Output in JSON format. Sentiment scores should be from -1 to 1, label should be "positive", "negative", or "neutral". Interpretation should describe the message's hidden meanings, potential intentions, and possible outcomes.
Advice should be brief and specific suggestions on how to improve communication.`,config: {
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

const analyzeMessageSentimentFlow = ai.defineFlow(
  {
    name: 'analyzeMessageSentimentFlow',
    inputSchema: AnalyzeMessageSentimentInputSchema,
    outputSchema: AnalyzeMessageSentimentOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
