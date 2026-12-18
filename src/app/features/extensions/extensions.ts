import { Component, signal } from '@angular/core';

type InstallTab = 'ovsx' | 'manual';
type IconKey = 'orbit' | 'layers' | 'bolt' | 'plus' | 'grid' | 'clock' | 'xmark' | 'tagx';

const ICONS: Record<IconKey, string> = {
  orbit: '<circle cx="12" cy="12" r="8"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  layers:
    '<path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/>',
  bolt: '<path d="M13 2L3 14h9l-1 8 10-12h-9l1-8z"/>',
  plus: '<path d="M12 2v20M2 12h20"/>',
  grid: '<rect x="2" y="2" width="20" height="20" rx="2"/><path d="M8 2v20M16 2v20M2 8h20M2 16h20"/>',
  clock: '<circle cx="12" cy="12" r="8"/><path d="M12 8v4l2 2"/>',
  xmark: '<path d="M4 4l16 16M20 4L4 20"/>',
  tagx: '<path d="M4 4l7 7M20 4l-7 7M4 20l7-7M20 20l-7-7"/>',
};

interface StyleCard {
  icon: IconKey;
  title: string;
  desc: string;
  themes: { name: string; accent: string }[];
  delay: number;
  wide?: boolean;
}

const STYLE_CARDS: StyleCard[] = [
  {
    icon: 'orbit',
    title: 'Calm',
    desc: 'Deep focus, minimal distraction',
    delay: 0,
    themes: [
      { name: 'Nebula Whisper', accent: '#ff7eb3' },
      { name: 'Cosmic Stillness', accent: '#7c8cfd' },
      { name: 'Brahma Creator', accent: '#d4a853' },
      { name: 'Void Meditation', accent: '#a855f7' },
      { name: 'Pulsar Beacon', accent: '#34d399' },
      { name: 'Aurora Stillness', accent: '#8ec4d4' },
      { name: 'Dusk Harbor', accent: '#b873f7' },
    ],
  },
  {
    icon: 'layers',
    title: 'Gaming',
    desc: 'High contrast, competitive edge',
    delay: 100,
    themes: [
      { name: 'Cyber Reaper', accent: '#ff7eb3' },
      { name: 'Deep Space Pulse', accent: '#7c8cfd' },
      { name: 'Solar Flare', accent: '#d4a853' },
      { name: 'Void Walker', accent: '#a855f7' },
      { name: 'Neon Ronin', accent: '#34d399' },
      { name: 'Cyberpunk Drift', accent: '#00ffff' },
      { name: 'Crimson Syndicate', accent: '#ff4757' },
    ],
  },
  {
    icon: 'bolt',
    title: 'Neon',
    desc: 'Electric energy, vibrant glow',
    delay: 200,
    themes: [
      { name: 'Electric Kundalini', accent: '#ff00ff' },
      { name: 'Quantum Twilight', accent: '#00ffff' },
      { name: 'Supernova Remnant', accent: '#ffff00' },
      { name: 'Astral Projection', accent: '#ff00ff' },
      { name: 'Tokyo Aftermath', accent: '#00ff00' },
      { name: 'Ultraviolet Static', accent: '#a855f7' },
      { name: 'Laser Garden', accent: '#34d399' },
    ],
  },
  {
    icon: 'plus',
    title: 'Classic',
    desc: 'Timeless elegance, refined balance',
    delay: 300,
    themes: [
      { name: 'Chandra Reflection', accent: '#ff9ecd' },
      { name: 'Meridian Line', accent: '#8ba4ff' },
      { name: 'Celestial Archive', accent: '#e0b86a' },
      { name: 'Galactic Horizon', accent: '#b873f7' },
      { name: 'Observatory', accent: '#4ade80' },
      { name: 'Patina Ledger', accent: '#d4a853' },
      { name: 'Rosewood Court', accent: '#e8779e' },
    ],
  },
  {
    icon: 'orbit',
    title: 'Vintage',
    desc: 'Warm nostalgia, aged parchment',
    delay: 400,
    themes: [
      { name: 'Dusty Tome', accent: '#e0b86a' },
      { name: 'Forgotten Altar', accent: '#8ec4d4' },
      { name: 'Ancient Codex', accent: '#d4a853' },
      { name: 'Eclipse Shadow', accent: '#a855f7' },
      { name: 'Oort Cloud', accent: '#7cb87c' },
      { name: 'Ember Hour', accent: '#ff9500' },
      { name: 'Gaslight Archive', accent: '#8ec4d4' },
    ],
  },
  {
    icon: 'plus',
    title: 'Pastel',
    desc: 'Soft, low-saturation darks — Catppuccin-inspired calm',
    delay: 450,
    themes: [
      { name: 'Mocha Dream', accent: '#cba6f7' },
      { name: 'Lavender Haze', accent: '#a6d189' },
    ],
  },
  {
    icon: 'orbit',
    title: '☀️ Cosmic Light Theme — separate extension',
    desc: 'Clean, eye-friendly light themes for focused reading — ships as its own pack',
    delay: 500,
    wide: true,
    themes: [
      { name: 'Horizon Light', accent: '#4a90d9' },
      { name: 'Grove Light', accent: '#4caf84' },
      { name: 'Aurora Light', accent: '#d4a853' },
      { name: 'Blossom Light', accent: '#e8779e' },
      { name: 'Stardust Light', accent: '#a855f7' },
    ],
  },
];

