const BASE = import.meta.env.BASE_URL;

export type Category = 'game' | 'tool' | 'mtg';

export interface Project {
  id: string;
  title: string;
  badge: string;
  categories: Category[];
  tags: string[];
  desc: string;
  longDesc: string;
  tech: string[];
  github: string | null;
  demo: string | null;
  accent: string;
  /** Base path of the preview, served as `${preview}-800.webp` and `${preview}-lg.webp`. Without one, a styled title tile is shown. */
  preview?: string;
  /** Intrinsic size of the `-lg` file, used for srcset and to reserve space. */
  previewSize?: [number, number];
  /** Several pictures of the same size: base paths like `preview`, shown as a slideshow in this order. */
  previewSlides?: { src: string; alt: string }[];
  previewVideo?: string;
  previewPoster?: string;
  previewObjectPosition?: string;
  /** Zooms screenshots whose UI only fills a small part of the frame (origin is previewObjectPosition). */
  previewZoom?: number;
}

// Accents step evenly around the OKLCH hue wheel (same lightness), so the list reads as one colour run.
export const PROJECTS: Project[] = [
  {
    id: 'github',
    title: 'GitHub',
    badge: 'GIT',
    categories: ['tool'],
    tags: ['Open Source', 'Contributions'],
    desc: 'All of my public repositories, experiments, and open source contributions in one place.',
    longDesc: 'Browse the source code behind my projects, see what I am actively building, and explore older experiments. Every project I release publicly lives here. Pull requests always welcome.',
    tech: ['Git', 'GitHub Actions', 'Open Source'],
    github: 'https://github.com/MrVokerr',
    demo: null,
    accent: '#72d1fe',
    preview: `${BASE}previews/github`,
    previewSize: [1285, 626],
    previewObjectPosition: 'left top',
  },
  {
    id: 'mtg-keywords',
    title: 'MTG Keywords',
    badge: 'MTG',
    categories: ['tool', 'mtg'],
    tags: ['MTG', 'Reference', 'Searchable'],
    desc: 'A comprehensive, searchable index of every Magic: The Gathering keyword and mechanic.',
    longDesc: 'Built for players who need quick rulings lookups at the table. Every keyword from Alpha to the latest set, with oracle text and rulings notes. Hosted on Cloudflare Pages for near-instant global load times.',
    tech: ['React', 'Vite', 'Cloudflare Pages'],
    github: null,
    demo: 'https://keyword-webpage.pages.dev/',
    accent: '#35dedf',
    preview: `${BASE}previews/mtg-keywords`,
    previewSize: [1461, 1195],
    previewVideo: `${BASE}previews/mtg-keywords.mp4`,
    previewPoster: `${BASE}previews/mtg-keywords-poster.webp`,
    previewObjectPosition: '8% top',
  },
  {
    id: 'mtg-hype',
    title: 'MTG Hype',
    badge: 'MTG',
    categories: ['tool', 'mtg'],
    tags: ['MTG', 'Gallery', 'Set Browser'],
    desc: 'A gallery for browsing Magic: The Gathering sets, with search and filters.',
    longDesc: 'Step through Magic sets one at a time, search for specific cards, and filter the gallery down to what you are after. Works on desktop and phone.',
    tech: ['Cloudflare Pages'],
    github: null,
    demo: 'https://mtg-hype.pages.dev/',
    accent: '#6bdeaa',
    preview: `${BASE}previews/mtg-hype`,
    previewSize: [1600, 821],
    previewObjectPosition: '30% top',
  },
  {
    id: 'commander-quest',
    title: 'Commander Quest',
    badge: 'MTG',
    categories: ['game', 'mtg'],
    tags: ['MTG', 'Commander', 'EDH', 'Quiz'],
    desc: 'Answer a series of questions to discover the EDH commanders that match your playstyle.',
    longDesc: 'A personality quiz meets deckbuilding advisor. Answer questions about your preferred game plan, win conditions, and table politics. Commander Quest narrows down thousands of legendary creatures to the handful that truly fit how you play.',
    tech: ['React', 'TypeScript', 'Vite', 'Cloudflare Pages'],
    github: null,
    demo: 'https://mtg-c-quest.pages.dev/',
    accent: '#acd476',
    preview: `${BASE}previews/commander-quest`,
    previewSize: [1600, 804],
    previewObjectPosition: '50% 42%',
    previewZoom: 1.8,
  },
  {
    id: 'hearth-defenders',
    title: 'Hearth Defenders',
    badge: 'GAME',
    categories: ['game'],
    tags: ['Tower Defense', 'Action', 'Co-op', 'HD-2D'],
    desc: 'Winter wants your fire out. Build a maze, fill it with defenses, then get in there and fight.',
    longDesc: 'A hero, maze and tower defense game for the browser, inspired by Dungeon Defenders and Orcs Must Die. Pick a hero with towers of their own, hold the hearth against huge waves across HD-2D halls, and keep your gear between runs. Play alone or with up to three friends.',
    tech: ['JavaScript', 'Three.js', 'Cloudflare Workers'],
    github: null,
    demo: 'https://hearth-defenders.vkrlabs.workers.dev/hearth-defenders/',
    accent: '#e0c257',
    preview: `${BASE}previews/hearth-defenders-1`,
    previewSize: [1600, 900],
    previewSlides: [
      { src: `${BASE}previews/hearth-defenders-1`, alt: 'Four heroes and a dragon tower burning down an ice boss' },
      { src: `${BASE}previews/hearth-defenders-2`, alt: 'Hundreds of invaders flooding a hall with three fires under a giant dragon skull' },
      { src: `${BASE}previews/hearth-defenders-3`, alt: 'The heroes fighting two armored ice bosses in a ruined court' },
      { src: `${BASE}previews/hearth-defenders-4`, alt: 'Heroes and towers around the hearth, surrounded by a horde' },
      { src: `${BASE}previews/hearth-defenders-5`, alt: 'The four heroes standing in front of their fire' },
    ],
    previewObjectPosition: '50% 50%',
  },
  {
    id: 'infinity-v',
    title: 'InfinityV',
    badge: 'GAME',
    categories: ['game'],
    tags: ['Incremental', 'RPG', 'Roguelite', 'Browser Game'],
    desc: 'A browser-based incremental RPG where you fight through scaling dungeons, die, and grow stronger each run.',
    longDesc: 'InfinityV is an incremental roguelite RPG built for the browser. Descend into procedurally scaling dungeons, battle increasingly dangerous enemies, and die, but every death makes you permanently stronger. Unlock new abilities, gear, and passive upgrades across runs until nothing can stop you.',
    tech: ['React 19', 'TypeScript', 'Vite', 'Vercel'],
    github: null,
    demo: 'https://infinity-v.vercel.app',
    accent: '#fdb171',
    preview: `${BASE}previews/infinity-v`,
    previewSize: [1600, 804],
    previewObjectPosition: '39% top',
  },
  {
    id: 'ms-v83-sim',
    title: 'MapleStory Sim',
    badge: 'MS',
    categories: ['tool', 'game'],
    tags: ['MapleStory', 'v83', 'Simulator', 'Scrolling'],
    desc: 'A pre-Big Bang MapleStory v83 scrolling simulator with paperdoll, live DPS, and a boss matrix.',
    longDesc: 'A scrolling sandbox meets combat calculator. Enchant gear at 1:1 pre-Big Bang rates, dress the paperdoll, then check live DPS against the boss matrix. Built for v83 players who want to know if a scroll path actually clears before they spend the mesos.',
    tech: ['Vanilla JS', 'HTML/CSS', 'Cloudflare Workers'],
    github: null,
    demo: 'https://ms-v83-sim.vkrlabs.workers.dev/',
    accent: '#ffaba2',
    preview: `${BASE}previews/ms-v83-sim`,
    previewSize: [1600, 804],
    previewObjectPosition: '18% top',
  },
];

export const FILTERS: { id: 'all' | Category; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'game', label: 'Games' },
  { id: 'tool', label: 'Tools' },
  { id: 'mtg', label: 'MTG' },
];

export function projectUrl(p: Project): string | null {
  return p.demo ?? p.github;
}
