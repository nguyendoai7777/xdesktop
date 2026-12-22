#!/usr/bin/env node
// Trần cỡ tệp Rust (D-31): tệp mã ≤ 500 dòng (không tính khối `#[cfg(test)]` cuối tệp), tệp test ≤ 800 dòng.
// Tệp vượt trần từ trước có mốc ở `<repo>/size-baseline.json`: chỉ được ngắn đi, không được dài thêm; xuống dưới trần
// thì bỏ khỏi mốc. Bỏ qua `vendor/`, `spikes/`, `target/`.
//
//   node tools/check-size.mjs [thư mục repo / worktree…]   # soát; không đối số: repo chứa cwd, đứng ở gốc xdesktop ⇒ mọi repo con
//   node tools/check-size.mjs --update [repo…]             # siết mốc: hạ số dòng đã giảm, bỏ tệp đã dưới trần (không thêm tệp mới)
//   node tools/check-size.mjs --init [repo…]               # ghi mốc lần đầu từ hiện trạng (chỉ dùng khi lập mốc)
//
// Thoát 1 khi có tệp vi phạm. Tách tệp: chuyển khối theo trách nhiệm sang module con — không cắt bừa theo số dòng.
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const CODE_LIMIT = 500;
const TEST_LIMIT = 800;
const BASELINE = 'size-baseline.json';
const SUB_REPOS = ['fastcast', 'materiant', 'groove', 'cloud', 'ferry', 'pix', 'tft-overlay', 'swiftkey'];
const SKIP = /(^|\/)(vendor|spikes|target)\//;

const args = process.argv.slice(2);
const mode = args.includes('--init') ? 'init' : args.includes('--update') ? 'update' : 'check';
const dirs = args.filter((a) => !a.startsWith('--'));

function gitTop(dir) {
  try {
    return execFileSync('git', ['-C', dir, 'rev-parse', '--show-toplevel'], { encoding: 'utf8' }).trim();
  } catch {
    return null;
  }
}

function targets() {
  if (dirs.length) return dirs.map((d) => resolve(d));
  const top = gitTop(process.cwd());
  const root = resolve(import.meta.dirname, '..');
  if (top && resolve(top) !== root) return [top];
  const subs = SUB_REPOS.map((r) => join(root, r)).filter((p) => existsSync(join(p, '.git')));
  return subs.length ? subs : [root]; // workspace một repo (vd `pay`) ⇒ chính nó
}

const isTestFile = (path) => /(^|\/)tests\//.test(path) || /(^|\/)tests?\.rs$/.test(path);

// Số dòng tính trần: tệp test tính cả; tệp mã dừng ở dòng `#[cfg(test)]` đầu cột đầu tiên (khối test cuối tệp).
function measure(text, path) {
  const lines = text.split(/\r?\n/);
  if (lines.at(-1) === '') lines.pop();
  if (isTestFile(path)) return { lines: lines.length, limit: TEST_LIMIT };
  const cut = lines.findIndex((l) => l.startsWith('#[cfg(test)]'));
  return { lines: cut < 0 ? lines.length : cut, limit: CODE_LIMIT };
}

let failed = 0;
for (const repo of targets()) {
  const files = execFileSync('git', ['-C', repo, 'ls-files', '--cached', '--others', '--exclude-standard', '*.rs'], {
    encoding: 'utf8',
  })
    .split('\n')
    .filter((f) => f && !SKIP.test(f) && existsSync(join(repo, f)));
  const basePath = join(repo, BASELINE);
  const base = existsSync(basePath) ? JSON.parse(readFileSync(basePath, 'utf8')) : {};
  const next = {};
  const problems = [];
  const notes = [];
  for (const f of files.sort()) {
    const { lines, limit } = measure(readFileSync(join(repo, f), 'utf8'), f);
    const known = base[f];
    if (lines <= limit) {
      if (known !== undefined) notes.push(`${f}: ${lines} dòng — đã dưới trần ${limit}, bỏ khỏi mốc (--update)`);
      continue;
    }
    if (mode === 'init') {
      next[f] = lines;
      continue;
    }
    if (known === undefined) {
      problems.push(`${f}: ${lines} dòng > trần ${limit} (tệp mới / chưa có mốc) — tách module`);
      next[f] = lines;
    } else if (lines > known) {
      problems.push(`${f}: ${lines} dòng > mốc ${known} (đang vượt trần ${limit}, không được dài thêm) — tách bớt trước`);
      next[f] = known;
    } else {
      if (lines < known) notes.push(`${f}: ${known} ⇒ ${lines} dòng (--update để siết mốc)`);
      next[f] = mode === 'update' ? lines : known;
    }
  }
  const name = repo.split(/[\\/]/).pop();
  if (mode !== 'check' && problems.length === 0) {
    const body = Object.keys(next).length ? `${JSON.stringify(next, null, 2)}\n` : '{}\n';
    writeFileSync(basePath, body);
    console.log(`${name}: ghi ${BASELINE} — ${Object.keys(next).length} tệp vượt trần`);
  }
  for (const n of notes) console.log(`${name}: ${n}`);
  for (const p of problems) console.error(`${name}: ✗ ${p}`);
  if (problems.length) failed += problems.length;
  else if (mode === 'check') console.log(`${name}: ✓ cỡ tệp (${files.length} tệp, ${Object.keys(base).length} tệp có mốc)`);
}
if (failed) {
  console.error(`\n${failed} tệp vi phạm trần cỡ tệp (D-31).`);
  process.exit(1);
}
