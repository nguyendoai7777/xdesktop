#!/usr/bin/env node
// Build, mở app, rồi theo dõi mã nguồn: lưu tệp (hay session khác gộp vào master) ⇒ build lại ⇒ đóng app cũ, mở app mới.
// start.* gọi thay cho `cargo build` + chạy exe (mặc định bật, tắt bằng --no-watch / XDESKTOP_NO_WATCH=1):
//   node tools/watch-run.mjs --watch groove/crates --watch materiant/src --exe groove/target/start/debug/groove \
//     [--arg <đối số app>]… -- --manifest-path groove/Cargo.toml -p groove-app
// Sau `--` là đối số của `cargo build`, build qua tools/cargo-prune.mjs (dọn bản build cũ). Build lỗi lần đầu ⇒ thoát;
// build lỗi khi đang chạy ⇒ giữ app cũ, in lỗi, chờ lần lưu sau. Exe không đổi (sửa tệp không ảnh hưởng mã) ⇒ không mở lại.
// Đóng cửa sổ app (app tự thoát) ⇒ lệnh này thoát theo; Ctrl+C ⇒ đóng app rồi thoát.
// `--scope <desktop id>` (Linux có systemd): app chạy trong scope riêng `app-xdesktop-<id>-<số>.scope` như GNOME mở app, để
// trình theo dõi tài nguyên (Mission Center…) hiện app thành dòng riêng thay vì gộp vào terminal đã gọi lệnh.
// Windows khoá tệp exe đang chạy (cargo báo "failed to remove file … Access is denied") nhưng cho đổi tên: trước MỌI lần
// build (kể cả lần đầu — tiến trình sót từ lần chạy trước còn giữ exe), exe được đổi thành `<exe>.old-<số>`, xoá khi không
// còn tiến trình giữ; build lỗi thì đổi tên lại.
// `--also <exe>` (lặp được): exe phụ build cùng lần (app chính bật chúng làm tiến trình con, vd `fst` ⇒ `fastcast-ui`): đổi
// exe nào cũng mở lại, Windows dời cả chúng. `--tree`: đóng app là đóng cả cây tiến trình con — Unix gửi SIGINT cho cả nhóm
// tiến trình (như Ctrl+C ở terminal; app chạy nhóm riêng), Windows `taskkill /T`; không có cờ thì chỉ đóng tiến trình app.
// Không có hot reload thật: mở lại là tiến trình mới, mất trạng thái đang mở (trang, hộp thoại); vị trí cửa sổ app tự nhớ.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const prune = path.join(path.dirname(fileURLToPath(import.meta.url)), 'cargo-prune.mjs');
const argv = process.argv.slice(2);
const split = argv.indexOf('--');
const own = split < 0 ? argv : argv.slice(0, split);
const buildArgs = split < 0 ? [] : argv.slice(split + 1);
const watchDirs = [];
const appArgs = [];
const also = [];
let exe;
let scope;
let tree = false;
for (let i = 0; i < own.length; i += 2) {
  const [flag, value] = [own[i], own[i + 1]];
  if (flag === '--tree') {
    tree = true;
    i -= 1;
  } else if (flag === '--also') also.push(value);
  else if (flag === '--watch') watchDirs.push(value);
  else if (flag === '--exe') exe = value;
  else if (flag === '--arg') appArgs.push(value);
  else if (flag === '--scope') scope = value;
  else fail(`đối số lạ: ${flag}`);
}
if (!exe || !watchDirs.length) fail('cần --exe và ít nhất một --watch');

// Thư mục sinh ra / không phải mã của ta: đổi trong đó không build lại (và không gắn inotify vào hàng nghìn thư mục build).
const ignored = /(^|[\\/])(target|\.git|node_modules|dist|release|spikes)([\\/]|$)|(~|\.swp|\.swx|\.tmp|4913)$/;

let app = null;
let quitting = false;
let building = false;
let again = false;
let timer = null;

function fail(message) {
  console.error(`watch-run: ${message}`);
  process.exit(2);
}

function build() {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [prune, 'build', ...buildArgs], { stdio: 'inherit' });
    child.on('close', (code) => resolve(code === 0));
  });
}

const exes = [exe, ...also];

// Windows: dời các exe (có thể đang chạy) ra chỗ khác để cargo ghi được bản mới. Trả về cặp [exe, tên mới] đã dời.
let parked = 0;
function park() {
  if (process.platform !== 'win32') return [];
  const moved = [];
  for (const file of exes) {
    if (!fs.existsSync(file)) continue;
    const to = `${file}.old-${process.pid}-${parked++}`;
    try {
      fs.renameSync(file, to);
      moved.push([file, to]);
    } catch {
      // không dời được: cargo sẽ báo nếu tệp còn bị khoá
    }
  }
  return moved;
}

