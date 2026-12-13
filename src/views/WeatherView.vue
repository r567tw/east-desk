<script setup>
import { ref, watch } from 'vue'
import { fetchWeather, weatherCities, weatherLabel } from '../services/weather.js'

const DEFAULT_WEATHER_CITY = '高雄'

const city = ref(weatherCities.find((location) => location.name === DEFAULT_WEATHER_CITY) ?? weatherCities[0])
const forecast = ref(null)
const loading = ref(false)
const error = ref(false)
const retry = ref(0)
const locating = ref(false)
const locationError = ref('')

const dateFormat = new Intl.DateTimeFormat('zh-TW', {
  month: 'numeric', day: 'numeric', timeZone: 'Asia/Taipei',
})
const weekdays = ['日', '一', '二', '三', '四', '五', '六']

watch([city, retry], async ([location], _, onCleanup) => {
  const controller = new AbortController()
  onCleanup(() => controller.abort())

  loading.value = true
  error.value = false
  forecast.value = null

  try {
    const result = await fetchWeather(location, AbortSignal.any([
      controller.signal,
      AbortSignal.timeout(10000),
    ]))
    if (!controller.signal.aborted) forecast.value = result
  } catch {
    if (!controller.signal.aborted) error.value = true
  } finally {
    if (!controller.signal.aborted) loading.value = false
  }
}, { immediate: true })

function reading(value, unit) {
  return Number.isFinite(value) ? Math.round(value) + unit : '—'
}

function formatDate(date) {
  const value = new Date(date + 'T00:00:00+08:00')
  const weekday = new Date(date + 'T00:00:00Z').getUTCDay()
  return `${dateFormat.format(value)}（${weekdays[weekday]}）`
}

function distanceInDegrees(latitude, longitude, location) {
  const latitudeRadians = latitude * Math.PI / 180
  const longitudeRadians = longitude * Math.PI / 180
  const locationLatitudeRadians = location.latitude * Math.PI / 180
  const locationLongitudeRadians = location.longitude * Math.PI / 180
  const latitudeDistance = locationLatitudeRadians - latitudeRadians
  const longitudeDistance = locationLongitudeRadians - longitudeRadians

  return (
    Math.sin(latitudeDistance / 2) ** 2 +
    Math.cos(latitudeRadians) * Math.cos(locationLatitudeRadians) *
    Math.sin(longitudeDistance / 2) ** 2
  )
}

function locateCity() {
  if (!navigator.geolocation) {
    locationError.value = '此瀏覽器不支援定位'
    return
  }

  locating.value = true
  locationError.value = ''
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const nearestCity = weatherCities.reduce((nearest, location) => {
        const distance = distanceInDegrees(
          position.coords.latitude,
          position.coords.longitude,
          location,
        )
        return distance < nearest.distance ? { location, distance } : nearest
      }, { location: weatherCities[0], distance: Infinity })

      city.value = nearestCity.location
      locating.value = false
    },
    (positionError) => {
      const messages = {
        1: '請允許瀏覽器取得定位',
        2: '目前無法取得定位',
        3: '定位逾時',
      }
      locationError.value = messages[positionError.code] ?? '定位失敗'
      locating.value = false
    },
    { enableHighAccuracy: false, timeout: 10000, maximumAge: 300000 },
  )
}
</script>

