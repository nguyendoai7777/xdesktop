---
name: feedback-small-ui-edits-no-test-commit
description: "Sửa nhỏ / sửa UI theo yêu cầu: không chạy test, không commit — để thay đổi chưa commit trên master cho chủ dự án xem"
metadata:
  node_type: memory
  type: feedback
  originSessionId: f9a2fb71-9222-44a0-95d1-00b9373508d5
  modified: 2026-12-13T15:01:59.663Z
---

Với chỉnh sửa nhỏ và yêu cầu sửa UI (bỏ đệm, bỏ dòng chữ, đổi màu…), **không chạy test / clippy và không commit**: sửa thẳng ở checkout master của repo (vd `pix/`), để chưa commit. Chủ dự án tự xem, test lại và commit sau.

**Why:** chủ dự án 13/12/2026: "hiện tại chưa cần chạy test và commit đối với những chỉnh sửa nhỏ và các yêu cầu sửa UI, sẽ chạy lại test khi chưa commit và sau khi commit". Kiểm xanh cả app mất vài phút cho một sửa vài dòng.

**How to apply:** áp cho sửa nhỏ / sửa UI. Sửa lỗi nghiệp vụ, task trong plan vẫn theo quy trình worktree + kiểm xanh + gộp master. Checkout master có thể đang có thay đổi chưa commit của người khác (vd `Cargo.lock`) — không đụng vào. Liên quan [[worktree-shared-check-branch]].