// Xoá exe cũ đã dời (cả lần chạy trước để sót); tệp còn bị khoá thì để lần sau.
function sweep() {
  for (const file of exes) {
    const dir = path.dirname(file);
    if (!fs.existsSync(dir)) continue;
    const prefix = `${path.basename(file)}.old-`;
    for (const name of fs.readdirSync(dir, { withFileTypes: false })) {
      if (String(name).startsWith(prefix)) {
        try {
          fs.rmSync(path.join(dir, String(name)), { force: true });
        } catch {
          // còn tiến trình giữ tệp
        }
      }
    }
  }
}

async function buildParked() {
  const moved = park();
  const ok = await build();
  // Build lỗi (hay không ra exe) mà đã dời exe: trả về chỗ cũ để lần sau / lần mở tay vẫn có exe.
  for (const [file, to] of moved) if (!fs.existsSync(file)) fs.renameSync(to, file);
  return ok;
}

// Dấu của mọi exe: đổi một cái là đổi.
function mtime() {
  return exes.map((file) => fs.statSync(file, { throwIfNoEntry: false })?.mtimeMs ?? 0).join(',');
}

// `systemd-run --scope` tạo scope rồi exec đúng exe ⇒ pid con vẫn là app, kill như thường.
const useScope = scope && process.platform === 'linux' && hasSystemdRun();
function hasSystemdRun() {
  return (process.env.PATH ?? '').split(path.delimiter).some((d) => fs.existsSync(path.join(d, 'systemd-run')));
}

let launches = 0;
function launch() {
  const [cmd, args] = useScope
    ? ['systemd-run', ['--user', '--scope', '--quiet', `--unit=app-xdesktop-${scope}-${process.pid}${launches++}`, '--', exe, ...appArgs]]
    : [exe, appArgs];
  // `--tree` trên Unix: nhóm tiến trình riêng để đóng được cả cây; app không đọc stdin nên không vướng SIGTTIN.
  const child = spawn(cmd, args, { stdio: 'inherit', detached: tree && process.platform !== 'win32' });
  app = child;
  child.on('exit', (code, signal) => {
    if (app !== child) return; // bị thay bằng bản mới
    app = null;
    if (!quitting) {
      console.error(`watch-run: app đã đóng (${signal ?? code}), thoát.`);
      cleanup();
      process.exit(code ?? 0);
    }
  });
}

function stop(child) {
  return new Promise((resolve) => {
    if (!child || child.exitCode !== null || child.signalCode !== null) return resolve();
    const force = setTimeout(() => kill(child, 'SIGKILL'), 3000);
    child.once('exit', () => {
      clearTimeout(force);
      // Tiến trình con còn sót (bỏ qua tín hiệu đầu) cũng đi theo.
      if (tree && process.platform !== 'win32') kill(child, 'SIGKILL');
      resolve();
    });
    kill(child, tree ? 'SIGINT' : 'SIGTERM');
  });
}

function kill(child, signal) {
  if (!tree) return child.kill(signal);
  if (process.platform === 'win32') {
    spawn('taskkill', ['/T', '/F', '/PID', String(child.pid)], { stdio: 'ignore' });
    return;
  }
  try {
    process.kill(-child.pid, signal);
  } catch {
    // nhóm đã hết
  }
}

async function rebuild() {
  if (building) {
    again = true;
    return;
  }
  building = true;
  do {
    again = false;
    const before = mtime();
    console.error('watch-run: mã đổi, build lại…');
    const ok = await buildParked();
    if (!ok) console.error('watch-run: build lỗi, giữ app đang chạy; sửa rồi lưu lại.');
    else if (mtime() === before) console.error('watch-run: exe không đổi, không mở lại.');
    else {
      const old = app;
      app = null;
      await stop(old);
      sweep();
      if (quitting) break;
      launch();
      console.error('watch-run: đã mở bản mới.');
    }
  } while (again && !quitting);
  building = false;
}

const watchers = [];
function cleanup() {
  for (const w of watchers) w.close();
  clearTimeout(timer);
}

async function quit() {
  quitting = true;
  cleanup();
  await stop(app);
  process.exit(130);
}
process.on('SIGINT', quit);
process.on('SIGTERM', quit);

sweep();
if (!(await buildParked())) process.exit(1);
launch();
for (const dir of watchDirs) {
  if (!fs.existsSync(dir)) continue;
  const recursive = fs.statSync(dir).isDirectory();
  watchers.push(
    fs.watch(dir, { recursive }, (_, name) => {
      if (name && ignored.test(String(name))) return;
      clearTimeout(timer);
      timer = setTimeout(rebuild, 400);
    }),
  );
}
console.error(`watch-run: theo dõi ${watchDirs.join(', ')} — lưu tệp là mở lại app; Ctrl+C để thoát.`);
