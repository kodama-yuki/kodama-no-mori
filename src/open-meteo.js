// 屋久島の1日ごとの天気を Open-Meteo から受け取る
// https://open-meteo.com/ （CC BY 4.0、無料の API は非営利の利用だけ）

const FIELDS = {
  weather_code: 'code',
  temperature_2m_mean: 'temp',
  precipitation_sum: 'rain',
  sunshine_duration: 'sun',
  wind_speed_10m_max: 'wind',
};

export function buildUrl(pastDays) {
  const url = new URL('https://api.open-meteo.com/v1/forecast');
  url.search = new URLSearchParams({
    latitude: 30.34,
    longitude: 130.51,
    daily: Object.keys(FIELDS).join(','),
    timezone: 'Asia/Tokyo',
    past_days: pastDays,
    forecast_days: 1,
  });
  return url;
}

const round = (value) => Math.round(value * 10) / 10;

// today より前の、もう終わった日だけを返す。値が欠けた日は入れない
export function parseDays(json, today) {
  const { daily } = json;
  return daily.time
    .map((date, i) => {
      const day = { date };
      for (const [field, name] of Object.entries(FIELDS)) day[name] = daily[field][i];
      return day;
    })
    .filter(
      (day) => day.date < today && Object.values(day).every((value) => value !== null && value !== undefined),
    )
    .map((day) => ({
      ...day,
      temp: round(day.temp),
      rain: round(day.rain),
      sun: round(day.sun / 3600), // 秒から時間に
      wind: round(day.wind),
    }));
}

export async function fetchDays(pastDays, today) {
  const response = await fetch(buildUrl(pastDays), { signal: AbortSignal.timeout(30_000) });
  if (!response.ok) throw new Error(`Open-Meteo が ${response.status} を返しました`);
  return parseDays(await response.json(), today);
}