<template>
  <section class="weather">
    <div class="weather-heading">
      <h1>天氣</h1>
      <div class="city-picker">
        <label>城市
          <select v-model="city">
            <option v-for="location in weatherCities" :key="location.name" :value="location">
              {{ location.name }}
            </option>
          </select>
        </label>
        <button class="secondary locate-button" type="button" :disabled="locating" @click="locateCity">
          {{ locating ? '定位中…' : '使用目前位置' }}
        </button>
        <p v-if="locationError" class="location-error" role="alert">{{ locationError }}</p>
      </div>
    </div>

    <p v-if="loading" class="card weather-state muted" role="status">正在載入{{ city.name }}的天氣…</p>
    <div v-else-if="error" class="card weather-state">
      <p class="error" role="alert">無法取得{{ city.name }}的天氣。</p>
      <button class="secondary" @click="retry++">重新載入</button>
    </div>

    <template v-else-if="forecast">
      <section class="card current" aria-label="目前天氣">
        <div>
          <h2>{{ city.name }} <span class="today-label">今天</span></h2>
          <p class="temperature">{{ reading(forecast.current.temperature_2m, '°C') }}</p>
          <p class="condition">{{ weatherLabel(forecast.current.weather_code) }}</p>
        </div>
        <dl>
          <div><dt>降雨機率</dt><dd>{{ reading(forecast.todayRain, '%') }}</dd></div>
          <div><dt>體感溫度</dt><dd>{{ reading(forecast.current.apparent_temperature, '°C') }}</dd></div>
          <div><dt>相對濕度</dt><dd>{{ reading(forecast.current.relative_humidity_2m, '%') }}</dd></div>
        </dl>
      </section>

      <section class="card forecast">
        <h2>五日預報</h2>
        <ul>
          <li v-for="day in forecast.days.slice(1, 6)" :key="day.date">
            <time :datetime="day.date">{{ formatDate(day.date) }}</time>
            <span>{{ day.condition }}</span>
            <span class="forecast-metrics">
              <span class="muted">降雨 {{ reading(day.rain, '%') }}</span>
              <span>{{ reading(day.low, '°') }} / {{ reading(day.high, '°') }}</span>
            </span>
          </li>
        </ul>
      </section>
    </template>

    <p class="source muted">天氣資料由 <a href="https://open-meteo.com/">Open-Meteo</a> 提供。</p>
  </section>
</template>

<style scoped>
.weather { display: grid; gap: 1rem; }
.weather-heading, .current { display: flex; flex-wrap: wrap; align-items: center; justify-content: space-between; gap: 1rem; }
.weather-heading { margin-bottom: .4rem; }
.weather-heading label { display: flex; align-items: center; gap: .55rem; }
.city-picker { display: grid; grid-template-columns: auto auto; align-items: center; gap: .45rem .55rem; }
.locate-button { white-space: nowrap; }
.location-error { grid-column: 1 / -1; margin: 0; color: #a23b32; font-size: .85rem; text-align: right; }
select { padding: .55rem .75rem; border: 1px solid #a9b8ae; border-radius: .55rem; color: inherit; background: white; font: inherit; }
.current { padding: clamp(1rem, 4vw, 1.75rem); background: #e9f2e9; }
.current h2, .forecast h2 { margin: 0; font-size: 1.125rem; }
.today-label { display: inline-block; margin-left: .35rem; padding: .15rem .45rem; border-radius: 999px; background: #c7dfc7; color: #24583d; font-size: .75rem; vertical-align: middle; }
.temperature { margin: .25rem 0; font-size: clamp(2.35rem, 8vw, 3.5rem); font-weight: 700; line-height: 1.05; }
.condition { margin: .4rem 0 0; }
.current dl { display: flex; flex-wrap: wrap; gap: 1rem; margin: 0; }
.current dt { color: #52675b; font-size: .875rem; }
.current dd { margin: .25rem 0 0; font-weight: 650; }
.forecast h2 { padding: 1rem; }
.forecast ul { margin: 0; padding: 0; list-style: none; }
.forecast li { display: grid; grid-template-columns: minmax(5rem, 1fr) 1fr auto; align-items: baseline; gap: .4rem .75rem; padding: .85rem 1rem; border-top: 1px solid #e3e9e1; }
.forecast-metrics { display: flex; flex-wrap: wrap; justify-content: flex-end; gap: .25rem 1rem; text-align: right; }
.weather-state { margin: 0; padding: 1rem; }
.weather-state p { margin-top: 0; }
.source { margin: 0; font-size: .85rem; }
.source a { color: #235c47; }
</style>
