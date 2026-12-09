---
trigger: glob
globs: "**/fastcast/crates/ocr/**, **/fastcast/spikes/ocr/**, **/fastcast/tools/fetch-ocr-models.*, **/.claude/worktrees/fastcast-*/crates/ocr/**, **/export-ocr.*"
---

# OCR của Fastcast — tích hợp trên máy mới

Model OCR không nằm trong git (78 MB, D-2: chỉ phát hành bản cài). Máy mới, OS mới: lấy gói model từ máy đã có rồi chạy
**một lệnh** `init-ocr`. Không phải sửa mã.

## OCR gồm gì

| Phần | Là gì | Ở đâu trong mã |
| --- | --- | --- |
| `fastcast-ocr` | exe con, UI bật khi cần, nói stdio, rảnh 60 s thì tự thoát | `fastcast/crates/ocr` (`src/main.rs` tìm thư mục model, `src/worker.rs` vòng stdio, `src/engine/` bộ dò + hai bộ đọc) |
| Model ONNX | PP-OCRv6 small (dò + đọc), VietOCR (đọc tiếng Việt), int8 lẫn fp32 | sổ sha256 `fastcast/spikes/ocr/results/manifest.int8-mix.toml` (`[[model]]`) |
| ONNX Runtime 1.31.1 | thư viện theo OS: `onnxruntime.dll` / `libonnxruntime.dylib` / `libonnxruntime.so`, bản chính thức của Microsoft | sổ trên, mục `[[runtime]]` (sha256 tệp thư viện); sha256 tệp nén từng nguồn ghim trong `fastcast/tools/fetch-ocr-models.sh` / `.ps1` |

Thư mục model (tên cố định) có `manifest.toml` (= sổ), `onnx/…`, thư viện ONNX Runtime, `onnxruntime-licenses/`.
`fastcast-ocr` soát sha256 từng tệp theo sổ trước khi nạp, lệch là từ chối ⇒ **không ký lại / sửa thư viện ONNX**.

## Model nằm đâu

