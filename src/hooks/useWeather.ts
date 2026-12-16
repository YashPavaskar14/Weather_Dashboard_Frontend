// import { useState, useCallback } from 'react';
// import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
// import { weatherApi } from '@/services/weatherApi';
// import { WeatherData } from '@/types/weather';
// import { useToast } from '@/hooks/use-toast';

// export function useWeather() {
//   const [currentCity, setCurrentCity] = useState<string | null>(null);
//   const { toast } = useToast();
//   const queryClient = useQueryClient();

//   // Fetch weather data
//   const {
//     data: weather,
//     isLoading: isLoadingWeather,
//     error: weatherError,
//     refetch: refetchWeather,
//   } = useQuery({
//     queryKey: ['weather', currentCity],
//     queryFn: () => weatherApi.getWeather(currentCity!),
//     enabled: !!currentCity,
//     retry: 1,
//     staleTime: 5 * 60 * 1000, // 5 minutes
//   });

//   // Fetch recent searches
//   const {
//     data: recentSearches = [],
//     isLoading: isLoadingRecent,
//   } = useQuery({
//     queryKey: ['recentSearches'],
//     queryFn: weatherApi.getRecentSearches,
//     staleTime: 30 * 1000, // 30 seconds
//   });

//   // Delete a single recent search
//   const deleteSearchMutation = useMutation({
//     mutationFn: weatherApi.deleteRecentSearch,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['recentSearches'] });
//       toast({
//         title: 'Search removed',
//         description: 'The search has been removed from your history.',
//       });
//     },
//     onError: () => {
//       toast({
//         title: 'Error',
//         description: 'Failed to remove the search.',
//         variant: 'destructive',
//       });
//     },
//   });

//   // Clear all recent searches
//   const clearAllMutation = useMutation({
//     mutationFn: weatherApi.clearAllRecentSearches,
//     onSuccess: () => {
//       queryClient.invalidateQueries({ queryKey: ['recentSearches'] });
//       toast({
//         title: 'History cleared',
//         description: 'All recent searches have been cleared.',
//       });
//     },
//     onError: () => {
//       toast({
//         title: 'Error',
//         description: 'Failed to clear search history.',
//         variant: 'destructive',
//       });
//     },
//   });

//   const searchCity = useCallback((city: string) => {
//     setCurrentCity(city);
//     // Invalidate recent searches to refresh after new search
//     setTimeout(() => {
//       queryClient.invalidateQueries({ queryKey: ['recentSearches'] });
//     }, 500);
//   }, [queryClient]);

//   const deleteRecentSearch = useCallback((id: number) => {
//     deleteSearchMutation.mutate(id);
//   }, [deleteSearchMutation]);

//   const clearAllSearches = useCallback(() => {
//     clearAllMutation.mutate();
//   }, [clearAllMutation]);

//   return {
//     weather,
//     isLoadingWeather,
//     weatherError: weatherError as Error | null,
//     recentSearches,
//     isLoadingRecent,
//     searchCity,
//     deleteRecentSearch,
//     clearAllSearches,
//     refetchWeather,
//     isDeleting: deleteSearchMutation.isPending || clearAllMutation.isPending,
//   };
// }


import { useState, useCallback } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { weatherApi } from '@/services/weatherApi';
import { WeatherData } from '@/types/weather';
import { useToast } from '@/hooks/use-toast';

export function useWeather() {
  const [currentCity, setCurrentCity] = useState<string | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch weather data
  const {
    data: weather,
    isLoading: isLoadingWeather,
    error: weatherError,
    refetch: refetchWeather,
  } = useQuery({
    queryKey: ['weather', currentCity],
    queryFn: async () => {
      const result = await weatherApi.getWeather(currentCity!);
      void queryClient.invalidateQueries({ queryKey: ['recentSearches'] });
      return result;
    },
    enabled: !!currentCity,
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Fetch recent searches
  const {
    data: recentSearches = [],
    isLoading: isLoadingRecent,
  } = useQuery({
    queryKey: ['recentSearches'],
    queryFn: weatherApi.getRecentSearches,
    staleTime: 30 * 1000,
  });

  // Delete one search
  const deleteSearchMutation = useMutation({
    mutationFn: weatherApi.deleteRecentSearch,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentSearches'] });
      toast({
        title: 'Search removed',
        description: 'The search has been removed from your history.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to remove the search.',
        variant: 'destructive',
      });
    },
  });

  // Clear all searches
  const clearAllMutation = useMutation({
    mutationFn: weatherApi.clearAllRecentSearches,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recentSearches'] });
      toast({
        title: 'History cleared',
        description: 'All recent searches have been cleared.',
      });
    },
    onError: () => {
      toast({
        title: 'Error',
        description: 'Failed to clear search history.',
        variant: 'destructive',
      });
    },
  });

  const searchCity = useCallback((city: string) => {
    setCurrentCity(city);
  }, []);

  const deleteRecentSearch = useCallback((id: number) => {
    deleteSearchMutation.mutate(id);
  }, [deleteSearchMutation]);

  const clearAllSearches = useCallback(() => {
    clearAllMutation.mutate();
  }, [clearAllMutation]);

  return {
    weather,
    isLoadingWeather,
    weatherError: weatherError as Error | null,
    recentSearches,
    isLoadingRecent,
    searchCity,
    deleteRecentSearch,
    clearAllSearches,
    refetchWeather,
    isDeleting: deleteSearchMutation.isPending || clearAllMutation.isPending,
  };
}
 //hello world