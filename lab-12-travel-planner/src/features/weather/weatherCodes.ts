import type { WeatherConditionKind } from "./types";

export interface WeatherMeta {
  label: string;
  kind: WeatherConditionKind;
}

export function getWeatherMeta(code: number): WeatherMeta {
  if (code === 0) return { label: "Ясно", kind: "clear" };
  if (code >= 1 && code <= 3)
    return { label: "Мінлива хмарність", kind: "cloudy" };
  if (code === 45 || code === 48) return { label: "Туман", kind: "fog" };
  if ((code >= 51 && code <= 67) || (code >= 80 && code <= 82)) {
    return { label: "Дощ", kind: "rain" };
  }
  if ((code >= 71 && code <= 77) || code === 85 || code === 86) {
    return { label: "Сніг", kind: "snow" };
  }
  if (code >= 95) return { label: "Гроза", kind: "storm" };

  return { label: "Хмарно", kind: "cloudy" };
}