| Bản | Thư mục model |
| --- | --- |
| Dựng / phát hành (mọi OS) | `fastcast/target/release/models` — `init-ocr` dựng ở đây; `build.sh` / `build.ps1` lấy từ đây |
| Dev `start.sh fastcast` / `start.ps1 fastcast` | mượn `fastcast/target/release/models` qua biến `FASTCAST_OCR_MODELS` (script tự đặt; chỉ bản debug / `--features dev-env` đọc biến này) |
| Windows đã cài | `<thư mục cài>\models\` cạnh `fastcast-ocr.exe` |
| macOS `.app` | `Fastcast.app/Contents/Resources/models/` |
| Linux `.deb` | `/opt/fastcast/models/`; exe build tay không có `models/` cạnh nó thì cũng mượn chỗ này |

## ONNX Runtime lấy từ đâu

`github.com/microsoft/onnxruntime` bị Microsoft khoá sau đợt tấn công chuỗi cung ứng trên GitHub (11/2026, mọi URL trả 404).
`fetch-ocr-models.*` (mà `init-ocr.*` và `build.*` gọi) thử lần lượt, nguồn nào hỏng hay lệch sha thì sang nguồn kế:

1. Thư mục model đã có thư viện khớp sổ + `onnxruntime-licenses/` ⇒ không làm gì.
2. Gói chép tay `fastcast-onnxruntime-1.31.1-<os>-<arch>.tar.gz` (+ `.sha256`), `<os>-<arch>` là `linux-x64` / `windows-x64` /
   `macos-arm64` — không cần mạng. Tìm ở `fastcast/spikes/ocr/` trước, không có thì ở **gốc workspace** (bản lưu trữ của chủ
   dự án, cả ba OS, xuất từ NuGet 01/12/2026; chạy từ worktree cũng tìm về gốc này).
3. NuGet `Microsoft.ML.OnnxRuntime` 1.31.1 (một gói ~160 MB cho mọi OS, sha256 ghim). Linux x64 và Windows x64 trùng byte
   bản GitHub cũ; macOS arm64: sổ đổi sang dylib bản NuGet ngày 01/12/2026 (Microsoft ký Developer ID, bản GitHub ký ad-hoc).
   Mac Intel không có bản 1.31.1 nào ⇒ OCR chỉ có trên Apple silicon.
4. GitHub releases (dự phòng, phòng khi Microsoft mở lại; trên Mac dylib GitHub lệch sổ nên bị từ chối).
5. Hết nguồn ⇒ báo lỗi, in đúng thư mục để chép gói (bước 2) hoặc chỗ giải nén (thư mục model), rồi chạy lại lệnh build /
   `init-ocr`.

Bản lưu trữ ở gốc workspace: ba gói `fastcast-onnxruntime-1.31.1-{linux-x64,windows-x64,macos-arm64}.tar.gz` + `.sha256`,
thư viện lấy từ nupkg `Microsoft.ML.OnnxRuntime` 1.31.1 (sha256 nupkg ghim), mỗi thư viện khớp `[[runtime]]` của sổ, kèm
`onnxruntime-licenses/` (LICENSE + ThirdPartyNotices.txt). Gói runtime để lưu trữ / chép tay khác: `export-ocr` ra kèm `release/fastcast/fastcast-onnxruntime-<ver>-<os>-<arch>.tar.gz` khi thư
mục model có thư viện khớp sổ (gói chứa thư viện + `onnxruntime-licenses/`, giải nén thẳng vào thư mục model được). Chủ dự
án giữ bản lưu trữ của từng OS (`linux-x64`, `windows-x64`, `macos-arm64`).

## Lấy model trên máy mới

1. Ở máy đã có model (`fastcast/target/release/models` đầy đủ):

   ```bash
   bash export-ocr.sh          # macOS / Linux
   ```

   ```bash
   pwsh ./export-ocr.ps1       # Windows
   ```

   Ra `release/fastcast/fastcast-ocr-models.tar.gz` + `.sha256` + `fastcast-ocr-models.sha256.txt` (cùng nội dung, mở nhanh; chỉ model) và, nếu thư mục model có runtime,
   `fastcast-onnxruntime-<ver>-<os>-<arch>.tar.gz` + `.sha256` của OS đó.
2. Chép các tệp đó sang máy mới, đặt vào `fastcast/spikes/ocr/` (`.gitignore` đã chặn, không lọt vào git). Gói runtime chỉ
   cần khi máy mới cùng OS và không tải được NuGet.
3. Ở máy mới, tại gốc workspace:

   ```bash
   bash fastcast/spikes/ocr/init-ocr.sh        # macOS / Linux
   ```

   ```bash
   pwsh fastcast/spikes/ocr/init-ocr.ps1       # Windows (pwsh chạy được cả trên macOS / Linux)
   ```

   Lệnh hỏi nguồn: gói `.tar.gz` (chưa giải nén) hoặc thư mục đã giải nén; Enter = gói cạnh script, không có thì thư mục đích
   đã có. Truyền đường dẫn làm đối số thì không hỏi. Các bước: soát `.sha256` của gói (nếu có) → giải nén vào
   `fastcast/target/release/models` → soát sha256 từng model theo sổ → lấy ONNX Runtime đúng OS / kiến trúc theo thứ tự ở mục trên, soát sha256 →
   in lệnh tiếp theo. Chạy lại bao nhiêu lần cũng được.

ONNX Runtime mới ghim cho Windows x64, macOS arm64, Linux x64. Kiến trúc khác (Linux arm64, Mac Intel, Windows arm64): thêm
nhánh vào `fetch-ocr-models.sh` / `.ps1` + mục `[[runtime]]` của sổ (sha256 đo từ bản phát hành chính thức).

Không có máy nào có model: dựng lại từ model gốc vnocr bằng Docker —
`pwsh fastcast/tools/fetch-ocr-models.ps1 -Vnocr <vnocr>/models -Out fastcast/target/release/models`
(hoặc `bash fastcast/tools/fetch-ocr-models.sh --out … --vnocr …`).

## Sau khi tích hợp

- Bản dev: `bash start.sh fastcast` / `pwsh start.ps1 fastcast` — in `model OCR: …` khi đã mượn được model.
- Bản cài: `bash build.sh` / `pwsh ./build.ps1`, chọn Fastcast. Có model thì không còn hậu tố `_draft` vì thiếu model
  (macOS còn cần `cargo-about` + `pwsh` hoặc `python3` cho trang giấy phép). Đóng gói từng OS:
  `fastcast/tools/build-macos.sh`, `fastcast/tools/build-deb.sh`, `fastcast/tools/build-installer.ps1` (đều soát sổ khi chép model).

## Kiểm OCR chạy được

Không mở cửa sổ, không chụp màn — đo trên bộ ảnh tổng hợp:

```bash
cd fastcast
cargo build --release -p fastcast-ocr --example ocr_bench
python3 -I spikes/ocr/linux-bench/gen_bench.py spikes/ocr/tools/gen-bench.ps1 out/bench
cargo run --release --manifest-path spikes/ocr/linux-bench/Cargo.toml -- out/bench
target/release/examples/ocr_bench out/bench --bench out/bench/truth.tsv --models target/release/models
```

Dòng cuối `TỔNG CER …`: trên Mac M5 Pro ra 0,92 % / 20 ảnh, đọc trung vị 1,7 s (06/11/2026). Windows có sẵn bộ ảnh GDI+:
`pwsh spikes/ocr/tools/gen-bench.ps1 -Out out/bench` rồi `pwsh tools/ocr-e2e.ps1 -Exe target/release/fastcast-ocr.exe -Models target/release/models -Bench out/bench`.
`cargo run --release --manifest-path spikes/ocr/linux-bench/…` sửa `spikes/ocr/linux-bench/Cargo.lock` thì trả lại bằng
`git -C fastcast checkout spikes/ocr/linux-bench/Cargo.lock`.

Qua UI thật: mở bản dev, gọi lệnh "Lấy chữ trong vùng" (`ocr_region`), kéo vùng có chữ.

## Bẫy

- Phiên ORT phải chỉ CPU (`with_auto_device(AutoDevicePolicy::PreferCPU)` trong `crates/ocr/src/engine/pipeline.rs`): crate `ort`
  mặc định chọn EP tự động, trên macOS gắn CoreML ⇒ ảnh 1080p ngốn ~7 GB RAM.
- Đổi bản ONNX Runtime: sửa cả sha tệp nén trong `fetch-ocr-models.*` lẫn sha thư viện trong `[[runtime]]` của sổ;
  `[[runtime]]` đứng trước `[[model]]`.
- macOS: không ký lại `libonnxruntime.dylib` (đổi tệp ⇒ lệch sổ). Khi có Developer ID phải ký với hardened runtime rồi cập nhật sha.
