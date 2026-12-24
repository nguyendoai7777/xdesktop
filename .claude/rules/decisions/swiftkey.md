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
| S-3 | **Phím tắt chuyển nhanh VI/EN & Tự chuyển EN theo ứng dụng** (chủ dự án 22/12/2026; cập nhật 23/12/2026): mặc định `Ctrl+Shift`, cho phép tự custom phím tắt (cả tổ hợp chỉ gồm modifier lẫn tổ hợp kèm phím chính, có lịch sử & khôi phục mặc định như `fastcast`). Có danh sách ứng dụng loại trừ kèm menu thêm ứng dụng Đang mở / Vừa dùng / Đã cài đặt; bỏ 2 công tắc `GNOME Overview` & `App Center` (23/12/2026: không dùng gạch chân `preedit`, ký tự đi thẳng xuống OS nên không cần loại trừ). | 22/12/2026, đổi 23/12/2026 |
| S-4 | **Bỏ dấu và mũ cho từ bắt đầu bằng J, Z** (chủ dự án 24/12/2026: "zời zượn"): tính năng lõi trong `swiftkey-core`, chạy cả Windows lẫn Linux, là tuỳ chọn trong cài đặt (`telex.allowJzOnset`), bật mặc định. | 24/12/2026 |
| S-5 | **Không nuốt phím là mặc định, là trụ cột** (chủ dự án 24/12/2026: "tính năng không nuốt phím là mặc định chứ k phải bật tắt"): không có công tắc; cơ chế chung cho mọi app / game, không phụ thuộc danh sách tên game. | 24/12/2026 |
| S-6 | **Phím từ điều khiển từ xa là tuỳ chọn, mặc định không bỏ dấu** (chủ dự án 24/12/2026: "đây là hành vi mà tôi đang mong muốn và sẽ cho phép bật tắt"): Windows, công tắc trong cài đặt (`acceptRemoteInput`). | 24/12/2026 |
