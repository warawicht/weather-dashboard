import WeatherDashboard from './components/WeatherDashboard/WeatherDashboard';
import { WeatherProvider } from './store/WeatherProvider';

const App = () => (
  <WeatherProvider>
    <WeatherDashboard />
  </WeatherProvider>
);

export default App;
