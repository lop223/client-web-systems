import { httpRequest } from "../../shared/api/httpClient";
import { mapOpenMeteoDtoToForecast } from "./weatherMapper";
import type { OpenMeteoDto, WeatherForecast } from "./types";

const OPEN_METEO_URL = "https://api.open-meteo.com/v1/forecast";

export const weatherRepository = {
  async getForecast(
    destinationId: string,
    lat: number,
    lng: number,
  ): Promise<WeatherForecast> {
    const params = new URLSearchParams({
      latitude: String(lat),
      longitude: String(lng),
      current:
        "temperature_2m,apparent_temperature,relative_humidity_2m,weather_code,wind_speed_10m",
      daily:
        "weather_code,temperature_2m_max,temperature_2m_min,precipitation_sum",
      timezone: "auto",
      forecast_days: "7",
    });

    const dto = await httpRequest<OpenMeteoDto>(
      `${OPEN_METEO_URL}?${params.toString()}`,
    );
    return mapOpenMeteoDtoToForecast(destinationId, dto);
  },
};
