// Advanced Weather App - All Features Included
const API_KEY = 'YOUR_API_KEY_HERE'; // Add your OpenWeather API key here
const BASE_URL = 'https://api.openweathermap.org/data/2.5';

// App Configuration
let appConfig = {
    theme: localStorage.getItem('theme') || 'blue',
    units: localStorage.getItem('units') || 'metric',
    language: localStorage.getItem('language') || 'en',
    darkMode: localStorage.getItem('darkMode') === 'true'
};

// DOM Elements
const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const addFavoriteBtn = document.getElementById('addFavoriteBtn');
const locationBtn = document.getElementById('locationBtn');
const settingsBtn = document.getElementById('settingsBtn');
const themeToggle = document.getElementById('themeToggle');
const settingsPanel = document.getElementById('settingsPanel');
const closeSettings = document.getElementById('closeSettings');
const themeSelect = document.getElementById('themeSelect');
const unitSelect = document.getElementById('unitSelect');
const languageSelect = document.getElementById('languageSelect');
const notificationPermission = document.getElementById('notificationPermission');
const enableNotifications = document.getElementById('enableNotifications');
const dismissNotifications = document.getElementById('dismissNotifications');

// Data Storage
let currentWeatherData = null;
let favorites = JSON.parse(localStorage.getItem('weatherFavorites')) || [];

// Language Translations
const translations = {
    en: {
        searchPlaceholder: 'Enter city name...',
        selectCity: 'Select City',
        weatherInfo: 'Weather information',
        humidity: 'Humidity',
        wind: 'Wind',
        direction: 'Direction',
        visibility: 'Visibility',
        uvIndex: 'UV Index',
        pressure: 'Pressure',
        feelsLike: 'Feels like',
        airQuality: 'Air Quality',
        sunMoon: 'Sun & Moon',
        sunrise: 'Sunrise',
        sunset: 'Sunset',
        moonrise: 'Moonrise',
        moonset: 'Moonset',
        hourlyForecast: 'Hourly Forecast',
        fiveDayForecast: '5-Day Forecast',
        weatherAlerts: 'Weather Alerts',
        activityRecommendations: 'Activity Recommendations',
        favoriteCities: 'Favorite Cities',
        addToFavorites: 'Add to Favorites',
        loading: 'Loading weather data...',
        cityNotFound: 'City not found or an error occurred. Please try again.',
        searchFirst: 'Please search for a city first',
        alreadyFavorite: 'This city is already in your favorites',
        addedToFavorites: 'added to favorites!',
        removedFromFavorites: 'removed from favorites',
        enableNotifications: 'Enable notifications for weather updates?',
        enable: 'Enable',
        dismiss: 'Dismiss'
    },
    tr: {
        searchPlaceholder: 'Şehir adı girin...',
        selectCity: 'Şehir Seçin',
        weatherInfo: 'Hava durumu bilgisi',
        humidity: 'Nem',
        wind: 'Rüzgar',
        direction: 'Yön',
        visibility: 'Görüş',
        uvIndex: 'UV İndeksi',
        pressure: 'Basınç',
        feelsLike: 'Hissedilen',
        airQuality: 'Hava Kalitesi',
        sunMoon: 'Güneş & Ay',
        sunrise: 'Gün Doğumu',
        sunset: 'Gün Batımı',
        moonrise: 'Ay Doğumu',
        moonset: 'Ay Batımı',
        hourlyForecast: 'Saatlik Tahmin',
        fiveDayForecast: '5 Günlük Tahmin',
        weatherAlerts: 'Hava Uyarıları',
        activityRecommendations: 'Aktivite Önerileri',
        favoriteCities: 'Favori Şehirler',
        addToFavorites: 'Favorilere Ekle',
        loading: 'Hava durumu bilgileri alınıyor...',
        cityNotFound: 'Şehir bulunamadı veya bir hata oluştu. Lütfen tekrar deneyin.',
        searchFirst: 'Önce bir şehir arayın',
        alreadyFavorite: 'Bu şehir zaten favorilerinizde',
        addedToFavorites: 'favorilere eklendi!',
        removedFromFavorites: 'favorilerden kaldırıldı',
        enableNotifications: 'Hava durumu güncellemeleri için bildirimleri etkinleştirin?',
        enable: 'Etkinleştir',
        dismiss: 'Kapat'
    }
};

