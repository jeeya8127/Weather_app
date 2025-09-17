export default function CurrentCard({ place, current }) {
  if (!current) return null
  const dt = current.time ? new Date(current.time) : null
  return (
    <section className="card current">
      <div className="current-top">
        <div>
          <h2>{place || '—'}</h2>
          <p className="subtle">{dt ? `Updated ${dt.toLocaleString()}` : '—'}</p>
        </div>
        <div className="temp-now">
          <span>{Math.round(current.temperature_2m ?? 0)}</span>
          <span className="unit">°C</span>
        </div>
      </div>
      <div className="current-grid">
        <div className="metric"><span className="label">Feels</span><span>{Math.round(current.apparent_temperature ?? 0)}</span><span className="unit">°C</span></div>
        <div className="metric"><span className="label">Wind</span><span>{Math.round(current.wind_speed_10m ?? 0)}</span><span className="unit">km/h</span></div>
        <div className="metric"><span className="label">Humidity</span><span>{Math.round(current.relative_humidity_2m ?? 0)}</span><span className="unit">%</span></div>
        <div className="metric"><span className="label">Pressure</span><span>{Math.round(current.pressure_msl ?? 0)}</span><span className="unit">hPa</span></div>
      </div>
    </section>
  )
}


