import assert from 'node:assert/strict';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { buildIndex, readAnswer } from '../scripts/index.mjs';

const page = ({ question = 'Is A &amp; B fine?', published = '2026-12-29', checked = '2026-12-29', body = '<h2 id="sources">Sources</h2><time datetime="2026-12-29">December 29, 2026</time>' } = {}) => `
<meta name="answer:question" content="${question}"><meta name="answer:summary" content="Yes.">
<meta name="answer:topic" content="Careers"><meta name="answer:published" content="${published}">
<meta name="answer:checked" content="${checked}">${body}`;

async function folder(t, files) {
  const root = await mkdtemp(join(tmpdir(), 'answers-'));
  t.after(() => rm(root, { recursive: true }));
  for (const [path, text] of Object.entries(files)) {
    await mkdir(join(root, path, '..'), { recursive: true });
    await writeFile(join(root, path), text);
  }
  return root;
}

test('reads an answer', () => assert.deepEqual(readAnswer('a-b', page()), {
  slug: 'a-b', question: 'Is A & B fine?', summary: 'Yes.', topic: 'Careers', published: '2026-12-29', checked: '2026-12-29' }));
test('names the missing field', () => assert.throws(() => readAnswer('a-b', '<title>x</title>'), /a-b.*question/));
test('refuses an empty field', () => assert.throws(() => readAnswer('a-b', page({ question: ' ' })), /a-b.*question/));
test('refuses a character code it cannot turn into text', () => assert.throws(() => readAnswer('a-b', page({ question: 'Cisco&rsquo;s?' })), /&rsquo;/));
test('refuses a date that does not exist', () => assert.throws(() => readAnswer('a-b', page({ checked: '2026-02-30' })), /checked/));
test('requires a sources section', () => assert.throws(() => readAnswer('a-b', page({ body: '<time datetime="2026-12-29"></time>' })), /sources/i));
test('requires the checked date on the page', () => assert.throws(() => readAnswer('a-b', page({ body: '<h2 id="sources"></h2>' })), /checked/));
test('requires the visible date to match', () => assert.throws(() => readAnswer('a-b', page({ body: '<h2 id="sources"></h2><time datetime="2026-12-29">December 28, 2026</time>' })), /December 29, 2026/));
test('refuses a page still hidden from search engines', () => assert.throws(() => readAnswer('a-b', `<meta name="robots" content="noindex">${page()}`), /robots/));

test('refuses leftover template text', async (t) => {
  const root = await folder(t, { '_template/index.html': '<style>dialog[open]{}</style><h1>[The question]</h1>', 'a/index.html': `${page()}<p>[The question]</p>` });
  await assert.rejects(buildIndex(root), /a: .*\[The question\]/);
});
test('allows brackets of its own', async (t) => {
  const root = await folder(t, { '_template/index.html': '<style>dialog[open]{}</style><h1>[The question]</h1>', 'a/index.html': `${page()}<style>dialog[open]{}</style>[1]` });
  assert.equal((await buildIndex(root)).length, 1);
});
test('lists newest first and skips the working folders', async (t) => {
  const root = await folder(t, { 'old/index.html': page(), 'new/index.html': page({ published: '2027-01-02' }), '_template/index.html': 'x', 'scripts/a.mjs': '', 'test/a.mjs': '', '.git/x': '', 'README.md': '' });
  assert.deepEqual((await buildIndex(root)).map((entry) => entry.slug), ['new', 'old']);
});
test('refuses a folder with a bad name', async (t) => assert.rejects(buildIndex(await folder(t, { 'Bad Name/index.html': page() })), /Bad Name/));
test('refuses a folder with no page', async (t) => assert.rejects(buildIndex(await folder(t, { 'empty/notes.txt': '' })), /empty.*index\.html/));
test('answers.json is up to date', async () => assert.deepEqual(JSON.parse(await readFile('answers.json', 'utf8')), await buildIndex('.')));
