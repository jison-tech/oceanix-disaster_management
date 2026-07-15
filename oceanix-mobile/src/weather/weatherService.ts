// oceanix-mobile/src/weather/weatherService.ts
export type WeatherCurrent = {
  temperatureC: number;
  windSpeedKmh: number;
  windDirectionDeg: number;
  weatherCode: number;
  isDay: boolean;
};

export type WeatherHourlyPoint = {
  time: string; // ISO
  temperatureC: number;
  precipitationProbPct?: number;
  weatherCode?: number;
};

export type WeatherDailyPoint = {
  date: string; // YYYY-MM-DD
  tempMaxC: number;
  tempMinC: number;
  precipitationProbMaxPct?: number;
  weatherCode?: number;
};

export type AirQuality = {
  pm10?: number;
  pm2_5?: number;
  no2?: number;
  o3?: number;
  usAqi?: number;
};

export type WeatherSnapshot = {
  resolvedName: string; // e.g., "Thiruvallur Nagar, Chennai"
  latitude: number;
  longitude: number;
  current: WeatherCurrent;
  hourly: WeatherHourlyPoint[]; // next 12 hours
  daily: WeatherDailyPoint[]; // next 7 days
  air?: AirQuality;
  fetchedAt: number;
};

export type GeoPoint = { latitude: number; longitude: number };

function toKmh(ms: number) {
  return Math.round(ms * 3.6);
}

export function weatherCodeLabel(code: number): string {
  // Open-Meteo weathercode mapping (simplified)
  if (code === 0) return "clear";
  if (code === 1 || code === 2) return "partly cloudy";
  if (code === 3) return "overcast";
  if (code === 45 || code === 48) return "fog";
  if ([51, 53, 55].includes(code)) return "drizzle";
  if ([61, 63, 65].includes(code)) return "rain";
  if ([66, 67].includes(code)) return "freezing rain";
  if ([71, 73, 75].includes(code)) return "snow";
  if (code === 77) return "snow grains";
  if ([80, 81, 82].includes(code)) return "rain showers";
  if ([85, 86].includes(code)) return "snow showers";
  if ([95, 96, 99].includes(code)) return "thunderstorm";
  return "weather";
}

export function aqiBand(usAqi?: number): { label: string; level: "good" | "moderate" | "unhealthy" | "hazardous" } {
  if (!usAqi && usAqi !== 0) return { label: "N/A", level: "moderate" };
  if (usAqi <= 50) return { label: "Good", level: "good" };
  if (usAqi <= 100) return { label: "Moderate", level: "moderate" };
  if (usAqi <= 200) return { label: "Unhealthy", level: "unhealthy" };
  return { label: "Hazardous", level: "hazardous" };
}

async function fetchJson<T>(url: string): Promise<T> {
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
    },
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`Weather fetch failed (${res.status}): ${text || res.statusText}`);
  }
  return (await res.json()) as T;
}

// Free geocoding: Open-Meteo geocoding endpoint (no key)
export async function geocodeCity(query: string): Promise<{ name: string; point: GeoPoint } | null> {
  const q = encodeURIComponent(query.trim());
  if (!q) return null;

  const url = `https://geocoding-api.open-meteo.com/v1/search?name=${q}&count=1&language=en&format=json`;
  const data = await fetchJson<{ results?: any[] }>(url);
  const r = data.results?.[0];
  if (!r) return null;

  const name = [r.name, r.admin1, r.country].filter(Boolean).join(", ");
  return { name, point: { latitude: r.latitude, longitude: r.longitude } };
}

// Reverse geocode for a nicer label (free, no key)
export async function reverseGeocodeLabel(point: GeoPoint): Promise<string> {
  const { latitude, longitude } = point;
  const url = `https://nominatim.openstreetmap.org/reverse?lat=${latitude}&lon=${longitude}&format=jsonv2`;

  // Nominatim usage note: provide a User-Agent
  const res = await fetch(url, {
    headers: {
      Accept: "application/json",
      "User-Agent": "OCEANIX_SYSTEM/1.0 (expo)",
    },
  });

  if (!res.ok) return "Current Location";
  const data = (await res.json()) as any;

  const a = data.address || {};
  const locality =
    a.suburb || a.neighbourhood || a.village || a.town || a.city || a.county || a.state_district;
  const city = a.city || a.town || a.village || a.county;
  const state = a.state;

  const label = [locality, city, state].filter(Boolean).slice(0, 2).join(", ");
  return label || data.display_name || "Current Location";
}