interface AuraFeature {
  icon: IconKey;
  title: string;
  desc: string;
}

const TAG_FEATURES: AuraFeature[] = [
  {
    icon: 'tagx',
    title: '6-Level Nested Colors',
    desc: 'Each nesting depth gets distinct cosmic hue',
  },
  {
    icon: 'clock',
    title: 'Active Tag Glow',
    desc: 'Glow effect on tag pair where cursor is placed',
  },
  {
    icon: 'xmark',
    title: 'Tag Guide Lines',
    desc: 'Subtle vertical lines connecting matching tags',
  },
  {
    icon: 'grid',
    title: '7 Semantic Categories',
    desc: 'Structural, Semantic, Form, Media, List, Table, Link',
  },
];

const AURA_FEATURES: AuraFeature[] = [
  {
    icon: 'grid',
    title: 'Bracket Pair Colorization',
    desc: '6-level nested bracket glow + active bracket + guide lines',
  },
  {
    icon: 'xmark',
    title: 'HTML Tag Colorization',
    desc: 'Nested tag colors, category-aware hues, tag guides & active backgrounds',
  },
  {
    icon: 'clock',
    title: 'Error Glow System',
    desc: 'Multi-layer glowing error underlines, borders & diagnostics glow',
  },
  {
    icon: 'grid',
    title: 'Unsaved Indicators',
    desc: 'Tab, Explorer, StatusBar & Minimap glow — pulsating modified icon',
  },
  {
    icon: 'clock',
    title: 'Icon State System',
    desc: 'Activity bar, breadcrumbs, Git states, terminal status — every icon colored',
  },
  {
    icon: 'plus',
    title: 'Category-Aware Tags',
    desc: 'Structural, semantic, form, media, list, table, link — 7 distinct palettes',
  },
];

const OVSX_COMMAND = 'npx ovsx install AfterDLifex/cosmic-themes-pack';
const MANUAL_COPY =
  'git clone https://github.com/AfterDLifex/cosmic-dark-themes.git && cd cosmic-dark-themes';

@Component({
  selector: 'app-extensions',
  templateUrl: './extensions.html',
})
export class ExtensionsComponent {
  protected readonly styleCards = STYLE_CARDS;
  protected readonly tagFeatures = TAG_FEATURES;
  protected readonly auraFeatures = AURA_FEATURES;
  protected readonly icons = ICONS;
  protected readonly ovsxCommand = OVSX_COMMAND;
  protected readonly manualCopy = MANUAL_COPY;

  protected readonly activeTab = signal<InstallTab>('ovsx');
  protected readonly copiedKey = signal<string | null>(null);

  selectTab(tab: InstallTab): void {
    this.activeTab.set(tab);
  }

  async copy(text: string, key: string): Promise<void> {
    try {
      await navigator.clipboard.writeText(text);
      this.copiedKey.set(key);
      setTimeout(() => {
        if (this.copiedKey() === key) this.copiedKey.set(null);
      }, 2000);
    } catch (err) {
      console.error('Copy failed:', err);
    }
  }
}
