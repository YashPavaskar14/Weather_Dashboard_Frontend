import { WeatherData } from '@/types/weather';

export type WeatherCondition =
  | 'clear'
  | 'partly-cloudy'
  | 'cloudy'
  | 'drizzle'
  | 'rain'
  | 'thunderstorm'
  | 'snow'
  | 'mist';

export type TimeOfDay = 'dawn' | 'day' | 'dusk' | 'night';

export type SeasonFeel = 'freezing' | 'cold' | 'mild' | 'warm' | 'hot';

export type WeatherIntensity = 'light' | 'moderate' | 'heavy';

export interface AtmosphereState {
  condition: WeatherCondition;
  timeOfDay: TimeOfDay;
  seasonFeel: SeasonFeel;
  intensity: WeatherIntensity;
  windFactor: number;
  temperature: number;
  humidity: number;
  isDefault: boolean;
  localTimeLabel: string;
  summaryLabel: string;
  skyGradient: string;
  horizonGlow: string;
  accentOrbs: [string, string];
  scrimOpacity: number;
}

export type ScenePresetId =
  | 'live'
  | 'sunny'
  | 'hot-summer'
  | 'cloudy'
  | 'rainy'
  | 'thunderstorm'
  | 'snowy'
  | 'misty'
  | 'sunset'
  | 'starry-night';

const SECONDS_IN_DAY = 86400;

function modDay(seconds: number): number {
  return ((seconds % SECONDS_IN_DAY) + SECONDS_IN_DAY) % SECONDS_IN_DAY;
}

function circularForwardDiff(fromSec: number, toSec: number): number {
  return ((toSec - fromSec) % SECONDS_IN_DAY + SECONDS_IN_DAY) % SECONDS_IN_DAY;
}

export function classifyCondition(icon: string, description: string): WeatherCondition {
  const code = icon.slice(0, 2);
  const desc = description.toLowerCase();

  if (code === '11' || desc.includes('thunder') || desc.includes('storm')) {
    return 'thunderstorm';
  }
  if (code === '13' || desc.includes('snow') || desc.includes('sleet') || desc.includes('blizzard')) {
    return 'snow';
  }
  if (desc.includes('drizzle')) {
    return 'drizzle';
  }
  if (code === '09' || code === '10' || desc.includes('rain') || desc.includes('shower')) {
    return 'rain';
  }
  if (
    code === '50' ||
    desc.includes('mist') ||
    desc.includes('fog') ||
    desc.includes('haze') ||
    desc.includes('smoke') ||
    desc.includes('dust') ||
    desc.includes('sand') ||
    desc.includes('ash')
  ) {
    return 'mist';
  }
  if (code === '03' || code === '04' || desc.includes('broken') || desc.includes('overcast') || desc.includes('scattered')) {
    return 'cloudy';
  }
  if (code === '02' || desc.includes('few clouds') || desc.includes('partly')) {
    return 'partly-cloudy';
  }
  if (code === '01' || desc.includes('clear')) {
    return 'clear';
  }
  return 'cloudy';
}

export function classifyIntensity(
  condition: WeatherCondition,
  icon: string,
  description: string
): WeatherIntensity {
  const desc = description.toLowerCase();
  if (desc.includes('heavy') || desc.includes('extreme') || desc.includes('very') || desc.includes('overcast')) {
    return 'heavy';
  }
  if (desc.includes('light') || desc.includes('few') || condition === 'drizzle') {
    return 'light';
  }
  if (icon.startsWith('04')) {
    return 'heavy';
  }
  if (icon.startsWith('02')) {
    return 'light';
  }
  return 'moderate';
}

export function classifySeasonFeel(temp: number): SeasonFeel {
  if (temp <= 4) return 'freezing';
  if (temp <= 15) return 'cold';
  if (temp <= 25) return 'mild';
  if (temp <= 33) return 'warm';
  return 'hot';
}

