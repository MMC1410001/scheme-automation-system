export const CATEGORY_OPTIONS = [
  'Luxury Emulsions',
  'Premium Emulsions',
  'Economy Emulsions',
  'Designer Finish',
  'Exterior Textures',
  'Enamels',
  'Enamel Undercoats',
  'Luxury Undercoats',
  'Premium Undercoats',
  'Economy Undercoats',
  'Distempers',
  'Allwood Thinners',
  'Allwood Luxury Range',
  'Allwood Economy and Premium Range',
  'AllDry Waterproofing',
  'Allwood Italian PU',
  'Allwood Indian PU Range',
  'Allwood Indian PU Color Range',
  'Wallpaper Catalogue',
  'Tools',
] as const;

export type Category = typeof CATEGORY_OPTIONS[number];

export const CATEGORY_PRODUCTS: Record<string, string[]> = {
  'Luxury Emulsions': [
    'One Pure Legend - Interior Matt',
    'One Pure Legend - Interior Silk',
    'One Explore WeatherGuard',
    'One Explore WeatherGuard Sheen',
    'One Explore WeatherGuard 15',
    'One Pure Legend Interior Matt 15',
  ],
  'Premium Emulsions': [
    'Magnifico - Interior Emulsion',
    'Magnifico Sheen',
    'Magnifico Exterior',
    'Style Color Premium Plus - Interior Matt',
    'Style Color Premium Plus - Interior Silk',
    'Magnifico Interior Emulsion 15',
  ],
  'Economy Emulsions': [
    'Style Color Fresh - Interior Matt',
    'Style Color Fresh - Interior Silk',
    'Style Color Fresh - Exterior',
    'Style Super Bright - Interior Matt',
    'Style Super Bright - Interior Silk',
  ],
  'Designer Finish': [
    'Impressions Designer Finish',
    'Impressions Metallic',
    'Impressions Royale Glitz',
  ],
  'Exterior Textures': [
    'Shaktimaan Exterior - Smooth',
    'Shaktimaan Exterior - Textured',
    'Power Fit Terracotta',
  ],
  'Enamels': [
    'Acme Paints Enamel Gloss',
    'Acme Paints Enamel Semi-Gloss',
    'Acme Paints Enamel Matt',
  ],
  'Enamel Undercoats': [
    'Enamel Primer',
    'Metal Primer',
    'Red Oxide Primer',
  ],
  'Luxury Undercoats': [
    'Pro Fresh Primer',
    'Wall Primer - Premium',
  ],
  'Premium Undercoats': [
    'Wall Primer - Premium',
    'Acrylic Primer',
  ],
  'Economy Undercoats': [
    'Wall Primer - Alkali Resistant',
    'Wall Primer - Economy',
  ],
  'Distempers': [
    'Acme Paints Distemper',
    'Acrylic Distemper',
    'Synthetic Distemper',
  ],
  'Allwood Thinners': [
    'NC Thinner',
    'PU Thinner',
    'Melamine Thinner',
  ],
  'Allwood Luxury Range': [
    'Clear Varnish',
    'Melamine',
    'NC Lacquer',
    'PU Lacquer',
    'Polyester',
  ],
  'Allwood Economy and Premium Range': [
    'Economy Varnish',
    'Premium Lacquer',
    'Budget PU',
  ],
  'AllDry Waterproofing': [
    'Alldry - Smooth',
    'Alldry - Textured',
    'Alldry Smooth + Alldry Textured',
  ],
  'Allwood Italian PU': [
    'Italian PU Clear',
    'Italian PU Matt',
    'Italian PU Gloss',
  ],
  'Allwood Indian PU Range': [
    'Indian PU Clear',
    'Indian PU Matt',
    'Indian PU Gloss',
  ],
  'Allwood Indian PU Color Range': [
    'One Aero Spray Paint',
    'Indian PU Color - White',
    'Indian PU Color - Custom',
  ],
  'Wallpaper Catalogue': [
    'Wallpaper Catalogue Standard',
    'Wallpaper Catalogue Premium',
  ],
  'Tools': [
    'Brushes Set',
    'Roller Set',
    'Paint Tray',
    'Masking Tape',
  ],
};

export const SUBTYPE_OPTIONS = ['Interior', 'Exterior', 'Stainers', 'None'] as const;
export type Subtype = typeof SUBTYPE_OPTIONS[number];

export const DEFAULT_PERCENT_PERIODS = [
  { id: 'col-pct1', label: '1–9th' },
  { id: 'col-pct2', label: '10–20th' },
  { id: 'col-pct3', label: '21–30th' },
];
