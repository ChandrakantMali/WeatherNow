
const cityInput = document.getElementById("cityInput");
const searchBtn = document.getElementById("searchBtn");

const message = document.getElementById("message");
const weatherSection = document.getElementById("weatherSection");

const cityName = document.getElementById("cityName");
const currentDate = document.getElementById("currentDate");
const weatherIcon = document.getElementById("weatherIcon");
const temperature = document.getElementById("temperature");
const weatherDescription = document.getElementById("weatherDescription");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");

const forecastList = document.getElementById("forecastList");

// Weather code descriptions
function getWeatherInfo(code) {

    if (code === 0) {
        return { description: "Clear Sky", icon: "☀️" };
    }

    if (code === 1 || code === 2) {
        return { description: "Partly Cloudy", icon: "🌤️" };
    }

    if (code === 3) {
        return { description: "Cloudy", icon: "☁️" };
    }

    if ([45, 48].includes(code)) {
        return { description: "Foggy", icon: "🌫️" };
    }

    if ([51, 53, 55, 56, 57].includes(code)) {
        return { description: "Drizzle", icon: "🌦️" };
    }

    if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) {
        return { description: "Rainy", icon: "🌧️" };
    }

    if ([71, 73, 75, 77, 85, 86].includes(code)) {
        return { description: "Snowy", icon: "❄️" };
    }

    if ([95, 96, 99].includes(code)) {
        return { description: "Thunderstorm", icon: "⛈️" };
    }

    return { description: "Unknown", icon: "🌡️" };
}

// Format date
function formatDate(dateString) {
    const date = new Date(dateString + "T12:00:00");

    return date.toLocaleDateString("en-US", {
        weekday: "short",
        day: "numeric",
        month: "short"
    });
}

// Search city
async function searchWeather() {

    const city = cityInput.value.trim();

    if (city === "") {
        message.textContent = "Please enter a city name.";
        return;
    }

    searchBtn.disabled = true;
    searchBtn.textContent = "Loading...";

    message.textContent = "Fetching weather information...";
    weatherSection.hidden = true;

    try {

        // Step 1: Find city coordinates
        const geoURL =
            `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`;

        const geoResponse = await fetch(geoURL);

        if (!geoResponse.ok) {
            throw new Error("Unable to search city.");
        }

        const geoData = await geoResponse.json();

        if (!geoData.results || geoData.results.length === 0) {
            throw new Error("City not found. Please try another city.");
        }

        const location = geoData.results[0];

        const latitude = location.latitude;
        const longitude = location.longitude;

        // Step 2: Fetch weather data
        const weatherURL =
            `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m&daily=weather_code,temperature_2m_max,temperature_2m_min&timezone=auto&forecast_days=5`;

        const weatherResponse = await fetch(weatherURL);

        if (!weatherResponse.ok) {
            throw new Error("Unable to fetch weather data.");
        }

        const weatherData = await weatherResponse.json();

        // Step 3: Display weather
        displayWeather(location, weatherData);

        message.textContent = "";

    } catch (error) {

        message.textContent = error.message;
        weatherSection.hidden = true;

    } finally {

        searchBtn.disabled = false;
        searchBtn.textContent = "Search";

    }
}

// Display current weather
function displayWeather(location, data) {

    const current = data.current;

    const info = getWeatherInfo(current.weather_code);

    cityName.textContent =
        `${location.name}, ${location.country}`;

    currentDate.textContent =
        formatDate(current.time.split("T")[0]);

    weatherIcon.textContent = info.icon;

    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherDescription.textContent = info.description;

    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    displayForecast(data.daily);

    weatherSection.hidden = false;
}

// Display five-day forecast
function displayForecast(daily) {

    forecastList.innerHTML = "";

    daily.time.forEach((date, index) => {

        const info = getWeatherInfo(daily.weather_code[index]);

        const card = document.createElement("div");
        card.className = "forecast-card";

        const day = document.createElement("p");
        day.textContent = formatDate(date);

        const icon = document.createElement("div");
        icon.className = "forecast-icon";
        icon.textContent = info.icon;

        const description = document.createElement("p");
        description.textContent = info.description;

        const maxTemp = document.createElement("h3");
        maxTemp.textContent =
            `${Math.round(daily.temperature_2m_max[index])}°C`;

        const minTemp = document.createElement("small");
        minTemp.textContent =
            `Min: ${Math.round(daily.temperature_2m_min[index])}°C`;

        card.append(day, icon, description, maxTemp, minTemp);

        forecastList.appendChild(card);

    });
}

// Search button
searchBtn.addEventListener("click", searchWeather);

// Enter key
cityInput.addEventListener("keypress", event => {

    if (event.key === "Enter") {
        searchWeather();
    }

});
