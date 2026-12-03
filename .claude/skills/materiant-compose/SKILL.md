---
name: materiant-compose
description: Khoanh session vào repo materiant-compose trong workspace xdesktop (bộ component Jetpack Compose của design system materiant cho pix Android, Kotlin + Gradle, token sinh từ mã Rust bằng materiant/tools/export-tokens — D-32; port xong dời về xmobile) — nạp đúng ngữ cảnh, không quét fastcast / groove / ferry / pix. Dùng khi chủ dự án gõ "/materiant-compose", "/materiant-compose <việc>", hoặc nói sẽ làm việc với materiant Compose / Android.
argument-hint: "<việc cần làm, bỏ trống nếu chỉ nạp ngữ cảnh>"
---

Session này chỉ làm **materiant-compose**. App desktop không liên quan: chỉ đọc `materiant/` (Rust) làm nguồn port và
sửa `materiant/tools/export-tokens` khi task ghi rõ.

## Nạp ngay

1. `materiant-compose/CLAUDE.md` (bố cục, lệnh, quy ước Compose, luật làn), `materiant-compose/ROADMAP.md`.
2. `.claude/rules/decisions/workspace.md` (D-32, D-6, D-10, D-16, D-17, D-20, D-31).
3. `materiant-compose/plan/_backlog.md`.

## Đọc khi việc cần

| Cần gì | Đọc |
| --- | --- |
| Task | `materiant-compose/plan/materiant-compose-gd<N>_*.md`, khung `.claude/rules/tasking-convention.md` |
| Dáng + hành vi component cần port | `materiant/api/<module>.md` → `materiant/src/<module>` → gallery desktop `materiant/examples/gallery/pages/<trang>.rs` |
| Token, theme, màu | `materiant/api/{theme,style}.md`, `materiant/src/theme/`, `materiant/src/style.rs` |
| Soát xong component | `materiant/CLAUDE.md` mục "Soát trước khi xong một component / màn" |
| Bố cục nơi nhận (gd2_01) | `/Users/dnd/Working/xmobile/CLAUDE.md`, `shared/android/` — chỉ đọc, sửa bên đó bằng session cwd xmobile |

## Không đọc

- `fastcast/`, `groove/`, `ferry/`, `pix/` (trừ khi task trỏ tới), quyết định F-* / G-* / P-*.
- `build/`, `.gradle/`, `materiant/target/`, `materiant/spikes/`.

## Sau khi nạp

Có việc trong tham số ⇒ làm luôn (có mã task ⇒ skill `run-task`). Không có ⇒ báo một dòng "đã nạp ngữ cảnh
materiant-compose" rồi chờ.
