---
name: pix
description: Khoanh session vào app pix trong workspace xdesktop (app cắt / ghép video Pix, Rust + GPUI + materiant; ba tab Studio / Video / Audio; media Windows = Media Foundation, macOS = AVFoundation, Linux = GStreamer) — nạp đúng ngữ cảnh, không quét fastcast / groove / ferry. Dùng khi chủ dự án gõ "/pix", "/pix <việc>", hoặc nói sẽ làm việc với Pix / app cắt ghép video.
argument-hint: "<việc cần làm, bỏ trống nếu chỉ nạp ngữ cảnh>"
---

Session này chỉ làm **pix**. fastcast, groove, ferry không liên quan: chỉ dùng chung materiant và luật workspace
(được đọc mã groove / ferry khi task ghi rõ "bê từ", vd vỏ cửa sổ `views/app_bar.rs`, `platform/`).

## Nạp ngay

1. `pix/CLAUDE.md` — đọc mục **Bố cục** và **Luật riêng** trọn; mục **Lệnh**, **Bẫy** (dài, ~350 dòng) chỉ đọc gạch đầu
   dòng đúng phần đang đụng (`grep -n '^- \*\*' pix/CLAUDE.md` ra mục lục).
2. `.claude/rules/decisions/workspace.md` (D-*) và `pix.md` (P-*; tự nạp khi chạm `pix/` hoặc worktree `pix-w<N>`).
3. `pix/plan/_backlog.md`; `pix/ROADMAP.md` chỉ mục giai đoạn đang mở (`grep -n '^## ' pix/ROADMAP.md`).

## Bản đồ mã

| Ở đâu | Việc |
| --- | --- |
| `crates/core` (`pix-core`) | mô hình thuần: `project`, `timeline`, `time` (i64, 100 ns), `export` (kế hoạch xuất), `keymap`, `config`, `i18n`, `paths`; mục Studio: `text`, `sticker`, `effect`, `pip`, `chroma`, `motion`, `grade`, `lut`, `preset`, `combo`, `rows`, `transition`, `audio_edit`; tab Audio: `audio_project`, `dsp/`, `sfx`, `beep` |
| `crates/media` (`pix-media`) | `lib.rs` gọi `backend::Backend`; `windows/` (MF, `compose/` D3D11, `export/`, `hevc/`), `macos/` (AVFoundation, Metal), `linux/` (GStreamer dlopen, wgpu), `common/` thuần Rust mọi OS (`mp4`, `matroska*`, `smart`, `splice`, `h264`, `nal`, `text_rs`, `sticker_rs`, `priority`), `unsupported.rs` |
| `crates/app/src/editor/` | màn Video + Studio (`EditorView`, `Mode`): `mod.rs`, `view.rs`, `decoder.rs` (khung xem trước), `clip_strip` / `clip_card`, `lane.rs` (làn dùng chung, `impl LaneKind`), `*_panel.rs` từng hiệu ứng, `export_dialog/` |
| `crates/app/src/audio/` | tab Audio (`AudioView`): `editor.rs`, `timeline.rs`, `playback.rs`, `eq_panel.rs`, `export_dialog/` |
| `crates/app/src/` khác | `views/main_window.rs` (tab), `settings/`, `platform/` (mã riêng OS), `file_pick.rs` (hộp chọn tệp có lọc), `state.rs` (`update_config`, `t`), `splash.rs` |
| `i18n/{vi,en}.toml` | mọi chữ hiển thị, cùng bộ khoá (test soát) |
| `tools/export-matrix.mjs` | ma trận xuất giữ gốc — chạy mỗi khi sửa đường xuất giữ gốc |
| `packaging/`, `build.*`, `start.sh` | đóng gói theo OS, icon (`packaging/icons/gen-icons.mjs`) |

## Cấu hình + lệnh

- Worktree cố định `.claude/worktrees/pix-w<N>` (D-18, đang có w1–w9), `CARGO_TARGET_DIR=pix/target/w<N>`; soát nhánh trước
  khi làm (session khác có thể dùng chung worktree).
- Kiểm xanh: `cargo build`, `cargo clippy --all-targets -- -D warnings`, `cargo test` (hoặc `-p pix` / `-p pix-core` /
  `-p pix-media` theo phần đổi), `cargo deny check licenses`, `node ../tools/check-size.mjs` (D-31, mốc `pix/size-baseline.json`).
- Đụng API công khai `pix-media` hoặc mã có `cfg` theo OS ⇒ `cargo xcheck-linux` + `cargo xcheck-macos` (alias ở
  `.cargo/config.toml`, chỉ core + media; app không kiểm chéo được ⇒ ghi "chưa build <OS>").
- **Không `cargo fmt`** — repo không sạch rustfmt, định dạng lại tệp ngoài phạm vi.
- Chạy app: `bash pix/start.sh [tệp…]` / `pwsh start.ps1 pix` (debug, cấu hình `%APPDATA%\pix.dev`, `PIX_CONFIG_FILE` đè).
  Máy nhà một màn ⇒ cửa sổ thử nhỏ, đóng ngay.
- Build bản cài: `pix/build.ps1` / `build.sh` (hoặc `build.* --project pix` ở gốc).
- Remote `origin` = `github.com/nguyendoai7777/pix`; push chỉ khi chủ dự án bảo.

## Đọc khi việc cần

| Cần gì | Đọc |
| --- | --- |
| Task | `pix/plan/pix-gd<N>_*.md`, khung ở `.claude/rules/tasking-convention.md`; đã xong ở `pix/plan/completed/gd<N>/` |
| Component UI | `materiant/API.md` rồi `materiant/api/<module>.md`; sửa materiant ⇒ `materiant/CLAUDE.md` |
| Port macOS / Linux | mục Bẫy của `pix/CLAUDE.md` (Backend macOS, Metal, Bộ dựng Linux, Linux…) + task `pix-gd8_*` |

## Luật riêng hay quên

- Video của chủ dự án là dữ liệu riêng: chỉ đo ở tầng media (băm, số khung, diff số), không mở / xem / trích khung.
- Mọi mốc là `pix_core::time::Time`; sửa `Project` nào cũng `History::record` trước.
- Nút thanh công cụ là nút icon `Size::Sm`, tooltip `Tên (phím)`; chữ nút không kết bằng `…`.

## Không đọc

- `fastcast/`, `groove/`, `ferry/`, quyết định F-* / G-* / W-*.
- `pix/target/`, `pix/spikes/`, `materiant/spikes/` trừ khi tài liệu đang đọc trỏ tới.

Tìm kiếm luôn truyền `path` hẹp (`pix/crates/app/src/editor`, …), không quét từ gốc workspace (đi qua thư mục build).

## Sau khi nạp

Có việc trong tham số ⇒ làm luôn. Không có ⇒ báo một dòng "đã nạp ngữ cảnh pix" rồi chờ. Đừng tóm tắt lại những gì vừa đọc.
Việc chạm app khác ⇒ nói rõ là ngoài phạm vi session này.
