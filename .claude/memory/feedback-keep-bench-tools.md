---
name: feedback-keep-bench-tools
description: "Công cụ đo / thử dựng cho một lần soát (vd. lời bài hát pix) phải giữ lại trong repo và ghi cách dùng, lượt sau dùng lại"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f9a2fb71-9222-44a0-95d1-00b9373508d5
  modified: 2026-12-14T10:07:57.339Z
---

Công cụ đo / thử (example, script) dựng ra để soát một lỗi thì giữ lại trong repo (không xoá, không viết lại lần sau), ghi cách
dùng vào `CLAUDE.md` của repo; lượt sau chỉ chỉnh hoặc thêm tính năng cho nó.

**Why:** chủ dự án 14/12/2026: "sau khi build công cụ nhận diện thì giữ lại để các turn sau lôi ra dùng tiếp … chỉ cần tinh
chỉnh hoặc implement thêm".

**How to apply:** pix — bộ `crates/asr/examples/` (lyrics_bench, align_lrc, forced_bench, line_bench), ghi ở `pix/CLAUDE.md`
mục Lời bài hát; dữ liệu giọng tách đã lưu ở `.ignores/lyrics/<bài>.f32`. Trước khi viết công cụ mới, soát bộ có sẵn.
