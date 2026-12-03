export type WeatherConditionKind = 'clear' | 'cloudy' | 'fog' | 'rain' | 'snow' | 'storm';

export interface CurrentWeather {
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  windSpeed: number;
  weatherCode: number;
}

export interface DailyForecastItem {
  date: string;
  weatherCode: number;
  tempMax: number;
  tempMin: number;
  precipitationSum: number;
}

export interface WeatherForecast {
  destinationId: string;
  timezone: string;
  current: CurrentWeather;
  dailyForecast: DailyForecastItem[];
}

export interface OpenMeteoDto {
  timezone: string;
  current: {
    temperature_2m: number;
    apparent_temperature: number;
    relative_humidity_2m: number;
    wind_speed_10m: number;
    weather_code: number;
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_sum: number[];
  };
}