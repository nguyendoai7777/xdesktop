---
paths:
  - "swiftkey/**"
  - ".claude/worktrees/swiftkey-*/**"
---

# Quyết định đã chốt — swiftkey

Quy ước ghi: `.claude/rules/decisions/workspace.md`.

| Mã | Quyết định | Ngày |
|---|---|---|
| S-1 | **Triết lý lõi bộ gõ Linux Wayland: Zero-IBus, chỉ hỗ trợ Telex, tự viết từ con số 0** (chủ dự án 22/12/2026): loại bỏ hoàn toàn IBus/Fcitx5 và VNI để triệt tiêu tận gốc lỗi gạch chân `preedit`. Bắt/phát phím qua `evdev` + `uinput`, xuất 134 ký tự tiếng Việt qua bảng ánh xạ Unicode `~/.config/xkb/` của `libxkbcommon`. Khi sang chế độ EN / ứng dụng loại trừ: chuyển sang Raw Pass-through 1:1. | 22/12/2026 |
| S-2 | **Kiến trúc 2 tiến trình tối ưu tài nguyên** (chủ dự án 22/12/2026): `swiftkey` (daemon chạy nền: IPC Unix socket, khay SNI `VI`/`EN`, nghe GNOME Focus Bridge — không kéo GPUI/`materiant`, mục tiêu ~3 MB RAM) tách rời khỏi `swiftkey-ui` (cửa sổ cấu hình GPUI + `materiant`, đóng cửa sổ = `exit(0)`, 0 MB RAM nền). | 22/12/2026 |
| S-3 | **Phím tắt chuyển nhanh VI/EN & Tự chuyển EN theo ứng dụng** (chủ dự án 22/12/2026): mặc định `Ctrl+Shift`, cho phép tự custom phím tắt (cả tổ hợp chỉ gồm modifier lẫn tổ hợp kèm phím chính, có lịch sử & khôi phục mặc định như `fastcast`). Có danh sách ứng dụng loại trừ (công tắc nhanh cho `GNOME Overview` & `App Center` + menu thêm ứng dụng Đang mở / Vừa dùng / Đã cài đặt). | 22/12/2026 |