export function classifyTimeOfDay(weather: WeatherData): { timeOfDay: TimeOfDay; localTimeLabel: string } {
  const nowUtcSec = Math.floor(Date.now() / 1000);
  const localDate = new Date((nowUtcSec + weather.timezone) * 1000);
  const localTimeLabel = localDate.toLocaleTimeString('en-US', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: true,
    timeZone: 'UTC',
  });

  const isNightIcon = weather.icon.endsWith('n');
  if (!weather.sunrise || !weather.sunset) {
    return { timeOfDay: isNightIcon ? 'night' : 'day', localTimeLabel };
  }

  const localSec = modDay(nowUtcSec + weather.timezone);
  const sunriseSec = modDay(weather.sunrise + weather.timezone);
  const sunsetSec = modDay(weather.sunset + weather.timezone);

  const sinceSunrise = circularForwardDiff(sunriseSec, localSec);
  const untilSunset = circularForwardDiff(localSec, sunsetSec);
  const sinceSunset = circularForwardDiff(sunsetSec, localSec);
  const untilSunrise = circularForwardDiff(localSec, sunriseSec);

  if (!isNightIcon) {
    if (sinceSunrise <= 3600) return { timeOfDay: 'dawn', localTimeLabel };
    if (untilSunset <= 3600) return { timeOfDay: 'dusk', localTimeLabel };
    return { timeOfDay: 'day', localTimeLabel };
  }

  // Right around twilight even after OpenWeather switches to night icon
  if (sinceSunset <= 2400) return { timeOfDay: 'dusk', localTimeLabel };
  if (untilSunrise <= 2400) return { timeOfDay: 'dawn', localTimeLabel };
  return { timeOfDay: 'night', localTimeLabel };
}