// Initialize App
document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    setupEventListeners();
    loadFavorites();
    applyTheme();
    
    // Show London weather by default
    searchWeather('London');
    
    // Show notification permission after 3 seconds
    setTimeout(() => {
        if (Notification.permission === 'default') {
            notificationPermission.style.display = 'block';
        }
    }, 3000);
});

// Initialize App Settings
function initializeApp() {
    themeSelect.value = appConfig.theme;
    unitSelect.value = appConfig.units;
    languageSelect.value = appConfig.language;
    
    if (appConfig.darkMode) {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    }
    
    updateLanguage();
}

// Setup Event Listeners
function setupEventListeners() {
    // Search functionality
    searchBtn.addEventListener('click', () => {
        const city = cityInput.value.trim();
        if (city) searchWeather(city);
    });

    cityInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') {
            const city = cityInput.value.trim();
            if (city) searchWeather(city);
        }
    });

    // Location button
    locationBtn.addEventListener('click', getCurrentLocation);

    // Settings
    settingsBtn.addEventListener('click', () => {
        settingsPanel.classList.add('active');
    });

    closeSettings.addEventListener('click', () => {
        settingsPanel.classList.remove('active');
    });

    // Theme controls
    themeToggle.addEventListener('click', toggleDarkMode);
    themeSelect.addEventListener('change', changeTheme);
    unitSelect.addEventListener('change', changeUnits);
    languageSelect.addEventListener('change', changeLanguage);

    // Favorites
    addFavoriteBtn.addEventListener('click', addCurrentToFavorites);

    // Notifications
    enableNotifications.addEventListener('click', requestNotificationPermission);
    dismissNotifications.addEventListener('click', () => {
        notificationPermission.style.display = 'none';
    });

    // Close settings when clicking outside
    document.addEventListener('click', (e) => {
        if (!settingsPanel.contains(e.target) && !settingsBtn.contains(e.target)) {
            settingsPanel.classList.remove('active');
        }
    });
}

// Get Current Location
function getCurrentLocation() {
    if (navigator.geolocation) {
        showLoading();
        navigator.geolocation.getCurrentPosition(
            (position) => {
                const { latitude, longitude } = position.coords;
                searchWeatherByCoords(latitude, longitude);
            },
            (error) => {
                hideLoading();
                showError('Location access denied. Please search for a city manually.');
            }
        );
    } else {
        showError('Geolocation is not supported by this browser.');
    }
}

// Search Weather by Coordinates
async function searchWeatherByCoords(lat, lon) {
    try {
        const response = await fetch(`${BASE_URL}/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=${appConfig.units}&lang=${appConfig.language}`);
        if (!response.ok) throw new Error('Weather data not found');
        
        const data = await response.json();
        cityInput.value = data.name;
        await searchWeather(data.name);
    } catch (error) {
        hideLoading();
        showError('Error getting location weather data.');
    }
}

// Main Weather Search Function
async function searchWeather(city) {
    try {
        showLoading();
        
        // Get current weather
        const currentWeather = await fetchCurrentWeather(city);
        displayCurrentWeather(currentWeather);
        
        // Get 5-day forecast
        const forecast = await fetchForecast(city);
        displayForecast(forecast);
        displayHourlyForecast(forecast);
        
        // Get air quality
        try {
            const airQuality = await fetchAirQuality(currentWeather.coord.lat, currentWeather.coord.lon);
            displayAirQuality(airQuality);
        } catch (error) {
            console.log('Air quality data not available');
        }
        
        // Get weather alerts
        try {
            const alerts = await fetchWeatherAlerts(currentWeather.coord.lat, currentWeather.coord.lon);
            displayWeatherAlerts(alerts);
        } catch (error) {
            console.log('No weather alerts');
        }
        
        // Update activities
        updateActivityRecommendations(currentWeather);
        
        // Update statistics
        updateWeatherStatistics(forecast);
        
        // Update widgets
        updateWeatherWidgets(currentWeather);
        
        // Update history chart
        updateHistoryChart(forecast);
        
        currentWeatherData = currentWeather;
        hideLoading();
        
    } catch (error) {
        console.error('Error getting weather data:', error);
        showError(translations[appConfig.language].cityNotFound);
        hideLoading();
    }
}

