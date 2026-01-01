import { CloudSun, MapPin } from 'lucide-react';

export function EmptyState() {
  return (
    <div className="glass-card rounded-3xl p-12 text-center animate-fade-in">
      <div className="relative inline-block mb-6">
        <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
        <CloudSun className="h-24 w-24 text-primary relative animate-float" />
      </div>
      
      <h2 className="text-2xl font-heading font-bold text-foreground mb-3">
        Discover the Weather
      </h2>
      
      <p className="text-muted-foreground text-lg max-w-md mx-auto mb-8">
        Search for any city to get real-time weather information, including temperature, humidity, wind speed, and more.
      </p>

      <div className="flex items-center justify-center gap-2 text-primary">
        <MapPin className="h-5 w-5" />
        <span className="font-medium">Start by searching for a city above</span>
      </div>
    </div>
  );
}
