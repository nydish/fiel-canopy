"use client";

import type { FullAnalysis } from "@/app/actions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { MessageSquareText, Lightbulb, HeartHandshake } from "lucide-react";
import { SentimentVisual } from "./sentiment-visual";

interface AnalysisResultProps {
  data: FullAnalysis;
}

export function AnalysisResult({ data }: AnalysisResultProps) {
  const { sentiment, implications, advice } = data;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageSquareText className="h-6 w-6 text-primary" />
            Sentiment Analysis
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between gap-4">
            <span className="font-semibold text-lg capitalize">{sentiment.sentimentLabel}</span>
            <SentimentVisual score={sentiment.sentimentScore} />
          </div>
          <p className="text-muted-foreground">{sentiment.interpretation}</p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-6 w-6 text-primary" />
            What It Could Mean
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{implications.interpretation}</p>
        </CardContent>
      </Card>
      
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <HeartHandshake className="h-6 w-6 text-primary" />
            Actionable Advice
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">{advice.advice}</p>
          <Separator className="my-4"/>
          <p className="text-sm text-muted-foreground">{sentiment.advice}</p>
        </CardContent>
      </Card>
    </div>
  );
}
