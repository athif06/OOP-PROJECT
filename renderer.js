const API_KEY = '32804b24a847407391c53709241010';
const BASE_URL = 'http://api.weatherapi.com/v1';

// Global variables for recommendations
let currentRecommendations = [];
let currentRecommendationFilter = 'all';

// Get weather data from API
async function getWeatherData(location) {
    const response = await fetch(`${BASE_URL}/forecast.json?key=${API_KEY}&q=${location}&days=3&aqi=no&alerts=no`);
    const data = await response.json();
    
    displayCurrentWeather(data);
    calculateAnalytics(data);
    displayForecast(data);
    displayRecommendedActivities(data);
}

// Display current weather
function displayCurrentWeather(data) {
    document.getElementById('location').textContent = `${data.location.name}, ${data.location.country}`;
    document.getElementById('temp').textContent = `${data.current.temp_c}°C`;
    document.getElementById('condition').textContent = data.current.condition.text;
    document.getElementById('humidity').textContent = data.current.humidity;
    document.getElementById('wind').textContent = data.current.wind_kph;
    document.getElementById('feelslike').textContent = data.current.feelslike_c;
}

// Display 3-day forecast cards
function displayForecast(data) {
    const container = document.getElementById('forecastCards');
    if (!container) return;
    
    container.innerHTML = '';
    
    data.forecast.forecastday.forEach(day => {
        const date = new Date(day.date);
        const card = document.createElement('div');
        card.className = 'forecast-card';
        
        card.innerHTML = `
            <h4>${date.toLocaleDateString('en-MY', { weekday: 'short', day: 'numeric', month: 'short' })}</h4>
            <div class="forecast-temp">${Math.round(day.day.avgtemp_c)}°C</div>
            <p>${day.day.condition.text}</p>
            <p> ${day.day.avghumidity}%</p>
            <p> ${day.day.daily_chance_of_rain}% rain</p>
            <small> ${day.astro.sunrise}</small><br>
            <small> ${day.astro.sunset}</small>
        `;
        
        container.appendChild(card);
    });
}

// Calculate analytics
function calculateAnalytics(data) {
    // Calculate average temperature
    const temps = data.forecast.forecastday.map(day => day.day.avgtemp_c);
    const avgTemp = (temps.reduce((a, b) => a + b, 0) / temps.length).toFixed(1);
    document.getElementById('avgTemp').textContent = `${avgTemp}°C`;
    
    // Calculate rain risk
    const rainDays = data.forecast.forecastday.filter(day => day.day.daily_chance_of_rain > 50);
    const rainRisk = rainDays.length > 0 ? ' High chance of rain' : ' Low chance of rain';
    document.getElementById('rainRisk').textContent = rainRisk;
    
    // Recommend activity based on weather
    const condition = data.current.condition.text.toLowerCase();
    let activity = '';
    
    if (condition.includes('rain') || condition.includes('drizzle') || condition.includes('thunder')) {
        activity = ' Better to plan indoor activities today';
    } else if (condition.includes('sun') || condition.includes('clear')) {
        activity = ' Great weather for outdoor activities!';
    } else if (condition.includes('cloud')) {
        activity = ' Good for both indoor and outdoor activities';
    } else {
        activity = ' Check weather before planning activities';
    }
    
    document.getElementById('activity').textContent = activity;
}

// Search button event
document.getElementById('searchBtn').addEventListener('click', () => {
    const location = document.getElementById('locationInput').value;
    if (location) {
        getWeatherData(location);
    }
});

// Load default location on startup
window.addEventListener('load', () => {
    getWeatherData('Malaysia');
});

