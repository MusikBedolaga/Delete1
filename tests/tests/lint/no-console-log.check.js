import { readdirSync, readFileSync, statSync } from 'fs';
import { join, extname, relative, dirname } from 'path';
import { fileURLToPath } from 'url';

const __dirname = dirname(fileURLToPath(import.meta.url));

const EXTENSIONS = ['.js', '.mjs', '.ts'];
const IGNORE_DIRS = ['node_modules', '.git', 'dist', 'build'];
const FORBIDDEN_PATTERN = /console\.log\s*\(/g;

function collectFiles(dir) {
  const files = [];
  for (const entry of readdirSync(dir)) {
    if (IGNORE_DIRS.includes(entry)) continue;
    const fullPath = join(dir, entry);
    const stat = statSync(fullPath);
    if (stat.isDirectory()) {
      files.push(...collectFiles(fullPath));
    } else if (EXTENSIONS.includes(extname(entry))) {
      files.push(fullPath);
    }
  }
  return files;
}

function check(srcDir) {
  let files;
  try {
    files = collectFiles(srcDir);
  } catch (err) {
    console.error(`\n Не удалось найти директорию: ${srcDir}\n`);
    process.exit(1);
  }

  const violations = [];
  for (const file of files) {
    const content = readFileSync(file, 'utf-8');
    const lines = content.split('\n');
    for (let i = 0; i < lines.length; i++) {
      FORBIDDEN_PATTERN.lastIndex = 0;
      if (FORBIDDEN_PATTERN.test(lines[i])) {
        violations.push({ file: relative(process.cwd(), file), line: i + 1, text: lines[i].trim() });
      }
    }
  }
  return violations;
}

const srcDir = process.argv[2] ?? join(__dirname, '../../../src');
const violations = check(srcDir);

console.log('\n══════════════════════════════════════════════');
console.log('  Проверка: отсутствие console.log в коде');
console.log('══════════════════════════════════════════════');

if (violations.length === 0) {
  console.log('\n✅  console.log не найден. Проверка пройдена!\n');
  process.exit(0);
} else {
  console.log(`\n❌  Найдено ${violations.length} вхождение(й) console.log:\n`);
  for (const v of violations) {
    console.log(`  ${v.file}:${v.line}`);
    console.log(`    → ${v.text}\n`);
  }
  console.log('  Удалите все console.log перед сдачей работы.\n');
  process.exit(1);
}
