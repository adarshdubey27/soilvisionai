import * as Location from "expo-location";

const API_KEY = process.env.EXPO_PUBLIC_WEATHER_API_KEY;

// 🌤 Current Weather
export const getWeatherData = async () => {
  const { status } = await Location.requestForegroundPermissionsAsync();

  if (status !== "granted") {
    throw new Error("Location permission denied");
  }

  const location = await Location.getCurrentPositionAsync({});

  const lat = location.coords.latitude;
  const lon = location.coords.longitude;

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
  );

  const data = await response.json();

  return {
    temperature: data.main.temp,
    humidity: data.main.humidity,
    rainfall: data.rain ? data.rain["1h"] || 0 : 0,
  };
};

// 📅 5 Day Forecast (Daily)
export const getForecast = async () => {
  const location = await Location.getCurrentPositionAsync({});

  const lat = location.coords.latitude;
  const lon = location.coords.longitude;

  const response = await fetch(
    `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`,
  );

  const data = await response.json();

  const dailyMap: any = {};
  const forecast: any[] = [];

  data.list.forEach((item: any) => {
    const date = item.dt_txt.split(" ")[0];

    if (!dailyMap[date]) {
      dailyMap[date] = true;
      forecast.push(item);
    }
  });

  return forecast.slice(0, 5);
};
