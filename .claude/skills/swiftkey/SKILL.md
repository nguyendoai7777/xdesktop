---
name: swiftkey
description: Khoanh session vào app swiftkey trong workspace xdesktop (bộ gõ tiếng Việt Telex Zero-IBus cho Linux Wayland, Rust + GPUI + materiant) — nạp đúng ngữ cảnh, không quét fastcast / groove / ferry / pix / binx / tft-overlay. Dùng khi chủ dự án gõ "/swiftkey", "/swiftkey <việc>", hoặc nói sẽ làm việc với swiftkey.
argument-hint: "<việc cần làm, bỏ trống nếu chỉ nạp ngữ cảnh>"
---

Session này chỉ làm **swiftkey**. Các app khác trong workspace không liên quan: chỉ dùng chung `materiant` và luật workspace.

## Nạp ngay

1. `swiftkey/CLAUDE.md`, `swiftkey/ROADMAP.md`.
2. `.claude/rules/decisions/workspace.md` (D-*) và `.claude/rules/decisions/swiftkey.md` (S-*).
3. `swiftkey/plan/_backlog.md`.

## Cấu hình + lệnh

- Worktree cố định `.claude/worktrees/swiftkey-w<N>` (D-18), `CARGO_TARGET_DIR=swiftkey/target/w<N>`; soát nhánh trước khi làm.
- Kiểm xanh: `cargo build`, `cargo clippy --all-targets -- -D warnings`, `cargo test`, `cargo deny check licenses`, `node ../tools/check-size.mjs` (D-31).
- Chạy dev: `bash swiftkey/start.sh` (hoặc `bash start.sh swiftkey` ở gốc; mở thẳng cửa sổ cài đặt: `bash start.sh swiftkey settings`).
- Build bản cài: `bash swiftkey/build.sh` (hoặc `bash build.sh --project swiftkey`).

## Đọc khi việc cần

| Cần gì | Đọc |
| --- | --- |
| Task | `swiftkey/plan/swiftkey-gd<N>_*.md`, khung ở `.claude/rules/tasking-convention.md` |
| Component UI | `materiant/API.md` rồi `materiant/api/<module>.md`; sửa materiant ⇒ `materiant/CLAUDE.md` |

## Không đọc

- `fastcast/`, `groove/`, `ferry/`, `pix/`, `binx/`, `tft-overlay/`, quyết định riêng của app khác.
- `swiftkey/target/`, `materiant/spikes/` trừ khi tài liệu đang đọc trỏ tới.
