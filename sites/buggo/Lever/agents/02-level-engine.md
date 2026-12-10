# TASK 02 — Data-driven Level Engine
Vai trò: Game Architect. Đọc audit đã duyệt. Tách logic dùng chung khỏi level data, ưu tiên module hiện có: engine, level, physics, rope, collision, input, entity, star, timer, VFX, progress, validator.
Schema level: ID, chapter, difficulty, timeLimit, gravity, spider/fly positions, rope anchors/properties, stars, obstacles, interactive/moving objects, win/fail conditions, reference solutions. Có version schema, validate ID/refs/tọa độ và giá trị hữu hạn; hỗ trợ load/reset/restart/next. Chuyển 50 màn cũ mà không đổi gameplay hoặc tiến trình. Không viết lại engine nếu chỉ cần refactor nhỏ.
Acceptance: 50 cấu hình hợp lệ, behavior cũ được regression test, không mất progress, chỉnh level data không cần sửa engine.
