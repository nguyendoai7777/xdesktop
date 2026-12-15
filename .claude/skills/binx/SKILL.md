---
name: binx
description: Khoanh session vào app binx trong workspace xdesktop (single multi-call binary Rust thay thế shell alias, bộ lệnh Unix cho Windows, tiện ích disk / pfind / pkill / ipcfg, và TUI ratatui kiểu lazygit; không dùng GPUI / materiant) — nạp đúng ngữ cảnh, không quét fastcast / groove / ferry / pix / materiant. Dùng khi chủ dự án gõ "/binx", "/binx <việc>", hoặc nói sẽ làm việc với binx / CLI multi-call / TUI terminal.
argument-hint: "<việc cần làm, bỏ trống nếu chỉ nạp ngữ cảnh>"
---

Session này chỉ làm **binx**. `fastcast`, `groove`, `ferry`, `pix`, `materiant`, `cloud` không liên quan: `binx` là công cụ CLI + TUI thuần Rust (`ratatui` + `crossterm`), không dùng GPUI hay `materiant`, chỉ dùng chung luật workspace.

## Nạp ngay

1. `binx/README.vi.md` — tổng quan lệnh, cơ chế cài đặt (symlink Linux/macOS, hardlink Windows), cờ và luồng TUI (nếu repo đã có `binx/CLAUDE.md` thì đọc thêm trước khi sửa code).
2. `.claude/rules/decisions/workspace.md` (D-*).

## Bản đồ mã

| Ở đâu | Việc |
| --- | --- |
| `binx/src/main.rs` | điểm vào multi-call dispatch (nhận diện `argv[0]`) + CLI quản lý (`tui`, `install`, `uninstall`, `status`/`doctor`, `list`, `run`, `__complete`, `hook`, `version`) |
| `binx/src/commands.rs`, `exec.rs` | danh mục lệnh (`COMMANDS`, `CommandScope`), điều phối chạy lệnh nội bộ và lệnh ngoài |
| `binx/src/install.rs`, `path_env.rs` | cài / gỡ symlink (Linux/macOS) hoặc hardlink NTFS (Windows), nối `PATH`, cập nhật shell rc / PowerShell `$PROFILE` |
| `binx/src/completions.rs`, `completions_data.rs` | gợi ý cờ & đường dẫn (`binx __complete`) và sinh hook mỏng cho `zsh` / `bash` / `fish` / `pwsh` |
| `binx/src/tui/` | TUI `ratatui` + `crossterm` (`mod.rs`, `state.rs`, `render.rs`, `dialogs.rs`) — 4 tab: Commands, Processes, Disk, Network |
| `binx/src/unix_*.rs` | lệnh hệ thống & Unix native: `unix_disk*.rs`, `unix_pfind.rs`, `unix_pkill.rs`, `unix_proc.rs`, `unix_sys_usage.rs`, `unix_ipcfg*.rs`, `unix_fs.rs`, `unix_ls.rs`, `unix_grep.rs`, `unix_text.rs`, `unix_sudo.rs`, `unix_tools.rs` |
| `binx/start.sh`, `binx/build.ps1`, `binx/build.sh` | chạy thử debug (tự watch) và đóng gói release ra `release/binx/` |

## Cấu hình + lệnh

- Worktree cố định `.claude/worktrees/binx-w<N>` (D-18, khi tạo thêm), `CARGO_TARGET_DIR=binx/target/w<N>`; soát nhánh trước khi commit.
- Kiểm xanh (trong `binx/`): `cargo build`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, `node ../tools/check-size.mjs` (D-31, trần 500 dòng/tệp `.rs`, 80 dòng/hàm mới).
- Chạy thử debug: `bash binx/start.sh [đối số…]` / `pwsh start.ps1 binx [đối số…]` (build ở `binx/target/start`, mặc định tự theo dõi mã; thêm `--no-watch` để chạy 1 lần).
  - Lưu ý: `start.sh install` / `uninstall` tự trỏ vào thư mục dev riêng `<build>/binx-dev` kèm `--no-path --no-profile` để không đè bản cài thật của máy.
- Build bản release: `pwsh binx/build.ps1 [-f]` / `bash binx/build.sh [-f]` (hoặc `build.* --project binx` ở gốc) → ra `release/binx/binx_<version>_<os>_<arch>[.exe]` + `.sha256`.
- Remote `origin` = `github.com/nguyendoai7777/binx`; chỉ push khi chủ dự án yêu cầu.

## Luật riêng cần nhớ

- **Giữ binary gọn nhẹ, ít phụ thuộc**: mọi lệnh cốt lõi ưu tiên dùng Rust `std` / API hệ điều hành trực tiếp; chỉ thêm crate khi thật sự cần và kiểm giấy phép theo D-2.
- **Đa nền tảng (Windows · macOS · Linux)**: mã chỉ một OS gọi phải gắn đúng `#[cfg(target_os = …)]` ở cả định nghĩa lẫn chỗ gọi để không sinh cảnh báo `dead_code` trên OS khác; ghi rõ "chưa build <OS khác>" khi chạm mã có `cfg`.
- **Không làm bẩn môi trường máy khi test**: không chạy `binx install` / `uninstall` bản debug thẳng vào `%USERPROFILE%\bin` hay `~/.local/bin` (dùng `--dir` tạm kèm `--no-path --no-profile` hoặc qua `binx/start.sh`).

## Không đọc

- `fastcast/`, `groove/`, `ferry/`, `pix/`, `materiant/`, `cloud/`, quyết định F-* / G-* / W-* / P-*.
- `binx/target/`, `release/`.

Tìm kiếm luôn truyền `path` hẹp (`binx/src`, `binx/src/tui`, …), không quét từ gốc workspace (đi qua thư mục build của nhiều repo).

## Sau khi nạp

Có việc trong tham số ⇒ làm luôn. Không có ⇒ báo một dòng "đã nạp ngữ cảnh binx" rồi chờ. Đừng tóm tắt lại những gì vừa đọc.
Việc chạm app khác ⇒ nói rõ là ngoài phạm vi session này.
