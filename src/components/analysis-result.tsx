"use client";

import type { FullAnalysis } from "@/app/actions";
import { Separator } from "@/components/ui/separator";
import { Sparkles } from "lucide-react";

interface AnalysisResultProps {
  data: FullAnalysis;
}

export function AnalysisResult({ data }: AnalysisResultProps) {
  const { implications } = data;

  return (
    <div className="space-y-4">
      <div>
        <h3 className="flex items-center gap-2 font-semibold text-lg mb-2">
          <Sparkles className="h-5 w-5 text-primary" />
          What She Really Means...
        </h3>
        <p className="text-muted-foreground leading-relaxed">{implications.interpretation}</p>
      </div>
    </div>
  );
}
