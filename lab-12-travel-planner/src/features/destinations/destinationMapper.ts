import type { CountryApiDto, Destination } from "./types";

export function mapCountryDtoToDestination(dto: CountryApiDto): Destination {
  const alpha2 = (dto.alpha2Code ?? "").toUpperCase();
  const alpha3 = (dto.alpha3Code ?? alpha2).toUpperCase();

  const primaryCurrency = dto.currencies?.[0];
  const currencyLabel = primaryCurrency
    ? [
        primaryCurrency.code,
        primaryCurrency.symbol ? `(${primaryCurrency.symbol})` : "",
      ]
        .filter(Boolean)
        .join(" ")
    : "Не вказано";

  const flagFromApi =
    dto.flags?.svg ??
    dto.flags?.png ??
    (dto.flag && dto.flag.startsWith("http") ? dto.flag : undefined);

  const flagUrl =
    flagFromApi ??
    (alpha2 ? `https://countries.dev/flags/${alpha2.toLowerCase()}.svg` : "");

  const hasValidCoords =
    Array.isArray(dto.latlng) &&
    dto.latlng.length >= 2 &&
    typeof dto.latlng[0] === "number" &&
    typeof dto.latlng[1] === "number";

  return {
    id: alpha3,
    alpha2Code: alpha2,
    name: dto.name ?? "Невідома країна",
    capital: dto.capital?.trim() || "Не вказано",
    region: dto.region?.trim() || "Other",
    subregion: dto.subregion?.trim() || "Не вказано",
    population: dto.population ?? 0,
    area: dto.area ?? 0,
    currencyLabel,
    languages: (dto.languages ?? [])
      .map((lang) => lang.name)
      .filter(Boolean) as string[],
    timezones: dto.timezones ?? [],
    borders: dto.borders ?? [],
    flagUrl,
    coordinates: hasValidCoords
      ? { lat: dto.latlng![0], lng: dto.latlng![1] }
      : null,
  };
}
