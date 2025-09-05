import { Skeleton } from "@/components/ui/skeleton";

export function AnalysisSkeleton() {
  return (
    <div className="space-y-6 animate-pulse bg-card border border-border rounded-lg p-6">
      <div className="flex items-start gap-4 mb-6">
        <Skeleton className="w-10 h-10 rounded-full" />
        <div className="flex-1 space-y-2">
          <Skeleton className="h-5 w-24" />
          <Skeleton className="h-4 w-4/5" />
        </div>
      </div>
      
      <div className="space-y-4">
        <Skeleton className="h-6 w-1/3 mb-2" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-5/6" />
        </div>
      </div>

       <div className="mt-6 space-y-3">
        <Skeleton className="h-6 w-1/4" />
        <div className="bg-secondary p-4 rounded-lg">
          <div className="space-y-2">
             <Skeleton className="h-4 w-full" />
             <Skeleton className="h-4 w-3/4" />
          </div>
        </div>
      </div>
    </div>
  );
}
