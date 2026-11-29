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
| P-2 | **Ba tab Video / Studio / Nhạc** (chủ dự án 29/11/2026, bổ sung P-1): tab "Normal" đổi tên **Video**; thêm tab thứ ba **Nhạc** (en "Audio") — cắt / ghép nhạc ngay trong app, mức "chuyên nghiệp vừa đủ" (bao quát việc người ta hay làm khi cắt / sửa nhạc để ghép video, không cần mức DAW): chỉnh biên độ, bộ chỉnh âm (EQ nhiều dải + tăng bass + bộ mẫu, như ảnh chủ dự án gửi), nghe thử ngay sau khi chỉnh, xuất tệp nhạc theo thông số đã đặt. Nhiều **mục chỉnh sửa** ở cột trái (sidenav), bấm mục nào sửa mục đó; mỗi tab giữ state riêng như P-1. Studio: nút "Lấy từ Normal" đổi chữ thành **"Video"**, cạnh đó nút **"Nhạc"** (en "Audio") chỉ hiện khi tab Nhạc có ≥ 1 mục — chèn mục nhạc vào Studio. Lộ trình: `pix/ROADMAP.md` GĐ5. | 29/11/2026 |
