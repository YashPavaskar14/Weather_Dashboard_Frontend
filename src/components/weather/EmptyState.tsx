import { CloudSun, MapPin } from 'lucide-react';

export function EmptyState() {
  return (
    <section className="glass-card rounded-3xl px-5 py-5 text-center md:py-[clamp(20px,4vh,40px)]">
      <div className="relative mx-auto mb-3 w-fit md:mb-4">
        <div className="absolute inset-0 rounded-full bg-primary/20 blur-3xl" />
        <CloudSun className="relative h-14 w-14 animate-float text-primary md:h-20 md:w-20" />
      </div>
      <h2 className="mb-2 font-heading text-xl font-bold md:text-2xl">Discover the Weather</h2>
      <p className="mx-auto max-w-md text-sm text-muted-foreground md:text-base">
        Search for any city to get real-time weather information, including temperature, humidity, wind speed, and more.
      </p>
      <div className="mt-3 flex items-center justify-center gap-2 text-sm font-medium text-primary md:mt-5 md:text-base">
        <MapPin className="h-4 w-4" /> Start by searching for a city above
      </div>
    </section>
  );
}