// API Functions
async function fetchCurrentWeather(city) {
    const response = await fetch(`${BASE_URL}/weather?q=${city}&appid=${API_KEY}&units=${appConfig.units}&lang=${appConfig.language}`);
    if (!response.ok) throw new Error('City not found');
    return await response.json();
}

async function fetchForecast(city) {
    const response = await fetch(`${BASE_URL}/forecast?q=${city}&appid=${API_KEY}&units=${appConfig.units}&lang=${appConfig.language}`);
    if (!response.ok) throw new Error('Forecast data could not be retrieved');
    return await response.json();
}

async function fetchAirQuality(lat, lon) {
    const response = await fetch(`${BASE_URL}/air_pollution?lat=${lat}&lon=${lon}&appid=${API_KEY}`);
    if (!response.ok) throw new Error('Air quality data not available');
    return await response.json();
}

async function fetchWeatherAlerts(lat, lon) {
    const response = await fetch(`${BASE_URL}/onecall?lat=${lat}&lon=${lon}&exclude=current,minutely,hourly,daily&appid=${API_KEY}`);
    if (!response.ok) throw new Error('Weather alerts not available');
    return await response.json();
}

// Display Functions
function displayCurrentWeather(data) {
    const cityName = document.getElementById('cityName');
    const temperature = document.getElementById('temperature');
    const tempUnit = document.getElementById('tempUnit');
    const feelsLike = document.getElementById('feelsLike');
    const feelsLikeUnit = document.getElementById('feelsLikeUnit');
    const description = document.getElementById('description');
    const humidity = document.getElementById('humidity');
    const windSpeed = document.getElementById('windSpeed');
    const windUnit = document.getElementById('windUnit');
    const windDirection = document.getElementById('windDirection');
    const visibility = document.getElementById('visibility');
    const uvIndex = document.getElementById('uvIndex');
    const pressure = document.getElementById('pressure');
    const weatherIcon = document.getElementById('weatherIcon');

    cityName.textContent = data.name;
    temperature.textContent = Math.round(data.main.temp);
    tempUnit.textContent = appConfig.units === 'metric' ? '°C' : '°F';
    feelsLike.textContent = Math.round(data.main.feels_like);
    feelsLikeUnit.textContent = appConfig.units === 'metric' ? '°C' : '°F';
    description.textContent = data.weather[0].description;
    humidity.textContent = data.main.humidity;
    
    const windSpeedValue = appConfig.units === 'metric' ? 
        Math.round(data.wind.speed * 3.6) : 
        Math.round(data.wind.speed * 2.237);
    windSpeed.textContent = windSpeedValue;
    windUnit.textContent = appConfig.units === 'metric' ? 'km/h' : 'mph';
    
    windDirection.textContent = getWindDirection(data.wind.deg);
    visibility.textContent = (data.visibility / 1000).toFixed(1);
    uvIndex.textContent = data.uvi || '--';
    pressure.textContent = data.main.pressure;

    weatherIcon.innerHTML = getWeatherIcon(data.weather[0].main, data.weather[0].description);
    
    // Update sun/moon times
    updateSunMoonTimes(data.sys);
}

function displayAirQuality(data) {
    const aqiValue = document.getElementById('aqiValue');
    const aqiLevel = document.getElementById('aqiLevel');
    const pm25 = document.getElementById('pm25');
    const pm10 = document.getElementById('pm10');
    const o3 = document.getElementById('o3');

    const aqi = data.list[0].main.aqi;
    aqiValue.textContent = aqi;
    aqiLevel.textContent = getAQILevel(aqi);
    pm25.textContent = data.list[0].components.pm2_5;
    pm10.textContent = data.list[0].components.pm10;
    o3.textContent = data.list[0].components.o3;
}

