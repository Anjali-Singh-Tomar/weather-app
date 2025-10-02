// ====== Configuration ======
const API_KEY = "71d2dfcd10bce9512d2b8563095c7195"; 
const API_URL = "https://api.openweathermap.org/data/2.5/weather";

// ====== Elements ======
const form = document.getElementById('searchForm');
const input = document.getElementById('cityInput');
const loader = document.getElementById('loader');
const statusEl = document.getElementById('status');
const card = document.getElementById('weatherCard');
const iconEl = document.getElementById('icon');
const cityLabel = document.getElementById('cityLabel');
const descEl = document.getElementById('desc');
const tempEl = document.getElementById('temp');
const humidityEl = document.getElementById('humidity');
const windEl = document.getElementById('wind');
const unitToggle = document.getElementById('unitToggle');

// ====== State ======
let unit = localStorage.getItem('unit') || 'metric';
updateToggleLabel();

// Load last searched city
window.addEventListener('DOMContentLoaded', () => {
  const lastCity = localStorage.getItem('lastCity');
  if (lastCity) {
    input.value = lastCity;
    fetchAndRender(lastCity).catch(()=>{});
  }
});

// ====== Events ======
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  const city = input.value.trim();
  if (!city) return showStatus("Please enter a city name.", "err");
  localStorage.setItem('lastCity', city);
  await fetchAndRender(city);
});

unitToggle.addEventListener('click', async () => {
  unit = unit === 'metric' ? 'imperial' : 'metric';
  localStorage.setItem('unit', unit);
  updateToggleLabel();
  const city = cityLabel.dataset.city;
  if (city) { await fetchAndRender(city); }
});

// ====== Functions ======
function updateToggleLabel(){
  unitToggle.textContent = unit === 'metric' ? '°C' : '°F';
  unitToggle.setAttribute('aria-pressed', unit === 'imperial');
}

async function fetchAndRender(city){
  try{
    toggleLoading(true);
    showStatus(`Fetching weather for ${city}…`, "ok");

    const url = new URL(API_URL);
    url.search = new URLSearchParams({ q: city, appid: API_KEY, units: unit }).toString();

    const res = await fetch(url.toString());
    if (!res.ok){
      if (res.status === 404) throw new Error("City not found. Check spelling.");
      throw new Error(`Request failed (${res.status}). Try again later.`);
    }

    const data = await res.json();
    renderWeather(data);
    showStatus(`Showing current weather for ${data.name}, ${data.sys?.country ?? ""}`, "ok");
    card.hidden = false;
  }catch(err){
    card.hidden = true;
    showStatus(err.message || "Unable to fetch weather.", "err");
  }finally{
    toggleLoading(false);
  }
}

function renderWeather(d){
  const icon = d.weather?.[0]?.icon ?? "01d";
  const desc = d.weather?.[0]?.description ?? "—";
  const city = d.name ?? "—";
  const country = d.sys?.country ? `, ${d.sys.country}` : "";
  const temp = Math.round(d.main?.temp);
  const humidity = d.main?.humidity ?? "—";
  const windSpeed = d.wind?.speed ?? "—";

  iconEl.src = `https://openweathermap.org/img/wn/${icon}@2x.png`;
  iconEl.alt = desc ? `Icon: ${desc}` : "Weather icon";

  cityLabel.textContent = `${city}${country}`;
  cityLabel.dataset.city = city;
  descEl.textContent = desc;

  const unitSymbol = unit === 'metric' ? '°C' : '°F';
  const windUnit = unit === 'metric' ? 'm/s' : 'mph';

  tempEl.textContent = isFinite(temp) ? `${temp}${unitSymbol}` : "—";
  humidityEl.textContent = `${humidity}%`;
  windEl.textContent = `${windSpeed} ${windUnit}`;
}

function toggleLoading(state){
  loader.style.display = state ? "inline-block" : "none";
  form.querySelectorAll('input,button').forEach(el => el.disabled = state);
}

function showStatus(msg, type){
  statusEl.innerHTML = "";
  const span = document.createElement('span');
  span.className = type === "err" ? "err" : "ok";
  span.textContent = msg;
  statusEl.appendChild(span);
}
