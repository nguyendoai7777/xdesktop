---
name: tft-overlay
description: Khoanh session vào app tft-overlay trong workspace xdesktop (overlay thống kê reroll TFT — tổng lượt, mất tiền 2g, miễn phí 0g; Rust + GPUI + materiant; chụp ROI + lắng nghe input chỉ đọc an toàn với Vanguard) — nạp đúng ngữ cảnh, không quét fastcast / groove / ferry / pix / binx. Dùng khi chủ dự án gõ "/tft-overlay", "/tft-overlay <việc>", hoặc nói sẽ làm việc với tft-overlay / overlay TFT.
argument-hint: "<việc cần làm, bỏ trống nếu chỉ nạp ngữ cảnh>"
---

Session này chỉ làm **tft-overlay**. `fastcast`, `groove`, `ferry`, `pix`, `binx`, `cloud` không liên quan: chỉ dùng chung `materiant` và luật workspace (được tham khảo `fastcast/crates/ui/src/platform/windows.rs` khi cần mẫu Win32 cho GPUI).

## Nạp ngay

1. `tft-overlay/CLAUDE.md`, `tft-overlay/ROADMAP.md`.
2. `.claude/rules/decisions/workspace.md` (D-*) và `.claude/rules/decisions/tft-overlay.md` (T-*; tự nạp khi chạm `tft-overlay/` hoặc worktree `tft-overlay-w<N>`).
3. `tft-overlay/plan/_backlog.md`.

## Bản đồ mã

| Ở đâu | Việc |
| --- | --- |
| `tft-overlay/crates/core` (`tft-overlay-core`) | mô hình thuần: `stats` (`RollKind`, `RollStats`, `MatchRecord`), `config` (`Config`, `Language`, `RoiOffset`), `history` (`MatchHistory`), `i18n`, `paths` (`tft-overlay.dev` ở bản debug) |
| `tft-overlay/crates/vision` (`tft-overlay-vision`) | tính toán thuần Rust: `roi` (tính vùng nút Refresh + dải 5 ô shop theo tỉ lệ 16:9), `diff` (`is_shop_changed`), `refresh` (phân loại `Paid` 2g / `Free` 0g theo màu), `detector` (debounce chống đếm đúp), `lcu` (đọc `lockfile` + máy trạng thái vòng đời trận); Windows: `windows_backend` (`BitBlt` + `GetAsyncKeyState` chỉ đọc), `windows_lcu` (WinHTTP local); OS khác: `stub` |
| `tft-overlay/crates/app` (`tft-overlay`) | cửa sổ GPUI + `materiant` + `devtool`: `main.rs`, `overlay_view.rs`, `settings_view.rs`, `platform.rs` (always-on-top, click-through `WS_EX_LAYERED \| WS_EX_TRANSPARENT`, ẩn/hiện async) |
| `tft-overlay/i18n/{vi,en}.toml` | chuỗi giao diện (cùng bộ khoá, không dấu ba chấm D-34, có unit test soát) |
| `tft-overlay/plan/` | task `tft-overlay-gd<N>_*.md`, việc treo `_backlog.md` |
| `tft-overlay/start.sh`, `build.ps1`, `build.sh` | chạy dev (tự watch) và đóng gói release ra `release/tft-overlay/` |

## Cấu hình + lệnh

- Worktree cố định `.claude/worktrees/tft-overlay-w<N>` (D-18, khi tạo thêm), `CARGO_TARGET_DIR=tft-overlay/target/w<N>`; soát nhánh trước khi commit.
- Kiểm xanh (trong `tft-overlay/`):
  - `cargo build`
  - `cargo clippy --all-targets -- -D warnings`
  - `cargo test`
  - `cargo deny check licenses`
  - `node ../tools/check-size.mjs` (D-31, trần 500 dòng/tệp `.rs`, 80 dòng/hàm mới)
- Chạy thử debug: `pwsh start.ps1 tft-overlay` / `bash start.sh tft-overlay` / `bash tft-overlay/start.sh [--no-watch]` (build ở `tft-overlay/target/start`, cấu hình dev `%APPDATA%\tft-overlay.dev`, inspector `Ctrl+Shift+I` / `Ctrl+Shift+C`).
- Build bản release: `pwsh build.ps1 -Project tft-overlay [-f]` / `bash build.sh --project tft-overlay [-f]` (hoặc chạy thẳng `tft-overlay/build.*`) → ra `release/tft-overlay/` + `.sha256`.

## Đọc khi việc cần

| Cần gì | Đọc |
| --- | --- |
| Task | `tft-overlay/plan/tft-overlay-gd<N>_*.md`, khung ở `.claude/rules/tasking-convention.md`; đã xong ở `tft-overlay/plan/completed/gd<N>/` |
| Component UI | `materiant/API.md` rồi `materiant/api/<module>.md`; sửa materiant ⇒ `materiant/CLAUDE.md` |
| Mẫu Win32 trên GPUI (HWND, ShowWindowAsync, khung cửa sổ) | `fastcast/crates/ui/src/platform/windows.rs` (chỉ đọc) |

## Luật riêng cần nhớ

- **An toàn với Vanguard**: tuyệt đối không đọc bộ nhớ tiến trình game, không inject DLL, không chặn/sửa/giả lập phím chuột; chỉ chụp đúng vùng ROI và lắng nghe input/LCU chỉ đọc.
- **Lấy `HWND` từ `Window` GPUI**: gọi tường minh `HasWindowHandle::window_handle(window)` (tránh trùng `Window::window_handle` trả `AnyWindowHandle`); đổi hiển thị trong `render` dùng `ShowWindowAsync` / `SWP_ASYNCWINDOWPOS`.
- **Đa nền tảng (Windows · macOS · Linux)**: mã chỉ Windows gọi gắn `#[cfg(target_os = "windows")]` đồng bộ, giữ `stub` sạch không cảnh báo `dead_code`; ghi rõ "chưa build Linux / macOS" khi chạm mã có `cfg`.
- **UI & chữ**: tuân thủ D-34 (cấm tự thêm `...` / `…`), mọi chữ đi qua `i18n/{vi,en}.toml`.

## Không đọc

- `fastcast/plan/`, `groove/`, `ferry/`, `pix/`, `binx/`, `cloud/`, quyết định F-* / G-* / W-* / P-*.
- `tft-overlay/target/`, `release/`, `materiant/spikes/`.

Tìm kiếm luôn truyền `path` hẹp (`tft-overlay/crates/vision`, `tft-overlay/crates/app`, …), không quét từ gốc workspace.

## Sau khi nạp

Có việc trong tham số ⇒ làm luôn. Không có ⇒ báo một dòng "đã nạp ngữ cảnh tft-overlay" rồi chờ. Đừng tóm tắt lại những gì vừa đọc.
Việc chạm app khác ⇒ nói rõ là ngoài phạm vi session này.
