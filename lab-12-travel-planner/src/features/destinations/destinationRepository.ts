import { ApiError, httpRequest } from "../../shared/api/httpClient";
import { mapCountryDtoToDestination } from "./destinationMapper";
import type { CountryApiDto, Destination } from "./types";

const BASE_URL = "https://countries.dev";

export const destinationRepository = {
  async getAll(): Promise<Destination[]> {
    const dtos = await httpRequest<CountryApiDto[]>(`${BASE_URL}/countries`);
    if (!Array.isArray(dtos)) {
      throw new ApiError(500, "Очікувався список країн від API");
    }
    return dtos
      .filter((dto) => Boolean(dto.alpha3Code && dto.name))
      .map(mapCountryDtoToDestination);
  },

  async getByCode(code: string): Promise<Destination> {
    const normalized = code.trim().toUpperCase();
    if (!normalized) {
      throw new ApiError(400, "Код країни не вказано");
    }

    const raw = await httpRequest<CountryApiDto | CountryApiDto[]>(
      `${BASE_URL}/alpha/${encodeURIComponent(normalized)}`,
    );

    const dto = Array.isArray(raw) ? raw[0] : raw;
    if (!dto || !dto.name) {
      throw new ApiError(404, `Напрямок "${normalized}" не знайдено`);
    }

    return mapCountryDtoToDestination(dto);
  },
};
