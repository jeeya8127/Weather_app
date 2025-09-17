export default function DailyList({ daily }) {
  if (!daily || !daily.time) return null
  const days = daily.time.map((t, i) => ({
    date: new Date(t),
    wcode: daily.weather_code[i],
    tmin: daily.temperature_2m_min[i],
    tmax: daily.temperature_2m_max[i],
    pop: daily.precipitation_probability_max?.[i]
  }))
  return (
    <article className="card" id="daily">
      <h3>Next 7 days</h3>
      <div className="daily-grid">
        {days.map((d, idx) => {
          const name = d.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' })
          return (
            <div className="day" key={idx}>
              <div className="name">{name}</div>
              <div className="range">{Math.round(d.tmin)}° / {Math.round(d.tmax)}°C</div>
              <div className="subtle">{d.pop != null ? `☔ ${d.pop}% chance` : ''}</div>
            </div>
          )
        })}
      </div>
    </article>
  )
}


