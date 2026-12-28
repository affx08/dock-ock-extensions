.pragma library
// Weather codes from the World Meteorological Organization, as Open-Meteo sends them.
const kinds = [
    [[0], "Clear", "weather-clear"], [[1, 2], "Partly cloudy", "weather-few-clouds"], [[3], "Overcast", "weather-overcast"],
    [[45, 48], "Fog", "weather-fog"], [[51, 53, 55, 56, 57], "Drizzle", "weather-showers-scattered"], [[61, 63, 65, 66, 67, 80, 81, 82], "Rain", "weather-showers"],
    [[71, 73, 75, 77, 85, 86], "Snow", "weather-snow"], [[95, 96, 99], "Thunderstorm", "weather-storm"]
];
function kind(code) { return kinds.find(k => k[0].includes(code)) || [[], "Unknown", "weather-none-available"] }
function words(code) { return kind(code)[1] }
function icon(code, day) {
    const name = kind(code)[2];
    return !day && (name === "weather-clear" || name === "weather-few-clouds") ? name + "-night" : name;
}
function degrees(v) { return Math.round(v) + "°" }
function placeUrl(place) { return "https://geocoding-api.open-meteo.com/v1/search?count=1&name=" + encodeURIComponent(place) }
function forecastUrl(at, unit) {
    return "https://api.open-meteo.com/v1/forecast?latitude=" + at.latitude + "&longitude=" + at.longitude
         + "&current=temperature_2m,apparent_temperature,weather_code,is_day,wind_speed_10m,relative_humidity_2m"
         + "&daily=weather_code,temperature_2m_max,temperature_2m_min&forecast_days=6&timezone=auto&temperature_unit=" + unit;
}
