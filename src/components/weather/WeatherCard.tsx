import { WeatherData } from '@/types/weather';
import { WeatherIcon } from './WeatherIcon';
import { 
  Droplets, 
  Wind, 
  Eye, 
  Gauge, 
  Sunrise, 
  Sunset,
  Thermometer
} from 'lucide-react';

interface WeatherCardProps {
  weather: WeatherData;
}

function formatTime(timestamp: number, timezone: number): string {
  const date = new Date((timestamp + timezone) * 1000);
  return date.toLocaleTimeString('en-US', { 
    hour: '2-digit', 
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC'
  });
}

export function WeatherCard({ weather }: WeatherCardProps) {
  return (
    <div className="glass-card rounded-3xl p-8 animate-scale-in">
      {/* Main weather info */}
      <div className="flex flex-col lg:flex-row items-center lg:items-start justify-between gap-8">
        {/* Left: Location and Temperature */}
        <div className="text-center lg:text-left">
          <div className="flex items-center justify-center lg:justify-start gap-2 mb-2">
            <h2 className="text-3xl md:text-4xl font-heading font-bold text-foreground">
              {weather.city}
            </h2>
            <span className="text-xl text-muted-foreground">
              {weather.country}
            </span>
          </div>
          
          <p className="text-lg text-muted-foreground capitalize mb-6">
            {weather.description}
          </p>
          
          <div className="flex items-center justify-center lg:justify-start gap-4">
            <span className="text-7xl md:text-8xl font-heading font-bold text-foreground">
              {weather.temperature}°
            </span>
            <div className="text-left">
              <div className="flex items-center gap-2 text-muted-foreground">
                <Thermometer className="h-4 w-4" />
                <span>Feels like {weather.feelsLike}°</span>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Weather Icon */}
        <div className="relative">
          <div className="absolute inset-0 bg-primary/20 blur-3xl rounded-full" />
          <WeatherIcon icon={weather.icon} size="xl" className="relative animate-float" />
        </div>
      </div>

      {/* Weather details grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 mt-10">
        <DetailCard 
          icon={<Droplets className="h-5 w-5 text-primary" />}
          label="Humidity"
          value={`${weather.humidity}%`}
        />
        <DetailCard 
          icon={<Wind className="h-5 w-5 text-primary" />}
          label="Wind Speed"
          value={`${weather.windSpeed} m/s`}
        />
        <DetailCard 
          icon={<Gauge className="h-5 w-5 text-primary" />}
          label="Pressure"
          value={`${weather.pressure} hPa`}
        />
        <DetailCard 
          icon={<Eye className="h-5 w-5 text-primary" />}
          label="Visibility"
          value={`${(weather.visibility / 1000).toFixed(1)} km`}
        />
        <DetailCard 
          icon={<Sunrise className="h-5 w-5 text-accent" />}
          label="Sunrise"
          value={formatTime(weather.sunrise, weather.timezone)}
        />
        <DetailCard 
          icon={<Sunset className="h-5 w-5 text-accent" />}
          label="Sunset"
          value={formatTime(weather.sunset, weather.timezone)}
        />
      </div>
    </div>
  );
}

interface DetailCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function DetailCard({ icon, label, value }: DetailCardProps) {
  return (
    <div className="bg-secondary/50 rounded-2xl p-4 backdrop-blur-sm border border-white/5 transition-all hover:bg-secondary/70 hover:scale-105">
      <div className="flex items-center gap-2 mb-2">
        {icon}
        <span className="text-xs text-muted-foreground uppercase tracking-wide">{label}</span>
      </div>
      <p className="text-lg font-semibold text-foreground">{value}</p>
    </div>
  );
}
