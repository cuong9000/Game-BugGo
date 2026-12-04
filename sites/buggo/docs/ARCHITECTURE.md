# BugGO — Architecture (Product Owner xác nhận phê duyệt ngày 2026-12-03)

## Layering
Platform (House, routing, account, settings, registry) → Game SDK → Shared Framework → services; game modules dùng contract SDK và shared services, không phụ thuộc lẫn nhau. Gameplay riêng không đưa vào core. Ưu tiên composition, adapters, incremental extraction và chỉ tạo abstraction khi có nhu cầu thực tế.

## Cấu trúc tham chiếu
```text
src/
  app/ routes/ layouts/ providers/
  platform/ house/ rooms/ navigation/ account/ profile/ settings/ leaderboard/
  framework/ core/ lifecycle/ rendering/ input/ camera/ physics/ animation/
    characters/ assets/ ai/ gameplay/ audio/ effects/ ui/ performance/
  games/ gecko-hunt/ ant-colony/ cockroach-survival/ mosquito-mission/ spider-web-master/ cheese-heist/
  services/ auth/ database/ session/ leaderboard/ analytics/ achievements/
  shared/ components/ hooks/ utils/ types/ constants/
  config/
public/assets/ shared/ characters/ environments/ animations/ audio/ textures/ effects/ ui/
tests/
docs/
```
Chỉ là sơ đồ tham chiếu; không di chuyển file hàng loạt để ép khớp.

## SDK contract tham chiếu (TypeScript nếu stack phù hợp)
```ts
interface GameManifest {
  id: string; name: string; roomId: string; category: string;
  version: string; status: 'development'|'testing'|'available'|'coming-soon'|'maintenance'|'disabled';
  thumbnail: string; supportedDevices: string[]; capabilities: string[];
  load: () => Promise<GameModule>;
}
interface GameModule {
  initialize(context: GameContext): Promise<void>;
  start(): void; update(deltaTime: number): void;
  pause(): void; resume(): void; restart(): Promise<void>;
  getResult(): GameResult; dispose(): void;
}
```
GameContext inject config, renderer, input, assets, audio, events, session và service cần thiết. GameResult gồm sessionId, gameId, version, configVersion, finalScore, highestLevel, duration, reason, resultData. Mỗi game có typed config riêng; validate config và giới hạn dữ liệu.

## Lifecycle
REGISTERED → LOADING → READY → COUNTDOWN → PLAYING ↔ PAUSED → COMPLETED/GAME_OVER → RESULT → DISPOSED. Restart tạo session/reset state, không nhân bản loop. Hủy loading bất đồng bộ khi đổi scene, cleanup listener, timer, subscription, animation và GPU resource theo ownership. Không score trước start hoặc sau kết thúc; submit idempotent.

## Shared systems
| Module | Trách nhiệm |
|---|---|
| Registry | Manifest, room mapping, lazy load, status |
| Rendering | Giữ engine hiện có (Three.js nếu đang dùng), scene riêng, resize, quality, WebGL recovery |
| Loop | Một RAF điều phối; delta/fixed timestep, clamp, simulation clock tách session clock |
| Input | Action mapping keyboard/pointer/touch/joystick, reset focus, cleanup |
| Camera | Fixed/top-down/isometric/follow/third-person, bounds, occlusion, shake tùy chọn |
| Character | Composition, stats, animation, ground/flying/platformer/graph/fixed controllers khi cần |
| Collision | Simple collider, masks, trigger, raycast/sweep, spatial partition khi đo thấy cần |
| AI utilities | FSM, waypoint, FOV/LOS, seek/flee/follow, pathfinding khi cần |
| Score | Official/pending, bonus, multiplier, dedupe event, validation, caps |
| Level | Threshold, stats, unlock, event; visual tiến hóa do game định nghĩa |
| Timer | Countdown, elapsed, cooldown, event timers, pause đồng bộ |
| Health/status | Optional life, shield, invulnerability, freeze, slow, stacking policy |
| Combo | Window, count, multiplier, reset, milestone, giới hạn |
| Power-up | Registry, unlock, duration, cooldown, effect/expiry/stacking |
| Scheduler | Bonus/hazard/boss, priority/conflict rules, đủ thời gian, dừng khi kết thúc |
| Event bus | Typed events, namespace riêng, unsubscribe, không lạm dụng |
| Assets | Lazy load, cache, ownership/ref count, fallback, license, GPU disposal |
| Animation/VFX | Blend, transition, procedural khi phù hợp, particle pooling, reduced motion |
| Audio | Hub music, SFX, event music, user gesture, volume/mute, không chồng nhạc |
| UI | Design tokens, HUD theo capability, start/pause/result/settings/loading, responsive safe area |
| Services | Auth, session, personal best, leaderboard, errors |

Events chung: GAME_STARTED, GAME_PAUSED, GAME_RESUMED, GAME_OVER, SCORE_CHANGED, LEVEL_UP, TIME_UP, HEALTH_CHANGED, ITEM_COLLECTED, COMBO_CHANGED, POWERUP_ACTIVATED/EXPIRED, SPECIAL_EVENT_STARTED/ENDED. Namespace game: gecko:insect_caught, ant:food_delivered, cockroach:perfect_dodge, mosquito:perfect_escape, spider:web_built, mouse:perfect_heist.

## Data & security
Giữ schema hiện tại nếu phù hợp. Entity tham chiếu: User(userId, providerId, displayName, avatarUrl); Game(gameId, version, status); GameSession(sessionId, userId, gameId, gameVersion, configVersion, startedAt, endedAt, status, finalScore, highestLevel, duration, resultData); PersonalBest(userId, gameId, seasonId, bestScore, achievedAt); Achievement và UserAchievement tùy chọn.
Server xác thực identity, authorization, game/session/version, giới hạn điểm/thời lượng, schema, rate limit, idempotency. Không tin client; kiểm tra hợp lý không phải chống cheat tuyệt đối. Nếu leaderboard cạnh tranh cao, cân nhắc server-authoritative/replay verification. Không lưu secret ở frontend. Migration cần backup/test/rollback và PO duyệt.
Leaderboard riêng game, phân trang, tie-break rõ ràng, trạng thái saving/saved/error và retry hữu hạn. Global ranking chuẩn hóa cần phê duyệt.

## Performance & recovery
Đo baseline trước tối ưu; mục tiêu 60 FPS desktop và ≥30 FPS mobile phù hợp. Ghi thiết bị, browser, scene, FPS, draw calls, memory, load time. Lazy import, reuse geometry/material, pooling, instancing, LOD, compression, adaptive quality khi có bằng chứng. Không thay luật gameplay theo quality. Xử lý lỗi asset, API, auth, WebGL context lost và score submission; retry hoặc về hub, không màn hình trắng.
