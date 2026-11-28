import type {Episode} from './types';
import ep1_1 from '../data/episodes/1_1.json';

// Add each episode here once its narration has been generated (npm run tts -- <id>).
export const EPISODES: Episode[] = [ep1_1 as Episode];
