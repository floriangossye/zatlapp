// Icons from Figma (🧩 Components › Atoms/Icon). 24×24, 2px stroke in currentColor.
// Always decorative: the button around an icon carries the accessible name (aria-label).
const svg = paths => `<svg class="z-icon" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">${paths}</svg>`;
export const iconPaths = {
  back: '<path d="M15 5l-7 7 7 7"/>',
  refresh: '<path d="M20 12a8 8 0 1 1-2.34-5.66"/><path d="M20 4v5h-5"/>',
  rules: '<path d="M12 6.5C10.5 5.3 8.3 5 4 5v13c4.3 0 6.5.3 8 1.5 1.5-1.2 3.7-1.5 8-1.5V5c-4.3 0-6.5.3-8 1.5z"/><path d="M12 6.5v13"/>',
  players: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5"/><path d="M16 5.3a3 3 0 0 1 0 5.4"/><path d="M18 14.2c1.8.7 3 2.3 3 4.8"/>',
  playersAdd: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3.3 2.7-5 6-5s6 1.7 6 5"/><path d="M19 8v6M22 11h-6"/>',
};
export const icon = name => svg(iconPaths[name]);
// Players icon button content (Figma: Icon button, Show badge). The badge is decorative: the button's
// aria-label carries the count ("Spelers, 4"), or "Spelers toevoegen" when nobody is in yet.
export const playersButton = count => count
  ? {label: `Spelers, ${count}`, html: `${icon('players')}<span class="z-badge" aria-hidden="true">${count}</span>`}
  : {label: 'Spelers toevoegen', html: icon('playersAdd')};