function buildSkyPalette(
  condition: WeatherCondition,
  timeOfDay: TimeOfDay,
  seasonFeel: SeasonFeel
): {
  skyGradient: string;
  horizonGlow: string;
  accentOrbs: [string, string];
  scrimOpacity: number;
} {
  // Thunderstorm overrides with deep electric storm slate
  if (condition === 'thunderstorm') {
    return {
      skyGradient:
        timeOfDay === 'night'
          ? 'linear-gradient(180deg, #060914 0%, #10162e 48%, #1d2142 100%)'
          : 'linear-gradient(180deg, #0f162b 0%, #1c2647 50%, #2b2c52 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 15%, rgba(139, 92, 246, 0.28), transparent 65%)',
      accentOrbs: ['rgba(99, 102, 241, 0.2)', 'rgba(168, 85, 247, 0.18)'],
      scrimOpacity: 0.08,
    };
  }

  // Snow / freezing winter atmosphere
  if (condition === 'snow') {
    return {
      skyGradient:
        timeOfDay === 'night'
          ? 'linear-gradient(180deg, #0b182e 0%, #172d4d 50%, #26466e 100%)'
          : 'linear-gradient(180deg, #163354 0%, #2b5480 50%, #527da8 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 10%, rgba(224, 242, 254, 0.32), transparent 65%)',
      accentOrbs: ['rgba(186, 230, 253, 0.22)', 'rgba(125, 211, 252, 0.16)'],
      scrimOpacity: 0.06,
    };
  }

  // Rain / drizzle
  if (condition === 'rain' || condition === 'drizzle') {
    if (timeOfDay === 'night') {
      return {
        skyGradient: 'linear-gradient(180deg, #06101f 0%, #0e2038 52%, #193454 100%)',
        horizonGlow: 'radial-gradient(ellipse at 50% 5%, rgba(56, 189, 248, 0.24), transparent 65%)',
        accentOrbs: ['rgba(14, 165, 233, 0.18)', 'rgba(59, 130, 246, 0.18)'],
        scrimOpacity: 0.08,
      };
    }
    return {
      skyGradient: 'linear-gradient(180deg, #102036 0%, #1c3654 48%, #2b5075 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 10%, rgba(125, 211, 252, 0.26), transparent 65%)',
      accentOrbs: ['rgba(56, 189, 248, 0.2)', 'rgba(99, 102, 241, 0.16)'],
      scrimOpacity: 0.08,
    };
  }

  // Mist / fog / haze / dust
  if (condition === 'mist') {
    const warmDust = seasonFeel === 'hot' || seasonFeel === 'warm';
    if (timeOfDay === 'night') {
      return {
        skyGradient: 'linear-gradient(180deg, #101622 0%, #1e293b 50%, #2f3e52 100%)',
        horizonGlow: 'radial-gradient(ellipse at 50% 45%, rgba(148, 163, 184, 0.26), transparent 70%)',
        accentOrbs: ['rgba(148, 163, 184, 0.2)', 'rgba(100, 116, 139, 0.2)'],
        scrimOpacity: 0.06,
      };
    }
    return {
      skyGradient: warmDust
        ? 'linear-gradient(180deg, #2b231b 0%, #4a3b2c 50%, #6b533b 100%)'
        : 'linear-gradient(180deg, #1c293d 0%, #344761 50%, #526882 100%)',
      horizonGlow: warmDust
        ? 'radial-gradient(ellipse at 50% 35%, rgba(251, 191, 36, 0.24), transparent 68%)'
        : 'radial-gradient(ellipse at 50% 35%, rgba(226, 232, 240, 0.28), transparent 68%)',
      accentOrbs: warmDust
        ? ['rgba(245, 158, 11, 0.2)', 'rgba(180, 130, 80, 0.2)']
        : ['rgba(203, 213, 225, 0.22)', 'rgba(148, 163, 184, 0.2)'],
      scrimOpacity: 0.06,
    };
  }

  // Dawn / Dusk palettes
  if (timeOfDay === 'dawn') {
    return {
      skyGradient:
        condition === 'cloudy'
          ? 'linear-gradient(180deg, #161d38 0%, #432f57 50%, #8a4e5e 100%)'
          : 'linear-gradient(180deg, #13214a 0%, #523469 45%, #c45d64 82%, #ea8c55 100%)',
      horizonGlow: 'radial-gradient(ellipse at 25% 92%, rgba(251, 146, 60, 0.5), transparent 65%)',
      accentOrbs: ['rgba(251, 146, 60, 0.28)', 'rgba(232, 121, 249, 0.18)'],
      scrimOpacity: 0.06,
    };
  }

  if (timeOfDay === 'dusk') {
    return {
      skyGradient:
        condition === 'cloudy'
          ? 'linear-gradient(180deg, #15152e 0%, #42254f 50%, #82354c 100%)'
          : 'linear-gradient(180deg, #11173b 0%, #4f235c 42%, #b83d4b 78%, #f59e0b 100%)',
      horizonGlow: 'radial-gradient(ellipse at 78% 92%, rgba(249, 115, 22, 0.55), transparent 65%)',
      accentOrbs: ['rgba(249, 115, 22, 0.3)', 'rgba(192, 38, 211, 0.2)'],
      scrimOpacity: 0.06,
    };
  }

  // Night palettes (clear / partly-cloudy / cloudy)
  if (timeOfDay === 'night') {
    if (condition === 'cloudy') {
      return {
        skyGradient: 'linear-gradient(180deg, #090e1c 0%, #152138 52%, #213252 100%)',
        horizonGlow: 'radial-gradient(ellipse at 50% 15%, rgba(100, 116, 139, 0.22), transparent 65%)',
        accentOrbs: ['rgba(99, 102, 241, 0.16)', 'rgba(56, 189, 248, 0.14)'],
        scrimOpacity: 0.06,
      };
    }
    const nightAccent =
      seasonFeel === 'hot' || seasonFeel === 'warm'
        ? 'rgba(245, 158, 11, 0.14)'
        : 'rgba(56, 189, 248, 0.18)';
    return {
      skyGradient: 'linear-gradient(180deg, #040714 0%, #0b1430 52%, #152852 100%)',
      horizonGlow: 'radial-gradient(ellipse at 78% 18%, rgba(186, 230, 253, 0.22), transparent 55%)',
      accentOrbs: [nightAccent, 'rgba(99, 102, 241, 0.18)'],
      scrimOpacity: 0.04,
    };
  }

  // Daytime palettes modulated by Cloudiness + Temperature / Season Feel
  if (condition === 'cloudy') {
    return {
      skyGradient:
        seasonFeel === 'freezing' || seasonFeel === 'cold'
          ? 'linear-gradient(180deg, #1a2d47 0%, #2d4769 52%, #44658c 100%)'
          : 'linear-gradient(180deg, #1d324d 0%, #324e73 50%, #486b94 100%)',
      horizonGlow: 'radial-gradient(ellipse at 75% 15%, rgba(224, 242, 254, 0.22), transparent 60%)',
      accentOrbs: ['rgba(125, 211, 252, 0.18)', 'rgba(148, 163, 184, 0.18)'],
      scrimOpacity: 0.08,
    };
  }

  // Clear or partly cloudy daytime — vivid movie-grade sky
  switch (seasonFeel) {
    case 'hot':
      return {
        skyGradient: 'linear-gradient(180deg, #153769 0%, #2b5a8c 42%, #8c5124 78%, #c76b1e 100%)',
        horizonGlow: 'radial-gradient(ellipse at 78% 14%, rgba(253, 224, 71, 0.55), transparent 60%)',
        accentOrbs: ['rgba(245, 158, 11, 0.32)', 'rgba(239, 68, 68, 0.22)'],
        scrimOpacity: 0.06,
      };
    case 'warm':
      return {
        skyGradient: 'linear-gradient(180deg, #0a366e 0%, #155da6 48%, #2885cc 100%)',
        horizonGlow: 'radial-gradient(ellipse at 80% 14%, rgba(254, 240, 138, 0.45), transparent 60%)',
        accentOrbs: ['rgba(251, 191, 36, 0.28)', 'rgba(56, 189, 248, 0.22)'],
        scrimOpacity: 0.06,
      };
    case 'freezing':
    case 'cold':
      return {
        skyGradient: 'linear-gradient(180deg, #0b2c54 0%, #184e85 52%, #3175b3 100%)',
        horizonGlow: 'radial-gradient(ellipse at 75% 15%, rgba(224, 242, 254, 0.36), transparent 60%)',
        accentOrbs: ['rgba(125, 211, 252, 0.26)', 'rgba(191, 219, 254, 0.22)'],
        scrimOpacity: 0.06,
      };
    case 'mild':
    default:
      return {
        skyGradient: 'linear-gradient(180deg, #0a3266 0%, #16599e 50%, #287ec4 100%)',
        horizonGlow: 'radial-gradient(ellipse at 80% 15%, rgba(253, 224, 71, 0.38), transparent 58%)',
        accentOrbs: ['rgba(56, 189, 248, 0.25)', 'rgba(251, 191, 36, 0.2)'],
        scrimOpacity: 0.06,
      };
  }
}

