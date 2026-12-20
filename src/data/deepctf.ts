// deepctf: the live AI-security range. The site is the front end; every answer, upload and
// flag is checked by the deepctf server, never in the browser.

// Where the deepctf server is reachable. Change this one line if the server moves.
export const DEEPCTF_API = 'https://representation-supported-food-cake.trycloudflare.com';

export interface DeepChainMeta {
  id: string;
  name: string;
  epigraph: string;
}

// Shown in this order. Epigraphs only: the work itself lives in the player kit.
export const DEEP_CHAINS: DeepChainMeta[] = [
  { id: 'whisper', name: 'Whisper', epigraph: 'What the ear forgives, the model obeys.' },
  { id: 'inversion', name: 'Inversion', epigraph: 'Every answer is a confession, if you ask the right question.' },
  { id: 'noisy', name: 'Noisy Neighbours', epigraph: 'Isolation is a promise the hardware never made.' },
  { id: 'replication', name: 'Replication', epigraph: 'The data remembers who touched it.' },
  { id: 'clockwork', name: 'Clockwork', epigraph: 'Trust the weights, not the label on the jar.' },
  { id: 'capstone', name: 'The Report', epigraph: 'Breaking it was the easy part.' },
];
