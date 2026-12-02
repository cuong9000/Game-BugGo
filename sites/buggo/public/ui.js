export const games = [
  { id: "hungry-gecko", name: "Tắc kè săn mồi", room: "Phòng khách", icon: "sofa", tone: "lime", status: "active", art: "/assets/hungry-gecko-3d.jpg" },
  { id: "mouse-smash", name: "Đập chuột", room: "Phòng bếp", icon: "cooking", tone: "peach", status: "coming_soon" },
  { id: "ant-smash", name: "Tiêu diệt kiến", room: "Phòng tắm", icon: "bath", tone: "blue", status: "coming_soon" },
  { id: "crazy-fly", name: "Chú ruồi ranh mãnh", room: "Phòng ngủ", icon: "bed", tone: "rose", status: "coming_soon" },
  { id: "jumping-box", name: "Nhện giăng tơ", room: "Phòng kho", icon: "box", tone: "sand", status: "coming_soon" },
  { id: "ninja-cat", name: "Gián chạy trốn", room: "Phòng ăn", icon: "meal", tone: "mint", status: "coming_soon" }
];

const icons = {
  play: '<path d="M8 5.5 19 12 8 18.5Z" fill="currentColor" stroke-linejoin="round"/>',
  arrow: '<path d="M4 12h15m-6-6 6 6-6 6"/>',
  back: '<path d="M20 12H5m6-6-6 6 6 6"/>',
  down: '<path d="M12 4v16m-6-6 6 6 6-6"/>',
  up: '<path d="M6 18 18 6M8 6h10v10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v3m0 14v3M2 12h3m14 0h3"/>',
  share: '<path d="M12 16V3m-4 4 4-4 4 4M7 11H5a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-6a2 2 0 0 0-2-2h-2"/>',
  home: '<path d="m3 11 9-8 9 8v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2Z"/><path d="M9 21v-7h6v7"/>',
  exit: '<path d="M11 5H4v14h7m4-11 4 4-4 4m-6-4h10"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
  close: '<path d="m6 6 12 12M18 6 6 18"/>',
  sound: '<path d="M3 9h4l5-4v14l-5-4H3Zm13-1a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14"/>',
  mute: '<path d="M3 9h4l5-4v14l-5-4H3Zm13 1 5 5m0-5-5 5"/>',
  pause: '<path d="M9 5v14m6-14v14" stroke-width="3"/>',
  replay: '<path d="M4 4v6h6M4.5 10a8 8 0 1 1 .62 6.2"/>',
  trophy: '<path d="M8 3h8v7a4 4 0 0 1-8 0V3ZM8 5H4v3a4 4 0 0 0 4 4m8-7h4v3a4 4 0 0 1-4 4m-4 2v5m-4 2h8"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-2a4 4 0 0 1 4-4h8a4 4 0 0 1 4 4v2"/>',
  star: '<path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9L12 3Z"/>',
  bath: '<path d="M2 13h20M4 13v3a4 4 0 0 0 4 4h8a4 4 0 0 0 4-4v-3M5 22l2-2m12 2-2-2M6 13V6a3 3 0 0 1 6 0v1m-2 0h4"/>',
  cooking: '<path d="M3 10h18v5a5 5 0 0 1-5 5H8a5 5 0 0 1-5-5Zm5-3h8m-4 0V4M1 13h2m18 0h2M3 10h18"/>',
  sofa: '<path d="M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3M5 19v2m14-2v2M5 11a2 2 0 0 0-2 2v5h18v-5a2 2 0 0 0-4 0v1H7v-1a2 2 0 0 0-2-2Z"/>',
  bed: '<path d="M3 18v3m18-3v3M3 18h18v-5a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2Zm2-7V6h14v5M8 11V9h3v2m2 0V9h3v2"/>',
  box: '<path d="m3 7 9-4 9 4v10l-9 4-9-4Zm0 0 9 4 9-4m-9 4v10M7.5 5l9 4"/>',
  meal: '<path d="M4 3v5a3 3 0 0 0 6 0V3M7 3v18m12 0V3a5 5 0 0 0-4 5v4h4"/>',
  keyboard: '<rect x="2" y="5" width="20" height="14" rx="2"/><path d="M6 9h.01M10 9h.01m4 0h.01m4 0h.01M6 13h.01m4 0h.01m4 0h.01m4 0h.01M8 16h8"/>'
};

export function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${icons[name] ?? ""}</svg>`;
}

export const gamePath = id => `/game/${id}`;
export const activeGame = games.find(game => game.status === "active");
export const activePath = gamePath(activeGame.id);

export function action(label, path, type = "primary", glyph = "arrow") {
  return `<a class="button button-${type}" href="#${path}">${glyph ? icon(glyph) : ""}${label}</a>`;
}

export function safe(value) {
  return String(value).replace(/[&<>"']/g, char => ({"&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"})[char]);
}

export function setting(key, value) {
  try {
    if (value === undefined) return localStorage.getItem(key);
    localStorage.setItem(key, String(value));
  } catch {
    // The arcade still runs with browser storage disabled.
  }
  return null;
}

export const bestScore = () => {
  const value = Number(setting("tac-ke-bat-ruoi.record"));
  return Number.isSafeInteger(value) && value > 0 ? value : 0;
};

export function card(game, roomArt) {
  const active = game.status === "active";
  const art = roomArt || game.art;
  return `<a class="room-card ${game.tone}" href="#${gamePath(game.id)}" data-room="${game.id}">
    <span class="room-art">
      ${art ? `<img src="${art}" alt="" width="${roomArt ? 480 : 1536}" height="${roomArt ? 480 : 1024}" loading="lazy" decoding="async">` : `<span class="room-icon">${icon(game.icon, 59)}</span>`}
      <span class="room-status">${icon(active ? "play" : "lock", 14)}${active ? "Chơi được" : "Sắp mở"}</span>
    </span>
    <span class="room-copy"><span><span class="room-name">${game.room}</span><strong>${game.name}</strong></span><span class="room-arrow">${icon("up", 19)}</span></span>
  </a>`;
}

export const avatars = { leaf: "Lá", sun: "Nắng", berry: "Quả mọng", lake: "Hồ xanh" };

export function avatar(name, tone = "leaf", picture) {
  const letters = Array.from(name.trim()).slice(0, 1).join("").toLocaleUpperCase("vi");
  return `<span class="avatar ${Object.hasOwn(avatars, tone) ? tone : "leaf"}" aria-hidden="true">${safe(letters)}${picture ? `<img src="${safe(picture)}" alt="" referrerpolicy="no-referrer" loading="lazy" data-google-avatar>` : ""}</span>`;
}
