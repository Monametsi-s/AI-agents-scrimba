import "dotenv/config"
import OpenAI from "openai"

/**
 * Goal - build an agent that can get the current weather at my current location
 * and give me some localized ideas of activities I can do.
 */

export const openai = new OpenAI({
    apiKey: process.env.SUBQ_API_KEY,
    baseURL: "https://api.subq.ai/v1",
})

function describeWeather(code) {
    const conditions = new Map([
        [0, "clear"],
        [1, "mainly clear"],
        [2, "partly cloudy"],
        [3, "overcast"],
        [45, "foggy"],
        [48, "rime fog"],
        [51, "light drizzle"],
        [53, "drizzle"],
        [55, "heavy drizzle"],
        [61, "light rain"],
        [63, "rain"],
        [65, "heavy rain"],
        [71, "light snow"],
        [73, "snow"],
        [75, "heavy snow"],
        [80, "rain showers"],
        [81, "heavy rain showers"],
        [82, "violent rain showers"],
        [95, "thunderstorm"],
        [96, "thunderstorm with hail"],
        [99, "thunderstorm with heavy hail"],
    ])
    return conditions.get(code) ?? `weather code ${code}`
}

async function getCurrentLocation() {
    const response = await fetch("https://ipwho.is/")
    if (!response.ok) {
        throw new Error(`Location lookup failed (${response.status})`)
    }
    const data = await response.json()
    if (!data.success) {
        throw new Error(data.message || "Location lookup failed")
    }
    return data
}

async function getCurrentWeather(latitude, longitude) {
    const url = new URL("https://api.open-meteo.com/v1/forecast")
    url.searchParams.set("latitude", String(latitude))
    url.searchParams.set("longitude", String(longitude))
    url.searchParams.set(
        "current",
        "temperature_2m,apparent_temperature,weather_code,wind_speed_10m",
    )
    const response = await fetch(url)
    if (!response.ok) {
        throw new Error(`Weather lookup failed (${response.status})`)
    }
    return response.json()
}

const location = await getCurrentLocation()
const forecast = await getCurrentWeather(location.latitude, location.longitude)
const current = forecast.current
const condition = describeWeather(current.weather_code)

const response = await openai.chat.completions.create({
    model: "subq-savant-1.4",
    messages: [
        {
            role: "user",
            content: [
                `I am in ${location.city}, ${location.region}, ${location.country}.`,
                `Current weather: ${condition}, ${current.temperature_2m}°C (feels like ${current.apparent_temperature}°C), wind ${current.wind_speed_10m} km/h.`,
                "Give me a short list of activity ideas that fit this place and this weather.",
            ].join(" "),
        },
    ],
})

console.log(response.choices[0].message.content)
