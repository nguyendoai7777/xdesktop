---
trigger: glob
globs: "**/plan/**, **/ROADMAP.md"
---

# Khung tệp task và cách ước lượng — workspace xdesktop

> Bản Rust / desktop của `xbds/plan/_tasking-convention.md` (D-5), soạn 29/10/2026. Skill dùng khung này:
> `.claude/skills/run-task` (làm một task), `.claude/skills/handoff` (bàn giao khi xong task — mục 6),
> `.claude/skills/close-phase` (đóng giai đoạn).

## 0. Bố cục + đặt tên — tên PHẢI nói lên thứ tự

Mỗi app một thư mục plan trong repo của nó (D-7, đổi 02/11/2026). Tệp này dùng chung, nằm ở `.claude/rules/` của repo gốc (tự nạp khi chạm `plan/`, `ROADMAP.md`).

```
<repo>/plan/
  _backlog.md                   # việc treo KHÔNG làm được trong lượt (kèm lý do) — D-8
  gd<N>_<NN>_<slug>.md          # task của fastcast
  <repo>-gd<N>_<NN>_<slug>.md   # task của repo khác; giữ tiền tố để mã task không trùng giữa các repo (materiant-gd1_03_button-kbd.md…)
  <repo>-gd<N>.md               # plan giai đoạn chưa tách task (tạm, tách ngay khi bắt đầu giai đoạn)
  completed/gd<N>/              # task đã xong (skill close-phase dời về đây)
```

- `NN` hai chữ số, đúng **thứ tự làm**; `ls <repo>/plan/` cho ra đúng thứ tự. Chèn task vào giữa ⇒ đổi tên các tệp sau nó
  + cập nhật bảng task trong lộ trình của repo.
- `slug` tiếng Anh, kebab-case, nói **cái đích** của task (`region-overlay`, `save-image`).
- Lộ trình + bảng task từng giai đoạn của một app nằm ở **repo của app**: `fastcast/ROADMAP.md`. Bảng chỉ có tên tệp +
  một dòng mô tả + phụ thuộc; chi tiết và trạng thái ở tệp task (một nguồn sự thật).
- Spike sống trong repo nó phục vụ: `<repo>/spikes/<tên>/` (crate riêng, ngoài cargo workspace), báo cáo
  `<repo>/spikes/<tên>/README.md` hoặc mục 9 của task spike. Repo con không có `docs/` (D-7).

## 1. Khung bắt buộc của một tệp task

```
# gd<N>_<NN> — <tên ngắn>

| Thuộc tính | Giá trị |
|---|---|
| Trạng thái | ☐ / 🔄 / ✅ (ngày) / ⛔ (lý do) |
| Repo | repo bị sửa (fastcast, materiant…) — run-task nạp `<repo>/CLAUDE.md` theo dòng này |
| Cỡ | S / M — kèm ước lượng dòng code |
| Phụ thuộc | task phải ✅ trước, kể cả task của repo khác (`materiant-gd1_03`) |
| Quyết định áp dụng | D-… / F-… / G-… trong `.claude/rules/decisions/` |
| Phụ thuộc mới | crate + giấy phép (soát D-2), hoặc "—" |
| File đụng tới | đường dẫn thật tính từ repo, MỚI / SỬA |

## 1. Làm gì (3–8 gạch, mỗi gạch kiểm được)
## 2. Không làm trong task này (chống phình phạm vi)
## 2b. Phân vai — [opus] / [sonnet] / [owner-qa] (mục 8)
## 3. Kiểu dữ liệu · IPC · cấu hình (struct / enum mới, thông điệp IPC, khoá config.json — đủ để code theo)
## 4. Code (module, hàm chính, chỗ nối vào; mẫu đã chạy ở spike nào)
## 5. Đo (RAM theo Task Manager, độ trễ, CPU — con số + cách đo; "—" nếu không có)
## 6. Nghiệm thu — Case test C1, C2… (Cho / Khi / Thì, mỗi case ghi ai phủ)
## 7. Ghi chú UI (bố cục ASCII, khoá i18n `area.item`, phím, sáng / tối)
## 8. Nợ chuyển task khác
## 9. Bàn giao thực tế (điền khi xong)
## 10. Đề xuất cải tiến (Opus soi sau khi xanh — run-task mục 5; chủ dự án chọn)
```

