
"use client";

import { useState } from "react";
import Link from "next/link";
import { type FullAnalysis, getAnalysis } from "@/app/actions";
import { DecoderForm, type FormData } from "@/components/decoder-form";
import { AnalysisResult } from "@/components/analysis-result";
import { AnalysisSkeleton } from "@/components/analysis-skeleton";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { AlertCircle, Zap, Share2, Copy, MessageSquare, BrainCircuit } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AdBanner } from "@/components/ad-banner";

function SheSaysLogo() {
  return (
    <div className="flex items-center gap-2">
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="24"
        height="24"
        viewBox="0 0 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        className="h-6 w-6 text-primary"
      >
        <path d="M7.9 20A9 9 0 1 0 4 16.1L2 22Z"></path>
        <path d="M15.8 9.2a2.5 2.5 0 0 0-3.5 0l-.3.4-.35-.3a2.42 2.42 0 1 0-3.2 3.6l3.6 3.5 3.6-3.5c1.2-1.2 1.1-2.7.2-3.7"></path>
      </svg>
      <span className="text-xl font-bold">SheSays</span>
    </div>
  );
}

export default function Home() {
  const [analysis, setAnalysis] = useState<FullAnalysis | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  const handleAnalyze = async (data: FormData) => {
    setIsLoading(true);
    setAnalysis(null);
    setError(null);
    setMessage(data.message);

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
    <div className="flex min-h-screen flex-col items-center bg-background">
      <header className="w-full flex justify-between items-center px-4 py-6 sm:px-6 lg:px-8 mb-10">
        <SheSaysLogo />
        <Button variant="secondary" size="sm" asChild>
          <Link href="/sign-in">Sign In</Link>
        </Button>
      </header>
      <div className="w-full max-w-2xl px-4 sm:px-6 lg:px-8">
        <main>
          <div className="text-center py-6">
            <h2 className="text-3xl font-bold tracking-tight sm:text-4xl text-primary-foreground">Relationship Decoder</h2>
            <p className="mt-2 text-lg text-foreground">Enter a phrase to find out what she <i>really</i> means.</p>
          </div>

          <div className="mb-4">
            <DecoderForm onAnalyze={handleAnalyze} isAnalyzing={isLoading} />
          </div>

          <div className="my-8">
             <AdBanner />
          </div>


          <div className="bg-primary/20 border border-primary/40 p-4 flex items-center justify-between mb-8">
            <div className="flex items-center gap-3">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-6 w-6 text-primary"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"></path><path d="M20 3v4"></path><path d="M22 5h-4"></path><path d="M4 17v2"></path><path d="M5 18H3"></path></svg>
              <div>
                <h3 className="font-bold text-white">Go Ad-Free!</h3>
                <p className="text-sm text-muted-foreground">Unlock a premium, uninterrupted experience.</p>
              </div>
            </div>
            <Button variant="secondary" className="text-white">Upgrade Now</Button>
          </div>

          {isLoading && <AnalysisSkeleton />}
          
          {error && (
            <Alert variant="destructive" className="animate-in fade-in-50">
              <AlertCircle className="h-4 w-4" />
              <AlertTitle>Analysis Failed</AlertTitle>
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {analysis && (
            <div className="animate-in fade-in-50 bg-card border border-border p-6">
              <div className="flex items-start gap-4 mb-6">
                 <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center font-bold text-lg text-secondary-foreground">
                    A
                  </div>
                <div>
                  <p className="font-bold">Anonymous</p>
                  <div className="flex items-start gap-2 mt-2 text-muted-foreground">
                    <MessageSquare className="h-5 w-5 mt-0.5 shrink-0" />
                    <p className="italic">"{message}"</p>
                  </div>
                </div>
              </div>
              
              <AnalysisResult data={analysis} />

              <div className="mt-6">
                <h3 className="flex items-center gap-2 font-semibold text-lg mb-3">
                  <BrainCircuit className="h-5 w-5 text-primary" />
                  Try Saying This...
                </h3>
                <div className="bg-secondary p-4 flex items-start justify-between gap-4">
                   <p className="text-secondary-foreground flex-1">{analysis.advice.advice}</p>
                   <div className="flex flex-col gap-1 shrink-0">
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Copy className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8">
                        <Share2 className="h-4 w-4" />
                      </Button>
                   </div>
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
