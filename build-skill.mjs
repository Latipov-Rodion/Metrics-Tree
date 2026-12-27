// Собирает skill/unit-economics-review.zip из папки skill/unit-economics-review.
// Архив нужен, чтобы навык можно было загрузить в Claude одним файлом.
// Без зависимостей: ZIP без сжатия (метод store), фиксированная дата и порядок файлов,
// поэтому повторный запуск даёт тот же файл байт в байт (test/skill.test.mjs это проверяет).
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
export const SKILL_NAME = 'unit-economics-review';
export const SKILL_DIR = path.join(ROOT, 'skill', SKILL_NAME);
export const ZIP_PATH = path.join(ROOT, 'skill', SKILL_NAME + '.zip');

const CRC_TABLE = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
function crc32(buf) {
  let c = 0xffffffff;
  for (const b of buf) c = CRC_TABLE[(c ^ b) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
}

function listFiles(dir, prefix = '') {
  return fs.readdirSync(dir, { withFileTypes: true })
    .sort((a, b) => (a.name < b.name ? -1 : a.name > b.name ? 1 : 0))
    .flatMap(e => e.isDirectory()
      ? listFiles(path.join(dir, e.name), prefix + e.name + '/')
      : [prefix + e.name]);
}

export function buildZip() {
  const DOS_TIME = 0, DOS_DATE = (2026 - 1980) << 9 | 1 << 5 | 1; // 2026-01-01 00:00
  const local = [], central = [];
  let offset = 0;
  for (const rel of listFiles(SKILL_DIR)) {
    const name = Buffer.from(SKILL_NAME + '/' + rel, 'utf8');
    // Переводы строк приводим к LF, чтобы архив не зависел от настроек git на Windows.
    const data = Buffer.from(fs.readFileSync(path.join(SKILL_DIR, rel), 'utf8').replace(/\r\n/g, '\n'), 'utf8');
    const crc = crc32(data);
    const head = Buffer.alloc(30);
    head.writeUInt32LE(0x04034b50, 0);
    head.writeUInt16LE(20, 4);            // version needed
    head.writeUInt16LE(0x0800, 6);        // имена в UTF-8
    head.writeUInt16LE(0, 8);             // store
    head.writeUInt16LE(DOS_TIME, 10);
    head.writeUInt16LE(DOS_DATE, 12);
    head.writeUInt32LE(crc, 14);
    head.writeUInt32LE(data.length, 18);
    head.writeUInt32LE(data.length, 22);
    head.writeUInt16LE(name.length, 26);
    const cen = Buffer.alloc(46);
    cen.writeUInt32LE(0x02014b50, 0);
    cen.writeUInt16LE(20, 4);
    cen.writeUInt16LE(20, 6);
    cen.writeUInt16LE(0x0800, 8);
    cen.writeUInt16LE(0, 10);
    cen.writeUInt16LE(DOS_TIME, 12);
    cen.writeUInt16LE(DOS_DATE, 14);
    cen.writeUInt32LE(crc, 16);
    cen.writeUInt32LE(data.length, 20);
    cen.writeUInt32LE(data.length, 24);
    cen.writeUInt16LE(name.length, 28);
    cen.writeUInt32LE(offset, 42);
    local.push(head, name, data);
    central.push(cen, name);
    offset += 30 + name.length + data.length;
  }
  const cd = Buffer.concat(central);
  const end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0);
  end.writeUInt16LE(central.length / 2, 8);
  end.writeUInt16LE(central.length / 2, 10);
  end.writeUInt32LE(cd.length, 12);
  end.writeUInt32LE(offset, 16);
  return Buffer.concat([...local, cd, end]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const zip = buildZip();
  fs.writeFileSync(ZIP_PATH, zip);
  console.log(`✓ Generated skill/${SKILL_NAME}.zip (${zip.length} bytes)`);
}