// Get weather-based activity recommendations
function getWeatherRecommendations(weatherData) {
    const condition = weatherData.condition.text.toLowerCase();
    const temp = weatherData.avgtemp_c;
    const rainChance = weatherData.daily_chance_of_rain;
    const humidity = weatherData.avghumidity;

    const recommendations = [];

    // Based on rain chance
    if (rainChance > 70) {
        recommendations.push({
            activity: "Indoor Movie Night",
            reason: "High chance of rain (" + rainChance + "%). Perfect time to stay indoors.",
            suitable: true,
            type: "indoor"
        });
        recommendations.push({
            activity: "Café Hopping",
            reason: "Great weather for visiting cafés and restaurants.",
            suitable: true,
            type: "indoor"
        });
        recommendations.push({
            activity: "Swimming / Water Park",
            reason: "Why not enjoy water activities during rainy weather?",
            suitable: false,
            type: "outdoor"
        });
    } else if (rainChance > 40) {
        recommendations.push({
            activity: "Shopping Mall",
            reason: "Possible showers coming. Indoor shopping is a safe option.",
            suitable: true,
            type: "indoor"
        });
        recommendations.push({
            activity: "Outdoor Running",
            reason: "Moderate rain risk - bring an umbrella!",
            suitable: false,
            type: "outdoor"
        });
    } else {
        recommendations.push({
            activity: "Outdoor Jogging",
            reason: "Perfect weather for outdoor activities!",
            suitable: true,
            type: "outdoor"
        });
        recommendations.push({
            activity: "Hiking",
            reason: "Ideal conditions for hiking and trekking.",
            suitable: true,
            type: "outdoor"
        });
    }

    // Based on temperature
    if (temp > 30) {
        recommendations.push({
            activity: "Swimming Pool",
            reason: "Very hot day (" + Math.round(temp) + "°C). Great time to cool off!",
            suitable: true,
            type: "outdoor"
        });
        recommendations.push({
            activity: "Ice Skating",
            reason: "Hot weather - indoor ice skating is refreshing!",
            suitable: true,
            type: "indoor"
        });
    } else if (temp < 15) {
        recommendations.push({
            activity: "Warm Beverage & Chill",
            reason: "Cold day (" + Math.round(temp) + "°C). Time for hot drinks and relaxation.",
            suitable: true,
            type: "indoor"
        });
        recommendations.push({
            activity: "Indoor Climbing",
            reason: "Cool weather - perfect for indoor sports.",
            suitable: true,
            type: "indoor"
        });
    } else {
        recommendations.push({
            activity: "Cycling",
            reason: "Perfect temperature (" + Math.round(temp) + "°C) for outdoor cycling.",
            suitable: true,
            type: "outdoor"
        });
    }

    // Based on condition text
    if (condition.includes('sunny') || condition.includes('clear')) {
        recommendations.push({
            activity: "Beach Day",
            reason: "Clear skies ahead! Perfect day at the beach.",
            suitable: true,
            type: "outdoor"
        });
    } else if (condition.includes('cloud')) {
        recommendations.push({
            activity: "Photography Walk",
            reason: "Overcast skies - great lighting for photography!",
            suitable: true,
            type: "outdoor"
        });
    }

    return recommendations;
}

// Display recommended activities based on today's weather
function displayRecommendedActivities(data) {
    const container = document.getElementById('recommendedActivities');
    if (!container) return;

    const recommendations = getWeatherRecommendations(data.forecast.forecastday[0].day);
    
    // Store recommendations globally for filtering
    currentRecommendations = recommendations;
    currentRecommendationFilter = 'all';
    
    // Get unique recommendations
    const uniqueRecommendations = [];
    const seen = new Set();
    for (let rec of recommendations) {
        if (!seen.has(rec.activity)) {
            uniqueRecommendations.push(rec);
            seen.add(rec.activity);
        }
    }

    renderRecommendations(uniqueRecommendations);
}

// Filter recommendations by type
window.filterRecommendations = function(type) {
    currentRecommendationFilter = type;
    
    // Update button styles
    document.querySelectorAll('.rec-filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    // Get unique recommendations
    const uniqueRecommendations = [];
    const seen = new Set();
    for (let rec of currentRecommendations) {
        if (!seen.has(rec.activity)) {
            uniqueRecommendations.push(rec);
            seen.add(rec.activity);
        }
    }
    
    // Filter by type
    let filteredRecs = uniqueRecommendations;
    if (type === 'indoor') {
        filteredRecs = uniqueRecommendations.filter(r => r.type === 'indoor');
    } else if (type === 'outdoor') {
        filteredRecs = uniqueRecommendations.filter(r => r.type === 'outdoor');
    }
    
    renderRecommendations(filteredRecs);
};

// Render recommendations to DOM
function renderRecommendations(recommendedList) {
    const container = document.getElementById('recommendedActivities');
    if (!container) return;

    container.innerHTML = '';
    
    if (recommendedList.length === 0) {
        container.innerHTML = '<div class="no-activities">No activities found for this filter</div>';
        return;
    }

    // Limit to 4 recommendations
    const displayRecs = recommendedList.slice(0, 4);

    const recommendedGrid = document.createElement('div');
    recommendedGrid.className = 'recommended-grid';
    
    displayRecs.forEach(rec => {
        const card = document.createElement('div');
        card.className = `recommendation-card ${rec.suitable ? 'suitable' : 'not-suitable'} rec-type-${rec.type}`;
        card.innerHTML = `
            <div class="recommendation-activity">${rec.activity}</div>
            <div class="recommendation-reason">${rec.reason}</div>
            ${rec.suitable ? '<div class="suitable-badge">✓ Recommended</div>' : '<div class="caution-badge">⚠ Check Weather</div>'}
        `;
        recommendedGrid.appendChild(card);
    });

    container.appendChild(recommendedGrid);
}

// Allow Enter key to search
document.getElementById('locationInput').addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        document.getElementById('searchBtn').click();
    }
});