---
paths:
  - "pix/**"
  - ".claude/worktrees/pix-*/**"
---

# Quyết định đã chốt — pix (Pix)

Quy ước ghi: `.claude/rules/decisions/workspace.md`.

| Mã | Quyết định | Ngày |
|---|---|---|
| P-1 | **Hai chế độ Normal / Studio** (chủ dự án 27/11/2026): `SegmentedButtons` trên thanh trên cạnh icon app. Normal = cắt / ghép như GĐ1. Studio = ghép / chèn hiệu ứng đơn giản kiểu CapCut / Reel / TikTok (tắt tiếng một đoạn, chèn nhạc, khung dọc, chuyển cảnh, chữ, bộ lọc — không làm mức Premiere, không AI): thanh công cụ bỏ nhóm chọn vùng + xoá đoạn, thay bằng nút hiệu ứng. Hai chế độ **mỗi bên giữ state làm việc riêng**, đổi qua lại không mất, không cần tiết kiệm RAM sâu khi Studio đang làm dở; dùng theo luồng cắt / ghép ở Normal trước rồi đem sang Studio. Lộ trình: `pix/ROADMAP.md` GĐ2. | 27/11/2026 |