function displayHourlyForecast(data) {
    const hourlyContainer = document.getElementById('hourlyForecast');
    hourlyContainer.innerHTML = '';

    // Get next 24 hours
    const hourlyData = data.list.slice(0, 8);

    hourlyData.forEach(hour => {
        const hourElement = document.createElement('div');
        hourElement.className = 'hourly-item';
        
        const time = new Date(hour.dt * 1000);
        const timeString = time.getHours() + ':00';
        const temp = Math.round(hour.main.temp);
        const icon = getWeatherIcon(hour.weather[0].main, hour.weather[0].description);

        hourElement.innerHTML = `
            <div class="time">${timeString}</div>
            <div class="icon">${icon}</div>
            <div class="temp">${temp}${appConfig.units === 'metric' ? '°C' : '°F'}</div>
        `;

        hourlyContainer.appendChild(hourElement);
    });
}

function displayForecast(data) {
    const forecastContainer = document.getElementById('forecast');
    forecastContainer.innerHTML = '';

    const dailyForecasts = groupForecastsByDay(data.list);

    dailyForecasts.forEach(dayForecast => {
        const dayElement = document.createElement('div');
        dayElement.className = 'forecast-day';
        
        const date = new Date(dayForecast.dt * 1000);
        const dayName = getDayName(date.getDay());
        const temp = Math.round(dayForecast.main.temp);
        const icon = getWeatherIcon(dayForecast.weather[0].main, dayForecast.weather[0].description);

        dayElement.innerHTML = `
            <div class="day">${dayName}</div>
            <div class="icon">${icon}</div>
            <div class="temp">${temp}${appConfig.units === 'metric' ? '°C' : '°F'}</div>
        `;

        forecastContainer.appendChild(dayElement);
    });
}

function displayWeatherAlerts(data) {
    const alertsContainer = document.getElementById('alertsContainer');
    const alertsDiv = document.getElementById('alerts');
    
    if (data.alerts && data.alerts.length > 0) {
        alertsContainer.style.display = 'block';
        alertsDiv.innerHTML = '';
        
        data.alerts.forEach(alert => {
            const alertElement = document.createElement('div');
            alertElement.className = 'alert';
            alertElement.innerHTML = `
                <h4>${alert.event}</h4>
                <p>${alert.description}</p>
            `;
            alertsDiv.appendChild(alertElement);
        });
    } else {
        alertsContainer.style.display = 'none';
    }
}

// Utility Functions
function getWindDirection(degrees) {
    const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
    const index = Math.round(degrees / 45) % 8;
    return directions[index];
}

function getAQILevel(aqi) {
    if (aqi <= 1) return 'Good';
    if (aqi <= 2) return 'Fair';
    if (aqi <= 3) return 'Moderate';
    if (aqi <= 4) return 'Poor';
    return 'Very Poor';
}

function getDayName(dayIndex) {
    const days = {
        en: ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        tr: ['Pazar', 'Pazartesi', 'Salı', 'Çarşamba', 'Perşembe', 'Cuma', 'Cumartesi']
    };
    return days[appConfig.language] ? days[appConfig.language][dayIndex] : days.en[dayIndex];
}

function getWeatherIcon(main, description) {
    const iconMap = {
        'Clear': 'fas fa-sun',
        'Clouds': 'fas fa-cloud',
        'Rain': 'fas fa-cloud-rain',
        'Drizzle': 'fas fa-cloud-drizzle',
        'Thunderstorm': 'fas fa-bolt',
        'Snow': 'fas fa-snowflake',
        'Mist': 'fas fa-smog',
        'Smoke': 'fas fa-smog',
        'Haze': 'fas fa-smog',
        'Dust': 'fas fa-smog',
        'Fog': 'fas fa-smog',
        'Sand': 'fas fa-smog',
        'Ash': 'fas fa-smog',
        'Squall': 'fas fa-wind',
        'Tornado': 'fas fa-wind'
    };
    return `<i class="${iconMap[main] || 'fas fa-cloud'}"></i>`;
}

function groupForecastsByDay(forecastList) {
    const dailyForecasts = [];
    const seenDays = new Set();

    forecastList.forEach(forecast => {
        const date = new Date(forecast.dt * 1000);
        const day = date.toDateString();

        if (!seenDays.has(day)) {
            seenDays.add(day);
            dailyForecasts.push(forecast);
        }
    });

    return dailyForecasts.slice(0, 5);
}

