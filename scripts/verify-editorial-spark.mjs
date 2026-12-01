#!/usr/bin/env node
/**
 * Static Style Gate for Editorial Spark (Layer A)
 * Kiểm định tĩnh phong cách Editorial Spark (Lớp A — npm run test:style)
 */
import fs from "node:fs";
import path from "node:path";

const rootDir = process.cwd();
const globalsPath = path.join(rootDir, "src", "app", "globals.css");

if (!fs.existsSync(globalsPath)) {
  console.error("[FAIL] Không tìm thấy src/app/globals.css");
  process.exit(1);
}

const globalsCss = fs.readFileSync(globalsPath, "utf8");

// Required locked tokens from docs/design/03-editorial-spark-governance.md
// Danh sách token bắt buộc từ 03-editorial-spark-governance.md
const requiredTokens = [
  ["--store-bg", "#F7F5EF"],
  ["--store-surface", "#FFFFFF"],
  ["--store-surface-subtle", "#EEEAE0"],
  ["--store-text", "#111318"],
  ["--store-muted", "#525866"],
  ["--store-border", "#DFDAD0"],
  ["--store-accent", "#9F2B20"],
  ["--store-on-accent", "#FFF9F2"],
  ["--store-secondary", "#1E40AF"],
  ["--s1", "#1E40AF"],
  ["--s2", "#C26A1B"],
  ["--s3", "#0D7A56"],
  ["--s4", "#6B3FA0"],
  ["--ink-band", "#111520"],
  ["--book-bg", "#F7F2E6"],
  ["--book-bg", "#ECDCBC"],
  ["--book-bg", "#17140F"],
  ["--store-bg", "#0B0E14"],
  ["--store-accent", "#E08B72"],
];

const errors = [];

for (const [token, hex] of requiredTokens) {
  const re = new RegExp(`${token}\\s*:\\s*${hex}`, "i");
  if (!re.test(globalsCss)) {
    errors.push(`Thiếu hoặc sai mã token ${token}: ${hex} trong src/app/globals.css`);
  }
}

// Walk src/ to enforce no small-caps and no raw $...$ LaTeX in TSX UI
// Quét thư mục src/ để cấm small-caps và chuỗi LaTeX $...$ thô trong TSX
function walkSrc(dir) {
  const results = [];
  if (!fs.existsSync(dir)) return results;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) results.push(...walkSrc(full));
    else if (/\.(css|ts|tsx)$/.test(entry.name)) results.push(full);
  }
  return results;
}

const srcFiles = walkSrc(path.join(rootDir, "src"));
for (const file of srcFiles) {
  const content = fs.readFileSync(file, "utf8");
  const rel = path.relative(rootDir, file);
  if (/small-caps/i.test(content)) {
    errors.push(`Phát hiện 'small-caps' (bị cấm với tiếng Việt) tại ${rel}`);
  }
  if (file.endsWith(".tsx")) {
    const stripped = content.replace(/`[\s\S]*?`/g, "");
    const rawDollar = stripped.match(/>\s*[^<]*\$[^$\n]{1,50}\$[^<]*</g);
    if (rawDollar) {
      errors.push(`Phát hiện chuỗi LaTeX '$' thô trong JSX tại ${rel}: ${rawDollar[0].trim()}`);
    }
  }
}

if (errors.length > 0) {
  console.error("[STYLE GATE FAILED — Editorial Spark]");
  for (const err of errors) console.error("  - " + err);
  process.exit(1);
}

console.log(`[PASS] Editorial Spark Style Gate: ${srcFiles.length} file sạch chuẩn, 19/19 token khớp.`);
