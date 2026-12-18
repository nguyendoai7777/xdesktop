---
trigger: glob
globs: "**/tft-overlay/**, **/.claude/worktrees/tft-overlay-*/**"
---

# Quyết định đã chốt — tft-overlay

Quy ước ghi: `.agents/rules/decisions-workspace-1.md`.

| Mã | Quyết định | Ngày |
|---|---|---|
| T-1 | **Phạm vi GĐ1 — chỉ thống kê reroll (2 loại: mất 2 vàng và miễn phí)** (chủ dự án 18/12/2026): chỉ đếm tổng số lần roll, số lần mất tiền (`2` vàng/lượt ⇒ tổng vàng đã tiêu), số lần miễn phí (`0` vàng). Chưa làm nhận diện lõi (Augment), tướng, trang bị hay gợi ý đội hình ở GĐ1; vẫn giữ kiến trúc `crates/vision` gọn, tách lớp để mở rộng về sau. | 18/12/2026 |
