export const PRESETS = [['Violet', '#7C3AED'], ['Teal', '#0F8F83'], ['Emerald', '#15804A'], ['Rose', '#D61F69'], ['Ruby', '#B4233C'], ['Ocean', '#0B72B9'], ['Plum', '#86319A'], ['Graphite', '#2F3542']];
export const DEFAULT_COLOR = PRESETS[0][1];

// Relative luminance, used to pick readable text on top of the chosen colour.
const luminance = (hex) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

// One colour drives the whole site; every other shade is derived from it in CSS.
export function applyTheme(color) {
  const c = /^#[0-9a-f]{6}$/i.test(color || '') ? color : DEFAULT_COLOR;
  const light = luminance(c) > 0.3;
  const root = document.documentElement.style;
  root.setProperty('--accent', c);
  root.setProperty('--on-accent', light ? '#14121c' : '#ffffff');
  // Light colours are darkened when used as text so they stay readable.
  root.setProperty('--accent-text', light ? `color-mix(in srgb, ${c} 45%, #14121c)` : c);
}
