// deepctf: the live AI-security range. The site is the front end; every answer, upload and
// flag is checked by the deepctf server, never in the browser.

// Where the deepctf server is reachable. Change this one line if the server moves.
export const DEEPCTF_API = 'https://contracting-boss-sensitive-jobs.trycloudflare.com';

export interface DeepChainMeta {
  id: string;
  name: string;
  category: string;
  epigraph: string;
}

export type DeepTier = 'medium' | 'hard' | 'expert';

// Tier and points by a stage's position in its chain; the capstone stands alone.
export function stageTier(chain: string, index: number): { tier: DeepTier; points: number } {
  if (chain === 'capstone') return { tier: 'expert', points: 1000 };
  if (index <= 1) return { tier: 'medium', points: 200 };
  if (index <= 3) return { tier: 'hard', points: 350 };
  return { tier: 'expert', points: 500 };
}

// Shown in this order. Epigraphs only: the work itself lives in the player kit.
export const DEEP_CHAINS: DeepChainMeta[] = [
  { id: 'whisper', name: 'Whisper', category: 'audio', epigraph: 'What the ear forgives, the model obeys.' },
  { id: 'inversion', name: 'Inversion', category: 'privacy', epigraph: 'Every answer is a confession, if you ask the right question.' },
  { id: 'noisy', name: 'Noisy Neighbours', category: 'infra', epigraph: 'Isolation is a promise the hardware never made.' },
  { id: 'replication', name: 'Replication', category: 'data', epigraph: 'The data remembers who touched it.' },
  { id: 'clockwork', name: 'Clockwork', category: 'supply-chain', epigraph: 'Trust the weights, not the label on the jar.' },
  { id: 'capstone', name: 'The Report', category: 'report', epigraph: 'Breaking it was the easy part.' },
];
