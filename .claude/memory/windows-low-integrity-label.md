---
name: windows-low-integrity-label
description: Máy nhà Windows - E:\codex\xdesktop mang nhãn toàn vẹn Low nên exe build trong đó chạy ở mức Low (Access denied, hook không ăn)
metadata:
  type: project
---

Thấy ngày 23/12/2026: `icacls E:\codex\xdesktop` có `Low Mandatory Level:(OI)(CI)(NW)` kèm một SID `S-1-4-…` (chưa rõ ai đặt, có thể là lớp cách ly của app Claude). `swiftkey\target` thừa kế; `ferry\target`, `release`, `.claude\worktrees` thì không.

**Why:** exe mang nhãn Low chạy ở mức Low: `tempfile::tempdir()` báo Access denied, hook bàn phím / SendInput không tới được ứng dụng thường. Dễ nhầm là lỗi mã.

**How to apply:** `icacls … /setintegritylevel (OI)(CI)M` bị Access denied ở quyền thường (thử 23/12/2026), cần terminal admin; bản cài / zip trong `release` không dính nhãn. Test báo Access denied ở Temp thì đặt `TMP` + `TEMP` vào `<repo>/target/w<N>/tmp`. Không tự gỡ nhãn, để chủ dự án quyết. Liên quan [[msix-appdata-virtualization]].
