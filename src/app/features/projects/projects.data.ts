/**
 * GitHub repository catalog for the portfolio.
 * Private source repos are paired with their public release mirrors
 * where one exists (source code stays private, binaries stay public).
 */

export interface RepoItem {
  /** GitHub repo slug under AfterDLifex */
  repo: string;
  /** Optional display label override */
  label?: string;
  description: string;
  language?: string;
  langColor?: string;
  isPrivate: boolean;
  /** Last push date (YYYY-MM-DD) */
  updated: string;
  /** Public URL — only set when visitors can actually open it */
  url?: string;
  /** Shared id linking a private source repo to its public release repo */
  pairId?: string;
  pairRole?: 'source' | 'release';
  /** Ecosystem grouping for the flat repo grid */
  group: 'app' | 'ecosystem' | 'tool' | 'infra';
}

export const REPO_BASE = 'https://github.com/AfterDLifex';

export const repoUrl = (repo: string): string => `${REPO_BASE}/${repo}`;

export const REPO_GROUPS: { id: RepoItem['group']; title: string; tag: string }[] = [
  { id: 'app', title: 'Applications', tag: 'Desktop & mobile apps' },
  { id: 'ecosystem', title: 'Cosmic Themes Ecosystem', tag: 'VS Code extensions' },
  { id: 'tool', title: 'Tools & Experiments', tag: 'Utilities and web toys' },
  { id: 'infra', title: 'Infrastructure', tag: 'Private tooling' },
];

/** Private source ↔ public release pairs */
export const PAIRED_REPOS: RepoItem[] = [
  {
    repo: 'ToDo-Tracker',
    label: 'ToDo Tracker',
    description:
      'Task tracker with a Rust watchdog sidecar — hang detection, crash recovery and native OS dialogs.',
    language: 'TypeScript',
    langColor: '#3178c6',
    isPrivate: true,
    updated: '2026-01-18',
    pairId: 'todo-tracker',
    pairRole: 'source',
    group: 'app',
  },
  {
    repo: 'Todo-Tracker-Releases',
    label: 'ToDo Tracker Releases',
    description: 'Public binaries and installers for ToDo Tracker.',
    isPrivate: false,
    updated: '2026-01-18',
    url: repoUrl('Todo-Tracker-Releases'),
    pairId: 'todo-tracker',
    pairRole: 'release',
    group: 'app',
  },
  {
    repo: 'DevHUD',
    description: 'Your development context, always within reach — a developer HUD desktop app.',
    language: 'TypeScript',
    langColor: '#3178c6',
    isPrivate: true,
    updated: '2026-12-09',
    pairId: 'devhud',
    pairRole: 'source',
    group: 'app',
  },
  {
    repo: 'DevHUD-Releases',
    label: 'DevHUD Releases',
    description: 'Public builds and release artifacts for DevHUD.',
    isPrivate: false,
    updated: '2026-12-09',
    url: repoUrl('DevHUD-Releases'),
    pairId: 'devhud',
    pairRole: 'release',
    group: 'app',
  },
  {
    repo: 'afterBoxV2',
    label: 'AfterBox v2',
    description:
      'Desktop workspace manager — native Webview API, race-safe lifecycle, multi-tenant architecture.',
    language: 'TypeScript',
    langColor: '#3178c6',
    isPrivate: true,
    updated: '2026-05-22',
    pairId: 'afterbox',
    pairRole: 'source',
    group: 'app',
  },
  {
    repo: 'afterBoxV2_release',
    label: 'AfterBox v2 Releases',
    description: 'Public installers and release builds for AfterBox v2.',
    isPrivate: false,
    updated: '2026-05-22',
    url: repoUrl('afterBoxV2_release'),
    pairId: 'afterbox',
    pairRole: 'release',
    group: 'app',
  },
];

