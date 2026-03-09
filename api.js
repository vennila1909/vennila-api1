// WeatherApp Constructor
function WeatherApp() {

    this.API_KEY = "2378f849e1bb2e855df5cf03cb8defc5";
    this.BASE_URL = "https://api.openweathermap.org/data/2.5/weather";
    this.FORECAST_URL = "https://api.openweathermap.org/data/2.5/forecast";

    this.weatherDisplay = document.getElementById("weather-display");
    this.forecastContainer = document.getElementById("forecast-container");
    this.cityInput = document.getElementById("city-input");
    this.searchBtn = document.getElementById("search-btn");
    this.recentContainer = document.getElementById("recent-searches");

    this.init();
}

// Initialize App
WeatherApp.prototype.init = function () {

    this.searchBtn.addEventListener("click", this.searchCity.bind(this));

    // Load last searched city
    const lastCity = localStorage.getItem("lastCity");

    if (lastCity) {
        this.getWeather(lastCity);
    } else {
        this.getWeather("London");
    }

    this.loadRecentSearches();
};

// Get City from Input
WeatherApp.prototype.searchCity = function () {

    const city = this.cityInput.value.trim();

    if (city) {

        this.getWeather(city);
        this.saveCity(city);

        this.cityInput.value = "";

    } else {
        this.weatherDisplay.innerHTML =
            '<p class="loading">Please enter a city name.</p>';
    }
};

// Save city to localStorage
WeatherApp.prototype.saveCity = function (city) {

    let cities = JSON.parse(localStorage.getItem("recentCities")) || [];

    if (!cities.includes(city)) {
        cities.unshift(city);
    }

    cities = cities.slice(0,5);

    localStorage.setItem("recentCities", JSON.stringify(cities));
    localStorage.setItem("lastCity", city);

    this.loadRecentSearches();
};

// Load recent searches
WeatherApp.prototype.loadRecentSearches = function () {

    const cities = JSON.parse(localStorage.getItem("recentCities")) || [];

    this.recentContainer.innerHTML = "";

    cities.forEach(city => {

        const btn = document.createElement("button");
        btn.textContent = city;
        btn.classList.add("recent-btn");

        btn.addEventListener("click", () => {
            this.getWeather(city);
        });

        this.recentContainer.appendChild(btn);
    });
};

// Fetch Weather + Forecast
WeatherApp.prototype.getWeather = function (city) {

    const weatherURL = `${this.BASE_URL}?q=${city}&appid=${this.API_KEY}&units=metric`;
    const forecastURL = `${this.FORECAST_URL}?q=${city}&appid=${this.API_KEY}&units=metric`;

    Promise.all([
        axios.get(weatherURL),
        axios.get(forecastURL)
    ])
    .then((responses) => {

        const weatherData = responses[0].data;
        const forecastData = responses[1].data;

        this.displayWeather(weatherData);
        this.displayForecast(forecastData);

    })
    .catch((error) => {

        console.error("Error fetching weather:", error);

        this.weatherDisplay.innerHTML =
            '<p class="loading">Could not fetch weather data.</p>';
    });
};

// Display Current Weather
WeatherApp.prototype.displayWeather = function (data) {

    const cityName = data.name;
    const temperature = Math.round(data.main.temp);
    const description = data.weather[0].description;
    const icon = data.weather[0].icon;

    const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

    const weatherHTML = `
        <div class="weather-info">
            <h2 class="city-name">${cityName}</h2>
            <img src="${iconUrl}" class="weather-icon">
            <div class="temperature">${temperature}°C</div>
            <p class="description">${description}</p>
        </div>
    `;

    this.weatherDisplay.innerHTML = weatherHTML;
};

// Display 5-Day Forecast
WeatherApp.prototype.displayForecast = function (data) {

    this.forecastContainer.innerHTML = "";

    const dailyForecast = data.list.filter(item =>
        item.dt_txt.includes("12:00:00")
    );

    dailyForecast.slice(0,5).forEach(day => {

        const date = new Date(day.dt_txt).toDateString();
        const temp = Math.round(day.main.temp);
        const desc = day.weather[0].description;
        const icon = day.weather[0].icon;

        const iconUrl = `https://openweathermap.org/img/wn/${icon}@2x.png`;

        const card = `
            <div class="forecast-card">
                <h4>${date}</h4>
                <img src="${iconUrl}">
                <p>${temp}°C</p>
                <p>${desc}</p>
            </div>
        `;

        this.forecastContainer.innerHTML += card;
    });
};

// Start App
const app = new WeatherApp();