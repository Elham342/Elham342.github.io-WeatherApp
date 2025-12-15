const API_KEY = "0acd955dc0dabb61854c8805a6faa1d2";

const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");
const locBtn = document.getElementById("locBtn");

const tempEl = document.getElementById("temp");
const descEl = document.getElementById("desc");
const cityEl = document.getElementById("cityName");
const detailsEl = document.getElementById("details");
const iconEl = document.getElementById("weatherIcon");
const errorEl = document.getElementById("error");
const weatherCard = document.querySelector(".card");
const y = document.getElementById("year");
if (y) y.textContent = new Date().getFullYear();
const addFavoriteBtn = document.getElementById("addFavoriteBtn");
let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

addFavoriteBtn.addEventListener("click", () => {
  const city = cityEl.textContent;
  if (city && !favorites.includes(city)) {
    favorites.push(city);
    localStorage.setItem("favorites", JSON.stringify(favorites));
    alert(`${city} added to favorites!`);
  } else if (favorites.includes(city)) {
    alert(`${city} is already in favorites!`);
  }
});


function updateCardColor(temp) {
  weatherCard.classList.remove("hot", "warm", "mild", "cold");

  if (temp >= 30) weatherCard.classList.add("hot");
  else if (temp >= 20) weatherCard.classList.add("warm");
  else if (temp >= 10) weatherCard.classList.add("mild");
  else weatherCard.classList.add("cold");
}


let controller;

// fetch weather by city name
async function getWeatherByCity(city) {
  if (!city) {
    showError("Please enter a city name");
    return;
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;
  fetchWeather(url);
}

// fetch weather by coordinates
async function getWeatherByCoords(lat, lon) {
  const url = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;
  fetchWeather(url);
}

async function fetchWeather(url) {
  if (controller) controller.abort();
  controller = new AbortController();

  try {
    tempEl.textContent = "Loading...";
    errorEl.textContent = "";

    const response = await fetch(url, { signal: controller.signal });
    if (!response.ok) throw new Error("City not found");

    const data = await response.json();
    displayWeather(data);
  } catch (err) {
    if (err.name !== "AbortError") {
      showError(err.message);
    }
  }
}

function displayWeather(data) {
  const tempValue = data.main.temp;
tempEl.textContent = Math.round(tempValue) + "°C";


updateCardColor(tempValue);
  const { name, main, wind, weather } = data;
  const info = weather[0];

  tempEl.textContent = Math.round(main.temp) + "°C";
  descEl.textContent = info.description;
  cityEl.textContent = name;
  detailsEl.textContent = `Humidity: ${main.humidity}% • Wind: ${wind.speed} m/s`;

  iconEl.src = `https://openweathermap.org/img/wn/${info.icon}@2x.png`;
  iconEl.alt = info.description;
 
}



function showError(msg) {
  errorEl.textContent = msg;
  tempEl.textContent = "--°C";
}

// events
searchBtn.addEventListener("click", () => {
  getWeatherByCity(cityInput.value.trim());
});

locBtn.addEventListener("click", () => {
  if (!navigator.geolocation) {
    showError("Geolocation not supported");
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      const { latitude, longitude } = pos.coords;
      getWeatherByCoords(latitude, longitude);
    },
    () => showError("Location access denied")
  );
});




// default city
getWeatherByCity("Dubai");
