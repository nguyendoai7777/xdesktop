#!/usr/bin/env bash
# Nén model OCR để chép sang máy khác (model không nằm trong git): ra release/fastcast/fastcast-ocr-models.tar.gz + .sha256
# (+ bản fastcast-ocr-models.sha256.txt cùng nội dung để mở nhanh bằng trình soạn thảo).
# Gói model chỉ lấy model, sổ và giấy phép; thư viện ONNX Runtime theo OS (.dll / .dylib / .so) nên đi gói riêng
# fastcast-onnxruntime-<ver>-<os>-<arch>.tar.gz (+ .sha256) khi thư mục model có runtime khớp sổ — lưu trữ / chép tay khi
# không tải được (github.com/microsoft/onnxruntime bị khoá từ 11/2026).
#   bash export-ocr.sh [thư mục model]      # mặc định fastcast/target/release/models
# Máy nhận: chép các gói vào fastcast/spikes/ocr/ rồi `bash fastcast/spikes/ocr/init-ocr.sh` (Windows: init-ocr.ps1) —
# gói runtime đúng OS ở đó được dùng trước khi tải mạng.
set -eu
root="$(cd "$(dirname "$0")" && pwd)"
src="${1:-$root/fastcast/target/release/models}"
out="$root/release/fastcast"
name=fastcast-ocr-models.tar.gz

[ -f "$src/manifest.toml" ] && [ -d "$src/onnx" ] || {
  echo "không thấy model ở $src (cần manifest.toml + onnx/); dựng bằng fastcast/tools/fetch-ocr-models.ps1" >&2
  exit 1
}

if command -v sha256sum >/dev/null 2>&1; then sha() { sha256sum "$1" | cut -d' ' -f1; }
else sha() { shasum -a 256 "$1" | cut -d' ' -f1; }; fi

# Soát từng tệp model theo sổ trước khi nén: nén nhầm tệp hỏng thì máy kia mới phát hiện.
listed=0
while read -r path want; do
  [ -f "$src/$path" ] || { echo "thiếu theo sổ: $path" >&2; exit 1; }
  [ "$(sha "$src/$path")" = "$want" ] || { echo "sai sha256 theo sổ: $path" >&2; exit 1; }
  listed=$((listed + 1))
done < <(sed -nE 's/^[[:space:]]*\{[[:space:]]*path[[:space:]]*=[[:space:]]*"(onnx\/[^"]+)",[[:space:]]*sha256[[:space:]]*=[[:space:]]*"([0-9a-f]{64})".*/\1 \2/p' "$src/manifest.toml")
[ "$listed" -gt 0 ] || { echo "sổ không liệt kê tệp model nào: $src/manifest.toml" >&2; exit 1; }
echo "models: $listed tệp khớp sổ"

parts=(manifest.toml onnx)
[ -d "$src/onnxruntime-licenses" ] && parts+=(onnxruntime-licenses)
mkdir -p "$out"
tar -czf "$out/$name" -C "$src" "${parts[@]}"
(cd "$out" && echo "$(sha "$name")  $name" > "$name.sha256")
cp "$out/$name.sha256" "$out/${name%.tar.gz}.sha256.txt"

echo "Xong: $out/$name ($(du -h "$out/$name" | cut -f1))"
cat "$out/$name.sha256"

# Gói runtime: thư viện của OS đang có trong thư mục model + giấy phép, soát theo `[[runtime]]` của sổ.
case "$(uname -m)" in x86_64|amd64) arch=x64 ;; arm64|aarch64) arch=arm64 ;; *) arch="$(uname -m)" ;; esac
for pair in libonnxruntime.so:linux onnxruntime.dll:windows libonnxruntime.dylib:macos; do
  lib="${pair%%:*}"; os="${pair##*:}"
  [ -f "$src/$lib" ] || continue
  want="$(sed -nE "s/^file = \{ path = \"$lib\", sha256 = \"([0-9a-f]{64})\".*/\1/p" "$src/manifest.toml")"
  [ -n "$want" ] && [ "$(sha "$src/$lib")" = "$want" ] || { echo "bỏ qua gói runtime: $lib lệch sổ" >&2; continue; }
  [ -f "$src/onnxruntime-licenses/LICENSE" ] || { echo "bỏ qua gói runtime: thiếu onnxruntime-licenses/" >&2; continue; }
  ver="$(sed -nE 's/^version = "([0-9.]+)"$/\1/p' "$src/manifest.toml" | head -1)"
  rt="fastcast-onnxruntime-$ver-$os-$arch.tar.gz"
  tar -czf "$out/$rt" -C "$src" "$lib" onnxruntime-licenses
  (cd "$out" && echo "$(sha "$rt")  $rt" > "$rt.sha256")
  echo "Xong: $out/$rt ($(du -h "$out/$rt" | cut -f1))"
  cat "$out/$rt.sha256"
done
