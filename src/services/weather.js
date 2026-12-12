export const weatherCities = [
  { name: '臺北', latitude: 25.04, longitude: 121.57 },
  { name: '新竹', latitude: 24.8, longitude: 120.97 },
  { name: '臺中', latitude: 24.15, longitude: 120.67 },
  { name: '臺南', latitude: 22.99, longitude: 120.21 },
  { name: '高雄', latitude: 22.63, longitude: 120.30 },
  { name: '花蓮', latitude: 23.99, longitude: 121.61 },
]

const weatherLabels = {
  0: '晴朗', 1: '大致晴朗', 2: '局部多雲', 3: '陰天',
  45: '霧', 48: '霧凇',
  51: '細雨', 53: '細雨', 55: '密集細雨', 56: '凍細雨', 57: '凍細雨',
  61: '小雨', 63: '中雨', 65: '大雨', 66: '凍雨', 67: '凍雨',
  71: '小雪', 73: '中雪', 75: '大雪', 77: '雪粒',
  80: '短暫陣雨', 81: '陣雨', 82: '強陣雨', 85: '陣雪', 86: '強陣雪',
  95: '雷雨', 96: '雷雨伴冰雹', 99: '雷雨伴冰雹',
}

export function weatherLabel(code) {
  return weatherLabels[code] ?? '無天氣資料'
}

export async function fetchWeather(city, signal) {
  const url = new URL('https://api.open-meteo.com/v1/forecast')
  url.search = new URLSearchParams({
    latitude: city.latitude,
    longitude: city.longitude,
    timezone: 'Asia/Taipei',
    current: 'temperature_2m,apparent_temperature,relative_humidity_2m,weather_code',
    daily: 'weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max',
    forecast_days: 5,
  })

  const response = await fetch(url, { signal, credentials: 'omit' })
  if (!response.ok) throw new Error('天氣服務暫時無法使用。')

  const { current, daily } = await response.json()
  if (!current || !daily?.time?.length) throw new Error('天氣服務回傳的資料不完整。')

  return {
    current,
    days: daily.time.map((date, index) => ({
      date,
      condition: weatherLabel(daily.weather_code?.[index]),
      high: daily.temperature_2m_max?.[index],
      low: daily.temperature_2m_min?.[index],
      rain: daily.precipitation_probability_max?.[index],
    })),
  }
}
