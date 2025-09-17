'use strict';

const els = {
  status: document.getElementById('status'),
  form: document.getElementById('search-form'),
  input: document.getElementById('search-input'),
  geoBtn: document.getElementById('geo-btn'),

  current: document.getElementById('current'),
  place: document.getElementById('place-name'),
  updatedAt: document.getElementById('updated-at'),
  tempNow: document.getElementById('temp-now'),
  feelsLike: document.getElementById('feels-like'),
  windSpeed: document.getElementById('wind-speed'),
  humidity: document.getElementById('humidity'),
  pressure: document.getElementById('pressure'),

  hourly: document.getElementById('hourly'),
  hourlyList: document.getElementById('hourly-list'),

  daily: document.getElementById('daily'),
  dailyList: document.getElementById('daily-list'),
};

const OpenMeteo = {
  async geocode(query) {
    const url = new URL('https://geocoding-api.open-meteo.com/v1/search');
    url.searchParams.set('name', query);
    url.searchParams.set('count', '1');
    url.searchParams.set('language', 'en');
    url.searchParams.set('format', 'json');

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Geocoding failed');
    const data = await res.json();
    if (!data.results || data.results.length === 0) {
      throw new Error('No matching place found');
    }
    const r = data.results[0];
    return {
      name: placeLabel(r),
      latitude: r.latitude,
      longitude: r.longitude,
      timezone: r.timezone,
    };
  },

  async weather(latitude, longitude, timezone) {
    const url = new URL('https://api.open-meteo.com/v1/forecast');
    url.searchParams.set('latitude', latitude);
    url.searchParams.set('longitude', longitude);
    url.searchParams.set('timezone', timezone || 'auto');

    url.searchParams.set('current', [
      'temperature_2m','relative_humidity_2m','apparent_temperature','is_day','pressure_msl','wind_speed_10m'
    ].join(','));

    url.searchParams.set('hourly', [
      'temperature_2m','precipitation_probability','wind_speed_10m','relative_humidity_2m','pressure_msl'
    ].join(','));

    url.searchParams.set('daily', [
      'weather_code','temperature_2m_max','temperature_2m_min','sunrise','sunset','precipitation_probability_max'
    ].join(','));

    url.searchParams.set('forecast_days', '7');

    const res = await fetch(url.toString());
    if (!res.ok) throw new Error('Weather fetch failed');
    const data = await res.json();
    return data;
  }
};

function placeLabel(r) {
  const parts = [r.name, r.admin1, r.country].filter(Boolean);
  return parts.join(', ');
}

function setStatus(message, isError = false) {
  els.status.textContent = message || '';
  els.status.className = 'status' + (isError ? ' error' : '');
}

function setLoading(isLoading) {
  if (isLoading) setStatus('Loading…');
  else setStatus('');
}

function show(el, flag) { el.hidden = !flag; }

function renderCurrent(placeName, current) {
  els.place.textContent = placeName;
  const now = new Date(current.time);
  els.updatedAt.textContent = `Updated ${now.toLocaleString()}`;
  els.tempNow.textContent = Math.round(current.temperature_2m);
  els.feelsLike.textContent = Math.round(current.apparent_temperature);
  els.windSpeed.textContent = Math.round(current.wind_speed_10m);
  els.humidity.textContent = Math.round(current.relative_humidity_2m);
  els.pressure.textContent = Math.round(current.pressure_msl);
  show(els.current, true);
}

function renderHourly(hourly) {
  const list = els.hourlyList;
  list.innerHTML = '';
  if (!hourly || !hourly.time) { show(els.hourly, false); return; }
  const now = Date.now();
  const items = hourly.time.map((t, i) => ({
    time: new Date(t),
    temperature: hourly.temperature_2m[i],
    humidity: hourly.relative_humidity_2m?.[i],
    wind: hourly.wind_speed_10m?.[i],
    precip: hourly.precipitation_probability?.[i]
  }))
  .filter(x => x.time.getTime() >= now - 60 * 60 * 1000)
  .slice(0, 24);

  for (const it of items) {
    const div = document.createElement('div');
    div.className = 'hour';
    div.innerHTML = `
      <div class="t">${it.time.toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</div>
      <div>${Math.round(it.temperature)}°C</div>
      <div class="x">💧 ${it.humidity ?? '—'}% · 🌬️ ${Math.round(it.wind ?? 0)} km/h${it.precip != null ? ` · ☔ ${it.precip}%` : ''}</div>
    `;
    list.appendChild(div);
  }
  show(els.hourly, items.length > 0);
}

function renderDaily(daily) {
  const list = els.dailyList;
  list.innerHTML = '';
  if (!daily || !daily.time) { show(els.daily, false); return; }
  const days = daily.time.map((t, i) => ({
    date: new Date(t),
    wcode: daily.weather_code[i],
    tmin: daily.temperature_2m_min[i],
    tmax: daily.temperature_2m_max[i],
    pop: daily.precipitation_probability_max?.[i]
  }));
  for (const d of days) {
    const div = document.createElement('div');
    div.className = 'day';
    const name = d.date.toLocaleDateString(undefined, { weekday: 'short', month: 'short', day: 'numeric' });
    div.innerHTML = `
      <div class="name">${name}</div>
      <div class="range">${Math.round(d.tmin)}° / ${Math.round(d.tmax)}°C</div>
      <div class="subtle">${d.pop != null ? `☔ ${d.pop}% chance` : ''}</div>
    `;
    list.appendChild(div);
  }
  show(els.daily, days.length > 0);
}

async function handleQuery(query) {
  if (!query || !query.trim()) return;
  try {
    setLoading(true);
    const geo = await OpenMeteo.geocode(query.trim());
    const data = await OpenMeteo.weather(geo.latitude, geo.longitude, geo.timezone);
    renderCurrent(geo.name, data.current);
    renderHourly(data.hourly);
    renderDaily(data.daily);
    setLoading(false);
  } catch (err) {
    console.error(err);
    setStatus(err.message || 'Something went wrong', true);
  }
}

async function handleGeolocation() {
  if (!('geolocation' in navigator)) {
    setStatus('Geolocation is not supported in this browser.', true);
    return;
  }
  try {
    setLoading(true);
    const { coords } = await new Promise((resolve, reject) => {
      navigator.geolocation.getCurrentPosition(resolve, reject, { enableHighAccuracy: true, timeout: 12000 });
    });
    const { latitude, longitude } = coords;

    // Reverse geocode for display name (best-effort)
    let placeName = `Your location (${latitude.toFixed(2)}, ${longitude.toFixed(2)})`;
    try {
      const revUrl = new URL('https://geocoding-api.open-meteo.com/v1/reverse');
      revUrl.searchParams.set('latitude', latitude);
      revUrl.searchParams.set('longitude', longitude);
      revUrl.searchParams.set('language', 'en');
      revUrl.searchParams.set('count', '1');
      const res = await fetch(revUrl.toString());
      if (res.ok) {
        const rev = await res.json();
        if (rev.results && rev.results[0]) {
          placeName = placeLabel(rev.results[0]);
        }
      }
    } catch {}

    const data = await OpenMeteo.weather(latitude, longitude, 'auto');
    renderCurrent(placeName, data.current);
    renderHourly(data.hourly);
    renderDaily(data.daily);
    setLoading(false);
  } catch (err) {
    console.error(err);
    setStatus(err.message || 'Unable to get location', true);
  }
}

function wireUp() {
  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    handleQuery(els.input.value);
  });
  els.geoBtn.addEventListener('click', () => handleGeolocation());

  // Try to load with geolocation immediately (non-blocking); fall back to popular city
  handleGeolocation();
}

wireUp();