Plan mới viết có thể để 2b / 6 ở dạng gạch nghiệm thu — run-task viết Phân vai + Case test lúc bắt đầu task.

## 2. Ước lượng: trần, vượt cái nào cũng phải tách

| Chỉ số | Trần |
|---|---|
| File Rust tạo mới hoặc sửa lớn | ≤ 7 |
| Dòng code mới (không tính test) | ≤ 900 |
| Phụ thuộc mới | ≤ 2 crate; vào `daemon` / `core` ⇒ đo RAM daemon trước / sau |
| Thông điệp IPC mới | ≤ 4 |

### 2b. Cỡ tệp + hàm (D-31)

- Tệp `.rs` ≤ **500 dòng** (không tính khối `#[cfg(test)]` cuối tệp), tệp test (`tests/`, `tests.rs`) ≤ **800**; bỏ qua
  `vendor/`, `spikes/`. Soát: `node <gốc>/tools/check-size.mjs` (đứng ở gốc ⇒ mọi repo; trong repo / worktree ⇒ repo đó).
- Tệp vượt trần từ trước có mốc ở `<repo>/size-baseline.json`: **không được dài thêm**. Task cần thêm dòng vào tệp đó ⇒
  trước hết tách một khối theo trách nhiệm sang module con (commit riêng trong task; dòng chỉ dời chỗ không tính vào trần
  900 dòng mới), rồi mới sửa. Tệp ngắn đi ⇒ `--update` siết mốc, commit `size-baseline.json` cùng task. Không thêm tệp mới
  vào mốc bằng tay, không `--init` lại.
- Hàm ≤ **80 dòng** cho hàm mới / hàm viết lại (soát khi đọc diff; chưa bật clippy `too_many_lines` vì mã cũ còn nhiều hàm
  dài — riêng hàm `render` dựng cây UI GPUI được dài hơn nếu chỉ là khai báo bố cục, phần logic tách hàm).

Nửa sau của session dài là chỗ chất lượng tụt; một task tràn sang session sau tốn hơn hai task gọn. Tách theo **lát
dọc** chạy được ngay (một tính năng từ phím tắt tới pixel), không theo tầng ngang.

## 3. Bốn loại kiểm

| Loại | Nội dung |
|---|---|
| **Đơn vị** | Hàm thuần: hình học, màu, phân tích phím, trạng thái chọn vùng… Mọi ngưỡng số có ca biên |
| **Tích hợp** | IPC thật qua endpoint riêng (`Endpoint::custom`), file thật trong `tempfile`, không đụng cấu hình người dùng |
| **Chạy thật** `[opus-run]` | Opus chạy exe release, giả lập phím (`keybd_event`), đọc log, đo RAM bằng `fastcast/tools/measure-ram.ps1` |
| **Tay** `[owner-qa]` | Chủ dự án kiểm thứ máy không tự kiểm được: nhìn bằng mắt, nhiều màn khác DPI / Hz, bộ gõ tiếng Việt, khởi động lại máy, macOS / Ubuntu. Ghi rõ bước + kết quả mong đợi |

