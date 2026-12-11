import { useState } from 'react';
import { DEFAULT_ASSUMPTIONS, WeatherMode, TimeOfDay } from '../data/assumptions';
import { computeSolarGeneration, SolarGenerationOutput } from '../simulation/solarModel';

export function useWeather(initialWeather: WeatherMode = 'cloudy', initialTime: TimeOfDay = 'day') {
  const [weather, setWeather] = useState<WeatherMode>(initialWeather);
  const [timeOfDay, setTimeOfDay] = useState<TimeOfDay>(initialTime);
  const [customWeatherFactor, setCustomWeatherFactor] = useState<number | undefined>(undefined);

  const solarOutput: SolarGenerationOutput = computeSolarGeneration(
    DEFAULT_ASSUMPTIONS,
    weather,
    customWeatherFactor
  );

  const handleWeatherChange = (next: WeatherMode) => {
    setWeather(next);
    setCustomWeatherFactor(undefined);
  };

  return {
    weather,
    setWeather: handleWeatherChange,
    timeOfDay,
    setTimeOfDay,
    customWeatherFactor,
    setCustomWeatherFactor,
    solarOutput
  };
}
