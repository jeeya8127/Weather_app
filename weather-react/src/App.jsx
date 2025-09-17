import { useCallback, useEffect, useMemo, useState } from 'react'
import { OpenMeteo } from './api'
import SearchBar from './components/SearchBar'
import CurrentCard from './components/CurrentCard'
import HourlyList from './components/HourlyList'
import DailyList from './components/DailyList'
import StatusBar from './components/StatusBar'
import './index.css'

export default function App() {
  const [place, setPlace] = useState('')
  const [current, setCurrent] = useState(null)
  const [hourly, setHourly] = useState(null)
  const [daily, setDaily] = useState(null)
  const [status, setStatus] = useState('')
  const [statusType, setStatusType] = useState('')

  const setLoading = useCallback((flag) => {
    if (flag) { setStatus('Loading…'); setStatusType('') }
    else { setStatus(''); setStatusType('') }
  }, [])

  const handleSearch = useCallback(async (query) => {
    if (!query || !query.trim()) return
    try {
      setLoading(true)
      const geo = await OpenMeteo.geocode(query.trim())
      const data = await OpenMeteo.weather(geo.latitude, geo.longitude, geo.timezone)
      setPlace(geo.name)
      setCurrent(data.current)
      setHourly(data.hourly)
      setDaily(data.daily)
      setLoading(false)
    } catch (err) {
      console.error(err)
      setStatus(err.message || 'Something went wrong')
      setStatusType('error')
    }
  }, [setLoading])

  const handleGeo = useCallback(async () => {
    if (!('geolocation' in navigator)) {
      setStatus('Geolocation is not supported in this browser.')
      setStatusType('error')
      return
    }
    try {
      setLoading(true)
      const { coords } = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 12000 })
      })
      const { latitude, longitude } = coords
      let placeName = `Your location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`
      try {
        const label = await OpenMeteo.reverseGeocode(latitude, longitude)
        if (label) placeName = label
      } catch {}
      const data = await OpenMeteo.weather(latitude, longitude, 'auto')
      setPlace(placeName)
      setCurrent(data.current)
      setHourly(data.hourly)
      setDaily(data.daily)
      setLoading(false)
    } catch (err) {
      console.error(err)
      setStatus(err.message || 'Unable to get location')
      setStatusType('error')
    }
  }, [setLoading])

  useEffect(() => { handleGeo() }, [handleGeo])

  return (
    <div className="container">
      <header className="app-header">
        <h1>Weather</h1>
        <SearchBar onSearch={handleSearch} onGeo={handleGeo} />
      </header>

      <StatusBar message={status} type={statusType} />

      <CurrentCard place={place} current={current} />

      <section className="cards two-col">
        <HourlyList hourly={hourly} />
        <DailyList daily={daily} />
      </section>

      <footer className="footer subtle">
        Data by <a href="https://open-meteo.com/" target="_blank" rel="noreferrer noopener">Open‑Meteo</a>
      </footer>
    </div>
  )
}

