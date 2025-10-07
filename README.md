# Weather Dashboard

A responsive weather dashboard built with React and Vite that surfaces current conditions, a five-day forecast with hourly detail, severe weather alerts, and rich meteorological metrics powered by the OpenWeatherMap APIs.

## Features

- Detects the user's location via the browser geolocation API (with graceful fallbacks)
- Search for locations with autocomplete results and coordinate support, keeping a short history
- Toggle between °C/°F temperature units and 12/24-hour time formats
- Dynamic backgrounds, iconography, and layout theme that respond to weather and daylight conditions
- Current conditions card with feels-like temperature, highs/lows, and contextual icon
- Detailed five-day forecast with an expandable hourly breakdown (using the 3-hour forecast feed)
- Meteorological highlights: wind speed/direction, humidity, pressure, UV index, visibility, and more
- Sunrise/sunset visualization and air-quality summary when data is available
- Severe weather alerts highlighted by priority
- Fully responsive CSS grid layout tailored for phones, tablets, and desktops

## Getting Started

1. Install dependencies:

   ```bash
   npm install
   ```

2. Provide your OpenWeather API key in an environment file (create `.env.local`):

   ```dotenv
   VITE_OPENWEATHER_API_KEY=your_api_key_here
   ```

3. Run the development server:

   ```bash
   npm run dev
   ```

4. Create an optimized build:

   ```bash
   npm run build
   npm run preview
   ```

## Notes

- Current conditions come from `/data/2.5/weather` and the five-day/hourly outlook uses `/data/2.5/forecast`; make sure your API key has these endpoints enabled (they are available on the standard OpenWeather free tier).
- Hourly forecast rows rely on the 5-day/3-hour forecast API; entries beyond the official five-day window will show "No hourly data" if the upstream API omits them.
- Local storage is used to persist unit/time preferences, recent searches, and the last selected location.

## Scripts

- `npm run dev` – start Vite in development mode
- `npm run build` – generate a production build
- `npm run preview` – preview the production build locally
- `npm run lint` – run ESLint checks
