import { Skeleton } from '@/components/ui/skeleton';

export function WeatherSkeleton() {
  return (
    <div className="glass-card rounded-3xl p-8 animate-pulse">
      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-8">
        <div className="text-center lg:text-left space-y-4">
          <div className="flex items-center gap-2">
            <Skeleton className="h-10 w-48" />
            <Skeleton className="h-6 w-12" />
          </div>
          <Skeleton className="h-6 w-32" />
          <div className="flex items-center gap-4">
            <Skeleton className="h-24 w-36" />
            <Skeleton className="h-6 w-24" />
          </div>
        </div>
        <Skeleton className="h-32 w-32 rounded-full" />
      </div>

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-10">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="bg-secondary/50 rounded-2xl p-4">
            <Skeleton className="h-4 w-16 mb-2" />
            <Skeleton className="h-6 w-20" />
          </div>
        ))}
      </div>
    </div>
  );
}