export async function fetchWeather(point: GeoPoint): Promise<WeatherSnapshot> {
  const { latitude, longitude } = point;

  // Current + Hourly + Daily (Open-Meteo)
  const url = `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,is_day,weather_code,wind_speed_10m,wind_direction_10m&hourly=temperature_2m,precipitation_probability,weather_code&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weather_code&timezone=auto`;
  const data = await fetchJson<any>(url);

  const current: WeatherCurrent = {
    temperatureC: Math.round(data.current?.temperature_2m ?? 0),
    windSpeedKmh: toKmh(data.current?.wind_speed_10m ?? 0),
    windDirectionDeg: Math.round(data.current?.wind_direction_10m ?? 0),
    weatherCode: data.current?.weather_code ?? 0,
    isDay: !!data.current?.is_day,
  };

  // Next 12 hours
  const hourlyTimes: string[] = data.hourly?.time ?? [];
  const hourlyTemps: number[] = data.hourly?.temperature_2m ?? [];
  const hourlyPop: (number | null)[] = data.hourly?.precipitation_probability ?? [];
  const hourlyCode: (number | null)[] = data.hourly?.weather_code ?? [];

  const nowIdx = Math.max(0, hourlyTimes.findIndex((t) => t >= data.current?.time));
  const sliceStart = nowIdx >= 0 ? nowIdx : 0;
  const sliceEnd = Math.min(sliceStart + 12, hourlyTimes.length);

  const hourly: WeatherHourlyPoint[] = [];
  for (let i = sliceStart; i < sliceEnd; i++) {
    hourly.push({
      time: hourlyTimes[i],
      temperatureC: Math.round(hourlyTemps[i] ?? 0),
      precipitationProbPct: hourlyPop?.[i] ?? undefined,
      weatherCode: hourlyCode?.[i] ?? undefined,
    });
  }

  // Next 7 days
  const dailyDates: string[] = data.daily?.time ?? [];
  const dailyMax: number[] = data.daily?.temperature_2m_max ?? [];
  const dailyMin: number[] = data.daily?.temperature_2m_min ?? [];
  const dailyPopMax: (number | null)[] = data.daily?.precipitation_probability_max ?? [];
  const dailyCode: (number | null)[] = data.daily?.weather_code ?? [];

  const daily: WeatherDailyPoint[] = dailyDates.slice(0, 7).map((d, idx) => ({
    date: d,
    tempMaxC: Math.round(dailyMax[idx] ?? 0),
    tempMinC: Math.round(dailyMin[idx] ?? 0),
    precipitationProbMaxPct: dailyPopMax?.[idx] ?? undefined,
    weatherCode: dailyCode?.[idx] ?? undefined,
  }));

  // Air Quality (Open-Meteo Air Quality)
  let air: AirQuality | undefined;
  try {
    const aqUrl = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${latitude}&longitude=${longitude}&hourly=pm10,pm2_5,no2,o3,us_aqi&timezone=auto`;
    const aq = await fetchJson<any>(aqUrl);

    // Take the nearest hour value (first)
    air = {
      pm10: aq.hourly?.pm10?.[0],
      pm2_5: aq.hourly?.pm2_5?.[0],
      no2: aq.hourly?.no2?.[0],
      o3: aq.hourly?.o3?.[0],
      usAqi: aq.hourly?.us_aqi?.[0],
    };
  } catch {
    // If AQ endpoint fails, just hide section
    air = undefined;
  }

  const resolvedName = await reverseGeocodeLabel(point);

  return {
    resolvedName,
    latitude,
    longitude,
    current,
    hourly,
    daily,
    air,
    fetchedAt: Date.now(),
  };
}