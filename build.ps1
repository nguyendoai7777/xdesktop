# Build bản release — chỉ hỏi / định tuyến; việc thật nằm ở `<repo>/build.ps1` của từng project. Hỏi project (Fastcast / Groovex /
# Ferry / Pix / binx / TFT Overlay / Swiftkey / materiant docs) rồi gọi sang script của nó; fastcast hỏi tiếp OS → kiến trúc (ô tích, chọn được nhiều) → chip (Enter = máy đang
# chạy) → plan (Free / Pro); Windows (fastcast, Groovex) hỏi thêm dạng đóng gói: bản cài `_setup.exe` / bản chạy thẳng `_portable.zip`.
# Windows / Linux chỉ build x64 (bỏ ARM, chủ dự án 10/11/2026); arm64 chỉ còn ở macOS. Đứng ở gốc workspace:
#   pwsh ./build.ps1
#   pwsh ./build.ps1 -Project fastcast -Os windows -Arch x64 -Chip intel-amd   # không hỏi (có -Os / -Arch / -Chip ⇒ fastcast)
#   pwsh ./build.ps1 -f                                         # -Force: biên dịch lại mã của ta, giữ thư viện đã build
#   pwsh ./build.ps1 -Pro                                       # = -Plan pro: fastcast mở sẵn Pro để nghiệm thu (D-23), tên có `_pro`
#   pwsh ./build.ps1 -Project groove -Package setup,portable    # Windows: không hỏi dạng đóng gói
# Groovex: release/groove/groovex_<version>_win_<arch>_{setup.exe,portable.zip}. materiant: chỉ gallery docs, ra
# release/materiant/materiant-docs.exe. binx: một exe duy nhất, ra release/binx/binx_<version>_win_x64.exe. Ferry:
# release/ferry/ferry_<version>_win_x64_{setup.exe,portable.zip}. Pix: release/pix/pix_<version>_win_x64_{setup.exe,portable.zip} (cài theo người dùng; `-Draft` khi thiếu cargo-about). Swiftkey: release/swiftkey/swiftkey_<version>_win_x64_{setup.exe,portable.zip}, như Pix. Fastcast: release/fastcast/fastcast_<version>_win_<arch>[_avx2][_pro]_portable.zip
# + bản cài NSIS `_setup.exe` (x64 phổ thông). Mỗi tệp kèm `.sha256`. Chỉ build được cho OS đang chạy. macOS / Linux: script của project chuyển sang build.sh.
param(
    [ValidateSet('windows', 'macos', 'linux')] [string] $Os,
    [ValidateSet('x64', 'arm64')] [string] $Arch,
    [ValidateSet('intel-amd', 'avx2', 'intel', 'apple', 'snapdragon', 'arm')] [string] $Chip,
    [Alias('f')] [switch] $Force,
    [switch] $Pro,
    [ValidateSet('free', 'pro')] [string] $Plan,
    [ValidateSet('fastcast', 'groove', 'ferry', 'pix', 'binx', 'tft-overlay', 'swiftkey', 'materiant')] [string] $Project,
    [string[]] $Package,
    [switch] $Draft
)
$ErrorActionPreference = 'Stop'
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$root = $PSScriptRoot
. (Join-Path $root 'tools/script-lib.ps1')

# -Os / -Arch / -Chip / plan chỉ có ở fastcast: có cờ đó thì khỏi hỏi project.
if (-not $Project -and ($Os -or $Arch -or $Chip -or $Pro -or $Plan)) { $Project = 'fastcast' }
if (-not $Project) {
    $Project = Select-Option 'Build project nào:' @(
        (Option 'fastcast' 'Fastcast'), (Option 'groove' 'Groovex'), (Option 'ferry' 'Ferry'), (Option 'pix' 'Pix'), (Option 'binx' 'binx'), (Option 'tft-overlay' 'TFT Overlay'), (Option 'swiftkey' 'Swiftkey'), (Option 'materiant' 'materiant (docs only)'))
}
$forward = @{}
if ($Force) { $forward.Force = $true }
if ($Draft) {
    if ($Project -notin 'pix', 'tft-overlay', 'swiftkey') { throw "$Project không nhận -Draft qua script gốc." }
    $forward.Draft = $true
}
if ($Package) {
    if ($Project -in 'materiant', 'binx') { throw "$Project không nhận -Package." }
    $forward.Package = $Package -join ','
}
if ($Project -eq 'fastcast') {
    foreach ($name in 'Os', 'Arch', 'Chip', 'Plan') {
        $value = Get-Variable $name -ValueOnly
        if ($value) { $forward[$name] = $value }
    }
    if ($Pro) { $forward.Pro = $true }
} elseif ($Os -or $Arch -or $Chip -or $Pro -or $Plan) {
    throw "$Project chỉ build cho máy đang chạy, không nhận -Os, -Arch, -Chip, -Pro, -Plan."
}
$script = Join-Path $root "$Project/build.ps1"
if (-not (Test-Path -LiteralPath $script)) { Write-Error "Thiếu $Project (hoặc $Project/build.ps1): chạy pwsh init.ps1 rồi chọn $Project." -ErrorAction Continue; exit 1 }
& $script @forward
exit $LASTEXITCODE
