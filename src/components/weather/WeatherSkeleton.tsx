import { Skeleton } from '@/components/ui/skeleton';

export function WeatherSkeleton() {
  return (
    <div className="glass-card rounded-2xl p-3 sm:p-5">
      <div className="flex items-center justify-between gap-2">
        <div className="min-w-0 text-left space-y-1">
          <div className="flex items-center gap-2">
            <Skeleton className="h-6 w-28" />
            <Skeleton className="h-6 w-12" />
          </div>
          <Skeleton className="h-6 w-32" />
          <div className="flex items-center gap-4">
            <Skeleton className="h-9 w-24" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
        <Skeleton className="h-14 w-14 rounded-full" />
      </div>

      <div className="grid grid-cols-3 md:grid-cols-6 gap-1.5 mt-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-secondary/50 rounded-xl p-2">
            <Skeleton className="h-4 w-16 mb-2" />
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
