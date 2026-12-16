import { useEffect, useMemo, useState } from 'react';
import { SearchInput } from '@/components/weather/SearchInput';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { RecentSearches } from '@/components/weather/RecentSearches';
import { WeatherSkeleton } from '@/components/weather/WeatherSkeleton';
import { EmptyState } from '@/components/weather/EmptyState';
import { ErrorState } from '@/components/weather/ErrorState';
import { useWeatherSound } from '@/components/weather/WeatherSound';
import { WeatherBackground } from '@/components/weather/WeatherBackground';
import { useWeather } from '@/hooks/useWeather';
import { getAtmosphereState, ScenePresetId } from '@/lib/weatherTheme';
import { CloudSun, Sparkles, Volume2, VolumeX } from 'lucide-react';

const SCENE_PRESETS: Array<{ id: ScenePresetId; label: string }> = [
  { id: 'live', label: 'Live City' },
  { id: 'sunny', label: 'Sunny Day' },
  { id: 'hot-summer', label: 'Hot Summer' },
  { id: 'cloudy', label: 'Cloudy' },
  { id: 'rainy', label: 'Rainfall' },
  { id: 'thunderstorm', label: 'Thunderstorm' },
  { id: 'snowy', label: 'Snowfall' },
  { id: 'misty', label: 'Misty Dawn' },
  { id: 'sunset', label: 'Golden Dusk' },
  { id: 'starry-night', label: 'Starry Night' },
];

const Index = () => {
  const {
    weather,
    isLoadingWeather,
    weatherError,
    recentSearches,
    searchCity,
    deleteRecentSearch,
    clearAllSearches,
    refetchWeather,
    isDeleting,
  } = useWeather();

  const [scenePreset, setScenePreset] = useState<ScenePresetId>('live');
  const [showSceneMenu, setShowSceneMenu] = useState(false);

  // Reset back to Live whenever a new city weather result loads
  useEffect(() => {
    if (weather) {
      setScenePreset('live');
    }
  }, [weather]);

  const handleSearchCity = (city: string) => {
    setScenePreset('live');
    searchCity(city);
  };

  const atmosphere = useMemo(
    () => getAtmosphereState(weather, scenePreset),
    [weather, scenePreset]
  );
  const { soundOn, toggleSound, soundSupported } = useWeatherSound(atmosphere, true);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      {/* Dynamic Weather, Time-of-Day & Temperature Background */}
      <WeatherBackground atmosphere={atmosphere} enhanced />

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <header className="text-center mb-10 md:mb-14 drop-shadow-[0_2px_12px_rgba(0,0,0,0.45)]">
          <div className="inline-flex items-center gap-3 mb-4">
            <CloudSun className="h-10 w-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-foreground">
              Weather Dashboard
            </h1>
          </div>
          <p className="text-foreground/80 text-lg max-w-xl mx-auto">
            Get real-time weather updates for any city around the world
          </p>

          {!atmosphere.isDefault && (
            <div className="mt-4 inline-flex items-center gap-2 rounded-full bg-card/55 backdrop-blur-md border border-white/10 px-4 py-1.5 text-xs md:text-sm text-foreground/90 shadow-sm">
              <span className="h-2 w-2 rounded-full bg-primary animate-pulse" />
              <span>{atmosphere.summaryLabel}</span>
              {atmosphere.localTimeLabel && (
                <span className="text-muted-foreground">• {atmosphere.localTimeLabel}</span>
              )}
            </div>
          )}
        </header>

        {/* Search */}
        <div className="mb-10">
          <SearchInput onSearch={handleSearchCity} isLoading={isLoadingWeather} />
        </div>

        {/* Weather display */}
        <div className="space-y-6">
          {isLoadingWeather && <WeatherSkeleton />}
          
          {weatherError && !isLoadingWeather && (
            <ErrorState 
              message={weatherError.message || 'Could not fetch weather data. Please check the city name and try again.'} 
              onRetry={refetchWeather}
            />
          )}
          
          {weather && !isLoadingWeather && !weatherError && (
            <WeatherCard weather={weather} />
          )}
          
          {!weather && !isLoadingWeather && !weatherError && (
            <EmptyState />
          )}

          {/* Recent searches */}
          <RecentSearches
            searches={recentSearches}
            onSelect={handleSearchCity}
            onDelete={deleteRecentSearch}
            onClearAll={clearAllSearches}
            isLoading={isDeleting}
          />
        </div>

        {/* Footer */}
        <footer className="text-center mt-16 text-muted-foreground text-sm">
          <p>Powered by OpenWeather API • Built with React &amp; Spring Boot</p>
        </footer>
      </div>

      {/* Subtle Atmosphere Preview & Sound Controls */}
      <div className="fixed bottom-4 right-4 z-30 flex flex-col items-end gap-2">
        {showSceneMenu && (
          <div className="glass-card rounded-2xl p-2 grid grid-cols-2 gap-1.5 w-64 shadow-elevated animate-scale-in">
            {SCENE_PRESETS.map((preset) => (
              <button
                key={preset.id}
                type="button"
                onClick={() => {
                  setScenePreset(preset.id);
                  setShowSceneMenu(false);
                }}
                className={`px-2.5 py-1.5 rounded-xl text-xs font-medium text-left transition-colors ${
                  scenePreset === preset.id
                    ? 'bg-primary text-primary-foreground'
                    : 'hover:bg-secondary/70 text-foreground/85'
                }`}
              >
                {preset.label}
              </button>
            ))}
            <div className="col-span-2 mt-1 border-t border-white/15 pt-2">
              <button
                type="button"
                onClick={toggleSound}
                aria-label="Weather sound"
                aria-pressed={soundOn}
                disabled={!soundSupported}
                className="flex w-full items-center justify-between rounded-xl px-2.5 py-2 text-xs font-medium text-foreground/90 transition-colors hover:bg-secondary/70 disabled:opacity-50"
              >
                <span className="inline-flex items-center gap-2">
                  {soundOn ? (
                    <Volume2 className="h-3.5 w-3.5 text-primary" />
                  ) : (
                    <VolumeX className="h-3.5 w-3.5 text-muted-foreground" />
                  )}
                  <span>Weather Sound</span>
                </span>
                <span
                  className={`rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                    soundOn
                      ? 'bg-primary text-primary-foreground'
                      : 'bg-secondary text-muted-foreground'
                  }`}
                >
                  {soundOn ? 'On' : 'Off'}
                </span>
              </button>
            </div>
          </div>
        )}

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowSceneMenu((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-card/70 hover:bg-card/90 backdrop-blur-md border border-white/10 px-3.5 py-2 text-xs font-medium text-foreground/90 shadow-lg transition-all"
            title="Preview weather background effects"
          >
            <Sparkles className="h-3.5 w-3.5 text-primary" />
            <span>{scenePreset === 'live' ? 'Live Effects' : `Preview: ${SCENE_PRESETS.find((p) => p.id === scenePreset)?.label}`}</span>
            {soundOn && <Volume2 className="h-3 w-3 text-primary ml-0.5" />}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Index;
