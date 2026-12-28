const { useState, useEffect } = React;

// Weather code -> icon and words
function look(code) {
  if (code === 0) return ["☀️", "Clear"];
  if (code <= 3) return ["⛅", "Cloudy"];
  if (code <= 48) return ["🌫️", "Fog"];
  if (code <= 67) return ["🌧️", "Rain"];
  if (code <= 77) return ["❄️", "Snow"];
  if (code <= 82) return ["🌦️", "Showers"];
  if (code <= 86) return ["🌨️", "Snow showers"];
  return ["⛈️", "Thunderstorm"];
}

async function getJSON(url) {
  const res = await fetch(url);
  if (!res.ok) throw new Error("Server error. Try again.");
  return res.json();
}

async function findCity(name) {
  const geo = await getJSON(
    `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(name)}&count=1`);
  if (!geo.results) throw new Error("City not found.");
  const c = geo.results[0];
  return { lat: c.latitude, lon: c.longitude, label: `${c.name}, ${c.country}` };
}

function getForecast(p) {
  return getJSON(
    `https://api.open-meteo.com/v1/forecast?latitude=${p.lat}&longitude=${p.lon}` +
    "&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,surface_pressure,weather_code,is_day" +
    "&hourly=temperature_2m,weather_code,precipitation_probability&forecast_hours=24" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset,uv_index_max" +
    "&timezone=auto");
}

function savedPlace() {
  try { return JSON.parse(localStorage.getItem("place")); } catch { return null; }
}

function App() {
  const [text, setText] = useState("");
  const [place, setPlace] = useState(() => savedPlace() || { lat: 28.47, lon: 77.5, label: "Greater Noida, India" });
  const [data, setData] = useState(null);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);
  const [unit, setUnit] = useState("C");

  const show = c => Math.round(unit === "C" ? c : c * 9 / 5 + 32) + "°";
  const message = err => err instanceof TypeError ? "No internet connection." : err.message;

  async function load(p) {
    setLoading(true); setError("");
    try {
      setData(await getForecast(p));
    } catch (err) { setData(null); setError(message(err)); }
    finally { setLoading(false); }
  }

  useEffect(() => {
    load(place);
    try { localStorage.setItem("place", JSON.stringify(place)); } catch {}
  }, [place]);

  async function search(e) {
    e.preventDefault();
    if (!text.trim()) return setError("Please type a city name.");
    setError("");
    try { setPlace(await findCity(text.trim())); setText(""); }
    catch (err) { setError(message(err)); }
  }

  function locate() {
    if (!navigator.geolocation) return setError("Location is not supported.");
    navigator.geolocation.getCurrentPosition(
      p => setPlace({ lat: p.coords.latitude, lon: p.coords.longitude, label: "Your location" }),
      () => setError("Could not get your location. Allow it or search a city."));
  }

  const c = data && data.current, h = data && data.hourly, d = data && data.daily;

  return (
    <div className={"app " + (c && !c.is_day ? "night" : "day")}>
      <div className="wrap">
        <form onSubmit={search}>
          <input value={text} onChange={e => setText(e.target.value)} placeholder="Search city" aria-label="Search city" />
          <button>Search</button>
        </form>
        <div className="row">
          <button onClick={locate}>📍 My location</button>
          <button onClick={() => setUnit(unit === "C" ? "F" : "C")}>Show °{unit === "C" ? "F" : "C"}</button>
          <button onClick={() => load(place)}>Refresh</button>
        </div>
        {error && <p role="alert">{error}</p>}
        {loading && <p>Loading...</p>}
        {!loading && data &&
          <div>
            <header>
              <h1>{place.label}</h1>
              <div className="temp">{show(c.temperature_2m)}</div>
              <div>{look(c.weather_code).join(" ")}</div>
              <div>High {show(d.temperature_2m_max[0])}, low {show(d.temperature_2m_min[0])}</div>
            </header>
            <div className="panel">
              <h2>Next 24 hours</h2>
              <div className="hours">
                {h.time.map((t, i) =>
                  <div key={t}>
                    <div>{t.slice(11, 16)}</div>
                    <div>{look(h.weather_code[i])[0]}</div>
                    <b>{show(h.temperature_2m[i])}</b>
                    <div><small>💧{h.precipitation_probability[i]}%</small></div>
                  </div>)}
              </div>
            </div>
            <div className="panel days">
              <h2>7-day forecast</h2>
              {d.time.map((t, i) =>
                <div key={t}>
                  <span>{i === 0 ? "Today" : new Date(t + "T12:00").toLocaleDateString("en", { weekday: "short" })}</span>
                  <span>{look(d.weather_code[i])[0]} 💧{d.precipitation_probability_max[i]}%</span>
                  <span>{show(d.temperature_2m_min[i])} to {show(d.temperature_2m_max[i])}</span>
                </div>)}
            </div>
            <div className="grid">
              {[["Feels like", show(c.apparent_temperature)],
                ["Humidity", c.relative_humidity_2m + "%"],
                ["Wind", c.wind_speed_10m + " km/h"],
                ["Pressure", Math.round(c.surface_pressure) + " hPa"],
                ["Highest UV today", d.uv_index_max[0]],
                ["Sunrise", d.sunrise[0].slice(11)],
                ["Sunset", d.sunset[0].slice(11)],
                ["Rain chance today", d.precipitation_probability_max[0] + "%"]
              ].map(([name, value]) =>
                <div className="panel" key={name}><h2>{name}</h2><b>{value}</b></div>)}
            </div>
          </div>}
        <p><small>Weather data by <a href="https://open-meteo.com/">Open-Meteo</a></small></p>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById("root")).render(<App />);
