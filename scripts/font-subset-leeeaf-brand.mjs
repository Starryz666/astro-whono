import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const INPUT = path.join(ROOT, 'src', 'assets', 'fonts', 'LeeeafHei-Regular.ttf');
const OUTPUT = path.join(ROOT, 'src', 'assets', 'fonts', 'LeeeafHei-BrandSubset.woff2');
const CHARSET_PATH = path.join(ROOT, 'tools', 'leeeaf-hei-brand-chars.txt');
const SHELL_SETTINGS_PATH = path.join(ROOT, 'src', 'data', 'settings', 'shell.json');
const SITE_SETTINGS_PATH = path.join(ROOT, 'src', 'data', 'settings', 'site.json');

const ASCII = Array.from({ length: 0x7f - 0x20 }, (_, index) => String.fromCharCode(0x20 + index)).join('');
const CJK_PUNCT = '，。！？；：、（）《》〈〉「」『』【】〔〕“”‘’—…·•';
const EXTRA_SPACES = ' \u00A0\u3000';

const readJson = (filePath) => JSON.parse(readFileSync(filePath, 'utf8'));
const pickString = (value) => (typeof value === 'string' ? value : '');

if (!existsSync(INPUT)) {
  console.error(`[font:leeeaf-brand] Missing source font: ${INPUT}`);
  process.exit(1);
}

const shellSettings = readJson(SHELL_SETTINGS_PATH);
const siteSettings = readJson(SITE_SETTINGS_PATH);
const brandTitle = pickString(shellSettings.brandTitle) || pickString(siteSettings.title);
const siteTitle = pickString(siteSettings.title);
const quote = pickString(shellSettings.quote);

const requiredText = [brandTitle, quote, siteTitle, ASCII, CJK_PUNCT, EXTRA_SPACES].join('');
const chars = Array.from(new Set(requiredText))
  .sort((a, b) => a.codePointAt(0) - b.codePointAt(0))
  .join('');

writeFileSync(CHARSET_PATH, chars, 'utf8');

const probe = (command, args) => {
  const result = spawnSync(command, [...args, '--help'], { stdio: 'ignore' });
  return !result.error && result.status === 0;
};

let command = 'pyftsubset';
let commandPrefix = [];

if (!probe(command, [])) {
  const pythonCandidates = [process.env.PYTHON, 'python', 'python3', 'py'].filter(Boolean);
  const python = pythonCandidates.find((candidate) => probe(candidate, ['-m', 'fontTools.subset']));

  if (!python) {
    console.error('[font:leeeaf-brand] Missing required tool');
    console.error('- option 1: install fonttools, then verify `pyftsubset --help`');
    console.error('- option 2: set PYTHON to a Python executable with fontTools installed');
    process.exit(1);
  }

  command = python;
  commandPrefix = ['-m', 'fontTools.subset'];
}

const result = spawnSync(
  command,
  [
    ...commandPrefix,
    INPUT,
    `--output-file=${OUTPUT}`,
    '--flavor=woff2',
    `--text-file=${CHARSET_PATH}`,
    '--layout-features=*'
  ],
  { stdio: 'inherit', cwd: ROOT }
);

if (result.status !== 0) {
  console.error('[font:leeeaf-brand] Failed to generate the brand subset.');
  process.exit(result.status ?? 1);
}

console.log(`[font:leeeaf-brand] Generated ${path.relative(ROOT, OUTPUT)} (${chars.length} characters).`);
