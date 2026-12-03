export interface Coordinates {
  lat: number;
  lng: number;
}

export interface Destination {
  id: string; 
  alpha2Code: string;
  name: string;
  capital: string;
  region: string;
  subregion: string;
  population: number;
  area: number;
  currencyLabel: string;
  languages: string[];
  timezones: string[];
  borders: string[];
  flagUrl: string;
  coordinates: Coordinates | null;
}

export interface CountryApiDto {
  name?: string;
  alpha2Code?: string;
  alpha3Code?: string;
  capital?: string;
  region?: string;
  subregion?: string;
  population?: number;
  area?: number;
  latlng?: number[];
  timezones?: string[];
  borders?: string[];
  flag?: string;
  flags?: {
    svg?: string;
    png?: string;
  };
  currencies?: Array<{
    code?: string;
    name?: string;
    symbol?: string;
  }>;
  languages?: Array<{
    name?: string;
  }>;
}
