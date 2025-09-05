'use server';

import { analyzeMessageSentiment, type AnalyzeMessageSentimentInput, type AnalyzeMessageSentimentOutput } from '@/ai/flows/analyze-message-sentiment';
import { decodeRelationshipImplications, type DecodeRelationshipImplicationsOutput, type DecodeRelationshipImplicationsInput } from '@/ai/flows/decode-relationship-implications';
import { generateRelationshipAdvice, type GenerateRelationshipAdviceOutput } from '@/ai/flows/generate-relationship-advice';

export type FullAnalysis = {
    sentiment: AnalyzeMessageSentimentOutput;
    implications: DecodeRelationshipImplicationsOutput;
    advice: GenerateRelationshipAdviceOutput;
};

export async function getAnalysis(input: DecodeRelationshipImplicationsInput): Promise<FullAnalysis> {
    try {
        const [sentimentResult, implicationsResult] = await Promise.all([
            analyzeMessageSentiment(input),
            decodeRelationshipImplications(input)
        ]);

        const adviceResult = await generateRelationshipAdvice({
            message: input.message,
            interpretation: `${sentimentResult.interpretation} ${implicationsResult.interpretation}`
        });

        return { 
            sentiment: sentimentResult, 
            implications: implicationsResult, 
            advice: adviceResult 
        };
    } catch (error) {
        console.error("Error in getAnalysis server action:", error);
        // Re-throw the error to be caught by the client-side try/catch block
        throw new Error("Failed to get analysis from AI models.");
    }
}