function updateSunMoonTimes(sys) {
    const sunrise = document.getElementById('sunrise');
    const sunset = document.getElementById('sunset');
    
    const sunriseTime = new Date(sys.sunrise * 1000);
    const sunsetTime = new Date(sys.sunset * 1000);
    
    sunrise.textContent = sunriseTime.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
    sunset.textContent = sunsetTime.toLocaleTimeString('en-US', { 
        hour: '2-digit', 
        minute: '2-digit',
        hour12: false 
    });
}

function updateActivityRecommendations(weather) {
    const activitiesContainer = document.getElementById('activities');
    activitiesContainer.innerHTML = '';
    
    const temp = weather.main.temp;
    const weatherMain = weather.weather[0].main;
    const windSpeed = weather.wind.speed;
    
    const activities = [];
    
    // Temperature-based activities
    if (temp > 20) {
        activities.push({ name: 'Outdoor Sports', icon: 'fas fa-running', status: 'Great' });
        activities.push({ name: 'Swimming', icon: 'fas fa-swimming-pool', status: 'Perfect' });
    } else if (temp > 10) {
        activities.push({ name: 'Walking', icon: 'fas fa-walking', status: 'Good' });
        activities.push({ name: 'Cycling', icon: 'fas fa-bicycle', status: 'Good' });
    } else {
        activities.push({ name: 'Indoor Sports', icon: 'fas fa-dumbbell', status: 'Recommended' });
    }
    
    // Weather-based activities
    if (weatherMain === 'Clear') {
        activities.push({ name: 'Picnic', icon: 'fas fa-umbrella-beach', status: 'Perfect' });
    } else if (weatherMain === 'Rain') {
        activities.push({ name: 'Indoor Activities', icon: 'fas fa-home', status: 'Recommended' });
    }
    
    // Wind-based activities
    if (windSpeed < 5) {
        activities.push({ name: 'Flying Kites', icon: 'fas fa-wind', status: 'Good' });
    }
    
    activities.forEach(activity => {
        const activityElement = document.createElement('div');
        activityElement.className = 'activity';
        activityElement.innerHTML = `
            <i class="${activity.icon}"></i>
            <div class="name">${activity.name}</div>
            <div class="status">${activity.status}</div>
        `;
        activitiesContainer.appendChild(activityElement);
    });
}

// Theme and Settings Functions
function applyTheme() {
    document.body.setAttribute('data-theme', appConfig.theme);
    if (appConfig.darkMode) {
        document.body.setAttribute('data-theme', 'dark');
    }
}

function toggleDarkMode() {
    appConfig.darkMode = !appConfig.darkMode;
    localStorage.setItem('darkMode', appConfig.darkMode);
    
    if (appConfig.darkMode) {
        document.body.setAttribute('data-theme', 'dark');
        themeToggle.innerHTML = '<i class="fas fa-sun"></i>';
    } else {
        document.body.removeAttribute('data-theme');
        themeToggle.innerHTML = '<i class="fas fa-moon"></i>';
    }
}

function changeTheme() {
    appConfig.theme = themeSelect.value;
    localStorage.setItem('theme', appConfig.theme);
    applyTheme();
}

function changeUnits() {
    appConfig.units = unitSelect.value;
    localStorage.setItem('units', appConfig.units);
    if (currentWeatherData) {
        searchWeather(currentWeatherData.name);
    }
}

function changeLanguage() {
    appConfig.language = languageSelect.value;
    localStorage.setItem('language', appConfig.language);
    updateLanguage();
    if (currentWeatherData) {
        searchWeather(currentWeatherData.name);
    }
}

function updateLanguage() {
    const t = translations[appConfig.language];
    cityInput.placeholder = t.searchPlaceholder;
    document.getElementById('feelsLike').textContent = t.feelsLike + ': ';
    // Update other text elements as needed
}

