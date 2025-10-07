export type WeatherThemeKey =
  | 'clear-day'
  | 'clear-night'
  | 'cloudy'
  | 'rain'
  | 'thunder'
  | 'snow'
  | 'fog';

const codeMap: Array<{ ids: number[]; theme: WeatherThemeKey }> = [
  { ids: [200, 201, 202, 210, 211, 212, 221, 230, 231, 232], theme: 'thunder' },
  { ids: [300, 301, 302, 310, 311, 312, 313, 314, 321], theme: 'rain' },
  { ids: [500, 501, 502, 503, 504, 511, 520, 521, 522, 531], theme: 'rain' },
  { ids: [600, 601, 602, 611, 612, 613, 615, 616, 620, 621, 622], theme: 'snow' },
  { ids: [701, 711, 721, 731, 741, 751, 761, 762, 771, 781], theme: 'fog' },
  { ids: [801, 802, 803, 804], theme: 'cloudy' }
];

export const getWeatherTheme = (weatherId?: number, isDaytime = true): WeatherThemeKey => {
  if (!weatherId) {
    return isDaytime ? 'clear-day' : 'clear-night';
  }
  const match = codeMap.find((group) => group.ids.includes(weatherId));
  if (!match) {
    return isDaytime ? 'clear-day' : 'clear-night';
  }
  if (match.theme === 'fog' && !isDaytime) {
    return 'clear-night';
  }
  return match.theme === 'cloudy'
    ? match.theme
    : match.theme === 'rain' || match.theme === 'thunder'
    ? match.theme
    : match.theme === 'snow'
    ? 'snow'
    : isDaytime
    ? 'clear-day'
    : 'clear-night';
};
