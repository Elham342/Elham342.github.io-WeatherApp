const API_KEY = "0acd955dc0dabb61854c8805a6faa1d2";

const cityInput = document.getElementById("forecastCityInput");
const searchBtn = document.getElementById("forecastSearchBtn");
const container = document.getElementById("forecastContainer");
const errorEl = document.getElementById("forecastError");
function getTempClass(temp) {
  if (temp >= 30) return "hot";
  else if (temp >= 20) return "warm";
  else if (temp >= 10) return "mild";
  else return "cold";
}


// Fetch forecast by city
// Returns a CSS class based on temperature

async function getForecast(city) {
  if (!city) {
    showError("Enter a city name.");
    return;
  }

  const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;

  try {
    container.innerHTML = "Loading...";
    errorEl.textContent = "";

    const res = await fetch(url);
    if (!res.ok) throw new Error("City not found");

    const data = await res.json();
    displayForecast(data);
  } catch (err) {
    container.innerHTML = "";
    showError(err.message);
  }
}

function displayForecast(data) {
  container.innerHTML = ""; 

  
  const forecasts = data.list.filter(item => item.dt_txt.includes("12:00:00"));

forecasts.forEach(item => {
  const date = new Date(item.dt_txt);
  const day = date.toLocaleDateString(undefined, { weekday: "long" });
  const temp = Math.round(item.main.temp);
  const desc = item.weather[0].description;
  const icon = `https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png`;

  const card = document.createElement("div");
  card.className = "forecast-card " + getTempClass(temp); 
  card.innerHTML = `
    <h3>${day}</h3>
    <img src="${icon}" alt="${desc}">
    <p>${temp}°C - ${desc}</p>
  `;
  container.appendChild(card);
});

}

function showError(msg) {
  errorEl.textContent = msg;
}

// Events
searchBtn.addEventListener("click", () => getForecast(cityInput.value.trim()));
cityInput.addEventListener("keydown", (e) => {
  if (e.key === "Enter") getForecast(cityInput.value.trim());
});

// Default city
getForecast("Dubai");