/** Standalone repos shown in the flat grid */
export const STANDALONE_REPOS: RepoItem[] = [
  {
    repo: 'AfterBox',
    label: 'AfterBox v1',
    description: 'First-generation desktop workspace manager (superseded by AfterBox v2).',
    language: 'TypeScript',
    langColor: '#3178c6',
    isPrivate: true,
    updated: '2026-01-27',
    group: 'app',
  },
  {
    repo: 'Zen-Portfolio',
    label: 'Zen Portfolio',
    description: 'Futuristic calm portfolio app — particle backgrounds, glassmorphism UI, SQLite backend.',
    language: 'TypeScript',
    langColor: '#3178c6',
    isPrivate: true,
    updated: '2026-05-12',
    group: 'app',
  },
  {
    repo: 'android-novel-reader',
    label: 'Android Novel Reader',
    description: 'Mobile novel reading app — companion to the public novel library.',
    language: 'HTML',
    langColor: '#e34c26',
    isPrivate: true,
    updated: '2026-06-24',
    group: 'app',
  },
  {
    repo: 'novel_library',
    label: 'Novel Library',
    description: 'Public web novel library — live on GitHub Pages.',
    language: 'TypeScript',
    langColor: '#3178c6',
    isPrivate: false,
    updated: '2026-09-07',
    url: 'https://afterdlifex.github.io/novel_library/',
    group: 'app',
  },
  {
    repo: 'funnyProposal',
    label: 'Funny Proposal',
    description: 'A playful proposal page — live on GitHub Pages.',
    language: 'HTML',
    langColor: '#e34c26',
    isPrivate: false,
    updated: '2026-05-27',
    url: 'https://afterdlifex.github.io/funnyProposal/',
    group: 'app',
  },
  {
    repo: 'cosmic-dark-themes',
    label: 'Cosmic Dark Themes',
    description: '25 dark VS Code themes — source for the Cosmic Themes Pack on Open VSX.',
    language: 'JavaScript',
    langColor: '#f1e05a',
    isPrivate: true,
    updated: '2026-11-25',
    url: 'https://open-vsx.org/extension/AfterDLifex/cosmic-themes-pack',
    group: 'ecosystem',
  },
  {
    repo: 'cosmic-light-theme',
    label: 'Cosmic Light Theme',
    description: 'Light theme variant powering the Light Classic styles in the themes pack.',
    language: 'JavaScript',
    langColor: '#f1e05a',
    isPrivate: true,
    updated: '2026-11-25',
    group: 'ecosystem',
  },
  {
    repo: 'cosmic-icons',
    label: 'Cosmic Icons',
    description: 'Custom icon set used across the Cosmic Themes Pack.',
    language: 'JavaScript',
    langColor: '#f1e05a',
    isPrivate: true,
    updated: '2026-11-30',
    group: 'ecosystem',
  },
  {
    repo: 'cosmic-themes-pac',
    label: 'Cosmic Themes Pack',
    description: 'Packaging and release pipeline for the Cosmic Themes Pack extension.',
    language: 'Python',
    langColor: '#3572a5',
    isPrivate: true,
    updated: '2026-06-16',
    group: 'ecosystem',
  },
  {
    repo: 'photo-sweep',
    label: 'Photo Sweep',
    description: 'Photo organization web experiment.',
    language: 'CSS',
    langColor: '#563d7c',
    isPrivate: false,
    updated: '2026-11-10',
    url: repoUrl('photo-sweep'),
    group: 'tool',
  },
  {
    repo: 'Directory_analysis',
    label: 'Directory Analysis',
    description: 'Filesystem directory analysis utility.',
    language: 'Python',
    langColor: '#3572a5',
    isPrivate: false,
    updated: '2026-10-12',
    url: repoUrl('Directory_analysis'),
    group: 'tool',
  },
  {
    repo: 'DecryptionToExelSheet',
    label: 'Decryption to Excel',
    description: 'Decrypts data into Excel sheets — C# desktop utility.',
    language: 'C#',
    langColor: '#178600',
    isPrivate: false,
    updated: '2026-03-11',
    url: repoUrl('DecryptionToExelSheet'),
    group: 'tool',
  },
  {
    repo: 'devhud-signing-keys',
    label: 'DevHUD Signing Keys',
    description: 'Code-signing assets for DevHUD release builds.',
    isPrivate: true,
    updated: '2026-12-02',
    group: 'infra',
  },
];

/** Pair a private source repo with its public release repo, preserving order */
export function pairPartners(item: RepoItem): RepoItem[] {
  if (!item.pairId) return [];
  return [...PAIRED_REPOS.filter((r) => r.pairId === item.pairId && r !== item)];
}

export function reposByGroup(group: RepoItem['group']): RepoItem[] {
  return STANDALONE_REPOS.filter((r) => r.group === group);
}

export function formatUpdated(date: string): string {
  return new Date(date + 'T00:00:00').toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
}
