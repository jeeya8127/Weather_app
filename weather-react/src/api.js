'use strict'

export function placeLabel(r) {
  const parts = [r.name, r.admin1, r.country].filter(Boolean)
  return parts.join(', ')
}

export const OpenMeteo = {
  async geocode(query) {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search')
    url.searchParams.set('name', query)
    url.searchParams.set('count', '1')
    url.searchParams.set('language', 'en')
    url.searchParams.set('format', 'json')
    const res = await fetch(url.toString())
    if (!res.ok) throw new Error('Geocoding failed')
    const data = await res.json()
    if (!data.results || data.results.length === 0) {
      throw new Error('No matching place found')
    }
    const r = data.results[0]
    return {
      name: placeLabel(r),
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone,
    }
  },

  async reverseGeocode(latitude, longitude) {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/reverse')
    url.searchParams.set('latitude', latitude)
    url.searchParams.set('longitude', longitude)
    url.searchParams.set('language', 'en')
    url.searchParams.set('count', '1')
    const res = await fetch(url.toString())
    if (!res.ok) return null
    const data = await res.json()
    if (!data.results || !data.results[0]) return null
    return placeLabel(data.results[0])
  },

  async weather(latitude, longitude, timezone = 'auto') {
    const url = new URL('https://api.open-meteo.com/v1/forecast')
    url.searchParams.set('latitude', latitude)
    url.searchParams.set('longitude', longitude)
    url.searchParams.set('timezone', timezone)
    url.searchParams.set('current', [
      'temperature_2m','relative_humidity_2m','apparent_temperature','is_day','pressure_msl','wind_speed_10m'
    ].join(','))
    url.searchParams.set('hourly', [
      'temperature_2m','precipitation_probability','wind_speed_10m','relative_humidity_2m','pressure_msl'
    ].join(','))
    url.searchParams.set('daily', [
      'weather_code','temperature_2m_max','temperature_2m_min','sunrise','sunset','precipitation_probability_max'
    ].join(','))
    url.searchParams.set('forecast_days', '7')
    const res = await fetch(url.toString())
    if (!res.ok) throw new Error('Weather fetch failed')
    return res.json()
  }
}


