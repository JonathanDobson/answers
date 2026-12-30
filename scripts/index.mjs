/** Checks every answer and writes answers.json, which mrweb.dev reads. */

import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

const FIELDS = ['question', 'summary', 'topic', 'published', 'checked'];
const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;
const NOT_ANSWERS = new Set(['_template', 'scripts', 'test', 'node_modules']);
const CODES = { '&amp;': '&', '&lt;': '<', '&gt;': '>', '&quot;': '"', '&#39;': "'" };

const longDate = new Intl.DateTimeFormat('en-US', { dateStyle: 'long', timeZone: 'UTC' });

function isDate(text) {
  const date = new Date(`${text}T00:00:00Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === text;
}

export function readAnswer(slug, html) {
  const fail = (problem) => { throw new Error(`${slug}: ${problem}`); };
  const entry = { slug };
  for (const field of FIELDS) {
    const raw = html.match(new RegExp(`<meta name="answer:${field}" content="([^"]*)">`))?.[1].trim();
    if (!raw) fail(`add <meta name="answer:${field}" content="…">`);
    entry[field] = raw.replace(/&#?\w+;/g, (code) => CODES[code] ?? fail(`type the character itself instead of ${code} in ${field}`));
  }
  for (const field of ['published', 'checked']) if (!isDate(entry[field])) fail(`${field} must be a real date like 2026-12-29`);
  if (!html.includes('id="sources"')) fail('add a Sources section with id="sources"');
  const shown = `<time datetime="${entry.checked}">${longDate.format(new Date(entry.checked))}</time>`;
  if (!html.includes(shown)) fail(`show the checked date on the page: ${shown}`);
  if (html.includes('<meta name="robots"')) fail('remove the robots line, which hides the page from search engines');
  return entry;
}

/** The [bracketed] text in the template, leaving out brackets in its styles and script. */
async function placeholders(root) {
  const html = await readFile(join(root, '_template', 'index.html'), 'utf8').catch(() => '');
  return new Set(html.replace(/<(style|script)>[\s\S]*?<\/\1>/g, '').match(/\[[^\]]+\]/g));
}

export async function buildIndex(root) {
  const unfilled = await placeholders(root);
  const entries = [];
  for (const item of await readdir(root, { withFileTypes: true })) {
    if (!item.isDirectory() || item.name.startsWith('.') || NOT_ANSWERS.has(item.name)) continue;
    if (!SLUG.test(item.name)) throw new Error(`${item.name}: name the folder with lowercase letters, numbers and single hyphens`);
    const html = await readFile(join(root, item.name, 'index.html'), 'utf8').catch(() => { throw new Error(`${item.name}: has no index.html`); });
    for (const text of unfilled) if (html.includes(text)) throw new Error(`${item.name}: replace the template text ${text}`);
    entries.push(readAnswer(item.name, html));
  }
  return entries.sort((a, b) => b.published.localeCompare(a.published) || a.slug.localeCompare(b.slug));
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  try {
    const entries = await buildIndex('.');
    await writeFile('answers.json', `${JSON.stringify(entries, null, 2)}\n`);
    console.log(`answers.json lists ${entries.length} answer${entries.length === 1 ? '' : 's'}.`);
  } catch (error) {
    console.error(error.message);
    process.exitCode = 1;
  }
}
