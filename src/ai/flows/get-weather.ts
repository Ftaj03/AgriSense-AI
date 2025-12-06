'use server';

/**
 * @fileOverview A flow to get the current weather for a location.
 *
 * - getWeather - A function that fetches the weather.
 * - GetWeatherInput - The input type for the getWeather function.
 * - GetWeatherOutput - The return type for the getWeather function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const GetWeatherInputSchema = z.object({
  location: z.string().describe('The location to get the weather for.'),
});
export type GetWeatherInput = z.infer<typeof GetWeatherInputSchema>;

const GetWeatherOutputSchema = z.object({
    temperature: z.number().describe('The current temperature in Celsius.'),
    condition: z.string().describe('A brief description of the weather condition (e.g., "Sunny", "Cloudy").'),
    humidity: z.number().describe('The current humidity percentage (0-100).'),
    windSpeed: z.number().describe('The current wind speed in km/h.'),
    rainfallChance: z.number().describe('The chance of rainfall as a percentage (0-100).'),
});
export type GetWeatherOutput = z.infer<typeof GetWeatherOutputSchema>;

// Mock weather data for demonstration
const mockWeatherData: { [key: string]: GetWeatherOutput } = {
  'faisalabad, pakistan': {
    temperature: 34,
    condition: 'Sunny',
    humidity: 48,
    windSpeed: 12,
    rainfallChance: 5,
  },
  'lahore, pakistan': {
    temperature: 36,
    condition: 'Hazy',
    humidity: 45,
    windSpeed: 15,
    rainfallChance: 10,
  },
  'multan, pakistan': {
    temperature: 38,
    condition: 'Clear',
    humidity: 40,
    windSpeed: 18,
    rainfallChance: 2,
  },
   'default': {
    temperature: 32,
    condition: 'Partly Cloudy',
    humidity: 55,
    windSpeed: 10,
    rainfallChance: 15,
  },
};

const getCurrentWeather = ai.defineTool(
  {
    name: 'getCurrentWeather',
    description: 'Returns the current weather for a given location.',
    inputSchema: GetWeatherInputSchema,
    outputSchema: GetWeatherOutputSchema,
  },
  async (input) => {
    const locationKey = input.location.toLowerCase();
    return mockWeatherData[locationKey] || mockWeatherData['default'];
  }
);


export async function getWeather(input: GetWeatherInput): Promise<GetWeatherOutput> {
  return getWeatherFlow(input);
}

const prompt = ai.definePrompt({
  name: 'getWeatherPrompt',
  input: { schema: GetWeatherInputSchema },
  output: { schema: GetWeatherOutputSchema },
  tools: [getCurrentWeather],
  prompt: `Use the getCurrentWeather tool to get the weather for the user's location. Do not make up any data.`,
});

const getWeatherFlow = ai.defineFlow(
  {
    name: 'getWeatherFlow',
    inputSchema: GetWeatherInputSchema,
    outputSchema: GetWeatherOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
