export default function HourlyList({ hourly }) {
  if (!hourly || !hourly.time) return null
  const now = Date.now()
  const items = hourly.time.map((t, i) => ({
    time: new Date(t),
    temperature: hourly.temperature_2m[i],
    humidity: hourly.relative_humidity_2m?.[i],
    wind: hourly.wind_speed_10m?.[i],
    precip: hourly.precipitation_probability?.[i]
  }))
  .filter(x => x.time.getTime() >= now - 60 * 60 * 1000)
  .slice(0, 24)

  if (items.length === 0) return null

  return (
    <article className="card" id="hourly">
      <h3>Next 24 hours</h3>
      <div className="scroller">
        {items.map((it, idx) => (
          <div className="hour" key={idx}>
            <div className="t">{it.time.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
            <div>{Math.round(it.temperature)}°C</div>
            <div className="x">💧 {it.humidity ?? '—'}% · 🌬️ {Math.round(it.wind ?? 0)} km/h{it.precip != null ? ` · ☔ ${it.precip}%` : ''}</div>
          </div>
        ))}
      </div>
    </article>
  )
}


