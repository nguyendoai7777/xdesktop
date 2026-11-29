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
| P-2 | **Ba tab Studio / Video / Audio** (chủ dự án 29/11/2026, bổ sung P-1): tab "Normal" đổi tên **Video**; thêm tab thứ ba **Audio** (tên tab cố định, không qua i18n — đổi từ "Nhạc" cùng ngày; thứ tự Studio · Video · Audio, app nhớ tab đang mở giữa các lần chạy) — cắt / ghép nhạc ngay trong app, mức "chuyên nghiệp vừa đủ" (bao quát việc người ta hay làm khi cắt / sửa nhạc để ghép video, không cần mức DAW): chỉnh biên độ, bộ chỉnh âm (EQ nhiều dải + tăng bass + bộ mẫu, như ảnh chủ dự án gửi), nghe thử ngay sau khi chỉnh, xuất tệp nhạc theo thông số đã đặt. Nhiều **mục chỉnh sửa** ở cột trái (sidenav), bấm mục nào sửa mục đó; mỗi tab giữ state riêng như P-1. Studio: nút "Lấy từ Normal" đổi chữ thành **"Video"**, cạnh đó nút **"Nhạc"** (en "Audio") chỉ hiện khi tab Nhạc có ≥ 1 mục — chèn mục nhạc vào Studio. Lộ trình: `pix/ROADMAP.md` GĐ5. | 29/11/2026 |
| P-3 | **Chấp nhận GStreamer + `libasound` (ALSA) — LGPL — cho pix trên Linux** (chủ dự án 29/11/2026, ngoại lệ theo D-2, như G-2 / G-3 của Groovex): đọc / xuất video + nhạc qua GStreamer của hệ thống **nạp lúc chạy** (dlopen như fastcast `gst.rs`), tiếng xem trước qua `cpal` + ALSA; chỉ link động với thư viện hệ thống, **không kèm vào bản cài**, gói `.deb` khai là phụ thuộc, ghi trong trang giấy phép bên thứ ba. Gồm cả plugin `lamemp3enc` (MP3) của gói plugins-good. Không phụ thuộc `gstreamer1.0-libav`; không x264 / x265 (GPL) — mã hoá H.264 bằng VA-API hoặc OpenH264. Plan: `pix/ROADMAP.md` GĐ8. | 29/11/2026 |
| P-4 | **Tab Video không đọc sóng âm** (chủ dự án 29/11/2026: "trong phần cắt / ghép video đơn, bỏ đọc sóng âm đi"): thanh tua tab Video không đọc / vẽ dạng sóng tiếng của tệp video — đọc cả tệp video dài làm tua khựng, cắt / ghép không cần. Studio vẫn có khi bật "Dạng sóng tiếng" trong Cài đặt; tab Audio không đổi. Task: `pix/plan/pix-gd9_01_long-video-seek.md`. | 29/11/2026 |
