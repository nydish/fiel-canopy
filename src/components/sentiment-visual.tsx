import { cn } from "@/lib/utils";

interface SentimentVisualProps {
    score: number;
}

export function SentimentVisual({ score }: SentimentVisualProps) {
    // Score is from -1 to 1. Convert to 0-100 for width percentage.
    const percentage = Math.max(0, Math.min(100, (score + 1) * 50));

    let colorClass = "bg-chart-3"; // Neutral
    if (score > 0.2) {
        colorClass = "bg-chart-2"; // Positive
    } else if (score < -0.2) {
        colorClass = "bg-chart-1"; // Negative
    }

    return (
        <div className="w-full bg-muted rounded-full h-2.5 flex-1">
            <div 
                className={cn("h-2.5 rounded-full transition-all duration-500", colorClass)} 
                style={{ width: `${percentage}%` }}
                role="progressbar"
                aria-valuenow={Math.round(percentage)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-label={`Sentiment score: ${score.toFixed(2)}`}
            />
        </div>
    );
}