Lệnh soát xanh mỗi repo: `cargo build`, `cargo clippy --all-targets -- -D warnings`, `cargo test`,
`cargo deny check licenses`, `node <gốc>/tools/check-size.mjs` (trần cỡ tệp, D-31 — mục 2b) (chạy với cwd = worktree của task). **fastcast** (D-26): thay `cargo test` bằng
`node tools/test-affected.mjs` (test phần đổi + phần phụ thuộc, `--dry-run` xem trước); cả bộ `cargo test` chỉ lúc đóng
giai đoạn, trước tag / build bản phát hành, hoặc khi đổi materiant / GPUI vá (`--all`). Task thêm tính năng / tệp test
mới ⇒ thêm dòng vào bảng đầu `fastcast/tools/test-affected.mjs`; case `[opus-run]` của task vẫn chạy như cũ.

## 4. Quy ước sẵn có — dùng lại, đừng phát minh

| Việc | Dùng |
|---|---|
| Toạ độ màn / vùng chọn | `fastcast_capture::geometry` — toàn cục, pixel vật lý; logic chỉ ở lớp vẽ (`MonitorInfo::to_logical`) |
| Ảnh đóng băng | `fastcast_capture::freeze()` → `Frozen { layout, frames }`, `crop`, `pixel` |
| Cấu hình | `fastcast_core::config` — thêm trường có `#[serde(default)]`; ghi qua `config::save` (nguyên tử) |
| Chữ hiển thị | `fastcast_core::i18n` + `i18n/{vi,en}.toml` cùng bộ khoá (có test) |
| Phím tắt | `fastcast_core::hotkey::{Command, Hotkey, Hotkeys}` — gán / trùng / lịch sử / quay lại đã có |
| IPC | `fastcast_core::ipc::Message` — thêm biến thể, không đổi biến thể cũ; JSON một dòng |
| Log | `fastcast_core::logging::init("<tiến trình>")` + macro `log` |
| JSON | khoá camelCase, giá trị enum snake_case |
| Ngôn ngữ | định danh tiếng Anh; comment / tài liệu tiếng Việt |

## 5. Khi nào dừng và hỏi

- Task đụng quyết định chưa chốt (Q-… ở `.claude/rules/decisions/`, câu hỏi mở trong lộ trình) → dừng, hỏi.
- Cần vượt trần mục 2 → tách tệp, cập nhật bảng lộ trình, rồi mới code.
- Plan sai so với code thật → sửa task, ghi mục 9, **không sửa lén plan**.
- Cần dịch vụ trả phí / thiết bị không có (Mac, máy Ubuntu, chứng chỉ ký) → dừng, ghi `[owner-qa]` hoặc backlog.

## 6. Bàn giao khi xong

Làm bằng skill `handoff` (chế độ A; run-task mục 6 gọi). Task vừa ✅ thì — TRƯỚC khi gộp `master` — chèn khối bàn
giao vào **task kế tiếp cùng repo, cùng giai đoạn** (theo số;
task trong làn song song — lộ trình có sơ đồ làn, vd `materiant/ROADMAP.md` — ⇒ vào các task ghi nó ở dòng
"Phụ thuộc"), ngay sau bảng thuộc tính; có khối cũ thì đặt khối mới lên trên:

```markdown
## 0. Bàn giao từ gd<N>_<NN> (dd/mm/yyyy)

<!-- handoff: gd<N>_<NN> -->

- **Đã có sẵn để dùng**: module / hàm / cấu hình task trước để lại mà task này cần (đường dẫn thật).
- **Đổi so với lúc viết spec này**: tên hàm, khoá config, thông điệp IPC đã khác…
- **Nợ chuyển sang đây** (mục 8 của task trước nêu tên task này).
- **Bẫy đã gặp**: điều mất công mới biết và sẽ lặp lại ở task này.
- **Soát lại khi làm**: lệnh / số đo cụ thể.
```

5–15 gạch, chỉ điều liên quan task kế; chi tiết thì trỏ về mục 9 của task trước. Task cuối giai đoạn ⇒ ghi vào mục
"Bàn giao" của giai đoạn trong lộ trình repo (`fastcast/ROADMAP.md`).

## 7. Nhánh + gộp