const CONDITION_LABELS: Record<WeatherCondition, string> = {
  clear: 'Clear Sky',
  'partly-cloudy': 'Partly Cloudy',
  cloudy: 'Cloudy',
  drizzle: 'Drizzle',
  rain: 'Rainfall',
  thunderstorm: 'Thunderstorm',
  snow: 'Snowfall',
  mist: 'Misty / Hazy',
};

const TIME_LABELS: Record<TimeOfDay, string> = {
  dawn: 'Dawn',
  day: 'Daytime',
  dusk: 'Golden Dusk',
  night: 'Night',
};

const SEASON_LABELS: Record<SeasonFeel, string> = {
  freezing: 'Freezing',
  cold: 'Crisp & Cool',
  mild: 'Mild',
  warm: 'Warm',
  hot: 'Hot Summer',
};

export function getAtmosphereState(
  weather: WeatherData | undefined | null,
  preset: ScenePresetId = 'live'
): AtmosphereState {
  if (preset !== 'live') {
    return getPresetAtmosphere(preset);
  }

  if (!weather) {
    return {
      condition: 'partly-cloudy',
      timeOfDay: 'night',
      seasonFeel: 'mild',
      intensity: 'light',
      windFactor: 0.6,
      temperature: 20,
      humidity: 50,
      isDefault: true,
      localTimeLabel: '',
      summaryLabel: 'Ambient Sky',
      skyGradient: 'linear-gradient(180deg, hsl(220, 40%, 13%) 0%, hsl(220, 32%, 20%) 52%, hsl(220, 26%, 28%) 100%)',
      horizonGlow: 'radial-gradient(ellipse at 50% 15%, rgba(56, 189, 248, 0.14), transparent 65%)',
      accentOrbs: ['rgba(56, 189, 248, 0.14)', 'rgba(245, 158, 11, 0.1)'],
      scrimOpacity: 0.08,
    };
  }

  const condition = classifyCondition(weather.icon, weather.description);
  const intensity = classifyIntensity(condition, weather.icon, weather.description);
  const seasonFeel = classifySeasonFeel(weather.temperature);
  const { timeOfDay, localTimeLabel } = classifyTimeOfDay(weather);
  const windFactor = Math.min(Math.max(weather.windSpeed / 5, 0.4), 3.0);
  const palette = buildSkyPalette(condition, timeOfDay, seasonFeel);

  return {
    condition,
    timeOfDay,
    seasonFeel,
    intensity,
    windFactor,
    temperature: weather.temperature,
    humidity: weather.humidity,
    isDefault: false,
    localTimeLabel,
    summaryLabel: `${SEASON_LABELS[seasonFeel]} ${TIME_LABELS[timeOfDay]} • ${CONDITION_LABELS[condition]}`,
    ...palette,
  };
}

