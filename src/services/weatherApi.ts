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

  // DELETE /api/weather/recent/{id}
  async deleteRecentSearch(id: number): Promise<void> {
    await api.delete(`/weather/recent/${id}`);
  },

  // DELETE /api/weather/recent
  async clearAllRecentSearches(): Promise<void> {
    await api.delete("/weather/recent");
  },
};
