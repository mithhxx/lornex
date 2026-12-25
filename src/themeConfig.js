export const THEME_PRESETS = [
  {
    id: 'dark-neon',
    name: 'Dark Neon',
    primaryColor: '#22d3ee',
    secondaryColor: '#a855f7',
    backgroundColor: '#02040a',
    surfaceColor: '#080d1a',
    borderColor: '#1e293b',
    textColor: '#f8fafc',
    mutedColor: '#94a3b8',
    buttonColor: '#22d3ee',
    borderRadius: '12px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'midnight-blue',
    name: 'Midnight Blue',
    primaryColor: '#60a5fa',
    secondaryColor: '#818cf8',
    backgroundColor: '#071225',
    surfaceColor: '#0d1b33',
    borderColor: '#263b5c',
    textColor: '#eff6ff',
    mutedColor: '#a5b4cc',
    buttonColor: '#3b82f6',
    borderRadius: '14px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'obsidian-gold',
    name: 'Obsidian Gold',
    primaryColor: '#f5c451',
    secondaryColor: '#d18b32',
    backgroundColor: '#100d08',
    surfaceColor: '#1b160d',
    borderColor: '#493b20',
    textColor: '#fff9e8',
    mutedColor: '#c2b89f',
    buttonColor: '#eab746',
    borderRadius: '10px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'emerald-tech',
    name: 'Emerald Tech',
    primaryColor: '#34d399',
    secondaryColor: '#14b8a6',
    backgroundColor: '#04110e',
    surfaceColor: '#0a1c18',
    borderColor: '#1d443b',
    textColor: '#ecfdf5',
    mutedColor: '#9bbdb2',
    buttonColor: '#10b981',
    borderRadius: '14px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'cyber-purple',
    name: 'Cyber Purple',
    primaryColor: '#c084fc',
    secondaryColor: '#f472b6',
    backgroundColor: '#100719',
    surfaceColor: '#1a1026',
    borderColor: '#492b5f',
    textColor: '#faf5ff',
    mutedColor: '#c3afd4',
    buttonColor: '#a855f7',
    borderRadius: '16px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'clean-light',
    name: 'Clean Light',
    primaryColor: '#2563eb',
    secondaryColor: '#7c3aed',
    backgroundColor: '#f3f6fb',
    surfaceColor: '#ffffff',
    borderColor: '#d7dfeb',
    textColor: '#172033',
    mutedColor: '#526079',
    buttonColor: '#2563eb',
    borderRadius: '14px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'sunset-coral',
    name: 'Sunset Coral',
    primaryColor: '#fb7185',
    secondaryColor: '#fb923c',
    backgroundColor: '#180b10',
    surfaceColor: '#251117',
    borderColor: '#59303a',
    textColor: '#fff1f2',
    mutedColor: '#d2a8b0',
    buttonColor: '#f97360',
    borderRadius: '16px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'slate-minimal',
    name: 'Slate Minimal',
    primaryColor: '#cbd5e1',
    secondaryColor: '#94a3b8',
    backgroundColor: '#111827',
    surfaceColor: '#1f2937',
    borderColor: '#374151',
    textColor: '#f3f4f6',
    mutedColor: '#9ca3af',
    buttonColor: '#94a3b8',
    borderRadius: '8px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
  {
    id: 'arctic-frost',
    name: 'Arctic Frost',
    primaryColor: '#67e8f9',
    secondaryColor: '#93c5fd',
    backgroundColor: '#07141b',
    surfaceColor: '#0d202a',
    borderColor: '#244653',
    textColor: '#f0fdff',
    mutedColor: '#a8c8d0',
    buttonColor: '#38bdf8',
    borderRadius: '18px',
    fontFamily: 'Inter, system-ui, sans-serif',
  },
];

export const DEFAULT_THEME = THEME_PRESETS[0];

export const DEFAULT_CONFIG = {
  showCoupons: true,
  homepageSections: [
    { id: 'hero', name: 'Hero Banner', enabled: true },
    { id: 'deals', name: 'Flash Deals', enabled: true },
    { id: 'categories', name: 'Shop by Category', enabled: true },
    { id: 'coupons', name: 'Coupon Offers', enabled: true },
    { id: 'products', name: 'Product Catalog', enabled: true },
  ],
  shipping: {
    standardCharge: 99,
    freeShippingThreshold: 1999,
    codAdvancePercent: 20,
    serviceablePincodes: '',
  },
  taxRate: 18,
  theme: DEFAULT_THEME,
};

export function applyStoreTheme(theme = DEFAULT_THEME, { persist = true } = {}) {
  if (typeof document === 'undefined') return;

  const root = document.documentElement;
  const values = {
    '--lornex-primary': theme.primaryColor,
    '--lornex-secondary': theme.secondaryColor,
    '--lornex-bg': theme.backgroundColor || theme.bgColor,
    '--lornex-surface': theme.surfaceColor,
    '--lornex-border': theme.borderColor,
    '--lornex-text': theme.textColor,
    '--lornex-muted': theme.mutedColor,
    '--lornex-btn': theme.buttonColor,
    '--lornex-radius': theme.borderRadius,
    '--bg-obsidian': theme.backgroundColor || theme.bgColor,
    '--bg-card': theme.surfaceColor,
    '--neon-cyan': theme.primaryColor,
    '--neon-purple': theme.secondaryColor,
    '--color-cyan-300': theme.primaryColor,
    '--color-cyan-400': theme.primaryColor,
    '--color-cyan-500': theme.primaryColor,
    '--color-cyan-600': theme.primaryColor,
    '--color-purple-400': theme.secondaryColor,
    '--color-purple-500': theme.secondaryColor,
    '--color-purple-600': theme.secondaryColor,
    '--color-blue-500': theme.buttonColor,
    '--color-slate-900': theme.surfaceColor,
    '--color-slate-800': theme.borderColor,
    '--color-slate-700': theme.borderColor,
    '--color-slate-300': theme.id === 'clean-light' ? '#475569' : '#cbd5e1',
    '--color-slate-200': theme.id === 'clean-light' ? '#334155' : '#e2e8f0',
    '--color-slate-400': theme.mutedColor,
    '--color-white': theme.textColor,
  };

  Object.entries(values).forEach(([property, value]) => {
    if (typeof value === 'string' && value.trim()) {
      root.style.setProperty(property, value);
    }
  });
  if (typeof theme.fontFamily === 'string' && theme.fontFamily.trim()) {
    root.style.fontFamily = theme.fontFamily;
  }
  root.style.setProperty('color-scheme', theme.id === 'clean-light' ? 'light' : 'dark');
  root.dataset.lornexTheme = theme.id || 'custom';

  if (persist) {
    try {
      window.localStorage.setItem('lornex_site_theme', JSON.stringify(theme));
    } catch {
      // The active theme still applies when browser storage is unavailable.
    }
  }
}
