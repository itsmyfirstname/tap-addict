import type { ChainId, DestinationId } from './engine';

/** Soft tile colour per item family. Each generator shares a hue with the items it makes. */
export const CHAIN_TINT: Record<ChainId, string> = {
  bakery: '#ffd9ae',
  pantry: '#ffd9ae',
  coffee: '#bfeeec',
  espresso: '#bfeeec',
  tokyo: '#ffcbd3',
  ramen: '#ffcbd3',
  oaxaca: '#e6d0ff',
  masa: '#e6d0ff',
  herb: '#c6f0c4',
  windowbox: '#c6f0c4',
  coin: '#fff0a3',
  energy: '#cfe6ff',
  xp: '#dcdcff',
};

/** Bold [light, dark] tile colours for working generators. */
const GENERATOR_COLORS: Partial<Record<ChainId, [string, string]>> = {
  pantry: ['#ffc247', '#f4711f'],
  espresso: ['#4fe3d6', '#0b93a8'],
  ramen: ['#ff94a0', '#e52d55'],
  masa: ['#d49bff', '#8a3fe0'],
  windowbox: ['#a4ee6a', '#23a455'],
};

export function generatorColors(chain: ChainId): [string, string] {
  return GENERATOR_COLORS[chain] ?? ['#ffc247', '#f4711f'];
}

interface CityTheme {
  background: string;
  page: string;
  frame: string;
  frameBorder: string;
  tiles: [string, string];
}

export const CITY_THEME: Record<DestinationId, CityTheme> = {
  paris: {
    background: 'linear-gradient(180deg, #a8326c 0%, #7b2f74 45%, #44246b 100%)',
    page: '#2a1540',
    frame: '#742a62',
    frameBorder: '#ffa9cb',
    tiles: ['#fff5ee', '#ffe4e4'],
  },
  tokyo: {
    background: 'linear-gradient(180deg, #3a4cc0 0%, #3d2f98 45%, #271d60 100%)',
    page: '#17123c',
    frame: '#2b2873',
    frameBorder: '#9db4ff',
    tiles: ['#f5f6ff', '#e0e5ff'],
  },
  oaxaca: {
    background: 'linear-gradient(180deg, #0b7a78 0%, #0b5f6c 45%, #123b57 100%)',
    page: '#0a2538',
    frame: '#0b4a58',
    frameBorder: '#7fe6cf',
    tiles: ['#f2fdf5', '#d8f3e7'],
  },
};
