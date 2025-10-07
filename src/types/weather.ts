export type TemperatureUnit = 'metric' | 'imperial';
export type TimeFormat = 12 | 24;

export interface CoordinatedLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  country?: string;
  state?: string;
  label?: string;
}

export interface WeatherAlert {
  sender_name: string;
  event: string;
  start: number;
  end: number;
  description: string;
  tags?: string[];
}

export interface WeatherCurrent {
  dt: number;
  sunrise: number;
  sunset: number;
  temp: number;
  feels_like: number;
  pressure: number;
  humidity: number;
  dew_point?: number;
  uvi?: number;
  clouds: number;
  visibility?: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  weather: Array<{
    id: number;
    main: string;
    description: string;
    icon: string;
  }>;
}

export interface WeatherHourly extends Pick<WeatherCurrent, 'dt' | 'temp' | 'feels_like' | 'pressure' | 'humidity' | 'wind_speed' | 'wind_deg' | 'wind_gust'> {
  pop?: number;
  uvi?: number;
  visibility?: number;
  weather: WeatherCurrent['weather'];
}

export interface WeatherDaily {
  dt: number;
  sunrise: number;
  sunset: number;
  moonrise?: number;
  moonset?: number;
  moon_phase?: number;
  temp: {
    day: number;
    min: number;
    max: number;
    night: number;
    eve: number;
    morn: number;
  };
  feels_like: {
    day: number;
    night: number;
    eve: number;
    morn: number;
  };
  pressure: number;
  humidity: number;
  wind_speed: number;
  wind_deg: number;
  wind_gust?: number;
  clouds: number;
  pop?: number;
  uvi?: number;
  weather: WeatherCurrent['weather'];
}

export interface WeatherResponse {
  lat: number;
  lon: number;
  timezone: string;
  timezone_offset: number;
  current: WeatherCurrent;
  hourly: WeatherHourly[];
  daily: WeatherDaily[];
  alerts?: WeatherAlert[];
}

export interface WeatherForecastEntry {
  dt: number;
  main: {
    temp: number;
    feels_like: number;
    temp_min: number;
    temp_max: number;
    pressure: number;
    humidity: number;
  };
  weather: WeatherCurrent['weather'];
  wind: {
    speed: number;
    deg: number;
    gust?: number;
  };
  visibility?: number;
  pop?: number;
  clouds?: { all: number };
  rain?: Record<string, number>;
  snow?: Record<string, number>;
  dt_txt: string;
}

export interface FiveDayForecast {
  cod: string;
  message: number;
  cnt: number;
  list: WeatherForecastEntry[];
  city: {
    id: number;
    name: string;
    coord: { lat: number; lon: number };
    country: string;
    timezone: number;
    sunrise: number;
    sunset: number;
  };
}

export interface AirQualityEntry {
  dt: number;
  main: { aqi: number };
  components: {
    co: number;
    no: number;
    no2: number;
    o3: number;
    so2: number;
    pm2_5: number;
    pm10: number;
    nh3: number;
  };
}

export interface AirQualityResponse {
  coord: { lon: number; lat: number };
  list: AirQualityEntry[];
}

export interface WeatherDataBundle {
  weather: WeatherResponse;
  airQuality?: AirQualityResponse;
  forecast?: FiveDayForecast;
}