Theo `CLAUDE.md` gốc: mỗi repo bị sửa một nhánh `claude/<task>` trong worktree cố định `<gốc>/.claude/worktrees/<repo>-w<N>`
(D-18; `.claude` chỉ ở repo gốc, thư mục này đã gitignore). Xong: `rebase master` → soát xanh → `merge --ff-only` vào `master` (D-12) → trả worktree
về HEAD tách → `branch -d`; giữ worktree và `<repo>/target/w<N>`. Có xung đột thì dừng hỏi. Task chỉ sửa plan / tài liệu ⇒ làm thẳng `master` của repo chứa tệp đó, commit theo
đường dẫn.

**Lịch sử thẳng, không commit `Merge…` (D-12)**: commit trên nhánh mở đầu bằng mã task (`groove-gd2_04: …`); cập nhật nhánh
theo `master` bằng `git rebase master`, không merge ngược. Kéo remote: `git pull --rebase` (repo con: `git -C <repo> pull --rebase`), không có
commit mới thì `git pull --ff-only`. Chỉ rebase commit chưa push; commit đã push thì không rebase, không force push. Xung
đột: sửa tệp → `git add` → `git rebase --continue`, không xong thì `git rebase --abort`. Không rebase repo đang có session
khác ghi vào. Không `merge --no-ff` nữa (bỏ 09/11/2026): gộp task chỉ `--ff-only` sau khi rebase; commit `Merge…` cũ để nguyên.

## 8. Phân vai Opus ↔ Sonnet

**Cấp task (D-14)**: Opus đánh giá lúc chia task, ghi dòng `| Model | sonnet / opus |` trong bảng thuộc tính; mở session con thì truyền đúng `model`.

- `sonnet`: task dễ, chủ yếu code UI, không chứa nghiệp vụ, không cần tư duy cao về hiệu năng.
- `opus`: task cần nghiệp vụ và tư duy, phải làm kỹ, triệt để: dữ liệu, đồng thời, âm thanh, hiệu năng, kiến trúc, tích hợp OS.
- Không chắc ⇒ `opus`. Task `sonnet` gặp chỗ phải quyết định nghiệp vụ ⇒ dừng phần đó, ghi rõ ở mục 8 của task để Opus làm, không đoán.

Bên dưới là phân vai **trong** một task Opus:

Opus (session chính) bàn với chủ dự án, viết plan, **tự code phần khó**, giao Sonnet phần đã đặc tả kỹ, đọc diff + log
để verify. Sonnet = `Agent` với `subagent_type: "general-purpose"`, `model: "sonnet"` (workspace chưa có agent riêng).

| Nhãn | Ai | Làm gì |
| --- | --- | --- |
| `[opus]` | Opus tự code | hình học / toạ độ đa màn, luồng sự kiện + đa luồng, IPC + giao thức, mã `unsafe` / FFI theo OS, quyết định kiến trúc, interface giữa crate |
| `[sonnet]` | subagent Sonnet | ghép UI từ component `materiant` theo bố cục trong task, catalog i18n, đọc / ghi cấu hình đơn giản, test theo case Opus đã liệt kê — trên interface Opus đã chốt |
| `[owner-qa]` | chủ dự án | kiểm tay theo bước ghi trong case |

Phần `[sonnet]` phải đủ để làm mà không đoán: file MỚI / SỬA (phần của Opus không được chạm), bố cục ASCII, component
`materiant` cho từng khối, khoá i18n, interface đã chốt, case `C<n>` Cho / Khi / Thì. Case phủ bởi: `[opus-unit]` (ca
biên hàm thuần), `[sonnet-test]` (test theo case), `[opus-run]`, `[owner-qa]`.

Thứ tự trong task: `[opus]` chốt interface + logic → `[sonnet]` (song song nếu khác file) → Opus đọc diff + soát xanh
→ `[opus-run]` → `[owner-qa]` → lỗi: giao lại đúng người đã viết → gộp `master` + bàn giao.