function getPresetAtmosphere(preset: Exclude<ScenePresetId, 'live'>): AtmosphereState {
  const configs: Record<
    Exclude<ScenePresetId, 'live'>,
    {
      condition: WeatherCondition;
      timeOfDay: TimeOfDay;
      seasonFeel: SeasonFeel;
      intensity: WeatherIntensity;
      windFactor: number;
      temperature: number;
      humidity: number;
      localTimeLabel: string;
    }
  > = {
    sunny: {
      condition: 'clear',
      timeOfDay: 'day',
      seasonFeel: 'warm',
      intensity: 'moderate',
      windFactor: 0.7,
      temperature: 29,
      humidity: 40,
      localTimeLabel: '01:30 PM',
    },
    'hot-summer': {
      condition: 'clear',
      timeOfDay: 'day',
      seasonFeel: 'hot',
      intensity: 'heavy',
      windFactor: 0.9,
      temperature: 41,
      humidity: 24,
      localTimeLabel: '02:45 PM',
    },
    cloudy: {
      condition: 'cloudy',
      timeOfDay: 'day',
      seasonFeel: 'mild',
      intensity: 'heavy',
      windFactor: 1.2,
      temperature: 21,
      humidity: 68,
      localTimeLabel: '11:15 AM',
    },
    rainy: {
      condition: 'rain',
      timeOfDay: 'day',
      seasonFeel: 'cold',
      intensity: 'heavy',
      windFactor: 1.6,
      temperature: 15,
      humidity: 90,
      localTimeLabel: '04:10 PM',
    },
    thunderstorm: {
      condition: 'thunderstorm',
      timeOfDay: 'night',
      seasonFeel: 'cold',
      intensity: 'heavy',
      windFactor: 2.3,
      temperature: 14,
      humidity: 94,
      localTimeLabel: '09:40 PM',
    },
    snowy: {
      condition: 'snow',
      timeOfDay: 'day',
      seasonFeel: 'freezing',
      intensity: 'heavy',
      windFactor: 1.1,
      temperature: -4,
      humidity: 85,
      localTimeLabel: '10:05 AM',
    },
    misty: {
      condition: 'mist',
      timeOfDay: 'dawn',
      seasonFeel: 'cold',
      intensity: 'moderate',
      windFactor: 0.5,
      temperature: 10,
      humidity: 92,
      localTimeLabel: '06:20 AM',
    },
    sunset: {
      condition: 'partly-cloudy',
      timeOfDay: 'dusk',
      seasonFeel: 'warm',
      intensity: 'light',
      windFactor: 0.8,
      temperature: 26,
      humidity: 52,
      localTimeLabel: '06:15 PM',
    },
    'starry-night': {
      condition: 'clear',
      timeOfDay: 'night',
      seasonFeel: 'mild',
      intensity: 'light',
      windFactor: 0.5,
      temperature: 18,
      humidity: 55,
      localTimeLabel: '11:50 PM',
    },
  };

  const cfg = configs[preset];
  const palette = buildSkyPalette(cfg.condition, cfg.timeOfDay, cfg.seasonFeel);

  return {
    ...cfg,
    isDefault: false,
    summaryLabel: `Preview: ${SEASON_LABELS[cfg.seasonFeel]} ${TIME_LABELS[cfg.timeOfDay]} • ${CONDITION_LABELS[cfg.condition]}`,
    ...palette,
  };
}
