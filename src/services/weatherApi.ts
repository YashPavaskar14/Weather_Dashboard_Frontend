// import { WeatherData, RecentSearch, WeatherApiResponse } from '@/types/weather';

// const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8080';

// export const weatherApi = {
//   async getWeather(city: string): Promise<WeatherData> {
//     const response = await fetch(`${API_BASE_URL}/api/weather?city=${encodeURIComponent(city)}`);
    
//     if (!response.ok) {
//       const error = await response.text();
//       throw new Error(error || 'Failed to fetch weather data');
//     }
    
//     const data: WeatherApiResponse = await response.json();
    
//     return {
//       city: data.name,
//       country: data.sys.country,
//       temperature: Math.round(data.main.temp),
//       feelsLike: Math.round(data.main.feels_like),
//       humidity: data.main.humidity,
//       windSpeed: data.wind.speed,
//       description: data.weather[0]?.description || 'Unknown',
//       icon: data.weather[0]?.icon || '01d',
//       pressure: data.main.pressure,
//       visibility: data.visibility,
//       sunrise: data.sys.sunrise,
//       sunset: data.sys.sunset,
//       timezone: data.timezone,
//     };
//   },

//   async getRecentSearches(): Promise<RecentSearch[]> {
//     const response = await fetch(`${API_BASE_URL}/api/weather/recent`);
    
//     if (!response.ok) {
//       throw new Error('Failed to fetch recent searches');
//     }
    
//     return response.json();
//   },

//   async deleteRecentSearch(id: number): Promise<void> {
//     const response = await fetch(`${API_BASE_URL}/api/weather/recent/${id}`, {
//       method: 'DELETE',
//     });
    
//     if (!response.ok) {
//       throw new Error('Failed to delete recent search');
//     }
//   },

//   async clearAllRecentSearches(): Promise<void> {
//     const response = await fetch(`${API_BASE_URL}/api/weather/recent`, {
//       method: 'DELETE',
//     });
    
//     if (!response.ok) {
//       throw new Error('Failed to clear recent searches');
//     }
//   },
// };


import api from "@/api/api";
import { WeatherData, RecentSearch, WeatherApiResponse } from "@/types/weather";

export const weatherApi = {
  // GET /api/weather?city=London
  async getWeather(city: string): Promise<WeatherData> {
    const response = await api.get<WeatherApiResponse>(
      `/weather?city=${encodeURIComponent(city)}`
    );

    const data = response.data;

    return {
      city: data.name,
      country: data.sys.country,
      temperature: Math.round(data.main.temp),
      feelsLike: Math.round(data.main.feels_like),
      humidity: data.main.humidity,
      windSpeed: data.wind.speed,
      description: data.weather[0]?.description || "Unknown",
      icon: data.weather[0]?.icon || "01d",
      pressure: data.main.pressure,
      visibility: data.visibility,
      sunrise: data.sys.sunrise,
      sunset: data.sys.sunset,
      timezone: data.timezone,
    };
  },

  // GET /api/weather/recent
  async getRecentSearches(): Promise<RecentSearch[]> {
    const response = await api.get<RecentSearch[]>("/weather/recent");
    return response.data;
  },

  // // DELETE /api/weather/recent/{id}
  // async deleteRecentSearch(id: number): Promise<void> {
  //   await api.delete(`/weather/recent/${id}`);
  // },

  // // DELETE /api/weather/recent
  // async clearAllRecentSearches(): Promise<void> {
  //   await api.delete("/weather/recent");
  // },
  // DELETE /api/weather/recent/{id}
  // DELETE single recent search
async deleteRecentSearch(id: number): Promise<void> {
  await api.delete(`/api/weather/recent/${id}`, {
    baseURL: "http://localhost:8080",
  });
},

// DELETE all recent searches
async clearAllRecentSearches(): Promise<void> {
  await api.delete("/api/weather/recent", {
    baseURL: "http://localhost:8080",
  });
}

};