// Favorites Functions
function addCurrentToFavorites() {
    if (!currentWeatherData) {
        showError(translations[appConfig.language].searchFirst);
        return;
    }

    const cityName = currentWeatherData.name;
    
    if (favorites.some(fav => fav.name === cityName)) {
        showError(translations[appConfig.language].alreadyFavorite);
        return;
    }

    const favoriteCity = {
        name: cityName,
        temp: Math.round(currentWeatherData.main.temp),
        description: currentWeatherData.weather[0].description,
        icon: getWeatherIcon(currentWeatherData.weather[0].main, currentWeatherData.weather[0].description)
    };

    favorites.push(favoriteCity);
    saveFavorites();
    loadFavorites();
    
    showSuccess(`${cityName} ${translations[appConfig.language].addedToFavorites}`);
}

function loadFavorites() {
    const favoritesContainer = document.getElementById('favorites');
    favoritesContainer.innerHTML = '';

    favorites.forEach((favorite, index) => {
        const favoriteElement = document.createElement('div');
        favoriteElement.className = 'favorite-city';
        
        favoriteElement.innerHTML = `
            <button class="remove-favorite" onclick="removeFavorite(${index})">
                <i class="fas fa-times"></i>
            </button>
            <div class="city-name">${favorite.name}</div>
            <div class="city-temp">${favorite.temp}${appConfig.units === 'metric' ? '°C' : '°F'}</div>
            <div class="city-icon">${favorite.icon}</div>
        `;

        favoriteElement.addEventListener('click', (e) => {
            if (!e.target.closest('.remove-favorite')) {
                searchWeather(favorite.name);
                cityInput.value = favorite.name;
            }
        });

        favoritesContainer.appendChild(favoriteElement);
    });
}

function removeFavorite(index) {
    const removedCity = favorites[index].name;
    favorites.splice(index, 1);
    saveFavorites();
    loadFavorites();
    showSuccess(`${removedCity} ${translations[appConfig.language].removedFromFavorites}`);
}

function saveFavorites() {
    localStorage.setItem('weatherFavorites', JSON.stringify(favorites));
}

// Notification Functions
function requestNotificationPermission() {
    if ('Notification' in window) {
        Notification.requestPermission().then(permission => {
            if (permission === 'granted') {
                notificationPermission.style.display = 'none';
                showSuccess('Notifications enabled!');
                // Schedule periodic weather updates
                setInterval(() => {
                    if (currentWeatherData) {
                        sendWeatherNotification();
                    }
                }, 3600000); // Every hour
            }
        });
    }
}

function sendWeatherNotification() {
    if (Notification.permission === 'granted' && currentWeatherData) {
        const notification = new Notification('Weather Update', {
            body: `${currentWeatherData.name}: ${Math.round(currentWeatherData.main.temp)}${appConfig.units === 'metric' ? '°C' : '°F'}, ${currentWeatherData.weather[0].description}`,
            icon: '/icon.png'
        });
    }
}

// UI Functions
function showLoading() {
    const loadingElement = document.createElement('div');
    loadingElement.className = 'loading';
    loadingElement.textContent = translations[appConfig.language].loading;
    loadingElement.id = 'loading';
    
    const container = document.querySelector('.weather-container');
    container.insertBefore(loadingElement, container.firstChild);
}

function hideLoading() {
    const loadingElement = document.getElementById('loading');
    if (loadingElement) {
        loadingElement.remove();
    }
}

function showError(message) {
    const errorElement = document.createElement('div');
    errorElement.className = 'error';
    errorElement.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(errorElement, container.firstChild);
    
    setTimeout(() => {
        errorElement.remove();
    }, 3000);
}

function showSuccess(message) {
    const successElement = document.createElement('div');
    successElement.className = 'error';
    successElement.style.background = '#4CAF50';
    successElement.textContent = message;
    
    const container = document.querySelector('.container');
    container.insertBefore(successElement, container.firstChild);
    
    setTimeout(() => {
        successElement.remove();
    }, 3000);
}

// API Key Check
if (API_KEY === 'YOUR_API_KEY_HERE') {
    showError('Please add your OpenWeather API key to the API_KEY variable in script.js');
}

