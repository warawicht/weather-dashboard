import { ReactNode } from 'react';
import {
  WiDaySunny,
  WiNightClear,
  WiDayCloudy,
  WiNightAltCloudy,
  WiCloudy,
  WiCloud,
  WiRain,
  WiShowers,
  WiThunderstorm,
  WiSnow,
  WiSleet,
  WiFog,
  WiDayHaze
} from 'react-icons/wi';

const iconMap: Array<{ ids: number[]; day: ReactNode; night: ReactNode }> = [
  { ids: [800], day: <WiDaySunny />, night: <WiNightClear /> },
  { ids: [801], day: <WiDayCloudy />, night: <WiNightAltCloudy /> },
  { ids: [802], day: <WiCloud />, night: <WiCloud /> },
  { ids: [803, 804], day: <WiCloudy />, night: <WiCloudy /> },
  {
    ids: [300, 301, 302, 310, 311, 312, 313, 314, 321, 500, 501, 520, 521, 531],
    day: <WiShowers />,
    night: <WiShowers />
  },
  {
    ids: [502, 503, 504, 511, 522],
    day: <WiRain />,
    night: <WiRain />
  },
  {
    ids: [200, 201, 202, 210, 211, 212, 221, 230, 231, 232],
    day: <WiThunderstorm />,
    night: <WiThunderstorm />
  },
  {
    ids: [600, 601, 602, 611, 612, 613, 615, 616, 620, 621, 622],
    day: <WiSnow />,
    night: <WiSnow />
  },
  {
    ids: [701, 711, 721, 731, 741, 751, 761, 762, 771, 781],
    day: <WiFog />,
    night: <WiDayHaze />
  },
  {
    ids: [611, 612],
    day: <WiSleet />,
    night: <WiSleet />
  }
];

export const resolveWeatherIcon = (id?: number, isDaytime = true) => {
  const entry = iconMap.find((item) => (id ? item.ids.includes(id) : false));
  if (!entry) {
    return isDaytime ? <WiDaySunny /> : <WiNightClear />;
  }
  return isDaytime ? entry.day : entry.night;
};
