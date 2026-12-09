---
trigger: always_on
---

# Thói quen & quy ước vận hành workspace xdesktop

Tổng hợp từ `.claude/memory/` để Antigravity giữ đúng quy ước của chủ dự án trong mọi session:

- **Chủ dự án**: nói tiếng Việt, dev full-stack web (Angular + Go, `xbds`) mở workspace `xdesktop` làm app desktop Rust + GPUI + `materiant`. Làm trên 3 máy: Windows 10 (nhà), Ubuntu 26.04 (công ty), macOS (đều có thể nhiều màn). Ưa giao diện dễ nhìn, nhất quán giữa mọi app.
- **Luôn trả lời bằng tiếng Việt**: mọi báo cáo, tóm tắt, câu hỏi đều viết tiếng Việt gọn gàng; không trôi sang tiếng Anh kể cả sau khi nén context.
- **Không dùng Python cho script phụ**: mọi máy đều có Node.js; script phụ viết bằng Node.js (`.mjs`), `pwsh`, hoặc `bash`.
- **Chỉ đọc / ghi trong workspace `xdesktop/`**: không ghi tệp tạm ra `/tmp` hay thư mục ngoài workspace; bằng chứng / ảnh chụp / log tạm đặt vào `.ignores/` (đã gitignore).
- **Test UI trên Linux luôn chạy headless**: `cargo test -p fastcast-ui` (nhất là `--test overlay`, `fake_*`) hoặc chạy exe / gallery mở cửa sổ thật ⇒ luôn chạy qua `bash fastcast/tools/headless-test.sh <lệnh>` (bus riêng, `WAYLAND_DISPLAY` riêng, `unset DISPLAY`) để không phủ màn thật của chủ dự án. `cargo build`, `clippy`, `materiant` `ui-tests` chạy trần được.
- **Chạy thử cửa sổ trên máy nhiều màn**: chỉ mở ở màn phụ DELL, chừa màn chính LG cho chủ dự án dùng.
- **Soát nhánh worktree dùng chung trước khi commit**: worktree cố định `.claude/worktrees/<repo>-w<N>` (D-18) có thể bị session khác đổi nhánh giữa chừng ⇒ trước khi commit luôn chạy `git branch --show-current` + `git status --short`, chỉ `git add` đúng đường dẫn mình sửa, **không `git add -A`**. Nếu nhánh đã bị đổi ⇒ dựng commit bằng `git write-tree` + `commit-tree -p master` + `update-ref`, gộp `--ff-only`, rồi trả các tệp của mình về HEAD của nhánh kia.
- **Chuỗi task tự chạy**: trong phiên điều phối chuỗi task, khi một task ✅ ⇒ kiểm nhanh trạng thái + commit gộp `master` rồi tự bốc task kế tiếp sẵn sàng trong `<repo>/plan/` — chỉ dừng ở task cần chủ dự án (dịch vụ trả phí, kiểm tay máy thật).
- **Ghi quyết định đã chốt vào repo**: chỉ chủ dự án chốt mới ghi vào `.agents/rules/decisions-*.md` (và đồng bộ `.claude/rules/decisions/` nếu dùng song song), không chỉ để trong memory.
