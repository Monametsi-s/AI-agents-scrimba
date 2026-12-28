import "dotenv/config"
import OpenAI from "openai"
import { getCurrentWeather, getLocation } from "./tools.js"
/**
 * Goal - build an agent that can get the current weather at my current location
 * and give me some localized ideas of activities I can do.
 */

export const openai = new OpenAI({
    apiKey: process.env.SUBQ_API_KEY,
    baseURL: "https://api.subq.ai/v1",
})


/**
 * Goal - build an agent that can answer any questions that might require knowledge about my current location and the current weather at my location.
 */


const location = await getLocation()
const weather = await getCurrentWeather()

const response = await openai.chat.completions.create({
    model: "subq-snap-latest",
    messages: [
        {
            role: "user",
            content:`Give me a short list OF 5 words or very short phrases of activity ideas that fit this location: ${location} and this weather: ${weather}.`,
        },
    ],
})

console.log(response.choices[0].message.content)