// Weather Statistics Functions
function updateWeatherStatistics(forecast) {
    const todayData = forecast.list[0];
    const todayHigh = document.getElementById('todayHigh');
    const todayLow = document.getElementById('todayLow');
    const avgTemp = document.getElementById('avgTemp');
    const rainChance = document.getElementById('rainChance');
    
    // Calculate today's high and low
    let high = -100;
    let low = 100;
    let totalTemp = 0;
    let rainCount = 0;
    
    // Check next 8 periods (24 hours)
    for (let i = 0; i < 8; i++) {
        const temp = forecast.list[i].main.temp;
        const weather = forecast.list[i].weather[0].main;
        
        if (temp > high) high = temp;
        if (temp < low) low = temp;
        totalTemp += temp;
        
        if (weather === 'Rain' || weather === 'Drizzle') {
            rainCount++;
        }
    }
    
    const avg = totalTemp / 8;
    const rainProbability = (rainCount / 8) * 100;
    
    todayHigh.textContent = `${Math.round(high)}${appConfig.units === 'metric' ? '°C' : '°F'}`;
    todayLow.textContent = `${Math.round(low)}${appConfig.units === 'metric' ? '°C' : '°F'}`;
    avgTemp.textContent = `${Math.round(avg)}${appConfig.units === 'metric' ? '°C' : '°F'}`;
    rainChance.textContent = `${Math.round(rainProbability)}%`;
}

// Weather Widgets Functions
function updateWeatherWidgets(weather) {
    updateLocalTime();
    updateSunsetCountdown(weather.sys.sunset);
    updateMoonPhase();
    
    // Update time every second
    setInterval(updateLocalTime, 1000);
    setInterval(() => updateSunsetCountdown(weather.sys.sunset), 1000);
}

function updateLocalTime() {
    const localTime = document.getElementById('localTime');
    const now = new Date();
    localTime.textContent = now.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false
    });
}

function updateSunsetCountdown(sunsetTime) {
    const sunsetCountdown = document.getElementById('sunsetCountdown');
    const now = new Date();
    const sunset = new Date(sunsetTime * 1000);
    
    if (now < sunset) {
        const diff = sunset - now;
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        sunsetCountdown.textContent = `${hours}h ${minutes}m`;
    } else {
        sunsetCountdown.textContent = 'Set';
    }
}

function updateMoonPhase() {
    const moonPhase = document.getElementById('moonPhase');
    const now = new Date();
    const phase = getMoonPhase(now);
    moonPhase.textContent = phase;
}

function getMoonPhase(date) {
    const phases = ['New Moon', 'Waxing Crescent', 'First Quarter', 'Waxing Gibbous', 
                   'Full Moon', 'Waning Gibbous', 'Last Quarter', 'Waning Crescent'];
    
    // Simple moon phase calculation
    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const day = date.getDate();
    
    const phase = Math.floor((year * 12 + month) * 29.5 + day) % 8;
    return phases[phase];
}

// Weather History Chart
function updateHistoryChart(forecast) {
    const canvas = document.getElementById('tempChart');
    const ctx = canvas.getContext('2d');
    
    // Clear canvas
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    
    // Get temperature data for next 5 days
    const temps = [];
    const labels = [];
    
    for (let i = 0; i < 40; i += 8) { // Every 24 hours
        temps.push(Math.round(forecast.list[i].main.temp));
        const date = new Date(forecast.list[i].dt * 1000);
        labels.push(date.toLocaleDateString('en-US', { weekday: 'short' }));
    }
    
    // Draw simple chart
    const maxTemp = Math.max(...temps);
    const minTemp = Math.min(...temps);
    const range = maxTemp - minTemp;
    
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 3;
    ctx.beginPath();
    
    temps.forEach((temp, index) => {
        const x = (index / (temps.length - 1)) * (canvas.width - 40) + 20;
        const y = canvas.height - 40 - ((temp - minTemp) / range) * (canvas.height - 80);
        
        if (index === 0) {
            ctx.moveTo(x, y);
        } else {
            ctx.lineTo(x, y);
        }
        
        // Draw point
        ctx.fillStyle = '#667eea';
        ctx.beginPath();
        ctx.arc(x, y, 4, 0, 2 * Math.PI);
        ctx.fill();
        
        // Draw label
        ctx.fillStyle = '#fff';
        ctx.font = '12px Arial';
        ctx.textAlign = 'center';
        ctx.fillText(`${temp}°`, x, y - 10);
        ctx.fillText(labels[index], x, canvas.height - 10);
    });
    
    ctx.stroke();
}

