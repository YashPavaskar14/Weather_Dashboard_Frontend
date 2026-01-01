import { SearchInput } from '@/components/weather/SearchInput';
import { WeatherCard } from '@/components/weather/WeatherCard';
import { RecentSearches } from '@/components/weather/RecentSearches';
import { WeatherSkeleton } from '@/components/weather/WeatherSkeleton';
import { EmptyState } from '@/components/weather/EmptyState';
import { ErrorState } from '@/components/weather/ErrorState';
import { useWeather } from '@/hooks/useWeather';
import { CloudSun } from 'lucide-react';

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

  return (
    <div className="min-h-screen">
      {/* Decorative background elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-primary/10 rounded-full blur-3xl animate-float" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-accent/10 rounded-full blur-3xl animate-float-delayed" />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-primary/5 rounded-full blur-3xl" />
      </div>

      {/* Main content */}
      <div className="relative z-10 container mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <header className="text-center mb-10 md:mb-14">
          <div className="inline-flex items-center gap-3 mb-4">
            <CloudSun className="h-10 w-10 text-primary" />
            <h1 className="text-4xl md:text-5xl font-heading font-bold text-foreground">
              Weather Dashboard
            </h1>
          </div>
          <p className="text-muted-foreground text-lg max-w-xl mx-auto">
            Get real-time weather updates for any city around the world
          </p>
        </header>

        {/* Search */}
        <div className="mb-10">
          <SearchInput onSearch={searchCity} isLoading={isLoadingWeather} />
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
            onSelect={searchCity}
            onDelete={deleteRecentSearch}
            onClearAll={clearAllSearches}
            isLoading={isDeleting}
          />
        </div>

        {/* Footer */}
        <footer className="text-center mt-16 text-muted-foreground text-sm">
          <p>Powered by OpenWeather API • Built with React & Spring Boot</p>
        </footer>
      </div>
    </div>
  );
};

export default Index;
