import type { DailyForecastItem, OpenMeteoDto, WeatherForecast } from "./types";

export function mapOpenMeteoDtoToForecast(
  destinationId: string,
  dto: OpenMeteoDto,
): WeatherForecast {
  const dailyForecast: DailyForecastItem[] = dto.daily.time.map(
    (date, index) => ({
      date,
      weatherCode: dto.daily.weather_code[index] ?? 0,
      tempMax: Math.round(dto.daily.temperature_2m_max[index] ?? 0),
      tempMin: Math.round(dto.daily.temperature_2m_min[index] ?? 0),
      precipitationSum: Number(
        (dto.daily.precipitation_sum[index] ?? 0).toFixed(1),
      ),
    }),
  );

  return {
    destinationId,
    timezone: dto.timezone,
    current: {
      temperature: Math.round(dto.current.temperature_2m),
      apparentTemperature: Math.round(dto.current.apparent_temperature),
      humidity: Math.round(dto.current.relative_humidity_2m),
      windSpeed: Math.round(dto.current.wind_speed_10m),
      weatherCode: dto.current.weather_code,
    },
    dailyForecast,
  };
}