// Map Functions
function setupMapButton() {
    const openMapBtn = document.getElementById('openMapBtn');
    openMapBtn.addEventListener('click', () => {
        if (currentWeatherData) {
            const lat = currentWeatherData.coord.lat;
            const lon = currentWeatherData.coord.lon;
            const mapUrl = `https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}&zoom=10`;
            window.open(mapUrl, '_blank');
        }
    });
}

// Voice Recognition Functions
let recognition = null;
let isListening = false;

function setupVoiceRecognition() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
        recognition = new (window.SpeechRecognition || window.webkitSpeechRecognition)();
        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = 'en-US';
        
        recognition.onstart = () => {
            isListening = true;
            const voiceBtn = document.getElementById('voiceBtn');
            const voiceStatus = document.getElementById('voiceStatus');
            voiceBtn.classList.add('listening');
            voiceStatus.textContent = 'Listening... Speak now!';
        };
        
        recognition.onresult = (event) => {
            const command = event.results[0][0].transcript.toLowerCase();
            processVoiceCommand(command);
        };
        
        recognition.onend = () => {
            isListening = false;
            const voiceBtn = document.getElementById('voiceBtn');
            const voiceStatus = document.getElementById('voiceStatus');
            voiceBtn.classList.remove('listening');
            voiceStatus.textContent = 'Click to start voice commands';
        };
        
        recognition.onerror = (event) => {
            console.error('Speech recognition error:', event.error);
            const voiceStatus = document.getElementById('voiceStatus');
            voiceStatus.textContent = 'Error: ' + event.error;
        };
    }
}

function processVoiceCommand(command) {
    console.log('Voice command:', command);
    
    if (command.includes('weather in')) {
        const city = command.replace('weather in', '').trim();
        if (city) {
            cityInput.value = city;
            searchWeather(city);
        }
    } else if (command.includes('temperature') || command.includes('temp')) {
        if (currentWeatherData) {
            const temp = Math.round(currentWeatherData.main.temp);
            speakResponse(`The current temperature is ${temp} degrees`);
        }
    } else if (command.includes('forecast')) {
        if (currentWeatherData) {
            speakResponse('Showing 5-day forecast');
        }
    } else if (command.includes('add to favorites') || command.includes('favorite')) {
        addCurrentToFavorites();
        speakResponse('Added to favorites');
    } else if (command.includes('location') || command.includes('my location')) {
        getCurrentLocation();
        speakResponse('Getting your location');
    } else if (command.includes('hello') || command.includes('hi')) {
        speakResponse('Hello! How can I help you with the weather?');
    } else {
        speakResponse('I didn\'t understand that command. Please try again.');
    }
}

function speakResponse(text) {
    if ('speechSynthesis' in window) {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.rate = 0.9;
        utterance.pitch = 1;
        speechSynthesis.speak(utterance);
    }
}

function setupVoiceButton() {
    const voiceBtn = document.getElementById('voiceBtn');
    if (voiceBtn) {
        voiceBtn.addEventListener('mousedown', () => {
            if (recognition && !isListening) {
                recognition.start();
            }
        });
        
        voiceBtn.addEventListener('mouseup', () => {
            if (recognition && isListening) {
                recognition.stop();
            }
        });
        
        voiceBtn.addEventListener('touchstart', (e) => {
            e.preventDefault();
            if (recognition && !isListening) {
                recognition.start();
            }
        });
        
        voiceBtn.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (recognition && isListening) {
                recognition.stop();
            }
        });
    }
}

// Initialize map button and voice recognition
document.addEventListener('DOMContentLoaded', () => {
    setupMapButton();
    setupVoiceRecognition();
    setupVoiceButton();
});

// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
    window.addEventListener('load', () => {
        navigator.serviceWorker.register('/sw.js')
            .then(registration => {
                console.log('SW registered: ', registration);
            })
            .catch(registrationError => {
                console.log('SW registration failed: ', registrationError);
            });
    });
}
