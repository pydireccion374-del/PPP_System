import {genkit} from 'genkit';
import {googleAI} from '@genkit-ai/googleai';
import {nextPlugin} from '@genkit-ai/next';
import {config} from 'dotenv';

config();

export const ai = genkit({
  plugins: [googleAI({apiKey: process.env.GEMINI_API_KEY}), nextPlugin()],
  model: 'googleai/gemini-1.5-flash',
});
