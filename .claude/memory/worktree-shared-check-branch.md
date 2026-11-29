---
name: worktree-shared-check-branch
description: Worktree cố định (.claude/worktrees/<repo>-w<N>) có thể bị session khác đổi nhánh giữa chừng — soát nhánh + git status trước khi commit
metadata:
  node_type: memory
  type: project
  originSessionId: b831447d-8b7a-41f4-a278-00bfacac1953
  modified: 2026-11-27T02:49:05.109Z
---

27/11/2026: đang làm cutline-gd1_18 trong `cutline-w1` thì session khác `git switch` sang nhánh của nó (spike HEVC) ngay trong
cùng worktree; thay đổi chưa commit của mình đi theo, `git add -A` kéo luôn tệp của session kia vào commit.

**Why:** worktree cố định dùng lại giữa task (D-18), nhiều session cùng app có thể mượn trùng một worktree.
**How to apply:** trước commit chạy `git branch --show-current` + `git status --short`; chỉ `git add` đúng đường dẫn mình sửa,
không `add -A`. Nhánh đã bị đổi ⇒ dựng commit bằng `git write-tree` + `commit-tree -p master` + `update-ref`, gộp `--ff-only`,
rồi trả các tệp của mình về HEAD của nhánh kia. Xem [[feedback-workspace-only-files]].
