---
trigger: glob
globs: "**/swiftkey/**, **/.claude/worktrees/swiftkey-*/**"
---

# Quyết định đã chốt — swiftkey

Quy ước ghi: `.agents/rules/decisions-workspace-1.md`.

| Mã | Quyết định | Ngày |
|---|---|---|
| S-1 | **Triết lý lõi bộ gõ Linux Wayland: Zero-IBus, chỉ hỗ trợ Telex, tự viết từ con số 0** (chủ dự án 22/12/2026): loại bỏ hoàn toàn IBus/Fcitx5 và VNI để triệt tiêu tận gốc lỗi gạch chân `preedit` (kẹt `Enter` ở URL bar trình duyệt, phải bấm phím mồi ở ô tìm kiếm App Center). Bắt/phát phím qua `evdev` + `uinput` (quyền user nhóm `input`), xuất 134 ký tự tiếng Việt qua bảng ánh xạ Unicode `~/.config/xkb/` của `libxkbcommon` (Mutter nạp trực tiếp, không bẩn Clipboard, không cần root). Khi sang chế độ EN / ứng dụng loại trừ: chuyển sang Raw Pass-through 1:1 (không bật/tắt `EVIOCGRAB` liên tục tránh kẹt phím). | 22/12/2026 |
| S-2 | **Kiến trúc 2 tiến trình tối ưu tài nguyên theo chuẩn xdesktop** (chủ dự án 22/12/2026): `swiftkey` (daemon chạy nền cả ngày: IPC Unix socket, khay hệ thống SNI `VI`/`EN`, nghe sự kiện đổi cửa sổ từ GNOME Focus Bridge `swiftkey-focus`, và pipeline `evdev`/`uinput` ở GĐ2 — tuyệt đối không kéo GPUI/`materiant`, mục tiêu ~3 MB RAM, 0% CPU lúc nghỉ) tách rời khỏi `swiftkey-ui` (cửa sổ cấu hình bằng GPUI + `materiant`, đóng cửa sổ = `exit(0)`, tốn 0 MB RAM nền). | 22/12/2026 |
| S-3 | **Phím tắt chuyển nhanh VI/EN & Tự chuyển EN theo ứng dụng** (chủ dự án 22/12/2026; cập nhật 23/12/2026): mặc định chuyển `VI/EN` bằng `Ctrl+Shift` (tổ hợp chỉ gồm phím bổ trợ khi nhấn-nhả không kèm phím thường) và cho phép tự custom mọi tổ hợp phím kèm lịch sử / khôi phục mặc định như `fastcast`. Giao diện quản lý danh sách ứng dụng loại trừ (tự chuyển về EN khi focus vào và trả lại trạng thái trước đó khi rời đi) kèm hộp chọn ứng dụng (Đang mở / Vừa dùng / Đã cài đặt `.desktop`). Bỏ 2 công tắc cài sẵn `GNOME Overview` & `App Center` (23/12/2026: bộ gõ không dùng gạch chân `preedit`, mọi ký tự đi thẳng xuống OS nên không cần loại trừ thanh tìm kiếm hệ thống hay kho ứng dụng). | 22/12/2026, đổi 23/12/2026 |
