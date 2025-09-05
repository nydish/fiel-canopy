"use client";

import { useState } from "react";
import { type FullAnalysis, getAnalysis } from "@/app/actions";
import { DecoderForm, type FormData } from "@/components/decoder-form";
import { AnalysisResult } from "@/components/analysis-result";
import { Logo } from "@/components/logo";
import { AnalysisSkeleton } from "@/components/analysis-skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function Home() {
  const [analysis, setAnalysis] = useState<FullAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async (data: FormData) => {
    setIsLoading(true);
    setAnalysis(null);
    setError(null);

    try {
      const result = await getAnalysis(data);
      setAnalysis(result);
    } catch (e) {
      setError("An error occurred during analysis. The AI model may be overloaded. Please try again in a moment.");
      console.error(e);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center bg-background px-4 py-8 sm:px-6 lg:px-8">
      <div className="w-full max-w-2xl">
        <header className="mb-8 text-center">
          <h1 className="text-5xl font-extrabold tracking-tight text-foreground sm:text-6xl mt-4">
            SheSays
          </h1>
          <p className="mt-4 text-xl text-muted-foreground">
            Decode Your Texts, Decode Your Relationship
          </p>
        </header>

        <main>
          <Card className="p-6 md:p-8 mb-8 shadow-lg rounded-xl">
            <DecoderForm onAnalyze={handleAnalyze} isAnalyzing={isLoading} />
          </Card>

          {isLoading && <AnalysisSkeleton />}
          
          {error && (
            <Alert variant="destructive" className="animate-in fade-in-50 rounded-xl">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {analysis && (
            <div className="animate-in fade-in-50">
              <AnalysisResult data={analysis} />
            </div>
          )}
        </main>
        <footer className="mt-12 text-center text-sm text-muted-foreground">
          <p>SheSays &copy; {new Date().getFullYear()}. For entertainment purposes only.</p>
        </footer>
      </div>
    </div>
  );
}
