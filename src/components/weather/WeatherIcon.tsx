import { 
  Sun, 
  Cloud, 
  CloudRain, 
  CloudSnow, 
  CloudLightning, 
  CloudDrizzle,
  CloudFog,
  Moon,
  CloudMoon,
  Wind
} from 'lucide-react';

interface WeatherIconProps {
  icon: string;
  size?: 'sm' | 'md' | 'lg' | 'xl';
  className?: string;
}

const sizeMap = {
  sm: 'h-8 w-8',
  md: 'h-12 w-12',
  lg: 'h-20 w-20',
  xl: 'h-32 w-32',
};

const iconColorMap: Record<string, string> = {
  '01d': 'text-weather-sunny',
  '01n': 'text-slate-300',
  '02d': 'text-weather-cloudy',
  '02n': 'text-slate-400',
  '03d': 'text-weather-cloudy',
  '03n': 'text-slate-400',
  '04d': 'text-weather-cloudy',
  '04n': 'text-slate-500',
  '09d': 'text-weather-rainy',
  '09n': 'text-weather-rainy',
  '10d': 'text-weather-rainy',
  '10n': 'text-weather-rainy',
  '11d': 'text-weather-stormy',
  '11n': 'text-weather-stormy',
  '13d': 'text-weather-snowy',
  '13n': 'text-weather-snowy',
  '50d': 'text-slate-400',
  '50n': 'text-slate-500',
};

export function WeatherIcon({ icon, size = 'md', className = '' }: WeatherIconProps) {
  const sizeClass = sizeMap[size];
  const colorClass = iconColorMap[icon] || 'text-foreground';
  
  const getIcon = () => {
    switch (icon) {
      case '01d':
        return <Sun className={`${sizeClass} ${colorClass} ${className} animate-pulse-slow`} />;
      case '01n':
        return <Moon className={`${sizeClass} ${colorClass} ${className}`} />;
      case '02d':
        return <Cloud className={`${sizeClass} ${colorClass} ${className}`} />;
      case '02n':
        return <CloudMoon className={`${sizeClass} ${colorClass} ${className}`} />;
      case '03d':
      case '03n':
      case '04d':
      case '04n':
        return <Cloud className={`${sizeClass} ${colorClass} ${className}`} />;
      case '09d':
      case '09n':
        return <CloudDrizzle className={`${sizeClass} ${colorClass} ${className}`} />;
      case '10d':
      case '10n':
        return <CloudRain className={`${sizeClass} ${colorClass} ${className}`} />;
      case '11d':
      case '11n':
        return <CloudLightning className={`${sizeClass} ${colorClass} ${className}`} />;
      case '13d':
      case '13n':
        return <CloudSnow className={`${sizeClass} ${colorClass} ${className}`} />;
      case '50d':
      case '50n':
        return <CloudFog className={`${sizeClass} ${colorClass} ${className}`} />;
      default:
        return <Wind className={`${sizeClass} ${colorClass} ${className}`} />;
    }
  };

  return getIcon();
}
