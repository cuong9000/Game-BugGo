// Fixed silhouettes avoid OS-specific emoji and keep cooldown labels legible.
const icons=[
 '<path d="M20 2 5 18h9l-2 12 15-18h-9z"/>',
 '<path d="M3 12h4v8H3zm6-5h4v18H9zm10 0h4v18h-4zm6 5h4v8h-4zM12 14h8v4h-8z"/>',
 '<path fill-rule="evenodd" d="M16 2 4 7v8q0 9 12 15 12-6 12-15V7zm0 5 8 3v5q0 6-8 10z"/>',
 '<path fill="none" stroke="currentColor" stroke-width="3" d="M16 3v26M5 9l22 14M5 23 27 9M12 5l4 4 4-4M12 27l4-4 4 4M5 14l6-1-1-6M22 25l-1-6 6-1M5 18l6 1-1 6M22 7l-1 6 6 1"/>',
 '<path fill="none" stroke="currentColor" stroke-width="3.6" d="m3 12 9 9m0-9-9 9M17 12c0-7 12-7 12 0 0 5-10 7-12 12h12"/>',
 '<path d="M4 5h8v12a4 4 0 0 0 8 0V5h8v12a12 12 0 0 1-24 0z"/><path d="M4 5h8v6H4zm16 0h8v6h-8z" fill="white"/>',
 '<path d="M5 3h5v5h5v5h-5v5H5v-5H0V8h5z"/><circle cx="21" cy="12" r="6"/><path d="M11 29q0-10 10-10t10 10z"/>'
];
export function skillArt(i){
 return `<svg viewBox="0 0 32 32" aria-hidden="true" fill="currentColor" stroke-linecap="round" stroke-linejoin="round">${icons[i]}</svg>`;
}
